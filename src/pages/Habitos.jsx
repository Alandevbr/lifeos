import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { Check, Flame, Plus, Trash2, X } from 'lucide-react';

const EMOJIS = ['💪','📖','🚫','💬','🧘','📚','😴','🏃','🥗','💧','🎯','🧠','✍️','🎵','🌿'];
const PILLARS = [
  { key: 'corpo', label: '💪 Corpo', color: 'var(--corpo)' },
  { key: 'estudo', label: '📚 Estudo', color: 'var(--estudo)' },
  { key: 'social', label: '🤝 Social', color: 'var(--social)' },
  { key: 'autocontrole', label: '🎯 Autocontrole', color: 'var(--autocontrole)' },
];

export default function Habitos() {
  const { habits, dailyLogs, toggleHabit, getStreak, getToday, addHabit, deleteHabit } = useData();
  const today = dailyLogs.find(l => l.date === getToday());
  const todayDone = today?.habitsDone || [];

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', pillar: 'corpo', emoji: '✅' });
  const [confirmDelete, setConfirmDelete] = useState(null);

  const heatmapData = [];
  for (let i = 59; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const log = dailyLogs.find(l => l.date === key);
    const count = log?.habitsDone?.length || 0;
    const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : count <= 5 ? 3 : 4;
    heatmapData.push({ date: key, level });
  }

  const handleAdd = () => {
    if (!form.name.trim()) return;
    addHabit(form);
    setForm({ name: '', pillar: 'corpo', emoji: '✅' });
    setShowAdd(false);
  };

  const handleDelete = (id) => {
    deleteHabit(id);
    setConfirmDelete(null);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Hábitos</h1>
        <p>Check diário, streaks e consistência. Sem desculpas.</p>
      </div>

      {/* Heatmap */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <span className="card-title">Heatmap de Consistência — 60 dias</span>
        </div>
        <div className="heatmap">
          {heatmapData.map((d, i) => (
            <div key={i} className={`heatmap-cell level-${d.level}`} title={d.date} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          <span>Menos</span>
          {[0,1,2,3,4].map(l => <div key={l} className={`heatmap-cell level-${l}`} />)}
          <span>Mais</span>
        </div>
      </div>

      {/* Check de hoje + gerenciar */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Check de Hoje</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontFamily: "'JetBrains Mono'", fontWeight: 700, color: 'var(--accent)' }}>
              {todayDone.length}/{habits.length}
            </span>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
              <Plus size={14} /> Novo Hábito
            </button>
          </div>
        </div>

        {habits.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '8px 0' }}>
            Nenhum hábito cadastrado. Clique em "Novo Hábito" para começar.
          </p>
        )}

        {PILLARS.map(pg => {
          const pillarHabits = habits.filter(h => h.pillar === pg.key);
          if (pillarHabits.length === 0) return null;
          return (
            <div key={pg.key} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: pg.color, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '1px' }}>
                {pg.label}
              </div>
              {pillarHabits.map(h => {
                const done = todayDone.includes(h.id);
                const streak = getStreak(h.id);
                return (
                  <div key={h.id} className="checkbox-row" style={{ paddingRight: 4 }}>
                    <div className={`checkbox ${done ? 'checked' : ''}`} onClick={() => toggleHabit(h.id)}>
                      {done && <Check size={14} color="#fff" />}
                    </div>
                    <span
                      className={`checkbox-label ${done ? 'done' : ''}`}
                      style={{ flex: 1, cursor: 'pointer' }}
                      onClick={() => toggleHabit(h.id)}
                    >
                      {h.emoji} {h.name}
                    </span>
                    {streak > 0 && (
                      <span className="streak-badge" style={{ marginRight: 12 }}>
                        <Flame size={14} color="#fdcb6e" /> {streak}
                      </span>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmDelete(h.id); }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, borderRadius: 4, display: 'flex', alignItems: 'center' }}
                      title="Excluir hábito"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Modal: Adicionar hábito */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Novo Hábito</h2>
            <div className="form-group">
              <label>Nome do hábito</label>
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Meditação 10min"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Pilar</label>
              <div className="tag-list">
                {PILLARS.map(p => (
                  <button key={p.key} className={`tag ${form.pillar === p.key ? 'active' : ''}`} onClick={() => setForm({ ...form, pillar: p.key })}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Emoji</label>
              <div className="tag-list" style={{ flexWrap: 'wrap' }}>
                {EMOJIS.map(e => (
                  <button key={e} className={`tag ${form.emoji === e ? 'active' : ''}`} onClick={() => setForm({ ...form, emoji: e })} style={{ fontSize: '1.1rem', padding: '6px 10px' }}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleAdd} disabled={!form.name.trim()}>Criar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirmar exclusão */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 380, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="var(--danger)" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ marginBottom: 8 }}>Excluir hábito?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>
              Esta ação não pode ser desfeita. O histórico de streaks também será perdido.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete)}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
