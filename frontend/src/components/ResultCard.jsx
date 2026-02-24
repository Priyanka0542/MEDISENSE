// src/components/ResultCard.jsx
import { useEffect, useRef } from 'react';

function GaugeSVG({ pct, color }) {
  const totalArc = 251.2; // circumference of r=40 half circle
  const fill = (pct / 100) * totalArc;

  const rad = ((pct / 100) * 180 - 180) * Math.PI / 180;
  const cx = 100, cy = 100, r = 80;
  const nx = cx + r * Math.cos(rad);
  const ny = cy + r * Math.sin(rad);

  return (
    <svg width="220" height="120" viewBox="0 0 200 110">
      <defs>
        <linearGradient id="gGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#22c55e" />
          <stop offset="50%"  stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
      </defs>
      {/* Track */}
      <path d="M 20 100 A 80 80 0 0 1 180 100"
        fill="none" stroke="rgba(255,255,255,0.07)"
        strokeWidth="14" strokeLinecap="round" />
      {/* Fill */}
      <path d="M 20 100 A 80 80 0 0 1 180 100"
        fill="none" stroke="url(#gGrad)"
        strokeWidth="14" strokeLinecap="round"
        strokeDasharray={`${fill} ${totalArc}`} />
      {/* Needle */}
      <line x1={cx} y1={cy} x2={nx} y2={ny}
        stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5" fill={color} />
      {/* Labels */}
      <text x="10"  y="114" fill="rgba(255,255,255,0.28)" fontSize="8.5" fontFamily="Space Mono">0%</text>
      <text x="166" y="114" fill="rgba(255,255,255,0.28)" fontSize="8.5" fontFamily="Space Mono">100%</text>
    </svg>
  );
}

export default function ResultCard({ result, accentColor }) {
  const accFillRef = useRef(null);
  const { prediction, probability, risk_level, risk_color, urgency, model_accuracy, model_auc, diagnosis, _local } = result;

  const meta = {
    Low:      { bg: 'rgba(34,197,94,0.09)',  border: 'rgba(34,197,94,0.25)' },
    Moderate: { bg: 'rgba(245,158,11,0.09)', border: 'rgba(245,158,11,0.25)' },
    High:     { bg: 'rgba(239,68,68,0.09)',  border: 'rgba(239,68,68,0.25)' },
  }[risk_level] || { bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)' };

  useEffect(() => {
    const t = setTimeout(() => {
      if (accFillRef.current) accFillRef.current.style.width = `${model_accuracy}%`;
    }, 120);
    return () => clearTimeout(t);
  }, [model_accuracy]);

  return (
    <div className="result-wrapper">
      <div className="result-card">
        {/* Header */}
        <div className="result-head">
          <div className="result-head-title">
            Analysis Complete · {diagnosis.specialist} Report
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {_local && (
              <div style={{ fontSize: '0.68rem', color: 'var(--warn)', fontFamily: 'var(--font-mono)', opacity: 0.8 }}>
                ⚡ Local Mode
              </div>
            )}
            <div className="risk-pill"
              style={{ background: meta.bg, border: `1px solid ${meta.border}`, color: risk_color }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: risk_color, display: 'inline-block' }} />
              {risk_level} Risk
            </div>
          </div>
        </div>

        <div className="result-body">
          {/* Accuracy bar */}
          <div className="acc-bar-wrap">
            <span className="acc-label">Model Accuracy</span>
            <div className="acc-track">
              <div className="acc-fill" ref={accFillRef} style={{ width: '0%' }} />
            </div>
            <span className="acc-value">{model_accuracy}%</span>
          </div>

          {/* Gauge */}
          <div className="gauge-section">
            <GaugeSVG pct={probability} color={risk_color} />
            <div className="gauge-pct" style={{ color: risk_color }}>{probability}%</div>
            <div className="gauge-label-sub">
              Risk Probability · {prediction ? 'Positive Indicators' : 'Negative Indicators'}
            </div>
          </div>

          {/* Summary */}
          <div className="summary-box" style={{ background: meta.bg, border: `1px solid ${meta.border}` }}>
            <strong style={{ color: risk_color }}>{diagnosis.summary}</strong>
            <span>Based on the clinical parameters provided, our model has generated the above assessment.</span>
          </div>

          {/* Diagnosis grid */}
          <div className="diag-grid">
            <div className="diag-box">
              <h4>⚠️ Risk Factors Identified</h4>
              {diagnosis.risk_factors.map((f, i) => (
                <div key={i} className="diag-item">
                  <div className="diag-dot" style={{ background: risk_color }} />
                  <span>{f}</span>
                </div>
              ))}
            </div>
            <div className="diag-box">
              <h4>✅ Recommendations</h4>
              {diagnosis.recommendations.map((r, i) => (
                <div key={i} className="diag-item">
                  <div className="diag-dot" style={{ background: 'var(--accent)' }} />
                  <span>{r}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Lifestyle */}
          {diagnosis.lifestyle?.length > 0 && (
            <div className="diag-box" style={{ marginBottom: '1.1rem' }}>
              <h4>🌿 Lifestyle Modifications</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.2rem' }}>
                {diagnosis.lifestyle.map((l, i) => (
                  <span key={i} className="test-tag" style={{ background: 'rgba(16,185,129,0.07)', borderColor: 'rgba(16,185,129,0.2)', color: '#10b981' }}>
                    {l}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Recommended tests */}
          {diagnosis.tests?.length > 0 && (
            <div style={{ marginBottom: '1.4rem' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--muted)', marginBottom: '0.6rem' }}>
                🔬 Recommended Diagnostic Tests
              </div>
              <div className="tests-strip">
                {diagnosis.tests.map((t, i) => <span key={i} className="test-tag">{t}</span>)}
              </div>
            </div>
          )}

          {/* Specialist */}
          <div className="specialist-strip">
            <div className="specialist-icon">🏥</div>
            <div className="specialist-info">
              <strong>Consult a {diagnosis.specialist}</strong>
              <span>Recommended specialist for this condition — schedule at earliest convenience</span>
            </div>
            <div className={`urgency-pill ${diagnosis.urgency || urgency}`}>
              {diagnosis.urgency || urgency}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
