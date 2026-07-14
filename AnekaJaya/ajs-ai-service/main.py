from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense

app = FastAPI(title="AJS POS AI Engine - LSTM Service Riil (Improved)")

class SalesItem(BaseModel):
    bulan: str
    total_omset: float

class PredictionRequest(BaseModel):
    sales_data: List[SalesItem]

# Fungsi LSTM versi lebih ilmiah (pakai train-test split)
def train_lstm_model(data_sequence):
    window_size = 2

    # 1. Windowing (time series → supervised learning)
    X, y = [], []
    for i in range(len(data_sequence) - window_size):
        X.append(data_sequence[i:(i + window_size)])
        y.append(data_sequence[i + window_size])

    X, y = np.array(X), np.array(y)

    # 2. Reshape ke format LSTM [samples, timesteps, features]
    X = X.reshape((X.shape[0], X.shape[1], 1))

    # Pastikan data cukup untuk split
    if len(X) < 2:
        raise ValueError("Data terlalu sedikit untuk dilakukan train-test split.")

    # 3. Split data (tanpa shuffle karena time series)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, shuffle=False
    )

    # 4. Model LSTM
    model = Sequential()
    model.add(LSTM(units=50, activation='tanh', input_shape=(window_size, 1)))
    model.add(Dense(units=1))
    model.compile(optimizer='adam', loss='mean_squared_error')

    # 5. Training
    history = model.fit(X_train, y_train, epochs=100, verbose=0)

    # 6. Evaluasi
    train_loss = history.history['loss'][-1]
    test_loss = model.evaluate(X_test, y_test, verbose=0)

    # 7. Prediksi data berikutnya
    last_window = data_sequence[-window_size:]
    last_window = last_window.reshape((1, window_size, 1))
    prediction = model.predict(last_window, verbose=0)

    return prediction[0][0], train_loss, test_loss


@app.post("/predict")
async def predict_sales(request: PredictionRequest):
    try:
        raw_data = [
            item.model_dump() if hasattr(item, 'model_dump') else item.dict()
            for item in request.sales_data
        ]

        df = pd.DataFrame(raw_data)

        if df.empty or len(df) < 3:
            raise HTTPException(
                status_code=400,
                detail="Minimal 3 bulan data untuk LSTM."
            )

        # Urutkan berdasarkan waktu
        df = df.sort_values(by='bulan')

        omset_data = df['total_omset'].values.reshape(-1, 1)

        # Normalisasi
        scaler = MinMaxScaler(feature_range=(0, 1))
        scaled_data = scaler.fit_transform(omset_data)

        # LSTM proses
        pred_scaled, train_loss, test_loss = train_lstm_model(scaled_data)

        # Inverse scaling
        pred_asli = scaler.inverse_transform([[pred_scaled]])
        hasil = float(pred_asli[0][0])

        # Pengaman
        if hasil < 0:
            hasil = float(np.mean(omset_data))

        return {
            "status": "success",
            "metode_ai": "LSTM Deep Learning",
            "arsitektur": "Sequential [LSTM(50, tanh) → Dense(1)]",
            "jumlah_data": len(df),
            "train_loss_mse": round(float(train_loss), 6),
            "test_loss_mse": round(float(test_loss), 6),
            "prediksi_omset": round(hasil, 2)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))