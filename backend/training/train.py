import tensorflow as tf
from tensorflow.keras.callbacks import *
from sklearn.utils.class_weight import compute_class_weight
from training.data_generator import AQIDataGenerator
import numpy as np

from training.dataset import load_data, preprocess_data
from training.model_builder import build_model
from training.config import *

# Load data
X_images, X_timeseries, y = load_data()

X_img_train, X_img_test, X_ts_train, X_ts_test, y_train, y_test = preprocess_data(
    X_images, X_timeseries, y
)

# Class weights
y_labels = np.argmax(y_train, axis=1)
class_weights = compute_class_weight(
    'balanced',
    classes=np.unique(y_labels),
    y=y_labels
)
class_weights = dict(enumerate(class_weights))

# Model
model = build_model()

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=LEARNING_RATE),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

# Callbacks
callbacks = [
    EarlyStopping(patience=6, restore_best_weights=True),
    ReduceLROnPlateau(patience=3),
    ModelCheckpoint(MODEL_PATH, save_best_only=True)
]

# Train

train_gen = AQIDataGenerator(X_img_train, X_ts_train, y_train, batch_size=8)
val_gen = AQIDataGenerator(X_img_test, X_ts_test, y_test, batch_size=8)

model.fit(
    train_gen,
    validation_data=val_gen,
    epochs=EPOCHS,
    callbacks=callbacks
)

# Evaluate
loss, acc = model.evaluate(val_gen)
print("Test Accuracy:", acc)