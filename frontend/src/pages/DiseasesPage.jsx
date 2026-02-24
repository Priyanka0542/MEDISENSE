// src/pages/DiseasesPage.jsx
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ResultCard from '../components/ResultCard';
import { predictDiabetes, predictParkinsons, predictKidney } from '../utils/api';
import { localPredictDiabetes, localPredictParkinsons, localPredictKidney } from '../utils/localPredict';

// ── FIELD DEFINITIONS ─────────────────────────────────────
const DIABETES_FIELDS = [
  { id: 'pregnancies',       label: 'Pregnancies',                  type: 'number', placeholder: '2',       min: 0,  max: 20 },
  { id: 'glucose',           label: 'Glucose Level (mg/dL)',        type: 'number', placeholder: '120',     min: 40, max: 300,  hint: 'Normal: 70–100 mg/dL' },
  { id: 'blood_pressure',    label: 'Diastolic Blood Pressure',     type: 'number', placeholder: '72',      min: 20, max: 130,  hint: 'Normal: 60–80 mmHg' },
  { id: 'skin_thickness',    label: 'Skin Thickness (mm)',          type: 'number', placeholder: '25',      min: 0,  max: 100 },
  { id: 'insulin',           label: 'Insulin (μU/mL)',              type: 'number', placeholder: '85',      min: 0,  max: 900,  hint: 'Normal: 16–166 μU/mL' },
  { id: 'bmi',               label: 'BMI (kg/m²)',                  type: 'number', placeholder: '26.5',   min: 10, max: 80,   step: 0.1, hint: 'Normal: 18.5–24.9' },
  { id: 'diabetes_pedigree', label: 'Diabetes Pedigree Function',   type: 'number', placeholder: '0.35',   min: 0,  max: 3,    step: 0.001, hint: 'Family history score (0–2.5)' },
  { id: 'age',               label: 'Age (years)',                  type: 'number', placeholder: '40',      min: 10, max: 100 },
];

const PARKINSONS_FIELDS = [
  { id: 'mdvp_fo',       label: 'MDVP:Fo Hz (Avg vocal freq)',     type: 'number', placeholder: '150.0',   min: 50,  max: 300,  step: 0.001 },
  { id: 'mdvp_fhi',      label: 'MDVP:Fhi Hz (Max vocal freq)',    type: 'number', placeholder: '200.0',   min: 80,  max: 700,  step: 0.001 },
  { id: 'mdvp_flo',      label: 'MDVP:Flo Hz (Min vocal freq)',    type: 'number', placeholder: '100.0',   min: 50,  max: 250,  step: 0.001 },
  { id: 'mdvp_jitter',   label: 'MDVP:Jitter (%)',                 type: 'number', placeholder: '0.00784', min: 0,   max: 0.1,  step: 0.00001, hint: 'Normal: < 0.01' },
  { id: 'mdvp_shimmer',  label: 'MDVP:Shimmer',                    type: 'number', placeholder: '0.04',    min: 0,   max: 0.2,  step: 0.00001, hint: 'Normal: < 0.05' },
  { id: 'nhr',           label: 'NHR (Noise-to-Harmonics)',        type: 'number', placeholder: '0.02',    min: 0,   max: 0.5,  step: 0.00001 },
  { id: 'hnr',           label: 'HNR (Harmonics-to-Noise)',        type: 'number', placeholder: '22.0',    min: 5,   max: 40,   step: 0.001 },
  { id: 'rpde',          label: 'RPDE (Recurrence Period)',        type: 'number', placeholder: '0.45',    min: 0,   max: 1,    step: 0.000001 },
  { id: 'dfa',           label: 'DFA (Fractal Scaling)',           type: 'number', placeholder: '0.70',    min: 0,   max: 1,    step: 0.000001 },
  { id: 'spread1',       label: 'Spread1 (Nonlinear dynamics)',    type: 'number', placeholder: '-5.0',    min: -10, max: 0,    step: 0.000001 },
  { id: 'spread2',       label: 'Spread2 (Nonlinear dynamics)',    type: 'number', placeholder: '0.2',     min: 0,   max: 0.5,  step: 0.000001 },
  { id: 'd2',            label: 'D2 (Correlation Dimension)',      type: 'number', placeholder: '2.5',     min: 1,   max: 5,    step: 0.000001 },
  { id: 'ppe',           label: 'PPE (Pitch Period Entropy)',      type: 'number', placeholder: '0.2',     min: 0,   max: 0.7,  step: 0.000001 },
];

const KIDNEY_FIELDS = [
  { id: 'age',  label: 'Age (years)',                    type: 'number', placeholder: '50',    min: 2,   max: 90 },
  { id: 'bp',   label: 'Blood Pressure (mmHg)',          type: 'number', placeholder: '80',    min: 40,  max: 200 },
  { id: 'sg',   label: 'Specific Gravity',               type: 'number', placeholder: '1.020', min: 1.005, max: 1.030, step: 0.001, hint: 'Normal: 1.010–1.025' },
  { id: 'al',   label: 'Albumin (0–5)',                  type: 'number', placeholder: '1',     min: 0,   max: 5 },
  { id: 'su',   label: 'Sugar (0–5)',                    type: 'number', placeholder: '0',     min: 0,   max: 5 },
  { id: 'bgr',  label: 'Blood Glucose Random (mg/dL)',   type: 'number', placeholder: '120',   min: 50,  max: 500 },
  { id: 'bu',   label: 'Blood Urea (mg/dL)',             type: 'number', placeholder: '40',    min: 1,   max: 400, hint: 'Normal: 7–25 mg/dL' },
  { id: 'sc',   label: 'Serum Creatinine (mg/dL)',       type: 'number', placeholder: '1.2',   min: 0.4, max: 80,  step: 0.1, hint: 'Normal: 0.6–1.2 mg/dL' },
  { id: 'hemo', label: 'Hemoglobin (g/dL)',              type: 'number', placeholder: '13.5',  min: 3,   max: 18,  step: 0.1, hint: 'Normal: 12–17 g/dL' },
  { id: 'pcv',  label: 'Packed Cell Volume (%)',         type: 'number', placeholder: '40',    min: 9,   max: 55 },
];

const TABS = [
  { id: 'diabetes',   label: 'Diabetes',      icon: '🩸', color: 'var(--diabetes)',   cls: 'tab-diabetes',   fields: DIABETES_FIELDS,   apiFn: predictDiabetes,   localFn: localPredictDiabetes,   btnCls: 'btn-diabetes',   accent: 'var(--diabetes)' },
  { id: 'parkinsons', label: "Parkinson's",   icon: '🧠', color: 'var(--parkinsons)', cls: 'tab-parkinsons', fields: PARKINSONS_FIELDS, apiFn: predictParkinsons, localFn: localPredictParkinsons, btnCls: 'btn-parkinsons', accent: 'var(--parkinsons)' },
  { id: 'kidney',     label: 'Kidney Disease',icon: '🫘', color: 'var(--kidney)',     cls: 'tab-kidney',     fields: KIDNEY_FIELDS,     apiFn: predictKidney,     localFn: localPredictKidney,     btnCls: 'btn-kidney',     accent: 'var(--kidney)' },
];

function mkDefaults(fields) {
  return Object.fromEntries(fields.map(f => [f.id, '']));
}

function DiseaseForm({ tab, form, setForm, onSubmit, loading }) {
  const set = (id, val) => setForm(f => ({ ...f, [id]: val }));
  return (
    <div>
      <div className="form-grid">
        {tab.fields.map(f => (
          <div key={f.id} className="field">
            <label className="field-label">{f.label}</label>
            <input
              className="field-input"
              type={f.type}
              placeholder={f.placeholder}
              min={f.min} max={f.max} step={f.step || 'any'}
              value={form[f.id] ?? ''}
              onChange={e => set(f.id, e.target.value)}
            />
            {f.hint && <span className="field-hint">{f.hint}</span>}
          </div>
        ))}
      </div>
      <div className="submit-wrap">
        <button className={`btn-predict ${tab.btnCls}`} onClick={onSubmit} disabled={loading}>
          {loading ? <><div className="spinner" />&nbsp;Analyzing…</> : `${tab.icon} Analyze ${tab.label} Risk →`}
        </button>
      </div>
    </div>
  );
}

export default function DiseasesPage() {
  const [searchParams] = useSearchParams();
  const initTab = searchParams.get('tab') || 'diabetes';
  const [activeTab, setActiveTab] = useState(initTab);
  const [forms, setForms] = useState(() =>
    Object.fromEntries(TABS.map(t => [t.id, mkDefaults(t.fields)]))
  );
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t);
  }, [searchParams]);

  const currentTab = TABS.find(t => t.id === activeTab);

  async function handleSubmit(tabId) {
    const tab = TABS.find(t => t.id === tabId);
    const form = forms[tabId];

    // Validate non-empty
    const empty = tab.fields.find(f => form[f.id] === '' || form[f.id] === undefined);
    if (empty) {
      setErrors(e => ({ ...e, [tabId]: `Please fill in "${empty.label}".` }));
      return;
    }
    setErrors(e => ({ ...e, [tabId]: '' }));
    setLoading(l => ({ ...l, [tabId]: true }));
    setResults(r => ({ ...r, [tabId]: null }));

    const payload = {};
    tab.fields.forEach(f => { payload[f.id] = Number(form[f.id]); });

    try {
      const res = await tab.apiFn(payload);
      setResults(r => ({ ...r, [tabId]: res }));
    } catch {
      const res = tab.localFn(payload);
      setResults(r => ({ ...r, [tabId]: res }));
    } finally {
      setLoading(l => ({ ...l, [tabId]: false }));
      setTimeout(() => {
        document.getElementById(`result-${tabId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    }
  }

  const tagColors = { diabetes: { c: 'var(--diabetes)', border: 'rgba(245,158,11,0.3)', bg: 'rgba(245,158,11,0.07)' }, parkinsons: { c: 'var(--parkinsons)', border: 'rgba(16,185,129,0.3)', bg: 'rgba(16,185,129,0.07)' }, kidney: { c: 'var(--kidney)', border: 'rgba(6,182,212,0.3)', bg: 'rgba(6,182,212,0.07)' } };
  const tc = tagColors[activeTab];

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-tag" style={{ color: 'var(--accent2)', border: '1px solid rgba(168,85,247,0.3)', background: 'rgba(168,85,247,0.07)' }}>
          🧬 Multi-Disease Intelligence Hub
        </div>
        <h2 className="page-title" style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Disease Prediction Hub
        </h2>
        <p className="page-subtitle">
          Select a disease, enter clinical parameters, and receive an AI-powered risk assessment with full diagnosis report.
        </p>
      </div>

      {/* Tabs */}
      <div className="disease-tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`disease-tab ${t.cls} ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Page sub-header */}
      <div className="page-header" style={{ paddingTop: '0.5rem', paddingBottom: '1.5rem' }}>
        <div className="page-tag" style={{ color: tc.c, border: `1px solid ${tc.border}`, background: tc.bg }}>
          {currentTab.icon} {currentTab.label} Risk Predictor · {currentTab.fields.length} Parameters
        </div>
      </div>

      {/* Form */}
      <DiseaseForm
        tab={currentTab}
        form={forms[activeTab]}
        setForm={vals => setForms(f => ({ ...f, [activeTab]: typeof vals === 'function' ? vals(f[activeTab]) : vals }))}
        onSubmit={() => handleSubmit(activeTab)}
        loading={!!loading[activeTab]}
      />

      {errors[activeTab] && (
        <div style={{ textAlign: 'center', color: 'var(--danger)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', marginBottom: '1rem' }}>
          ⚠️ {errors[activeTab]}
        </div>
      )}

      <div id={`result-${activeTab}`}>
        {results[activeTab] && <ResultCard result={results[activeTab]} accentColor={currentTab.accent} />}
      </div>

      <p className="disclaimer">
        ⚠️ This tool is for educational purposes only and does not constitute medical advice.
        Always consult a qualified healthcare professional for medical decisions.
      </p>
    </div>
  );
}
