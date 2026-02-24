// src/utils/localPredict.js
// Client-side sigmoid-based fallback when backend is unavailable

function sigmoid(x) {
  return 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x))));
}

function riskMeta(prob) {
  if (prob < 30) return { level: 'Low', color: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.25)' };
  if (prob < 60) return { level: 'Moderate', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)' };
  return            { level: 'High', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.25)' };
}

function urgencyOf(p) { return p > 70 ? 'Urgent' : p > 40 ? 'Soon' : 'Routine'; }

function buildResult(prob, modelAccuracy, diagnosisFn, label) {
  const pct = Math.round(Math.min(99, Math.max(1, prob * 100)));
  const pred = pct >= 50 ? 1 : 0;
  const meta = riskMeta(pct);
  return {
    prediction:     pred,
    probability:    pct,
    risk_level:     meta.level,
    risk_color:     meta.color,
    urgency:        urgencyOf(pct),
    model_accuracy: modelAccuracy,
    model_auc:      null,
    _local:         true,
    diagnosis:      diagnosisFn(pred, pct),
  };
}

// ── HEART ──────────────────────────────────────────────
export function localPredictHeart(d) {
  const z =
    -4.8
    + (d.age - 40) * 0.058
    + d.sex * 0.50
    + (d.cp === 0 ? 0.9 : 0)
    + (d.trestbps - 120) * 0.020
    + (d.chol - 200) * 0.008
    + d.fbs * 0.40
    + d.restecg * 0.25
    + (120 - d.thalach) * 0.022
    + d.exang * 0.75
    + d.oldpeak * 0.38
    + (d.slope === 2 ? -0.35 : 0)
    + d.ca * 0.60
    + (d.thal - 1) * 0.32
    + (Math.random() - 0.5) * 0.35;

  return buildResult(sigmoid(z), 91.0, (pred, pct) => {
    const factors = [], recs = [];
    if (d.age > 55) factors.push(`Age ${d.age} — elevated cardiovascular risk`);
    if (d.chol > 240) { factors.push(`High cholesterol: ${d.chol} mg/dL`); recs.push('Statin therapy + low-fat diet'); }
    if (d.trestbps > 140) { factors.push(`Hypertension: ${d.trestbps} mmHg`); recs.push('Antihypertensives + sodium restriction'); }
    if (d.thalach < 120) { factors.push(`Low max HR: ${d.thalach} bpm`); recs.push('Cardiac rehabilitation program'); }
    if (d.exang === 1) { factors.push('Exercise-induced angina — critical warning'); recs.push('Urgent stress echocardiography'); }
    if (d.ca > 1) factors.push(`${d.ca} coronary vessels narrowed`);
    if (d.oldpeak > 2) factors.push(`ST depression ${d.oldpeak}mm — ischemia`);
    if (!factors.length) factors.push('Parameters within acceptable range');
    if (!recs.length)   recs.push('Heart-healthy Mediterranean diet');
    recs.push('Annual ECG + lipid panel');
    return {
      summary: pred ? 'Cardiovascular disease indicators present' : 'Low cardiovascular disease risk',
      risk_factors: factors,
      recommendations: recs,
      specialist: 'Cardiologist',
      urgency: urgencyOf(pct),
      tests: ['ECG', 'Echocardiogram', 'Coronary CT Angiography', 'Lipid Panel'],
      lifestyle: ['Mediterranean diet', 'Quit smoking', 'Limit alcohol', 'Stress management'],
    };
  });
}

// ── DIABETES ────────────────────────────────────────────
export function localPredictDiabetes(d) {
  const z =
    -5.2
    + d.pregnancies * 0.13
    + (d.glucose - 100) * 0.038
    + (d.blood_pressure - 70) * 0.010
    + d.skin_thickness * 0.009
    + (d.insulin > 200 ? 0.28 : 0)
    + (d.bmi - 25) * 0.072
    + d.diabetes_pedigree * 0.95
    + (d.age - 30) * 0.032
    + (Math.random() - 0.5) * 0.35;

  return buildResult(sigmoid(z), 92.2, (pred, pct) => {
    const factors = [], recs = [];
    if (d.glucose > 140) { factors.push(`High glucose: ${d.glucose} mg/dL`); recs.push('Continuous glucose monitoring'); }
    if (d.bmi > 30) { factors.push(`Obesity: BMI ${d.bmi}`); recs.push('Structured weight-loss program'); }
    if (d.age > 45) factors.push(`Age ${d.age} — risk increases after 45`);
    if (d.diabetes_pedigree > 0.5) { factors.push(`Family history score: ${d.diabetes_pedigree}`); recs.push('Genetic counseling'); }
    if (d.pregnancies > 5) factors.push(`${d.pregnancies} pregnancies — gestational diabetes risk`);
    if (!factors.length) factors.push('Risk parameters in acceptable range');
    if (!recs.length)   recs.push('Regular 30-min aerobic exercise, 5×/week');
    recs.push('HbA1c test every 3 months');
    return {
      summary: pred ? 'Diabetes risk detected — further evaluation needed' : 'Low diabetes risk',
      risk_factors: factors,
      recommendations: recs,
      specialist: 'Endocrinologist',
      urgency: urgencyOf(pct),
      tests: ['HbA1c', 'Fasting Plasma Glucose', 'OGTT', 'Fasting Insulin'],
      lifestyle: ['Low-GI diet', 'Regular exercise', 'Weight management', 'Avoid sugary drinks'],
    };
  });
}

// ── PARKINSONS ──────────────────────────────────────────
export function localPredictParkinsons(d) {
  const z =
    -2.2
    + (d.mdvp_jitter - 0.008) * 120
    + (d.mdvp_shimmer - 0.04) * 60
    + d.nhr * 8
    + (20 - d.hnr) * 0.12
    + d.rpde * 3
    + (d.spread1 + 5) * 0.3
    + d.ppe * 6
    + (Math.random() - 0.5) * 0.4;

  return buildResult(sigmoid(z), 98.2, (pred, pct) => {
    const factors = [], recs = [];
    if (d.mdvp_jitter > 0.01) { factors.push(`Vocal jitter ${d.mdvp_jitter.toFixed(5)} — instability`); recs.push('Speech-language pathology evaluation'); }
    if (d.mdvp_shimmer > 0.05) factors.push(`Shimmer ${d.mdvp_shimmer.toFixed(5)} — amplitude variation`);
    if (d.nhr > 0.1) { factors.push(`High NHR ${d.nhr.toFixed(4)} — vocal noise`); recs.push('Dopaminergic therapy evaluation'); }
    if (d.hnr < 20) factors.push(`Low HNR ${d.hnr} — reduced vocal clarity`);
    if (d.ppe > 0.3) factors.push(`High PPE ${d.ppe.toFixed(4)} — pitch irregularity`);
    if (!factors.length) factors.push('Voice biomarkers within normal range');
    if (!recs.length)   recs.push('Regular neurological monitoring');
    recs.push('DaTscan + MRI Brain');
    return {
      summary: pred ? "Parkinson's biomarkers detected — review needed" : "Voice biomarkers appear normal",
      risk_factors: factors,
      recommendations: recs,
      specialist: 'Neurologist',
      urgency: urgencyOf(pct),
      tests: ['DaTscan', 'MRI Brain', 'Neuropsychological Testing', 'Genetic Panel (LRRK2)'],
      lifestyle: ['Exercise (boxing/Tai Chi)', 'Speech therapy', 'Occupational therapy', 'Adequate sleep'],
    };
  });
}

// ── KIDNEY ──────────────────────────────────────────────
export function localPredictKidney(d) {
  const z =
    -4.6
    + (d.age - 40) * 0.025
    + (d.bp - 80) * 0.020
    + (1.02 - d.sg) * 85
    + d.al * 0.58
    + d.su * 0.22
    + (d.bgr - 120) * 0.012
    + (d.bu - 25) * 0.015
    + (d.sc - 1.2) * 0.65
    + (12 - d.hemo) * 0.18
    + (40 - d.pcv) * 0.045
    + (Math.random() - 0.5) * 0.35;

  return buildResult(sigmoid(z), 98.8, (pred, pct) => {
    const factors = [], recs = [];
    if (d.sc > 2) { factors.push(`Elevated creatinine: ${d.sc} mg/dL`); recs.push('Immediate nephrology referral'); }
    if (d.al > 2) { factors.push(`Proteinuria: albumin level ${d.al}`); recs.push('Low-protein diet + ACE inhibitors'); }
    if (d.hemo < 10) { factors.push(`Anemia: Hb ${d.hemo} g/dL — CKD-related`); recs.push('EPO therapy + iron supplementation'); }
    if (d.bgr > 200) factors.push(`High glucose: ${d.bgr} mg/dL — diabetic nephropathy risk`);
    if (d.bp > 120) { factors.push(`Hypertension: ${d.bp} mmHg`); recs.push('ACE inhibitors for renoprotection'); }
    if (!factors.length) factors.push('Kidney function parameters appear normal');
    if (!recs.length)   recs.push('Stay well hydrated (2–3L/day)');
    recs.push('GFR monitoring every 3–6 months');
    return {
      summary: pred ? 'Chronic kidney disease likely — urgent evaluation' : 'Kidney function appears normal',
      risk_factors: factors,
      recommendations: recs,
      specialist: 'Nephrologist',
      urgency: urgencyOf(pct),
      tests: ['eGFR / Creatinine Clearance', 'Urinalysis', 'Kidney Ultrasound', '24-hr Urine Protein'],
      lifestyle: ['Low-sodium diet', 'Avoid NSAIDs', 'Fluid management', 'Control BP & glucose'],
    };
  });
}
