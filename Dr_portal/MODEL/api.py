import os
import io
import json
import torch
import torch.nn as nn
from torchvision import transforms
from PIL import Image
from efficientnet_pytorch import EfficientNet
import uvicorn
from fastapi.responses import FileResponse 
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import torch.optim as optim
import threading
import shutil
import datetime
import datetime
from fine_tune import fine_tune_model
import google.generativeai as genai

# Configure Gemini API
GENAI_API_KEY = "AIzaSyCnKHn_wd62VX_spY28drRqOQEtg8MlXWQ" # User provided key
genai.configure(api_key=GENAI_API_KEY)

def get_ai_analysis(disease_name):
    """
    Queries Gemini API to get detailed analysis of the skin disease.
    """
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = f"""
    Analyze the skin condition "{disease_name}" and provide a detailed medical report in JSON format.
    The JSON must have the following keys:
    - "prediction": (The full professional name of the disease)
    - "severity": (One of: "Low", "Moderate", "High")
    - "prevalence": (e.g., "Common", "Rare", "Very Common")
    - "affected_population": (e.g., "Children", "Adults over 50", "Fair-skinned individuals")
    - "symptoms": (A list of 3-5 common symptoms)
    - "risk_factors": (A list of 3-5 risk factors)
    - "treatments": (A list of 3-5 common treatments or management strategies)
    - "description": (A concise 2-3 sentence medical description)
    - "recommendation": (A concise actionable recommendation for the patient)

    Do not include markdown formatting like ```json ... ```. Return only the raw JSON string.
    """
    
    try:
        response = model.generate_content(prompt)
        text_response = response.text.strip()
        # Clean up if markdown is present despite instructions
        if text_response.startswith("```json"):
            text_response = text_response[7:]
        if text_response.endswith("```"):
            text_response = text_response[:-3]
            
        return json.loads(text_response)
    except Exception as e:
        print(f"[ERROR] Gemini API Error: {e}")
        raise e


# Global lock for training to prevent race conditions
training_lock = threading.Lock()

def log(msg):
    print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] [API] {msg}")


app = FastAPI(
    title="Skin Lesion Classification API",
    description="Upload a skin lesion image to get its classification.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


device = "mps" if torch.backends.mps.is_available() else \
         "cuda" if torch.cuda.is_available() else "cpu"
model_path = "checkpoints/fusion_final.pth"
image_size = 128
latent_dim = 64  # must match training


CLASSES_JSON_PATH = "classes.json"
NAMES_JSON_PATH = "diagnosis_names.json"

def load_classes():
    if os.path.exists(CLASSES_JSON_PATH):
        with open(CLASSES_JSON_PATH, "r") as f:
            return json.load(f)
    return {
        'bkl': 0, 'nv': 1, 'df': 2, 'mel': 3, 'vasc': 4, 'bcc': 5, 'akiec': 6
    }

def load_diagnosis_names():
    if os.path.exists(NAMES_JSON_PATH):
        with open(NAMES_JSON_PATH, "r") as f:
            return json.load(f)
    return {}

def save_classes(classes):
    with open(CLASSES_JSON_PATH, "w") as f:
        json.dump(classes, f, indent=4)

def save_diagnosis_names(names):
    with open(NAMES_JSON_PATH, "w") as f:
        json.dump(names, f, indent=4)

CLASS_TO_IDX = load_classes()
IDX_TO_CLASS = {v: k for k, v in CLASS_TO_IDX.items()}
CODE_TO_NAME = load_diagnosis_names()

print(f"Using device: {device}")
print(f"Loading model from: {model_path}")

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

        self.classifier = nn.Linear(latent_dim, 7) # 7 classes

    def encode(self, x):
        feats = self.encoder(x)
        mu = self.fc_mu(feats)
        logvar = self.fc_logvar(feats)
        return mu, logvar

    def reparameterize(self, mu, logvar):
        # Use mu directly during inference (as in your test script)
        return mu

    def decode(self, z):
        x = self.fc_decode(z)
        x = x.view(-1, 256, 8, 8)
        return self.decoder(x)

    def forward(self, x):
        mu, logvar = self.encode(x)
        z = self.reparameterize(mu, logvar)
        recon = self.decode(z)
        class_out = self.classifier(z)
        # Return only what's needed for inference
        return recon, class_out


api_transform = transforms.Compose([
    transforms.Resize((image_size, image_size)),
    transforms.ToTensor(),

])


model = FusionModel(latent_dim).to(device)
try:
    model.load_state_dict(torch.load(model_path, map_location=device))
    model.eval()  # Set model to evaluation mode
    print("[SUCCESS] Model Loaded Successfully")
except FileNotFoundError:
    print(f"[ERROR] Error: Model file not found at {model_path}")
    model = None # Set model to None to handle error in endpoint
except Exception as e:
    print(f"[ERROR] Error loading model: {e}")
    model = None

optimizer = None
criterion = nn.CrossEntropyLoss()

def expand_classifier(model, new_num_classes):
    """
    Expands the classifier layer to accommodate new classes.
    Preserves existing weights and initializes new ones.
    """
    old_classifier = model.classifier
    in_features = old_classifier.in_features
    out_features = old_classifier.out_features
    
    if new_num_classes <= out_features:
        return # No need to expand
        
    print(f"Expanding classifier from {out_features} to {new_num_classes} classes...")
    
    new_classifier = nn.Linear(in_features, new_num_classes)
    
    # Copy existing weights and biases
    with torch.no_grad():
        new_classifier.weight[:out_features] = old_classifier.weight
        new_classifier.bias[:out_features] = old_classifier.bias
        
    model.classifier = new_classifier.to(device)
    
    # Re-initialize optimizer since parameters changed
    global optimizer
    optimizer = optim.Adam(model.parameters(), lr=1e-5)
    
    return model

if model:
    # Ensure model matches current class count from JSON
    current_classes = len(CLASS_TO_IDX)
    if model.classifier.out_features != current_classes:
        expand_classifier(model, current_classes)
        
    # Use a low learning rate for online learning to prevent catastrophic forgetting
    optimizer = optim.Adam(model.parameters(), lr=1e-5)



@app.post("/classify/")
async def classify_image(file: UploadFile = File(...)):
    """
    Accepts an image file, processes it, and returns the classification.
    """
    if model is None:
        return {"error": "Model not loaded. Check server logs."}, 500

    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        return {"error": "Invalid image file."}, 400

 
    image_tensor = api_transform(image)
    image_tensor = image_tensor.unsqueeze(0).to(device)  # Add batch dim

    with torch.no_grad():
        _, class_out = model(image_tensor)
        
        probabilities = torch.nn.functional.softmax(class_out, dim=1)
        confidence = torch.max(probabilities).item()
        pred_idx = torch.argmax(probabilities, dim=1).item()

    class_code = IDX_TO_CLASS.get(pred_idx, "unknown")
    class_name = CODE_TO_NAME.get(class_code, class_code) # Fallback to code if name not found
    
    # --- GEMINI AI INTEGRATION ---
    ai_analysis = {}
    try:
        if class_name.lower() != "unknown":
            ai_analysis = get_ai_analysis(class_name)
        else:
            ai_analysis = {
                "prediction": "Unknown Condition",
                "severity": "Unknown",
                "prevalence": "Unknown",
                "affected_population": "Unknown",
                "symptoms": [],
                "risk_factors": [],
                "treatments": [],
                "description": "The model could not identify the condition with high confidence. Please consult a dermatologist.",
                "recommendation": "Please consult a dermatologist for a proper diagnosis."
            }
    except Exception as e:
        log(f"[ERROR] Gemini AI Analysis failed: {e}")
        # Fallback to basic info if AI fails
        ai_analysis = {
             "prediction": class_name,
             "severity": "Unknown",
             "description": "AI analysis unavailable at the moment.",
             "recommendation": "Consult a healthcare professional."
        }

    # Merge AI analysis with classification results
    response_data = {
        "class_name": class_name,
        "class_code": class_code,
        "class_id": pred_idx,
        "confidence": f"{confidence:.4f}",
        **ai_analysis # Spread the AI analysis fields into the response
    }

    return response_data

@app.get("/classes")
def get_classes():
    # Return list of {code, name} for frontend
    classes_list = []
    for code, idx in CLASS_TO_IDX.items():
        name = CODE_TO_NAME.get(code, code)
        classes_list.append({"code": code, "name": name})
    return classes_list

@app.post("/feedback/")
async def feedback(file: UploadFile = File(None), image_url: str = Form(None), label: str = Form(...)):
    """
    Receives a corrected image and label, updates the model (online learning),
    and saves the image for future reference.
    """
    if model is None:
        return {"error": "Model not loaded."}, 500

    # Acquire lock to ensure only one training session happens at a time
    if not training_lock.acquire(blocking=False):
        return {"error": "Model is currently being retrained. Please try again in a few seconds."}, 503

    try:
        log(f"--- [FEEDBACK LOOP START] ---")
        log(f"Received feedback for label: '{label}'")

        # Handle new labels
        # Check if label is a known Full Name
        # Invert CODE_TO_NAME to find code from name
        NAME_TO_CODE = {v.lower(): k for k, v in CODE_TO_NAME.items()}
        
        target_code = None
        
        if label.lower() in NAME_TO_CODE:
            target_code = NAME_TO_CODE[label.lower()]
        elif label in CLASS_TO_IDX:
            # It might be a code directly
            target_code = label
        else:
            # It's a NEW diagnosis name
            log(f"New diagnosis name detected: {label}")
            
            # Generate a new code (slugify: lowercase, replace spaces with underscores)
            import re
            new_code = re.sub(r'[^a-z0-9]', '_', label.lower()).strip('_')
            log(f"Generated new internal code: '{new_code}'")
            
            # Ensure code is unique (though unlikely to collide if name is new)
            if new_code in CLASS_TO_IDX:
                 # Fallback if code exists but name didn't match (edge case)
                 target_code = new_code
            else:
                # Add new code to mappings
                target_code = new_code
                
                new_idx = len(CLASS_TO_IDX) # Define new_idx
                CLASS_TO_IDX[target_code] = new_idx
                save_classes(CLASS_TO_IDX)
                log(f"Updated classes.json with new code.")
                
                # 2. Update CODE_TO_NAME
                CODE_TO_NAME[target_code] = label # Store original casing
                save_diagnosis_names(CODE_TO_NAME)
                log(f"Updated diagnosis_names.json with new name.")
                
                # 3. Expand Model
                log(f"Expanding model classifier to {len(CLASS_TO_IDX)} classes...")
                expand_classifier(model, len(CLASS_TO_IDX))
                log(f"Model expansion complete.")
                
                # 4. Update global IDX_TO_CLASS
                global IDX_TO_CLASS
                IDX_TO_CLASS = {v: k for k, v in CLASS_TO_IDX.items()}
                
        
        label_idx = CLASS_TO_IDX[target_code]
        log(f"Target Label Index: {label_idx} (Code: {target_code})")

        try:
            # Read file content
            if file:
                contents = await file.read()
            elif image_url:
                log(f"Downloading image from URL: {image_url}")
                import urllib.request
                with urllib.request.urlopen(image_url) as response:
                    contents = response.read()
            else:
                return {"error": "No file or image_url provided"}, 400
            
            # Save to local feedback directory for persistence
            feedback_dir = "data/feedback"
            os.makedirs(feedback_dir, exist_ok=True)
            # Use a timestamp or unique name
            import time
            filename = f"{int(time.time())}_{label}.jpg"
            filepath = os.path.join(feedback_dir, filename)
            
            with open(filepath, "wb") as f:
                f.write(contents)
            log(f"Saved feedback image to: {filepath}")
                
            # Prepare image for model
            image = Image.open(io.BytesIO(contents)).convert("RGB")
            image_tensor = api_transform(image).unsqueeze(0) # Add batch dimension
            
            # Re-initialize optimizer to ensure it tracks all parameters (including new ones if expanded)
            # and use a higher learning rate for immediate online learning effect
            optimizer = optim.Adam(model.parameters(), lr=1e-3)
            
            # Perform fine-tuning step
            log(f"Starting fine-tuning step...")
            loss = fine_tune_model(model, image_tensor, label_idx, optimizer, criterion, device)
            log(f"Fine-tuning complete. Loss: {loss:.4f}")
            
            # Save the updated model state safely
            temp_model_path = model_path + ".tmp"
            torch.save(model.state_dict(), temp_model_path)
            log(f"Updated model state saved to temporary file {temp_model_path}")
            
            # Atomic move
            if os.path.exists(model_path):
                # Create a backup just in case
                backup_path = model_path + ".bak"
                shutil.copy2(model_path, backup_path)
                
            os.replace(temp_model_path, model_path)
            log(f"Replaced original model file with updated version at {model_path}")
            
            # Ensure model is back in eval mode for inference
            model.eval()
            
            log(f"[SUCCESS] Model updated successfully.")
            log(f"--- [FEEDBACK LOOP END] ---")
            return {"message": "Model updated successfully", "loss": loss, "saved_path": filepath}
            
        except Exception as e:
            log(f"[ERROR] Error processing feedback: {e}")
            return {"error": str(e)}, 500
    finally:
        training_lock.release()

if __name__ == "__main__":
    print("Starting API server...")
    uvicorn.run(app, host="127.0.0.1", port=8000)