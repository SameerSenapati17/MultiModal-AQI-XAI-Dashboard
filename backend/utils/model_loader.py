import tensorflow as tf
from training.model_builder import build_model

_model = None

def load_model():
    global _model
    if _model is None:
        _model = build_model()
        _model.load_weights("../model/aqi_multimodal_model.keras")
    return _model