// src/pages/HeartPage.jsx
import { useState } from 'react';
import ResultCard from '../components/ResultCard';
import { predictHeart } from '../utils/api';
import { localPredictHeart } from '../utils/localPredict';

const FIELDS = [
  { id: 'age',      label: 'Age (years)',                    type: 'number', placeholder: '55',   min: 20, max: 90,  hint: '20 – 90 years' },
  { id: 'sex',      label: 'Sex',                            type: 'select', options: [{ v: 1, l: 'Male' }, { v: 0, l: 'Female' }] },
  { id: 'cp',       label: 'Chest Pain Type',                type: 'select', options: [{ v: 0, l: 'Typical Angina' }, { v: 1, l: 'Atypical Angina' }, { v: 2, l: 'Non-anginal Pain' }, { v: 3, l: 'Asymptomatic' }] },
  { id: 'trestbps', label: 'Resting Blood Pressure (mmHg)', type: 'number', placeholder: '130',  min: 80, max: 200, hint: 'Normal: 90–120 mmHg' },
  { id: 'chol',     label: 'Cholesterol (mg/dL)',            type: 'number', placeholder: '200',  min: 100, max: 600,hint: 'Normal: < 200 mg/dL' },
  { id: 'fbs',      label: 'Fasting Blood Sugar > 120 mg/dL', type: 'select', options: [{ v: 0, l: 'No (Normal)' }, { v: 1, l: 'Yes (Elevated)' }] },
  { id: 'restecg',  label: 'Resting ECG Results',           type: 'select', options: [{ v: 0, l: 'Normal' }, { v: 1, l: 'ST-T Wave Abnormality' }, { v: 2, l: 'Left Ventricular Hypertrophy' }] },
  { id: 'thalach',  label: 'Max Heart Rate Achieved (bpm)', type: 'number', placeholder: '150',  min: 60, max: 220, hint: 'Normal: 100–180 bpm' },
  { id: 'exang',    label: 'Exercise-Induced Angina',       type: 'select', options: [{ v: 0, l: 'No' }, { v: 1, l: 'Yes' }] },
  { id: 'oldpeak',  label: 'ST Depression (Oldpeak)',       type: 'number', placeholder: '1.5',  min: 0, max: 7, step: 0.1, hint: '0.0 – 6.2' },
  { id: 'slope',    label: 'Slope of Peak ST Segment',      type: 'select', options: [{ v: 0, l: 'Upsloping' }, { v: 1, l: 'Flat' }, { v: 2, l: 'Downsloping' }] },
  { id: 'ca',       label: 'Major Vessels (0–4)',           type: 'number', placeholder: '0',   min: 0, max: 4, hint: 'Colored by fluoroscopy' },
  { id: 'thal',     label: 'Thalassemia',                  type: 'select', options: [{ v: 1, l: 'Normal' }, { v: 2, l: 'Fixed Defect' }, { v: 3, l: 'Reversible Defect' }] },
];

const DEFAULTS = {
  age: '', sex: '1', cp: '0', trestbps: '', chol: '', fbs: '0',
  restecg: '0', thalach: '', exang: '0', oldpeak: '', slope: '0', ca: '', thal: '1',
};

export default function HeartPage() {
  const [form, setForm]     = useState(DEFAULTS);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const set = (id, val) => setForm(f => ({ ...f, [id]: val }));

  async function handleSubmit() {
    // Validate
    const numerics = ['age', 'trestbps', 'chol', 'thalach', 'oldpeak', 'ca'];
    for (const k of numerics) {
      if (form[k] === '' || isNaN(Number(form[k]))) {
        setError(`Please fill in "${FIELDS.find(f => f.id === k)?.label}".`);
        return;
      }
    }
    setError('');
    setLoading(true);
    setResult(null);

    const payload = {};
    FIELDS.forEach(f => { payload[f.id] = Number(form[f.id]); });

    try {
      const res = await predictHeart(payload);
      setResult(res);
    } catch {
      // fallback to local model
      const res = localPredictHeart(payload);
      setResult(res);
    } finally {
      setLoading(false);
      setTimeout(() => {
        document.getElementById('heart-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-tag" style={{ color: 'var(--heart)', border: '1px solid rgba(255,77,109,0.3)', background: 'rgba(255,77,109,0.07)' }}>
          ❤️ Cardiovascular Risk Assessment
        </div>
        <h2 className="page-title" style={{ background: 'linear-gradient(90deg, var(--heart), #ff85a1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Heart Disease Prediction
        </h2>
        <p className="page-subtitle">
          Enter your clinical parameters to assess cardiovascular risk using our trained Gradient Boosting model (91% accuracy).
        </p>
      </div>

      <div className="form-grid">
        {FIELDS.map(f => (
          <div key={f.id} className="field">
            <label className="field-label">{f.label}</label>
            {f.type === 'select' ? (
              <select className="field-select" value={form[f.id]} onChange={e => set(f.id, e.target.value)}>
                {f.options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
            ) : (
              <input
                className="field-input"
                type={f.type}
                placeholder={f.placeholder}
                min={f.min} max={f.max} step={f.step}
                value={form[f.id]}
                onChange={e => set(f.id, e.target.value)}
              />
            )}
            {f.hint && <span className="field-hint">{f.hint}</span>}
          </div>
        ))}
      </div>

      {error && (
        <div style={{ textAlign: 'center', color: 'var(--danger)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', marginBottom: '1rem' }}>
          ⚠️ {error}
        </div>
      )}

      <div className="submit-wrap">
        <button className="btn-predict btn-heart" onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <><div className="spinner" />&nbsp;Analyzing…</>
          ) : (
            '❤️ Analyze Heart Risk →'
          )}
        </button>
      </div>

      <div id="heart-result">
        {result && <ResultCard result={result} accentColor="var(--heart)" />}
      </div>

      <p className="disclaimer">
        ⚠️ This tool is for educational purposes only and does not constitute medical advice.
        Always consult a qualified healthcare professional for medical decisions.
      </p>
    </div>
  );
}
