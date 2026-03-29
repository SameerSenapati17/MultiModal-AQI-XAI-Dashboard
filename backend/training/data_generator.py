import numpy as np
from tensorflow.keras.utils import Sequence

class AQIDataGenerator(Sequence):
    def __init__(self, X_img, X_ts, y, batch_size=16, **kwargs):
        super().__init__(**kwargs)
        self.X_img = X_img
        self.X_ts = X_ts
        self.y = y
        self.batch_size = batch_size

    def __len__(self):
        return int(np.ceil(len(self.X_img) / self.batch_size))

    def __getitem__(self, idx):
        start = idx * self.batch_size
        end = (idx + 1) * self.batch_size

        batch_img = self.X_img[start:end]
        batch_ts = self.X_ts[start:end]
        batch_y = self.y[start:end]

        return (batch_img, batch_ts), batch_y