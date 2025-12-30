import os
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image
import pandas as pd
from tqdm import tqdm
from efficientnet_pytorch import EfficientNet
from sklearn.model_selection import train_test_split
import matplotlib.pyplot as plt


device = "mps" if torch.backends.mps.is_available() else \
         "cuda" if torch.cuda.is_available() else "cpu"
print(f"Using device: {device}")


data_dir = "data"
metadata_path = os.path.join(data_dir, "HAM10000_metadata.csv")
image_dirs = [
    os.path.join(data_dir, "HAM10000_images_part_1"),
    os.path.join(data_dir, "HAM10000_images_part_2")
]

output_dir = "checkpoints"
os.makedirs(output_dir, exist_ok=True)

image_size = 128
batch_size = 32
num_epochs = 50
latent_dim = 64
learning_rate = 1e-4
beta = 0.25  # VAE KL Loss weight


class HAMDataset(Dataset):
    def __init__(self, df, image_dirs, transform=None):
        self.df = df
        self.image_dirs = image_dirs
        self.transform = transform

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        row = self.df.iloc[idx]
        img_id = row["image_id"] + ".jpg"

        for d in self.image_dirs:
            path = os.path.join(d, img_id)
            if os.path.exists(path):
                img_path = path
                break

        image = Image.open(img_path).convert("RGB")
        if self.transform:
            image = self.transform(image)
        label = int(row["label"])
        return image, label


df = pd.read_csv(metadata_path)
df = df[df["dx"].isin(["nv","mel","bkl","bcc","akiec","vasc","df"])]
class_to_idx = {cls:i for i,cls in enumerate(df["dx"].unique())}
df["label"] = df["dx"].map(class_to_idx)

train_df, temp_df = train_test_split(df, test_size=0.2, stratify=df["label"])
val_df, test_df = train_test_split(temp_df, test_size=0.5, stratify=temp_df["label"])

print(f"Train size: {len(train_df)}")
print(train_df["dx"].value_counts())
print(f"\nVal size: {len(val_df)}")
print(val_df["dx"].value_counts())
print(f"\nTest size: {len(test_df)}")
print(test_df["dx"].value_counts())

transform = transforms.Compose([
    transforms.Resize((image_size, image_size)),
    transforms.ToTensor(),
])

train_loader = DataLoader(HAMDataset(train_df, image_dirs, transform), batch_size=batch_size, shuffle=True, num_workers=0)
val_loader   = DataLoader(HAMDataset(val_df,   image_dirs, transform), batch_size=batch_size, shuffle=False, num_workers=0)
test_loader  = DataLoader(HAMDataset(test_df,  image_dirs, transform), batch_size=batch_size, shuffle=False, num_workers=0)


class FusionModel(nn.Module):
    def __init__(self, latent_dim):
        super().__init__()

        # EfficientNet-B3 Encoder
        self.encoder = EfficientNet.from_pretrained('efficientnet-b3')
        self.encoder._fc = nn.Identity()
        enc_out = 1536  # EfficientNet-B3 feature size

        # Latent space
        self.fc_mu = nn.Linear(enc_out, latent_dim)
        self.fc_logvar = nn.Linear(enc_out, latent_dim)

        # Decoder start shape: (256, 8, 8)
        self.fc_decode = nn.Linear(latent_dim, 256 * 8 * 8)

        self.decoder = nn.Sequential(
            nn.ConvTranspose2d(256, 128, 4, 2, 1), nn.ReLU(),   # 8 → 16
            nn.ConvTranspose2d(128, 64, 4, 2, 1), nn.ReLU(),    # 16 → 32
            nn.ConvTranspose2d(64, 32, 4, 2, 1), nn.ReLU(),     # 32 → 64
            nn.ConvTranspose2d(32, 3, 4, 2, 1), nn.Sigmoid()    # 64 → 128
        )

        # Classifier
        self.classifier = nn.Linear(latent_dim, 7)

    def encode(self, x):
        feats = self.encoder(x)
        mu = self.fc_mu(feats)
        logvar = self.fc_logvar(feats)
        return mu, logvar

    def reparameterize(self, mu, logvar):
        std = torch.exp(0.5 * logvar)
        eps = torch.randn_like(std)
        return mu + eps * std

    def decode(self, z):
        x = self.fc_decode(z)
        x = x.view(-1, 256, 8, 8)  # updated size
        return self.decoder(x)

    def forward(self, x):
        mu, logvar = self.encode(x)
        z = self.reparameterize(mu, logvar)
        recon = self.decode(z)
        class_out = self.classifier(z)
        return recon, class_out, mu, logvar

model = FusionModel(latent_dim).to(device)

criterion_recon = nn.MSELoss()
criterion_cls = nn.CrossEntropyLoss()

optimizer = optim.Adam(model.parameters(), lr=learning_rate)


for epoch in range(1, num_epochs+1):
    model.train()
    total_loss = 0

    for batch, (imgs, labels) in enumerate(tqdm(train_loader, desc=f"Epoch {epoch}/{num_epochs}")):
        imgs, labels = imgs.to(device), labels.to(device)

        recon, class_out, mu, logvar = model(imgs)

        recon_loss = criterion_recon(recon, imgs)
        cls_loss = criterion_cls(class_out, labels)
        kld = -0.5 * torch.mean(1 + logvar - mu.pow(2) - logvar.exp())

        loss = recon_loss + cls_loss + beta*kld

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        total_loss += loss.item()

    print(f"Epoch {epoch} Loss: {total_loss/len(train_loader):.4f}")

    torch.save(model.state_dict(), f"{output_dir}/fusion_epoch_{epoch}.pth")


torch.save(model.state_dict(), f"{output_dir}/fusion_final.pth")
print(f"\n Training complete — Model saved to {output_dir}/fusion_final.pth")