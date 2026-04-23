import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { Plus, BookHeart, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export default function Diario() {
  const { diaryEntries, addDiaryEntry, deleteDiaryEntry } = useData();
  const [show, setShow] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [form, setForm] = useState({ advance: '', fail: '', social: '', discipline: 5, humor: 5, energy: 5 });

  const handleSubmit = () => {
    addDiaryEntry(form);
    setShow(false);
    setForm({ advance: '', fail: '', social: '', discipline: 5, humor: 5, energy: 5 });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Diário Inteligente</h1>
        <p>Reflexão diária — sem enganar a si mesmo.</p>
      </div>

      <button className="btn btn-primary" onClick={() => setShow(true)} style={{ marginBottom: 24 }}>
        <Plus size={16} /> Nova Entrada
      </button>

      {diaryEntries.length === 0 && (
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Nenhuma entrada ainda. Registre sua primeira reflexão do dia.
          </p>
        </div>
      )}

      {diaryEntries.map(e => {
        const isOpen = expanded === e.id;
        return (
          <div key={e.id} className="card fade-in" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setExpanded(isOpen ? null : e.id)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BookHeart size={16} color="var(--accent)" />
                <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{e.date}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className="pill pill-autocontrole" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>D:{e.discipline}</span>
                  <span className="pill pill-estudo" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>H:{e.humor}</span>
                  <span className="pill pill-corpo" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>E:{e.energy}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button onClick={(ev) => { ev.stopPropagation(); setConfirmDelete(e.id); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, display: 'flex', alignItems: 'center', borderRadius: 4 }}>
                  <Trash2 size={14} />
                </button>
                {isOpen ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
              </div>
            </div>

            {isOpen && (
              <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
                {e.advance && (
                  <div>
                    <strong style={{ color: 'var(--success)', fontSize: '0.8rem' }}>✅ Avanços</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.6 }}>{e.advance}</p>
                  </div>
                )}
                {e.fail && (
                  <div>
                    <strong style={{ color: 'var(--danger)', fontSize: '0.8rem' }}>❌ Falhas</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.6 }}>{e.fail}</p>
                  </div>
                )}
                {e.social && (
                  <div>
                    <strong style={{ color: 'var(--social)', fontSize: '0.8rem' }}>🤝 Social</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.6 }}>{e.social}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {show && (
        <div className="modal-overlay" onClick={() => setShow(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nova Entrada do Diário</h2>
            <div className="form-group">
              <label>✅ O que fiz para avançar hoje?</label>
              <textarea value={form.advance} onChange={e => setForm({ ...form, advance: e.target.value })} placeholder="Seja específico. O que fez de concreto?" />
            </div>
            <div className="form-group">
              <label>❌ Onde falhei e por quê?</label>
              <textarea value={form.fail} onChange={e => setForm({ ...form, fail: e.target.value })} placeholder="Não minimize. Qual foi a causa real?" />
            </div>
            <div className="form-group">
              <label>🤝 Como foi meu comportamento social?</label>
              <textarea value={form.social} onChange={e => setForm({ ...form, social: e.target.value })} placeholder="Iniciou conversas? Evitou situações? Reagiu bem?" />
            </div>
            <div className="form-group">
              <label>🎯 Disciplina — {form.discipline}/10</label>
              <div className="slider-container">
                <input type="range" min="0" max="10" value={form.discipline} onChange={e => setForm({ ...form, discipline: +e.target.value })} />
                <span className="slider-value" style={{ color: 'var(--autocontrole)' }}>{form.discipline}</span>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>😊 Humor — {form.humor}/10</label>
                <div className="slider-container">
                  <input type="range" min="0" max="10" value={form.humor} onChange={e => setForm({ ...form, humor: +e.target.value })} />
                  <span className="slider-value" style={{ color: 'var(--estudo)' }}>{form.humor}</span>
                </div>
              </div>
              <div className="form-group">
                <label>⚡ Energia — {form.energy}/10</label>
                <div className="slider-container">
                  <input type="range" min="0" max="10" value={form.energy} onChange={e => setForm({ ...form, energy: +e.target.value })} />
                  <span className="slider-value" style={{ color: 'var(--corpo)' }}>{form.energy}</span>
                </div>
              </div>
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
            <h2 style={{ marginBottom: 8 }}>Excluir entrada?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>Esta ação não pode ser desfeita.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => { deleteDiaryEntry(confirmDelete); setConfirmDelete(null); }}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
