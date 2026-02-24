// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import OrbCanvas from './components/OrbCanvas';
import Navbar    from './components/Navbar';
import Home      from './pages/Home';
import HeartPage from './pages/HeartPage';
import DiseasesPage from './pages/DiseasesPage';

export default function App() {
  return (
    <BrowserRouter>
      <OrbCanvas />
      <div className="app-shell">
        <Navbar />
        <Routes>
          <Route path="/"        element={<Home />} />
          <Route path="/heart"   element={<HeartPage />} />
          <Route path="/diseases" element={<DiseasesPage />} />
          <Route path="*"        element={<Home />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
