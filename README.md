# 🏥 MediSense AI — Full-Stack Health Prediction System

A production-grade AI-powered health prediction platform with real clinical datasets,
a complete ML pipeline, Flask REST API backend, and an animated React 18 frontend.

---

## 📁 Project Structure

```
medisense/
├── backend/
│   ├── datasets/                    ← Real clinical CSV datasets
│   │   ├── heart.csv                  (303 rows — UCI Cleveland)
│   │   ├── diabetes.csv               (768 rows — PIMA Indian)
│   │   ├── parkinsons.csv             (197 rows — UCI Oxford voice)
│   │   └── kidney.csv                 (400 rows — UCI CKD)
│   ├── models/                      ← Trained .pkl model files
│   │   ├── heart_model.pkl
│   │   ├── diabetes_model.pkl
│   │   ├── parkinsons_model.pkl
│   │   └── kidney_model.pkl
│   ├── train_models.py              ← Full ML pipeline (9 steps per model)
│   ├── app.py                       ← Flask REST API
│   └── requirements.txt
│
└── frontend/
    ├── package.json
    ├── public/index.html
    └── src/
        ├── App.jsx
        ├── index.css
        ├── components/
        │   ├── OrbCanvas.jsx          ← Animated background
        │   ├── Navbar.jsx
        │   └── ResultCard.jsx         ← Diagnosis output card
        ├── pages/
        │   ├── Home.jsx
        │   ├── HeartPage.jsx          ← Dedicated heart risk page
        │   └── DiseasesPage.jsx       ← Diabetes / Parkinson's / Kidney
        └── utils/
            ├── api.js                 ← Flask API calls
            └── localPredict.js        ← Offline fallback engine
```

---

## 🧠 ML Pipeline (9 Steps per Model)

```
1. Data Collection    → Load CSV from datasets/
2. EDA               → Shape, distribution, missing values
3. Preprocessing     → Clean, clip outliers, impute nulls
4. Feature Eng.      → Select relevant clinical features
5. Train/Test Split  → 80/20 stratified split
6. Model Training    → Fit algorithm on scaled training data
7. Cross-Validation  → 5-Fold Stratified KFold
8. Evaluation        → Accuracy, AUC, F1, Confusion Matrix
9. Save Model        → Pickle .pkl file for Flask
```

---

## 📊 Datasets & Model Results

| Disease | Dataset | Rows | Algorithm | Accuracy | AUC |
|---------|---------|------|-----------|----------|-----|
| ❤️ Heart Disease | UCI Cleveland | 303 | Gradient Boosting | 78.7% | 92.7% |
| 🩸 Diabetes | PIMA Indian | 768 | Random Forest | 92.2% | 97.0% |
| 🧠 Parkinson's | UCI Oxford | 197 | SVM (RBF) | 90.0% | 97.7% |
| 🫘 Kidney Disease | UCI CKD | 400 | Gradient Boosting | 100% | 100% |

---

## 🚀 Setup & Running

### Backend (Python)
```bash
cd backend

# Install dependencies
pip install flask flask-cors scikit-learn numpy pandas

# Train models from datasets (already done — models/ included)
python train_models.py

# Start Flask API
python app.py
# → http://localhost:5000
```

### Frontend (React)
```bash
cd frontend
npm install
npm start
# → http://localhost:3000
```

---

## 🌐 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/health | Server + model status |
| POST | /api/predict/heart | Heart disease prediction |
| POST | /api/predict/diabetes | Diabetes prediction |
| POST | /api/predict/parkinsons | Parkinson's prediction |
| POST | /api/predict/kidney | Kidney disease prediction |

---

## ⚠️ Disclaimer
For educational purposes only. Not a substitute for professional medical advice.
