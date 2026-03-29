import numpy as np
from sklearn.model_selection import train_test_split

import os

BASE_PATH = os.path.join(os.path.dirname(__file__), "..", "data")

def load_data():
    X_images = np.load(os.path.join(BASE_PATH, "X_images.npy"))
    X_timeseries = np.load(os.path.join(BASE_PATH, "X_timeseries.npy"))
    y = np.load(os.path.join(BASE_PATH, "y.npy"))

    return X_images, X_timeseries, y

def preprocess_data(X_images, X_timeseries, y):

    # Normalize time series natively against production scale
    # Order: [PM2.5, PM10, NO2, CO, SO2]
    max_bounds = np.array([500.0, 500.0, 300.0, 50.0, 200.0], dtype=np.float32)
    X_timeseries = X_timeseries / max_bounds
    X_timeseries = np.clip(X_timeseries, 0.0, 1.0)

    return train_test_split(
        X_images, X_timeseries, y,
        test_size=0.2,
        random_state=42,
        stratify=y.argmax(axis=1)
    )