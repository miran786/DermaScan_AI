import torch
import torch.nn as nn
import torch.optim as optim

def fine_tune_model(model, image_tensor, label_idx, optimizer, criterion, device):
    """
    Performs a single training step (online learning) on the provided image and label.
    
    Args:
        model: The PyTorch model to update.
        image_tensor: The input image tensor (1, C, H, W).
        label_idx: The target label index (int).
        optimizer: The optimizer for the model.
        criterion: The loss function (e.g., CrossEntropyLoss).
        device: The device to run on (cpu, cuda, mps).
        
    Returns:
        loss_item: The loss value for this step.
    """
    import datetime
    
    def log(msg):
        print(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] [FineTune] {msg}")

    model.train()  # Set model to training mode
    log("Model set to training mode.")
    
    # Ensure inputs are on the correct device
    image_tensor = image_tensor.to(device)
    label_tensor = torch.tensor([label_idx], dtype=torch.long).to(device)
    
    # Zero gradients
    optimizer.zero_grad()
    
    # Forward pass
    log("Performing forward pass...")
    outputs = model(image_tensor)
    
    # Handle different return signatures just in case
    if isinstance(outputs, tuple):
        if len(outputs) == 4:
             _, class_out, _, _ = outputs
        elif len(outputs) == 2:
             _, class_out = outputs
        else:
             class_out = outputs[1] # Best guess fallback
    else:
        class_out = outputs # If it just returns logits

    # Calculate loss
    loss = criterion(class_out, label_tensor)
    log(f"Calculated loss: {loss.item():.6f}")
    
    # Backward pass
    loss.backward()
    log("Backward pass (gradients calculated).")
    
    # Update weights
    optimizer.step()
    log("Optimizer step (weights updated).")
    
    return loss.item()
