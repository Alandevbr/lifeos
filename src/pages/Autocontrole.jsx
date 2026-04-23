import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { Plus, AlertTriangle, Shield, Trash2 } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

export default function Autocontrole() {
  const { relapses, addRelapse, deleteRelapse, dailyLogs } = useData();
  const [show, setShow] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ type: 'açúcar', trigger: '', notes: '' });

  const last14 = dailyLogs.slice(-14).map(d => ({ date: d.date.slice(5), disciplina: d.discipline || 0 }));
  const last7 = dailyLogs.slice(-7);
  const avgDisc = last7.length > 0
    ? (last7.reduce((s, d) => s + (d.discipline || 0), 0) / last7.length).toFixed(1)
    : '—';
  const sugarDays = last7.filter(d => d.sugar > 0).length;

  // Trigger frequency
  const triggerCount = {};
  relapses.forEach(r => { if (r.trigger) triggerCount[r.trigger] = (triggerCount[r.trigger] || 0) + 1; });
  const topTrigger = Object.entries(triggerCount).sort((a, b) => b[1] - a[1])[0];

  const handleSubmit = () => {
    addRelapse(form);
    setShow(false);
    setForm({ type: 'açúcar', trigger: '', notes: '' });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🎯 Autocontrole</h1>
        <p>Reduzir hábitos negativos — registre recaídas e identifique gatilhos.</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--autocontrole)' }}>{avgDisc}</div>
          <div className="stat-label">Disciplina Média (7d)</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: sugarDays > 3 ? 'var(--danger)' : 'var(--success)' }}>{sugarDays}</div>
          <div className="stat-label">Dias com Açúcar (7d)</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: relapses.length > 0 ? 'var(--danger)' : 'var(--success)' }}>{relapses.length}</div>
          <div className="stat-label">Recaídas Registradas</div>
        </div>
      </div>

      {topTrigger && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          <AlertTriangle size={16} />
          Gatilho mais frequente: <strong>"{topTrigger[0]}"</strong> — {topTrigger[1]}x. Antecipe e crie uma estratégia de prevenção.
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Disciplina — 14 dias</span></div>
          {last14.every(d => d.disciplina === 0)
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Sem dados de disciplina ainda.</p>
            : <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={last14}>
                  <defs>
                    <linearGradient id="gDisc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a29bfe" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#a29bfe" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, fontSize: 13 }} />
                  <Area type="monotone" dataKey="disciplina" stroke="#a29bfe" fill="url(#gDisc)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
          }
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Recaídas</span>
            <button className="btn btn-danger btn-sm" onClick={() => setShow(true)}>
              <AlertTriangle size={14} /> Registrar
            </button>
          </div>
          {relapses.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Nenhuma recaída registrada. Continue firme. 💪
            </p>
          )}
          {[...relapses].reverse().map(r => (
            <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid rgba(42,42,74,0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                    <Shield size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />{r.type}
                  </div>
                  <div className="diary-date">{r.date} · Gatilho: {r.trigger || '—'}</div>
                  {r.notes && <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.4 }}>{r.notes}</p>}
                </div>
                <button onClick={() => setConfirmDelete(r.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, display: 'flex', alignItems: 'center', borderRadius: 4, flexShrink: 0 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {show && (
        <div className="modal-overlay" onClick={() => setShow(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Registrar Recaída</h2>
            <div className="form-group">
              <label>Tipo</label>
              <div className="tag-list">
                {['açúcar', 'procrastinação', 'impulsividade', 'redes sociais', 'outro'].map(t => (
                  <button key={t} className={`tag ${form.type === t ? 'active' : ''}`} onClick={() => setForm({ ...form, type: t })}>{t}</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Gatilho (o que provocou?)</label>
              <input value={form.trigger} onChange={e => setForm({ ...form, trigger: e.target.value })} placeholder="Ex: cansaço, ansiedade, entediou, chateado..." />
            </div>
            <div className="form-group">
              <label>O que aconteceu? O que sentiu?</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Seja honesto. Isso é para você." />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setShow(false)}>Cancelar</button>
              <button className="btn btn-danger" onClick={handleSubmit}>Registrar</button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 380, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="var(--danger)" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ marginBottom: 8 }}>Excluir recaída?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>Esta ação não pode ser desfeita.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => { deleteRelapse(confirmDelete); setConfirmDelete(null); }}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
