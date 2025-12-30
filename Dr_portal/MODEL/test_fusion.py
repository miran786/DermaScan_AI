import os
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from PIL import Image
import pandas as pd
from efficientnet_pytorch import EfficientNet
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
import seaborn as sns
import matplotlib.pyplot as plt
import numpy as np

device = "mps" if torch.backends.mps.is_available() else \
         "cuda" if torch.cuda.is_available() else "cpu"
print(f"Using device: {device}")

data_dir = "data"
metadata_path = os.path.join(data_dir, "HAM10000_metadata.csv")
image_dirs = [
    os.path.join(data_dir, "HAM10000_images_part_1"),
    os.path.join(data_dir, "HAM10000_images_part_2")
]
model_path = "checkpoints/fusion_final.pth"

image_size = 128
batch_size = 32
latent_dim = 64  # must match training

# ======================================================
# DATASET
# ======================================================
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
        return image, label, img_path

df = pd.read_csv(metadata_path)
df = df[df["dx"].isin(["nv","mel","bkl","bcc","akiec","vasc","df"])]
class_to_idx = {cls:i for i,cls in enumerate(df["dx"].unique())}
df["label"] = df["dx"].map(class_to_idx)

_, temp_df = train_test_split(df, test_size=0.2, stratify=df["label"], random_state=42)
_, test_df = train_test_split(temp_df, test_size=0.5, stratify=temp_df["label"], random_state=42)

print(f"\nTest size: {len(test_df)} class counts:")
print(test_df["dx"].value_counts(), "\n")

transform = transforms.Compose([
    transforms.Resize((image_size, image_size)),
    transforms.ToTensor(),
])

test_loader = DataLoader(HAMDataset(test_df, image_dirs, transform),
                         batch_size=batch_size, shuffle=False)

class FusionModel(nn.Module):
    def __init__(self, latent_dim):
        super().__init__()
        self.encoder = EfficientNet.from_pretrained('efficientnet-b3')
        self.encoder._fc = nn.Identity()
        enc_out = 1536

        self.fc_mu = nn.Linear(enc_out, latent_dim)
        self.fc_logvar = nn.Linear(enc_out, latent_dim)

        self.fc_decode = nn.Linear(latent_dim, 256 * 8 * 8)
        self.decoder = nn.Sequential(
            nn.ConvTranspose2d(256, 128, 4, 2, 1), nn.ReLU(),
            nn.ConvTranspose2d(128, 64, 4, 2, 1), nn.ReLU(),
            nn.ConvTranspose2d(64, 32, 4, 2, 1), nn.ReLU(),
            nn.ConvTranspose2d(32, 3, 4, 2, 1), nn.Sigmoid()
        )

        self.classifier = nn.Linear(latent_dim, 7)

    def encode(self, x):
        feats = self.encoder(x)
        mu = self.fc_mu(feats)
        logvar = self.fc_logvar(feats)
        return mu, logvar

    def reparameterize(self, mu, logvar):
        return mu  # no sampling during inference

    def decode(self, z):
        x = self.fc_decode(z)
        x = x.view(-1, 256, 8, 8)
        return self.decoder(x)

    def forward(self, x):
        mu, logvar = self.encode(x)
        z = self.reparameterize(mu, logvar)
        recon = self.decode(z)
        class_out = self.classifier(z)
        return recon, class_out

model = FusionModel(latent_dim).to(device)
model.load_state_dict(torch.load(model_path, map_location=device))
model.eval()
print("✅ Model Loaded Successfully\n")

all_preds, all_labels = [], []

with torch.no_grad():
    for imgs, labels, _ in test_loader:
        imgs = imgs.to(device)
        _, class_out = model(imgs)
        preds = torch.argmax(class_out, dim=1).cpu().numpy()
        all_preds.extend(preds)
        all_labels.extend(labels.numpy())

acc = accuracy_score(all_labels, all_preds)
print(f"📌 Accuracy: {acc:.4f}\n")

print("📌 Classification Report:")
print(classification_report(all_labels, all_preds, target_names=class_to_idx.keys()))

cm = confusion_matrix(all_labels, all_preds)
plt.figure(figsize=(7,6))
sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", xticklabels=class_to_idx.keys(), yticklabels=class_to_idx.keys())
plt.title("Confusion Matrix")
plt.show()

def show_heatmap(img, recon):
    img = img.detach()
    recon = recon.detach()

    # Per-pixel reconstruction error → anomaly map
    err = torch.mean((img - recon) ** 2, dim=1).squeeze().cpu().numpy()
    
    # Normalize to [0,1]
    err = (err - err.min()) / (err.max() - err.min() + 1e-8)

    fig, ax = plt.subplots(1, 3, figsize=(10, 3))
    
    ax[0].imshow(img.squeeze().permute(1, 2, 0).cpu())
    ax[0].set_title("Original")
    ax[0].axis("off")

    ax[1].imshow(recon.squeeze().permute(1, 2, 0).cpu())
    ax[1].set_title("Reconstruction")
    ax[1].axis("off")

    ax[2].imshow(err, cmap="hot")
    ax[2].set_title("Anomaly Heatmap")
    ax[2].axis("off")

    plt.show()
    
print("\n🔍 Showing 5 Example Heatmaps...")
count = 0
for imgs, labels, _ in test_loader:
    imgs = imgs.to(device)
    recons, _ = model(imgs)
    for i in range(imgs.size(0)):
        show_heatmap(imgs[i:i+1], recons[i:i+1])
        count += 1
        if count == 5: break
    if count == 5: break