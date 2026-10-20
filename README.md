# 🌍 AeroSense AI — Multimodal AQI Prediction & Explainability Platform

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)](https://www.tensorflow.org/)
[![XAI](https://img.shields.io/badge/XAI-Explainable_AI-blueviolet?style=for-the-badge)](https://en.wikipedia.org/wiki/Explainable_artificial_intelligence)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> **Next-Gen Air Quality Forecasting** using Multi-modal Deep Learning (Images + sensor data) with a built-in research-grade Explainable AI (XAI) suite.

---

## ⚡ Core Vision

**AeroSense AI** is an explainable multimodal AQI prediction platform. By fusing high-resolution environmental imagery (CNN) with 24-hour pollutant telemetry (LSTM), it provides a holistic view of urban air quality.

### 🔍 Research-Grade Explainability (XAI)
Go beyond the number. Understand the **Why** behind every prediction:
*   **Grad-CAM**: Visual heatmaps pinpointing exactly which parts of an image (e.g., traffic, haze, skyline) the AI is "looking" at.
*   **SHAP Analysis**: Calculating the game-theoretic contribution of each pollutant (PM2.5, NO2, etc.) to the final AQI score.
*   **LIME Occlusion**: Brute-force sensitivity analysis by systematically masking image regions to measure prediction stability.
*   **Counterfactuals**: "What-if" simulations showing how a 10% drop in PM2.5 would shift the AQI category.

---

## 📸 Screenshots & Demo

### 📍 Main Dashboard
<img width="1865" height="907" alt="image" src="https://github.com/user-attachments/assets/02b922c1-fb3b-47df-818c-83bfe1f0216f" />
*Modern SaaS-style interface with real-time stats and multi-modal forecasting.*

### 📍 Explainability Suite
<img width="1387" height="810" alt="image" src="https://github.com/user-attachments/assets/887a1316-be75-4e65-a8e4-5161fc420b3a" />
<img width="1392" height="804" alt="image" src="https://github.com/user-attachments/assets/e6e89ec4-f6f6-4dd7-b6ea-bc4baa8ad0d7" />

*Detailed Grad-CAM heatmap analysis and regional contribution breakdown.*

---

## 🚀 Key Features

*   **🎭 Multi-modal Fusion**: Seamlessly combines CNN-extracted visual features with LSTM-processed time-series data.
*   **📊 SaaS Analytics**: Real-time session metrics, average confidence tracking, and anomaly detection.
*   **⚙️ Model Configuration**: Live view of the underlying CNN+LSTM+Attention architecture.
*   **🔀 Simulator**: Modify pollutant sliders to see real-time "What-If" prediction shifts.
*   **📱 Responsive Design**: Fully optimized for mobile and desktop using a premium Glassmorphism theme.

---

## 🛠️ Tech Stack

**Frontend:**
- **React 18** + **Vite** (Next-gen bundling)
- **TypeScript** (Type safety)
- **Tailwind CSS** (Premium styling)
- **Lucide React** (Vector iconography)
- **Recharts** (Visual analytics)
- **Framer Motion** (Smooth transitions)

**Backend:**
- **FastAPI** (High-performance API)
- **TensorFlow/Keras** (Deep learning core)
- **OpenCV** (Image processing & Heatmap generation)
- **SHAP & LIME** (Explainability logic)
- **Pandas/NumPy** (Data processing)

---

## 📦 Installation & Setup

### 1. Prerequisites
- Python 3.9+
- Node.js 18+
- Git

### 2. Backend Setup
```bash
cd backend
python -m venv .venv
# Activate: source .venv/bin/activate (Linux/Mac) or .venv\Scripts\activate (Windows)
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 📜 Repository Structure
```text
├── backend/            # FastAPI Server & XAI Logic
│   ├── routes/         # API Endpoints
│   ├── training/       # Model Architecture & Training Scripts
│   └── utils/          # Heatmap & Preprocessing utilities
├── frontend/           # React + Vite Dashboard
│   ├── src/            # Components & Logic
│   └── public/         # Static Assets
└── model/              # Trained weights (.keras files)
```

---

## 🤝 Contributing
Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

## 📄 License
This project is licensed under the **MIT License**.

---
**Developed by [Sameer Senapati](https://github.com/SameerSenapati17)** 🚀
