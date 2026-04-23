import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { Plus, MessageCircle, Trash2 } from 'lucide-react';

export default function Social() {
  const { socialLogs, addSocialLog, deleteSocialLog } = useData();
  const [show, setShow] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ description: '', comfort: 5, initiative: 'eu', type: 'presencial' });

  const avgComfort = socialLogs.length > 0
    ? (socialLogs.reduce((s, l) => s + (l.comfort || 0), 0) / socialLogs.length).toFixed(1)
    : '—';
  const myInitiative = socialLogs.filter(l => l.initiative === 'eu').length;
  const thisWeek = socialLogs.filter(l => {
    const d = new Date(l.date);
    const now = new Date();
    const diff = (now - d) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  }).length;

  const handleSubmit = () => {
    if (!form.description.trim()) return;
    addSocialLog(form);
    setShow(false);
    setForm({ description: '', comfort: 5, initiative: 'eu', type: 'presencial' });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🤝 Social</h1>
        <p>Desenvolver habilidades sociais com dados reais.</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--social)' }}>{socialLogs.length}</div>
          <div className="stat-label">Interações Total</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--social)' }}>{avgComfort}</div>
          <div className="stat-label">Conforto Médio</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--social)' }}>{thisWeek}</div>
          <div className="stat-label">Esta Semana</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Registro de Interações</span>
          <button className="btn btn-primary btn-sm" onClick={() => setShow(true)}><Plus size={14} /> Nova</button>
        </div>

        {socialLogs.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '8px 0' }}>
            Nenhuma interação registrada. Registre sua primeira conversa!
          </p>
        )}

        {[...socialLogs].reverse().map(l => (
          <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(42,42,74,0.3)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                <MessageCircle size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                {l.description}
              </div>
              <div className="diary-date">
                {l.date} · {l.type} · {l.initiative === 'eu' ? '🙋 Eu iniciei' : '👤 Outro iniciou'}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="pill pill-social">Conforto: {l.comfort}/10</span>
              <button onClick={() => setConfirmDelete(l.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, display: 'flex', alignItems: 'center', borderRadius: 4 }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {show && (
        <div className="modal-overlay" onClick={() => setShow(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Registrar Interação</h2>
            <div className="form-group">
              <label>Descrição</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Ex: Conversei com desconhecido no café..." autoFocus />
            </div>
            <div className="form-group">
              <label>Tipo</label>
              <div className="tag-list">
                {['presencial', 'online', 'telefone', 'grupo'].map(t => (
                  <button key={t} className={`tag ${form.type === t ? 'active' : ''}`} onClick={() => setForm({ ...form, type: t })}>{t}</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Quem iniciou?</label>
              <div className="tag-list">
                <button className={`tag ${form.initiative === 'eu' ? 'active' : ''}`} onClick={() => setForm({ ...form, initiative: 'eu' })}>🙋 Eu iniciei</button>
                <button className={`tag ${form.initiative === 'outro' ? 'active' : ''}`} onClick={() => setForm({ ...form, initiative: 'outro' })}>👤 Outro iniciou</button>
              </div>
            </div>
            <div className="form-group">
              <label>Nível de conforto (0–10)</label>
              <div className="slider-container">
                <input type="range" min="0" max="10" value={form.comfort} onChange={e => setForm({ ...form, comfort: +e.target.value })} />
                <span className="slider-value" style={{ color: 'var(--social)' }}>{form.comfort}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setShow(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={!form.description.trim()}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 380, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="var(--danger)" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ marginBottom: 8 }}>Excluir interação?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>Esta ação não pode ser desfeita.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => { deleteSocialLog(confirmDelete); setConfirmDelete(null); }}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
