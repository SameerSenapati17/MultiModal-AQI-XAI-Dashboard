import tensorflow as tf
from tensorflow.keras.layers import GlobalAveragePooling2D, Dense, LSTM, Attention, Flatten, Concatenate, Dropout, Input
from tensorflow.keras.models import Model
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Reshape
from training.config import *

from tensorflow.keras.regularizers import l2

def build_model():
    # CNN
    base_model = MobileNetV2(input_shape=(IMG_SIZE,IMG_SIZE,3), include_top=False, weights='imagenet')
    for layer in base_model.layers:
        layer.trainable = False

    cnn = GlobalAveragePooling2D()(base_model.output)
    cnn = Dense(128, activation='relu', kernel_regularizer=l2(1e-4))(cnn)
    cnn = Dropout(0.3)(cnn)

    # LSTM
    ts_input = Input(shape=(TIME_STEPS, NUM_FEATURES))
    lstm = LSTM(128, return_sequences=True, kernel_regularizer=l2(1e-4))(ts_input)
    lstm = Dropout(0.3)(lstm)
    lstm_seq = LSTM(128, return_sequences=True, kernel_regularizer=l2(1e-4))(lstm)
    lstm_vec = lstm_seq[:, -1, :]

    # Expand dims using Keras layer
    cnn_exp = Reshape((1, 128))(cnn)

    # Attention
    attention = Attention()([cnn_exp, lstm_seq])
    attention = Flatten()(attention)

    # Combine
    combined = Concatenate()([cnn, lstm_vec, attention])

    x = Dense(256, activation='relu', kernel_regularizer=l2(1e-4))(combined)
    x = Dropout(0.5)(x)

    output = Dense(NUM_CLASSES, activation='softmax')(x)

    model = Model(inputs=[base_model.input, ts_input], outputs=output)

    return model