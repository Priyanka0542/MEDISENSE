// src/utils/api.js — Axios calls to Flask backend

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

async function post(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function checkHealth() {
  const res = await fetch(`${BASE_URL}/api/health`);
  if (!res.ok) throw new Error('API unavailable');
  return res.json();
}

export async function predictHeart(data) {
  return post('/api/predict/heart', data);
}

export async function predictDiabetes(data) {
  return post('/api/predict/diabetes', data);
}

export async function predictParkinsons(data) {
  return post('/api/predict/parkinsons', data);
}

export async function predictKidney(data) {
  return post('/api/predict/kidney', data);
}
