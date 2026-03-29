from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse
from utils.explainability import get_gradcam, get_region_contributions, get_explanation_confidence, get_lime_occlusion
from utils.preprocess import preprocess_image
from utils.model_loader import load_model
import numpy as np
import json

router = APIRouter()
model = load_model()

class NumpyEncoder(json.JSONEncoder):
    """Custom JSON encoder that converts numpy types to native Python types."""
    def default(self, obj):
        if isinstance(obj, (np.integer,)):
            return int(obj)
        if isinstance(obj, (np.floating,)):
            return float(obj)
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        return super().default(obj)

def numpy_safe(obj):
    """Recursively convert numpy types to native Python types."""
    if isinstance(obj, dict):
        return {k: numpy_safe(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [numpy_safe(v) for v in obj]
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (np.floating,)):
        return float(obj)
    if isinstance(obj, np.ndarray):
        return obj.tolist()
    return obj

@router.post("/explain")
async def explain(image: UploadFile = File(...)):
    image_bytes = await image.read()
    img = preprocess_image(image_bytes)
    heatmap = get_gradcam(model, img)
    
    # Advanced analysis
    region_contributions = get_region_contributions(heatmap)
    lime_data = get_lime_occlusion(model, img, grid_size=7)

    result = {
        "heatmap": heatmap.tolist(),
        "region_contributions": region_contributions,
        "lime_data": lime_data,
    }
    
    return JSONResponse(content=numpy_safe(result))