from fastapi import APIRouter, UploadFile, File, Form
from fastapi.responses import JSONResponse
from utils.preprocess import preprocess_image, preprocess_timeseries
from utils.model_loader import load_model
from utils.explainability import (
    get_trend_importance, 
    generate_future_forecast,
    generate_counterfactual_text,
    get_aqi_breakdown,
    detect_anomalies,
    get_temporal_insights,
    get_feature_interactions,
    get_branch_confidence,
)
import numpy as np
import json

router = APIRouter()
model = load_model()

classes = ["Good","Moderate","Poor","Very Poor","Severe","Hazardous"]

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

@router.post("/predict")
async def predict(image: UploadFile = File(...), timeseries: list[float] = Form(...)):
    image_bytes = await image.read()
    img = preprocess_image(image_bytes)
    ts = preprocess_timeseries(timeseries)

    preds = model.predict([img, ts])
    idx = np.argmax(preds)
    predicted_class = classes[idx]
    
    # Core explainability
    feature_importance = get_trend_importance(ts)
    forecast = generate_future_forecast(ts, idx)
    
    # Advanced explainability
    counterfactual_text = generate_counterfactual_text(predicted_class, feature_importance, ts)
    aqi_breakdown = get_aqi_breakdown(ts)
    anomalies = detect_anomalies(ts)
    temporal_insights = get_temporal_insights(ts, forecast)
    feature_interactions = get_feature_interactions(ts)
    branch_confidence = get_branch_confidence(model, img, ts)

    result = {
        "class": predicted_class,
        "confidence": float(np.max(preds)),
        "feature_importance": feature_importance,
        "forecast": forecast,
        "counterfactual_text": counterfactual_text,
        "aqi_breakdown": aqi_breakdown,
        "anomalies": anomalies,
        "temporal_insights": temporal_insights,
        "feature_interactions": feature_interactions,
        "branch_confidence": branch_confidence,
    }
    
    return JSONResponse(content=numpy_safe(result))