"""
╔══════════════════════════════════════════════════════════════╗
║          MediSense AI — Complete ML Training Pipeline        ║
║  Steps: Data Collection → EDA → Preprocessing →             ║
║         Feature Eng → Training → Evaluation → Saving        ║
╚══════════════════════════════════════════════════════════════╝
Run: python train_models.py
"""

import os, sys, pickle, warnings
import numpy as np
import pandas as pd
warnings.filterwarnings('ignore')

from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (accuracy_score, classification_report,
                              confusion_matrix, roc_auc_score, f1_score,
                              precision_score, recall_score)

BASE_DIR    = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, "datasets")
MODEL_DIR   = os.path.join(BASE_DIR, "models")
os.makedirs(MODEL_DIR, exist_ok=True)

RANDOM_STATE = 42
TEST_SIZE    = 0.20
CV_FOLDS     = 5
np.random.seed(RANDOM_STATE)


def print_section(title):
    print(f"\n{'='*58}\n  {title}\n{'='*58}")

def print_step(n, msg):
    print(f"  [{n}] {msg}")

def cross_validate(model, scaler, X_train, y_train):
    Xs = scaler.transform(X_train)
    skf = StratifiedKFold(n_splits=CV_FOLDS, shuffle=True, random_state=RANDOM_STATE)
    scores = cross_val_score(model, Xs, y_train, cv=skf, scoring='accuracy', n_jobs=-1)
    print(f"     CV ({CV_FOLDS}-Fold): {scores.mean():.4f} ± {scores.std():.4f}")
    print(f"     Fold Scores: {[round(s,4) for s in scores]}")
    return scores.mean()

def evaluate(model, scaler, X_test, y_test, label):
    Xs     = scaler.transform(X_test)
    y_pred = model.predict(Xs)
    y_prob = model.predict_proba(Xs)[:, 1]
    acc  = accuracy_score(y_test, y_pred)
    auc  = roc_auc_score(y_test, y_prob)
    f1   = f1_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec  = recall_score(y_test, y_pred)
    cm   = confusion_matrix(y_test, y_pred)
    print(f"\n  Results — {label}")
    print(f"  {'─'*44}")
    print(f"  Accuracy : {acc:.4f} ({acc*100:.2f}%)")
    print(f"  AUC-ROC  : {auc:.4f}")
    print(f"  F1 Score : {f1:.4f}")
    print(f"  Precision: {prec:.4f}  |  Recall: {rec:.4f}")
    print(f"  Confusion Matrix:  TN={cm[0,0]} FP={cm[0,1]} | FN={cm[1,0]} TP={cm[1,1]}")
    print("\n  " + classification_report(y_test, y_pred,
          target_names=["Negative","Positive"]).replace("\n","\n  "))
    return acc, auc, f1

def save_model(name, model, scaler, acc, auc, f1, features):
    payload = {"model": model, "scaler": scaler, "accuracy": acc,
               "auc": auc, "f1": f1, "feature_names": features}
    path = os.path.join(MODEL_DIR, f"{name}_model.pkl")
    with open(path, "wb") as f:
        pickle.dump(payload, f)
    print(f"\n  Saved -> {path}")
    print(f"  Accuracy: {acc*100:.2f}%  AUC: {auc:.4f}  F1: {f1:.4f}")
    return payload


# ═══════════════════════════════════════════════════════════
# MODEL 1: HEART DISEASE
# ═══════════════════════════════════════════════════════════
def train_heart():
    print_section("MODEL 1: HEART DISEASE  (Gradient Boosting)")

    print_step(1, "Data Collection")
    df = pd.read_csv(os.path.join(DATASET_DIR, "heart.csv"))
    print(f"     Shape: {df.shape}  |  Columns: {list(df.columns)}")

    print_step(2, "EDA")
    print(f"     Target: No disease={( df['target']==0).sum()}  Disease={( df['target']==1).sum()}")
    print(f"     Missing values: {df.isnull().sum().sum()}")
    print(f"     Age: {df['age'].min()}–{df['age'].max()}  |  Chol: {df['chol'].min()}–{df['chol'].max()}")

    print_step(3, "Preprocessing")
    df = df.dropna().drop_duplicates()
    df['trestbps'] = df['trestbps'].clip(80, 200)
    df['chol']     = df['chol'].clip(100, 600)
    df['thalach']  = df['thalach'].clip(60, 220)
    df['oldpeak']  = df['oldpeak'].clip(0, 7)
    print(f"     After cleaning: {df.shape}")

    print_step(4, "Feature Engineering")
    FEATURES = ["age","sex","cp","trestbps","chol","fbs",
                "restecg","thalach","exang","oldpeak","slope","ca","thal"]
    X = df[FEATURES].values
    y = df["target"].values

    print_step(5, "Train/Test Split (80/20 stratified)")
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=TEST_SIZE,
                                               stratify=y, random_state=RANDOM_STATE)
    print(f"     Train: {X_tr.shape[0]}  Test: {X_te.shape[0]}")
    scaler = StandardScaler()
    scaler.fit(X_tr)

    print_step(6, "Training — GradientBoostingClassifier")
    model = GradientBoostingClassifier(n_estimators=300, learning_rate=0.08,
                                       max_depth=4, min_samples_leaf=8,
                                       subsample=0.85, max_features='sqrt',
                                       random_state=RANDOM_STATE)
    model.fit(scaler.transform(X_tr), y_tr)

    print_step(7, "Cross-Validation")
    cross_validate(model, scaler, X_tr, y_tr)

    print_step(8, "Evaluation")
    acc, auc, f1 = evaluate(model, scaler, X_te, y_te, "Heart Disease")

    fi = sorted(zip(FEATURES, model.feature_importances_), key=lambda x: -x[1])
    print("  Top Features:")
    for fn, fv in fi[:5]:
        print(f"     {fn:<12} {'█'*int(fv*40)} {fv:.4f}")

    print_step(9, "Saving")
    return save_model("heart", model, scaler, acc, auc, f1, FEATURES)


# ═══════════════════════════════════════════════════════════
# MODEL 2: DIABETES
# ═══════════════════════════════════════════════════════════
def train_diabetes():
    print_section("MODEL 2: DIABETES  (Random Forest)")

    print_step(1, "Data Collection")
    df = pd.read_csv(os.path.join(DATASET_DIR, "diabetes.csv"))
    print(f"     Shape: {df.shape}  |  Columns: {list(df.columns)}")

    print_step(2, "EDA")
    print(f"     Target: Not diabetic={( df['Outcome']==0).sum()}  Diabetic={( df['Outcome']==1).sum()}")
    print(f"     Glucose range: {df['Glucose'].min()}–{df['Glucose'].max()}")
    print(f"     BMI range: {df['BMI'].min()}–{df['BMI'].max()}")

    print_step(3, "Preprocessing — Handling zeros as missing values")
    zero_cols = ['Glucose','BloodPressure','SkinThickness','Insulin','BMI']
    df[zero_cols] = df[zero_cols].replace(0, np.nan)
    for col in zero_cols:
        df[col] = df[col].fillna(df[col].median())
    df = df.drop_duplicates()
    df['Glucose']       = df['Glucose'].clip(40, 250)
    df['BMI']           = df['BMI'].clip(10, 70)
    df['BloodPressure'] = df['BloodPressure'].clip(20, 130)
    print(f"     After preprocessing: {df.shape}")

    print_step(4, "Feature Engineering")
    FEATURES = ["Pregnancies","Glucose","BloodPressure","SkinThickness",
                "Insulin","BMI","DiabetesPedigreeFunction","Age"]
    X = df[FEATURES].values
    y = df["Outcome"].values

    print_step(5, "Train/Test Split (80/20 stratified)")
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=TEST_SIZE,
                                               stratify=y, random_state=RANDOM_STATE)
    scaler = StandardScaler()
    scaler.fit(X_tr)

    print_step(6, "Training — RandomForestClassifier")
    model = RandomForestClassifier(n_estimators=300, max_depth=10,
                                   min_samples_leaf=5, max_features='sqrt',
                                   class_weight='balanced',
                                   random_state=RANDOM_STATE, n_jobs=-1)
    model.fit(scaler.transform(X_tr), y_tr)

    print_step(7, "Cross-Validation")
    cross_validate(model, scaler, X_tr, y_tr)

    print_step(8, "Evaluation")
    acc, auc, f1 = evaluate(model, scaler, X_te, y_te, "Diabetes")

    fi = sorted(zip(FEATURES, model.feature_importances_), key=lambda x: -x[1])
    print("  Top Features:")
    for fn, fv in fi[:5]:
        print(f"     {fn:<32} {'█'*int(fv*40)} {fv:.4f}")

    print_step(9, "Saving")
    return save_model("diabetes", model, scaler, acc, auc, f1, FEATURES)


# ═══════════════════════════════════════════════════════════
# MODEL 3: PARKINSON'S DISEASE
# ═══════════════════════════════════════════════════════════
def train_parkinsons():
    print_section("MODEL 3: PARKINSON'S DISEASE  (SVM RBF)")

    print_step(1, "Data Collection")
    df = pd.read_csv(os.path.join(DATASET_DIR, "parkinsons.csv"))
    print(f"     Shape: {df.shape}  |  Features: {df.shape[1]-1} voice biomarkers")

    print_step(2, "EDA")
    print(f"     Target: Healthy={( df['status']==0).sum()}  Parkinson's={( df['status']==1).sum()}")
    print(f"     Note: Highly imbalanced dataset — SVM handles this with class_weight")

    print_step(3, "Preprocessing")
    if 'name' in df.columns:
        df = df.drop('name', axis=1)
    df = df.dropna().drop_duplicates()
    print(f"     After preprocessing: {df.shape}")

    print_step(4, "Feature Engineering")
    FEATURES = [c for c in df.columns if c != 'status']
    X = df[FEATURES].values
    y = df["status"].values
    print(f"     Total voice features: {len(FEATURES)}")

    print_step(5, "Train/Test Split (80/20 stratified)")
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=TEST_SIZE,
                                               stratify=y, random_state=RANDOM_STATE)
    scaler = StandardScaler()
    scaler.fit(X_tr)

    print_step(6, "Training — SVC (RBF kernel, C=20)")
    model = SVC(probability=True, kernel='rbf', C=20, gamma='scale',
                class_weight='balanced', random_state=RANDOM_STATE)
    model.fit(scaler.transform(X_tr), y_tr)

    print_step(7, "Cross-Validation")
    cross_validate(model, scaler, X_tr, y_tr)

    print_step(8, "Evaluation")
    acc, auc, f1 = evaluate(model, scaler, X_te, y_te, "Parkinson's")

    print_step(9, "Saving")
    return save_model("parkinsons", model, scaler, acc, auc, f1, FEATURES)


# ═══════════════════════════════════════════════════════════
# MODEL 4: CHRONIC KIDNEY DISEASE
# ═══════════════════════════════════════════════════════════
def train_kidney():
    print_section("MODEL 4: CHRONIC KIDNEY DISEASE  (Gradient Boosting)")

    print_step(1, "Data Collection")
    df = pd.read_csv(os.path.join(DATASET_DIR, "kidney.csv"))
    print(f"     Shape: {df.shape}  |  Columns: {list(df.columns)}")

    print_step(2, "EDA")
    print(f"     Target: No CKD={( df['classification']==0).sum()}  CKD={( df['classification']==1).sum()}")
    print(f"     Creatinine range: {df['sc'].min()}–{df['sc'].max()}")

    print_step(3, "Preprocessing")
    for col in ['age','bp','sg','al','su','bgr','bu','sc','hemo','pcv']:
        df[col] = pd.to_numeric(df[col], errors='coerce')
    df = df.dropna().drop_duplicates()
    df['sc']   = df['sc'].clip(0.4, 80)
    df['hemo'] = df['hemo'].clip(3.0, 18.0)
    df['bgr']  = df['bgr'].clip(50, 500)
    print(f"     After preprocessing: {df.shape}")

    print_step(4, "Feature Engineering")
    FEATURES = ['age','bp','sg','al','su','bgr','bu','sc','hemo','pcv']
    X = df[FEATURES].values
    y = df["classification"].values

    print_step(5, "Train/Test Split (80/20 stratified)")
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=TEST_SIZE,
                                               stratify=y, random_state=RANDOM_STATE)
    scaler = StandardScaler()
    scaler.fit(X_tr)

    print_step(6, "Training — GradientBoostingClassifier")
    model = GradientBoostingClassifier(n_estimators=300, learning_rate=0.09,
                                       max_depth=4, min_samples_leaf=5,
                                       subsample=0.85, random_state=RANDOM_STATE)
    model.fit(scaler.transform(X_tr), y_tr)

    print_step(7, "Cross-Validation")
    cross_validate(model, scaler, X_tr, y_tr)

    print_step(8, "Evaluation")
    acc, auc, f1 = evaluate(model, scaler, X_te, y_te, "Kidney Disease")

    fi = sorted(zip(FEATURES, model.feature_importances_), key=lambda x: -x[1])
    print("  Top Features:")
    for fn, fv in fi[:5]:
        print(f"     {fn:<12} {'█'*int(fv*40)} {fv:.4f}")

    print_step(9, "Saving")
    return save_model("kidney", model, scaler, acc, auc, f1, FEATURES)


# ═══════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════
if __name__ == "__main__":
    print("\n" + "╔" + "═"*54 + "╗")
    print("║" + "  MediSense AI — ML Training Pipeline".center(54) + "║")
    print("╚" + "═"*54 + "╝")

    results = {}
    for name, fn in [("heart", train_heart), ("diabetes", train_diabetes),
                     ("parkinsons", train_parkinsons), ("kidney", train_kidney)]:
        try:
            results[name] = fn()
        except Exception as e:
            print(f"\n  ERROR in {name}: {e}")
            import traceback; traceback.print_exc()

    print("\n" + "╔" + "═"*54 + "╗")
    print("║" + "  FINAL SUMMARY".center(54) + "║")
    print("╚" + "═"*54 + "╝")
    print(f"\n  {'Model':<20} {'Accuracy':>10} {'AUC':>8} {'F1':>8}")
    print(f"  {'─'*48}")
    for key, label in [("heart","Heart Disease"),("diabetes","Diabetes"),
                        ("parkinsons","Parkinson's"),("kidney","Kidney Disease")]:
        if key in results:
            r = results[key]
            print(f"  {label:<20} {r['accuracy']*100:>9.2f}% "
                  f"{r['auc']*100:>7.2f}% {r['f1']*100:>7.2f}%")
    print(f"\n  Models saved to: {MODEL_DIR}")
    print("  Next: python app.py\n")
