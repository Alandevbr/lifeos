import { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, Dumbbell, BookOpen, Users, Shield, CalendarCheck, Target, BookHeart, Brain, BarChart3, Menu, X } from 'lucide-react';
import Dashboard from './pages/Dashboard.jsx';
import Corpo from './pages/Corpo.jsx';
import Estudo from './pages/Estudo.jsx';
import Social from './pages/Social.jsx';
import Autocontrole from './pages/Autocontrole.jsx';
import Habitos from './pages/Habitos.jsx';
import Metas from './pages/Metas.jsx';
import Diario from './pages/Diario.jsx';
import IAStrategist from './pages/IAStrategist.jsx';
import Relatorios from './pages/Relatorios.jsx';

const navItems = [
  { section: 'Principal' },
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/habitos', icon: CalendarCheck, label: 'Hábitos' },
  { to: '/metas', icon: Target, label: 'Metas' },
  { to: '/diario', icon: BookHeart, label: 'Diário' },
  { section: 'Pilares' },
  { to: '/corpo', icon: Dumbbell, label: 'Corpo' },
  { to: '/estudo', icon: BookOpen, label: 'Estudo' },
  { to: '/social', icon: Users, label: 'Social' },
  { to: '/autocontrole', icon: Shield, label: 'Autocontrole' },
  { section: 'Análise' },
  { to: '/ia', icon: Brain, label: 'IA Estrategista' },
  { to: '/relatorios', icon: BarChart3, label: 'Relatórios' },
];

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="app-layout">
      <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">⚡ LifeOS</div>
        {navItems.map((item, i) =>
          item.section ? <div key={i} className="sidebar-section">{item.section}</div> :
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
            <item.icon size={18} /> {item.label}
          </NavLink>
        )}
      </nav>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/corpo" element={<Corpo />} />
          <Route path="/estudo" element={<Estudo />} />
          <Route path="/social" element={<Social />} />
          <Route path="/autocontrole" element={<Autocontrole />} />
          <Route path="/habitos" element={<Habitos />} />
          <Route path="/metas" element={<Metas />} />
          <Route path="/diario" element={<Diario />} />
          <Route path="/ia" element={<IAStrategist />} />
          <Route path="/relatorios" element={<Relatorios />} />
        </Routes>
      </main>
    </div>
  );
}
