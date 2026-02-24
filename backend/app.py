"""
MediSense AI — Flask REST API
Run: python app.py
Endpoints:
  GET  /api/health
  POST /api/predict/heart
  POST /api/predict/diabetes
  POST /api/predict/parkinsons
  POST /api/predict/kidney
"""

import os
import pickle
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

# ─────────────────────────────────────────────────────────
# APP SETUP
# ─────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
models = {}

def load_all_models():
    global models
    names = ["heart", "diabetes", "parkinsons", "kidney"]
    for name in names:
        path = os.path.join(MODEL_DIR, f"{name}_model.pkl")
        if os.path.exists(path):
            with open(path, "rb") as f:
                models[name] = pickle.load(f)
            print(f"✅ Loaded {name} model  |  acc={models[name]['accuracy']:.2%}")
        else:
            print(f"❌ Missing: {path}  — run train_models.py first")

# ─────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────
def risk_level(prob):
    if prob < 0.30: return "Low",      "#22c55e"
    if prob < 0.60: return "Moderate", "#f59e0b"
    return              "High",     "#ef4444"

def urgency(prob):
    if prob > 0.70: return "Urgent"
    if prob > 0.40: return "Soon"
    return "Routine"

def run_prediction(name, feature_values):
    m = models.get(name)
    if not m:
        raise RuntimeError(f"Model '{name}' not loaded. Run train_models.py first.")
    X = np.array([feature_values])
    Xs = m["scaler"].transform(X)
    pred  = int(m["model"].predict(Xs)[0])
    prob  = float(m["model"].predict_proba(Xs)[0][1])
    level, color = risk_level(prob)
    return {
        "prediction":     pred,
        "probability":    round(prob * 100, 2),
        "risk_level":     level,
        "risk_color":     color,
        "urgency":        urgency(prob),
        "model_accuracy": round(m["accuracy"] * 100, 2),
        "model_auc":      round(m.get("auc", 0) * 100, 2),
    }


# ─────────────────────────────────────────────────────────
# DIAGNOSIS GENERATORS
# ─────────────────────────────────────────────────────────
def heart_diagnosis(d, pred, prob):
    factors, recs = [], []
    if d["age"] > 55:
        factors.append(f"Age {d['age']} — elevated cardiovascular risk threshold")
    if d["sex"] == 1 and d["age"] > 45:
        factors.append("Male gender >45 years — heightened coronary risk")
    if d["chol"] > 240:
        factors.append(f"High cholesterol: {d['chol']} mg/dL (target <200)")
        recs.append("Statin therapy + low-saturated-fat diet")
    if d["trestbps"] > 140:
        factors.append(f"Hypertension: {d['trestbps']} mmHg (target <130)")
        recs.append("ACE inhibitors / ARBs + sodium restriction")
    if d["thalach"] < 120:
        factors.append(f"Low max heart rate: {d['thalach']} bpm — reduced cardiac reserve")
        recs.append("Supervised cardiac rehabilitation")
    if d["exang"] == 1:
        factors.append("Exercise-induced angina — critical ischemia indicator")
        recs.append("Urgent stress echocardiography")
    if d["ca"] > 1:
        factors.append(f"{d['ca']} major coronary vessels narrowed (fluoroscopy)")
        recs.append("Coronary angiography / possible stenting")
    if d["oldpeak"] > 2:
        factors.append(f"ST depression {d['oldpeak']}mm — myocardial ischemia")
    if d["cp"] == 0:
        factors.append("Typical anginal chest pain pattern")
    if not factors:
        factors.append("Parameters largely within acceptable ranges")
    if not recs:
        recs.append("Heart-healthy diet (Mediterranean style)")
    recs += ["Annual lipid panel + ECG", "150 min/week moderate aerobic exercise"]
    return {
        "summary":         "Cardiovascular disease indicators present" if pred else "Low cardiovascular disease risk",
        "risk_factors":    factors,
        "recommendations": recs,
        "specialist":      "Cardiologist",
        "tests":           ["ECG", "Echocardiogram", "Coronary CT Angiography", "Lipid Panel", "Troponin Test"],
        "lifestyle":       ["Mediterranean diet", "Quit smoking", "Limit alcohol", "Stress management", "Regular aerobic exercise"]
    }

def diabetes_diagnosis(d, pred, prob):
    factors, recs = [], []
    if d["glucose"] > 140:
        factors.append(f"High blood glucose: {d['glucose']} mg/dL (normal <100)")
        recs.append("Continuous glucose monitoring (CGM)")
    if d["bmi"] > 30:
        factors.append(f"Obesity: BMI {d['bmi']} — primary modifiable risk factor")
        recs.append("Structured weight-loss program (target 5–10% loss)")
    if d["age"] > 45:
        factors.append(f"Age {d['age']} — diabetes risk increases after 45")
    if d["diabetes_pedigree"] > 0.5:
        factors.append(f"Family history score {d['diabetes_pedigree']} — genetic predisposition")
        recs.append("Genetic counseling + preventive metformin discussion")
    if d["pregnancies"] > 5:
        factors.append(f"{d['pregnancies']} pregnancies — gestational diabetes history risk")
    if d["blood_pressure"] > 90:
        factors.append(f"Elevated diastolic BP {d['blood_pressure']} mmHg")
    if d["insulin"] > 200:
        factors.append(f"High insulin: {d['insulin']} μU/mL — possible insulin resistance")
    if not factors:
        factors.append("Risk parameters within acceptable ranges")
    if not recs:
        recs.append("Maintain healthy weight with regular exercise")
    recs += ["HbA1c test every 3 months", "Low-glycemic index diet", "150 min/week physical activity"]
    return {
        "summary":         "Diabetes likely — further evaluation required" if pred else "Low diabetes risk",
        "risk_factors":    factors,
        "recommendations": recs,
        "specialist":      "Endocrinologist",
        "tests":           ["HbA1c", "Fasting Plasma Glucose", "OGTT", "Fasting Insulin", "C-Peptide"],
        "lifestyle":       ["Low-GI diet", "Regular exercise", "Weight management", "Avoid sugary beverages", "Foot care"]
    }

def parkinsons_diagnosis(d, pred, prob):
    factors, recs = [], []
    if d["mdvp_jitter"] > 0.01:
        factors.append(f"Vocal jitter {d['mdvp_jitter']:.5f} — voice instability detected")
        recs.append("Speech-language pathology evaluation")
    if d["mdvp_shimmer"] > 0.05:
        factors.append(f"High shimmer {d['mdvp_shimmer']:.5f} — amplitude variation in voice")
    if d["nhr"] > 0.1:
        factors.append(f"Noise-to-harmonics ratio {d['nhr']:.4f} — vocal noise elevated")
        recs.append("Dopaminergic therapy evaluation")
    if d["hnr"] < 20:
        factors.append(f"Low harmonics-to-noise ratio {d['hnr']} — reduced vocal clarity")
    if d["ppe"] > 0.3:
        factors.append(f"High PPE {d['ppe']:.4f} — pitch period irregularity")
    if d["rpde"] > 0.5:
        factors.append(f"RPDE {d['rpde']:.4f} — nonlinear voice dynamics abnormal")
    if not factors:
        factors.append("Voice biomarkers within normal range")
    if not recs:
        recs.append("Continue regular neurological monitoring")
    recs += ["MRI brain structural scan", "DaTscan dopamine transporter imaging", "Comprehensive neuropsychological assessment"]
    return {
        "summary":         "Parkinson's biomarkers detected — neurological review needed" if pred else "Voice biomarkers appear normal",
        "risk_factors":    factors,
        "recommendations": recs,
        "specialist":      "Neurologist",
        "tests":           ["DaTscan", "MRI Brain", "Neuropsychological Testing", "Genetic Panel (LRRK2, PARK7)", "PET Scan"],
        "lifestyle":       ["Regular exercise (boxing, Tai Chi)", "Speech therapy", "Occupational therapy", "Support groups", "Adequate sleep"]
    }

def kidney_diagnosis(d, pred, prob):
    factors, recs = [], []
    if d["sc"] > 2:
        factors.append(f"Elevated serum creatinine {d['sc']} mg/dL — renal dysfunction")
        recs.append("Immediate nephrology referral")
    if d["al"] > 2:
        factors.append(f"Proteinuria — albumin level {d['al']} (target 0)")
        recs.append("Low-protein diet, ACE inhibitors for proteinuria")
    if d["hemo"] < 10:
        factors.append(f"Anemia: hemoglobin {d['hemo']} g/dL — CKD-associated")
        recs.append("EPO therapy + iron supplementation")
    if d["bgr"] > 200:
        factors.append(f"High blood glucose {d['bgr']} mg/dL — diabetic nephropathy risk")
    if d["bp"] > 120:
        factors.append(f"Hypertension {d['bp']} mmHg — accelerating kidney damage")
        recs.append("ACE inhibitors / ARBs for renoprotection")
    if d["bu"] > 50:
        factors.append(f"Blood urea {d['bu']} mg/dL — uremia risk")
    if d["sc"] > 5:
        recs.append("Dialysis preparedness planning")
    if not factors:
        factors.append("Kidney function parameters within normal limits")
    if not recs:
        recs.append("Stay well hydrated (2–3L water/day)")
    recs += ["GFR monitoring every 3–6 months", "Avoid NSAIDs and nephrotoxic drugs", "Low-sodium diet (<2g/day)"]
    return {
        "summary":         "Chronic kidney disease likely — urgent evaluation needed" if pred else "Kidney function appears normal",
        "risk_factors":    factors,
        "recommendations": recs,
        "specialist":      "Nephrologist",
        "tests":           ["eGFR / Creatinine Clearance", "Urinalysis", "Kidney Ultrasound", "24-hr Urine Protein", "Renal Biopsy"],
        "lifestyle":       ["Low-sodium diet", "Limit potassium/phosphorus", "Fluid management", "Avoid NSAIDs", "Control BP and glucose"]
    }


# ─────────────────────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "models": {
            k: {"accuracy": round(v["accuracy"] * 100, 2), "auc": round(v.get("auc", 0) * 100, 2)}
            for k, v in models.items()
        }
    })


@app.route("/api/predict/heart", methods=["POST"])
def predict_heart():
    try:
        d = request.get_json()
        keys = ["age", "sex", "cp", "trestbps", "chol", "fbs",
                "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal"]
        vals = [float(d[k]) for k in keys]
        result = run_prediction("heart", vals)
        d_typed = {k: float(d[k]) for k in keys}
        result["diagnosis"] = heart_diagnosis(d_typed, result["prediction"], result["probability"] / 100)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/predict/diabetes", methods=["POST"])
def predict_diabetes():
    try:
        d = request.get_json()
        keys = ["pregnancies", "glucose", "blood_pressure", "skin_thickness",
                "insulin", "bmi", "diabetes_pedigree", "age"]
        vals = [float(d[k]) for k in keys]
        result = run_prediction("diabetes", vals)
        d_typed = {k: float(d[k]) for k in keys}
        result["diagnosis"] = diabetes_diagnosis(d_typed, result["prediction"], result["probability"] / 100)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/predict/parkinsons", methods=["POST"])
def predict_parkinsons():
    try:
        d = request.get_json()
        keys = ["mdvp_fo", "mdvp_fhi", "mdvp_flo", "mdvp_jitter", "mdvp_shimmer",
                "nhr", "hnr", "rpde", "dfa", "spread1", "spread2", "d2", "ppe"]
        vals = [float(d[k]) for k in keys]
        result = run_prediction("parkinsons", vals)
        d_typed = {k: float(d[k]) for k in keys}
        result["diagnosis"] = parkinsons_diagnosis(d_typed, result["prediction"], result["probability"] / 100)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/predict/kidney", methods=["POST"])
def predict_kidney():
    try:
        d = request.get_json()
        keys = ["age", "bp", "sg", "al", "su", "bgr", "bu", "sc", "hemo", "pcv"]
        vals = [float(d[k]) for k in keys]
        result = run_prediction("kidney", vals)
        d_typed = {k: float(d[k]) for k in keys}
        result["diagnosis"] = kidney_diagnosis(d_typed, result["prediction"], result["probability"] / 100)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 400


# ─────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("\n" + "=" * 50)
    print("   MediSense AI — Flask API")
    print("=" * 50)
    load_all_models()
    print("\n🚀 Server running at http://localhost:5000")
    print("   Press CTRL+C to stop\n")
    app.run(debug=True, port=5000, host="0.0.0.0")
