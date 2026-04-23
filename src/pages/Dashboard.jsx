import { useData } from '../context/DataContext.jsx';
import { TrendingUp, TrendingDown, Flame, Zap, Brain, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

export default function Dashboard() {
  const { dailyLogs, habits, getWeeklyStats, getStreak, diaryEntries, getToday } = useData();
  const stats = getWeeklyStats();
  const last14 = dailyLogs.slice(-14);
  const today = dailyLogs.find(l => l.date === getToday());
  const todayDone = today?.habitsDone?.length || 0;
  const todayTotal = habits.length;

  const alerts = [];
  if (parseFloat(stats.discipline) < 6) alerts.push({ type: 'danger', text: 'Disciplina abaixo de 6. Revise sua rotina.' });
  if (parseFloat(stats.studyHours) < 15) alerts.push({ type: 'warning', text: `Apenas ${stats.studyHours}h de estudo na semana. Meta: 20h+` });
  if (stats.consistency < 60) alerts.push({ type: 'danger', text: `Consistência de hábitos em ${stats.consistency}%. Precisa melhorar.` });

  const chartData = last14.map(d => ({
    date: d.date.slice(5),
    disciplina: d.discipline,
    energia: d.energy,
    estudo: d.studyHours,
  }));

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Visão geral do seu progresso — dados reais, sem ilusão.</p>
      </div>

      {alerts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {alerts.map((a, i) => (
            <div key={i} className={`alert alert-${a.type}`}>
              <AlertTriangle size={16} /> {a.text}
            </div>
          ))}
        </div>
      )}

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <div style={{ color: 'var(--accent)', marginBottom: 8 }}><Brain size={24} /></div>
          <div className="stat-value">{stats.discipline}</div>
          <div className="stat-label">Disciplina Média</div>
          <div className={`stat-trend ${parseFloat(stats.discipline) >= 7 ? 'up' : 'down'}`}>
            {parseFloat(stats.discipline) >= 7 ? <><TrendingUp size={14} /> Bom</> : <><TrendingDown size={14} /> Baixo</>}
          </div>
        </div>
        <div className="card stat-card">
          <div style={{ color: 'var(--estudo)', marginBottom: 8 }}><Zap size={24} /></div>
          <div className="stat-value">{stats.studyHours}<span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>h</span></div>
          <div className="stat-label">Horas de Estudo</div>
          <div className="stat-trend" style={{ color: 'var(--text-secondary)' }}>últimos 7 dias</div>
        </div>
        <div className="card stat-card">
          <div style={{ color: 'var(--corpo)', marginBottom: 8 }}><Flame size={24} /></div>
          <div className="stat-value">{stats.workouts}</div>
          <div className="stat-label">Treinos na Semana</div>
        </div>
        <div className="card stat-card">
          <div style={{ color: stats.consistency >= 70 ? 'var(--success)' : 'var(--danger)', marginBottom: 8 }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-value">{stats.consistency}<span style={{ fontSize: '0.9rem' }}>%</span></div>
          <div className="stat-label">Consistência</div>
          <div className="progress-bar" style={{ marginTop: 8 }}>
            <div className="progress-fill" style={{ width: `${stats.consistency}%`, background: stats.consistency >= 70 ? 'var(--success)' : 'var(--danger)' }} />
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Evolução 14 dias</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gDisciplina" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6c5ce7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6c5ce7" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gEnergia" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00cec9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00cec9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, fontSize: 13 }} />
              <Area type="monotone" dataKey="disciplina" stroke="#6c5ce7" fill="url(#gDisciplina)" strokeWidth={2} />
              <Area type="monotone" dataKey="energia" stroke="#00cec9" fill="url(#gEnergia)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Hábitos Hoje</span>
            <span style={{ fontFamily: "'JetBrains Mono'", fontWeight: 700, color: todayDone === todayTotal ? 'var(--success)' : 'var(--text-secondary)' }}>
              {todayDone}/{todayTotal}
            </span>
          </div>
          <div className="progress-bar" style={{ marginBottom: 16 }}>
            <div className="progress-fill" style={{ width: `${todayTotal > 0 ? (todayDone / todayTotal) * 100 : 0}%`, background: 'var(--accent)' }} />
          </div>
          {habits.slice(0, 5).map(h => {
            const done = today?.habitsDone?.includes(h.id);
            return (
              <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(42,42,74,0.3)' }}>
                <span style={{ fontSize: '0.85rem', color: done ? 'var(--success)' : 'var(--text-secondary)' }}>
                  {h.emoji} {h.name}
                </span>
                <span className="streak-badge" style={{ color: 'var(--estudo)' }}>🔥 {getStreak(h.id)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><span className="card-title">Pilares</span></div>
          {[
            { name: 'Corpo', color: 'var(--corpo)', value: stats.workouts > 0 ? Math.min(100, Math.round((stats.workouts / 5) * 100)) : 0, emoji: '💪' },
            { name: 'Estudo', color: 'var(--estudo)', value: Math.min(100, Math.round((parseFloat(stats.studyHours) / 20) * 100)), emoji: '📚' },
            { name: 'Social', color: 'var(--social)', value: 65, emoji: '🤝' },
            { name: 'Autocontrole', color: 'var(--autocontrole)', value: Math.min(100, Math.round((parseFloat(stats.discipline) / 10) * 100)), emoji: '🎯' },
          ].map(p => (
            <div key={p.name} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: '0.85rem' }}>{p.emoji} {p.name}</span>
                <span style={{ fontSize: '0.85rem', fontFamily: "'JetBrains Mono'", fontWeight: 600, color: p.color }}>{p.value}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${p.value}%`, background: p.color }} />
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Último Diário</span></div>
          {diaryEntries.length > 0 ? (
            <div>
              <div className="diary-date" style={{ marginBottom: 12 }}>{diaryEntries[0].date}</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
                <strong style={{ color: 'var(--success)' }}>Avanço:</strong> {diaryEntries[0].advance}
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
                <strong style={{ color: 'var(--danger)' }}>Falha:</strong> {diaryEntries[0].fail}
              </p>
              <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                <span className="pill pill-autocontrole">Disciplina: {diaryEntries[0].discipline}/10</span>
                <span className="pill pill-corpo">Energia: {diaryEntries[0].energy}/10</span>
              </div>
            </div>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Nenhuma entrada ainda.</p>}
        </div>
      </div>
    </div>
  );
}
