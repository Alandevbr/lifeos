import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { Plus, Clock, CheckCircle, Trash2 } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

const SUBJECTS = ['Direito Constitucional', 'Direito Administrativo', 'Português', 'Raciocínio Lógico', 'Informática', 'Direito Penal', 'Atualidades', 'Outro'];

export default function Estudo() {
  const { studySessions, addStudySession, deleteStudySession, dailyLogs } = useData();
  const [show, setShow] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ subject: '', hours: 2, questions: 0, score: 0 });

  const last14 = dailyLogs.slice(-14).map(d => ({ date: d.date.slice(5), horas: d.studyHours || 0 }));
  const totalHours = studySessions.reduce((s, ss) => s + (ss.hours || 0), 0);
  const totalQuestions = studySessions.reduce((s, ss) => s + (ss.questions || 0), 0);
  const avgScore = studySessions.length > 0
    ? (studySessions.reduce((s, ss) => s + (ss.score || 0), 0) / studySessions.length).toFixed(0)
    : '—';

  // Por disciplina
  const bySubject = {};
  studySessions.forEach(s => {
    if (!bySubject[s.subject]) bySubject[s.subject] = { hours: 0, questions: 0, count: 0 };
    bySubject[s.subject].hours += s.hours || 0;
    bySubject[s.subject].questions += s.questions || 0;
    bySubject[s.subject].count += 1;
  });

  const handleSubmit = () => {
    if (!form.subject.trim()) return;
    addStudySession(form);
    setShow(false);
    setForm({ subject: '', hours: 2, questions: 0, score: 0 });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📚 Estudo</h1>
        <p>Evolução acadêmica — horas reais, questões e desempenho por disciplina.</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--estudo)' }}>{totalHours.toFixed(1)}<span style={{ fontSize: '0.9rem' }}>h</span></div>
          <div className="stat-label">Horas Totais</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--estudo)' }}>{totalQuestions}</div>
          <div className="stat-label">Questões Resolvidas</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--estudo)' }}>{avgScore}{avgScore !== '—' && '%'}</div>
          <div className="stat-label">Aproveitamento Médio</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Horas de Estudo — 14 dias</span></div>
          {last14.every(d => d.horas === 0)
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Sem dados de horas diárias ainda. Registre sessões para ver o gráfico.</p>
            : <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={last14}>
                  <defs>
                    <linearGradient id="gEstudo" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fdcb6e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#fdcb6e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, fontSize: 13 }} />
                  <Area type="monotone" dataKey="horas" stroke="#fdcb6e" fill="url(#gEstudo)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
          }
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Por Disciplina</span>
          </div>
          {Object.keys(bySubject).length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Nenhuma sessão ainda.</p>
            : Object.entries(bySubject).map(([subj, data]) => (
              <div key={subj} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{subj}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--estudo)', fontFamily: "'JetBrains Mono'" }}>{data.hours.toFixed(1)}h</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(100, (data.hours / Math.max(...Object.values(bySubject).map(d => d.hours))) * 100)}%`, background: 'var(--estudo)' }} />
                </div>
              </div>
            ))
          }
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Sessões Recentes</span>
          <button className="btn btn-primary btn-sm" onClick={() => setShow(true)}><Plus size={14} /> Nova Sessão</button>
        </div>
        {studySessions.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Nenhuma sessão registrada. Registre sua primeira sessão!</p>
        )}
        {[...studySessions].reverse().map(s => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(42,42,74,0.3)' }}>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{s.subject}</div>
              <div className="diary-date"><Clock size={11} style={{ verticalAlign: 'middle' }} /> {s.hours}h · {s.questions} questões · {s.date}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="pill pill-estudo"><CheckCircle size={12} /> {s.score}%</span>
              <button onClick={() => setConfirmDelete(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, display: 'flex', alignItems: 'center', borderRadius: 4 }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {show && (
        <div className="modal-overlay" onClick={() => setShow(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nova Sessão de Estudo</h2>
            <div className="form-group">
              <label>Disciplina</label>
              <div className="tag-list" style={{ flexWrap: 'wrap' }}>
                {SUBJECTS.map(s => <button key={s} className={`tag ${form.subject === s ? 'active' : ''}`} onClick={() => setForm({ ...form, subject: s })}>{s}</button>)}
              </div>
              <input style={{ marginTop: 10 }} value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="Ou digite outra..." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Horas estudadas</label>
                <input type="number" min="0.5" step="0.5" value={form.hours} onChange={e => setForm({ ...form, hours: +e.target.value })} />
              </div>
              <div className="form-group">
                <label>Questões resolvidas</label>
                <input type="number" min="0" value={form.questions} onChange={e => setForm({ ...form, questions: +e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Aproveitamento nas questões (%)</label>
              <div className="slider-container">
                <input type="range" min="0" max="100" step="5" value={form.score} onChange={e => setForm({ ...form, score: +e.target.value })} />
                <span className="slider-value" style={{ color: 'var(--estudo)' }}>{form.score}%</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setShow(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={!form.subject.trim()}>Salvar</button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" style={{ maxWidth: 380, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <Trash2 size={32} color="var(--danger)" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ marginBottom: 8 }}>Excluir sessão?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>Esta ação não pode ser desfeita.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => { deleteStudySession(confirmDelete); setConfirmDelete(null); }}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
