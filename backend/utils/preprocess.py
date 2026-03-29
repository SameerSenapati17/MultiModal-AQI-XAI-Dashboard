import numpy as np
import cv2

def preprocess_image(file_bytes):
    img = cv2.imdecode(np.frombuffer(file_bytes, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        img = np.zeros((224, 224, 3), dtype=np.uint8)
    img = cv2.resize(img, (224,224))
    img = img / 255.0
    return np.expand_dims(img, axis=0)

def preprocess_timeseries(data):
    ts = np.array(data, dtype=np.float32).reshape(24, 5)
    # Prevent data blindness: Instead of z-scoring against local variance, 
    # normalize against approximate real-world absolute maximums
    # Order: [PM2.5, PM10, NO2, CO, SO2]
    max_bounds = np.array([500.0, 500.0, 300.0, 50.0, 200.0], dtype=np.float32)
    ts = ts / max_bounds
    
    # Clip to 1.0 to handle extreme outliers safely
    ts = np.clip(ts, 0.0, 1.0)
    return ts.reshape(1, 24, 5)