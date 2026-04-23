import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { Check, Plus, Trash2 } from 'lucide-react';

const PILLARS = [
  { key: 'corpo', emoji: '💪', label: 'Corpo' },
  { key: 'estudo', emoji: '📚', label: 'Estudo' },
  { key: 'social', emoji: '🤝', label: 'Social' },
  { key: 'autocontrole', emoji: '🎯', label: 'Autocontrole' },
];

export default function Metas() {
  const { goals, toggleGoal, addGoal, deleteGoal } = useData();
  const [show, setShow] = useState(false);
  const [tab, setTab] = useState('semanal');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ text: '', pillar: 'corpo', type: 'semanal' });

  const filtered = goals.filter(g => g.type === tab);
  const done = filtered.filter(g => g.done).length;
  const total = filtered.length;

  const handleSubmit = () => {
    if (!form.text.trim()) return;
    addGoal({ ...form, type: tab });
    setShow(false);
    setForm({ text: '', pillar: 'corpo', type: 'semanal' });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Metas</h1>
        <p>Objetivos semanais e mensais por pilar. Foque no que importa.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div className="tabs">
          <button className={`tab ${tab === 'semanal' ? 'active' : ''}`} onClick={() => setTab('semanal')}>Semanal</button>
          <button className={`tab ${tab === 'mensal' ? 'active' : ''}`} onClick={() => setTab('mensal')}>Mensal</button>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShow(true)}>
          <Plus size={14} /> Nova Meta
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Progresso {tab}</span>
          <span style={{ fontFamily: "'JetBrains Mono'", fontWeight: 700, color: done === total && total > 0 ? 'var(--success)' : 'var(--text-secondary)' }}>
            {done}/{total}
          </span>
        </div>
        <div className="progress-bar" style={{ marginBottom: 20 }}>
          <div className="progress-fill" style={{ width: `${total > 0 ? (done / total) * 100 : 0}%`, background: 'var(--accent)' }} />
        </div>

        {filtered.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Nenhuma meta {tab} definida. Crie uma agora.
          </p>
        )}

        {filtered.map(g => (
          <div key={g.id} style={{ display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(42,42,74,0.3)', gap: 12 }}>
            <div className={`checkbox ${g.done ? 'checked' : ''}`} onClick={() => toggleGoal(g.id)} style={{ cursor: 'pointer', flexShrink: 0 }}>
              {g.done && <Check size={14} color="#fff" />}
            </div>
            <span
              onClick={() => toggleGoal(g.id)}
              style={{ flex: 1, fontSize: '0.88rem', cursor: 'pointer', textDecoration: g.done ? 'line-through' : 'none', color: g.done ? 'var(--text-muted)' : 'var(--text-primary)' }}
            >
              {g.text}
            </span>
            <span className={`pill pill-${g.pillar}`}>
              {PILLARS.find(p => p.key === g.pillar)?.emoji} {g.pillar}
            </span>
            <button
              onClick={() => setConfirmDelete(g.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, display: 'flex', alignItems: 'center', borderRadius: 4, flexShrink: 0 }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {show && (
        <div className="modal-overlay" onClick={() => setShow(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nova Meta — {tab}</h2>
            <div className="form-group">
              <label>Descrição da meta</label>
              <input value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} placeholder="Ex: Treinar 5x na semana" autoFocus />
            </div>
            <div className="form-group">
              <label>Pilar</label>
              <div className="tag-list">
                {PILLARS.map(p => (
                  <button key={p.key} className={`tag ${form.pillar === p.key ? 'active' : ''}`} onClick={() => setForm({ ...form, pillar: p.key })}>
                    {p.emoji} {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setShow(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={!form.text.trim()}>Criar</button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 380, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="var(--danger)" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ marginBottom: 8 }}>Excluir meta?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>Esta ação não pode ser desfeita.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => { deleteGoal(confirmDelete); setConfirmDelete(null); }}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
