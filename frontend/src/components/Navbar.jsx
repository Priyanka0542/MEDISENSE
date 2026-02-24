// src/components/Navbar.jsx
import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { checkHealth } from '../utils/api';

export default function Navbar() {
  const { pathname } = useLocation();
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    checkHealth()
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'));
  }, []);

  return (
    <nav className="nav">
      <Link to="/" className="nav-logo">MediSense <span>AI</span></Link>

      <div className="nav-links">
        <Link to="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
          <span>🏠</span><span>Home</span>
        </Link>
        <Link to="/heart" className={`nav-link ${pathname === '/heart' ? 'active' : ''}`}>
          <span>❤️</span><span>Heart Risk</span>
        </Link>
        <Link to="/diseases" className={`nav-link ${pathname === '/diseases' ? 'active' : ''}`}>
          <span>🧬</span><span>Disease Predict</span>
        </Link>

        <div className={`api-status ${apiStatus}`} title={apiStatus === 'online' ? 'Flask API Connected' : apiStatus === 'offline' ? 'Using local model (start backend for ML predictions)' : 'Checking API...'}>
          <div className="status-dot" />
          {apiStatus === 'online' ? 'API Live' : apiStatus === 'offline' ? 'Local Mode' : 'Checking…'}
        </div>
      </div>
    </nav>
  );
}
