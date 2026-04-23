import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { Dumbbell, Plus, Flame, Trash2 } from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

const TYPES = ['Academia', 'Boxe', 'Futevôlei', 'Corrida', 'Funcional', 'Natação', 'Outro'];

export default function Corpo() {
  const { workouts, addWorkout, deleteWorkout, dailyLogs } = useData();
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ type: 'Academia', duration: 60, energy: 7, notes: '' });
  const [confirmDelete, setConfirmDelete] = useState(null);

  const last7 = dailyLogs.slice(-7).map(d => ({ date: d.date.slice(5), energia: d.energy }));
  const totalDuration = workouts.reduce((s, w) => s + (w.duration || 0), 0);
  const avgEnergy = workouts.length > 0 ? (workouts.reduce((s, w) => s + (w.energy || 0), 0) / workouts.length).toFixed(1) : '—';

  const handleSubmit = () => {
    if (!form.type) return;
    addWorkout(form);
    setShow(false);
    setForm({ type: 'Academia', duration: 60, energy: 7, notes: '' });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>💪 Corpo</h1>
        <p>Monitorar saúde física, energia e frequência de treinos.</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--corpo)' }}>{workouts.length}</div>
          <div className="stat-label">Treinos Total</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--corpo)' }}>
            {totalDuration >= 60 ? `${(totalDuration / 60).toFixed(0)}` : totalDuration}
            <span style={{ fontSize: '0.9rem' }}>{totalDuration >= 60 ? 'h' : 'min'}</span>
          </div>
          <div className="stat-label">Tempo Total</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--corpo)' }}>{avgEnergy}</div>
          <div className="stat-label">Energia Média</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Energia — últimos 7 dias</span></div>
          {last7.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Sem dados ainda.</p>
            : <ResponsiveContainer width="100%" height={200}>
                <BarChart data={last7}>
                  <XAxis dataKey="date" tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, fontSize: 13 }} />
                  <Bar dataKey="energia" fill="#00cec9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
          }
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Registros</span>
            <button className="btn btn-primary btn-sm" onClick={() => setShow(true)}><Plus size={14} /> Registrar</button>
          </div>
          {workouts.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Nenhum treino registrado.</p>
          )}
          {[...workouts].reverse().slice(0, 8).map(w => (
            <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(42,42,74,0.3)' }}>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                  <Dumbbell size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />{w.type}
                </div>
                <div className="diary-date">{w.date} · {w.duration}min {w.notes && `· ${w.notes}`}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="pill pill-corpo"><Flame size={12} /> {w.energy}/10</span>
                <button onClick={() => setConfirmDelete(w.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, display: 'flex', alignItems: 'center', borderRadius: 4 }}>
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
            <h2>Registrar Treino</h2>
            <div className="form-group">
              <label>Tipo</label>
              <div className="tag-list">
                {TYPES.map(t => <button key={t} className={`tag ${form.type === t ? 'active' : ''}`} onClick={() => setForm({ ...form, type: t })}>{t}</button>)}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Duração (min)</label>
                <input type="number" min="1" value={form.duration} onChange={e => setForm({ ...form, duration: +e.target.value })} />
              </div>
              <div className="form-group">
                <label>Energia pós-treino (0–10)</label>
                <div className="slider-container">
                  <input type="range" min="0" max="10" value={form.energy} onChange={e => setForm({ ...form, energy: +e.target.value })} />
                  <span className="slider-value" style={{ color: 'var(--corpo)' }}>{form.energy}</span>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label>Observações (opcional)</label>
              <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Ex: PR no supino, sentiu leve dor..." />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setShow(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSubmit}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 380, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="var(--danger)" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ marginBottom: 8 }}>Excluir treino?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>Esta ação não pode ser desfeita.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => { deleteWorkout(confirmDelete); setConfirmDelete(null); }}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
