// src/pages/Home.jsx
import { useNavigate } from 'react-router-dom';

const CARDS = [
  { id: 'heart',      label: 'Heart Risk',   icon: '❤️',  cls: 'heart-card',      labelCls: 'heart-label',      params: '13 clinical parameters', to: '/heart' },
  { id: 'diabetes',   label: 'Diabetes',     icon: '🩸',  cls: 'diabetes-card',   labelCls: 'diabetes-label',   params: '8 PIMA parameters',      to: '/diseases?tab=diabetes' },
  { id: 'parkinsons', label: "Parkinson's",  icon: '🧠',  cls: 'parkinsons-card', labelCls: 'parkinsons-label', params: '13 voice biomarkers',    to: '/diseases?tab=parkinsons' },
  { id: 'kidney',     label: 'Kidney',       icon: '🫘',  cls: 'kidney-card',     labelCls: 'kidney-label',     params: '10 clinical parameters', to: '/diseases?tab=kidney' },
];

const STATS = [
  { value: '4',    label: 'AI Models' },
  { value: '91%+', label: 'Avg Accuracy' },
  { value: '44',   label: 'Total Parameters' },
  { value: '∞',    label: 'Predictions' },
];

export default function Home() {
  const nav = useNavigate();

  return (
    <div className="page">
      <div className="hero">
        <div className="hero-badge">
          <span className="pulse-dot" />
          AI-Powered Health Intelligence · 4 Certified ML Models
        </div>

        <h1 className="hero-title">
          Predict Health Risks<br />with <em>Clinical AI</em>
        </h1>

        <p className="hero-sub">
          Advanced machine learning models trained on clinical data to assess your
          risk for heart disease, diabetes, Parkinson's, and chronic kidney disease.
          Instant diagnosis with specialist referrals.
        </p>

        <div className="hero-cards">
          {CARDS.map(c => (
            <div
              key={c.id}
              className={`disease-hero-card ${c.cls}`}
              onClick={() => nav(c.to)}
            >
              <div className="card-icon">{c.icon}</div>
              <div className={`card-label ${c.labelCls}`}>{c.label}</div>
              <div className="card-params">{c.params}</div>
            </div>
          ))}
        </div>

        <div className="hero-stats">
          {STATS.map(s => (
            <div key={s.label} className="stat-item">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Feature badges */}
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '2rem', animation: 'fadeSlideUp 0.8s 0.5s ease both' }}>
          {['Gradient Boosting', 'Random Forest', 'SVM RBF Kernel', 'Full Diagnosis', 'Specialist Referral', 'Lifestyle Advice'].map(f => (
            <span key={f} style={{
              padding: '0.3rem 0.8rem',
              borderRadius: '999px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono)',
              color: 'var(--muted)',
            }}>{f}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
