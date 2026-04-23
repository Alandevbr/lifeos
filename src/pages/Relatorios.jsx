import { useData } from '../context/DataContext.jsx';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

export default function Relatorios() {
  const { dailyLogs, habits, studySessions, workouts, socialLogs, relapses } = useData();
  const last7 = dailyLogs.slice(-7);
  const last30 = dailyLogs.slice(-30);

  const avg = (arr, key) => arr.length > 0 ? (arr.reduce((s, d) => s + (d[key] || 0), 0) / arr.length).toFixed(1) : '0';
  const totalHabits7 = habits.length * last7.length;
  const doneHabits7 = last7.reduce((s, d) => s + (d.habitsDone?.length || 0), 0);
  const consistency7 = totalHabits7 > 0 ? Math.round((doneHabits7 / totalHabits7) * 100) : 0;

  const studyHrs7 = last7.reduce((s, d) => s + (d.studyHours || 0), 0).toFixed(1);
  const workouts7 = last7.reduce((s, d) => s + (d.workouts || 0), 0);
  const sugar7 = last7.filter(d => d.sugar > 0).length;

  const chartData = last7.map(d => ({ date: d.date.slice(5), disciplina: d.discipline, energia: d.energy, estudo: d.studyHours }));

  const radarData = [
    { subject: 'Disciplina', value: parseFloat(avg(last7, 'discipline')), max: 10 },
    { subject: 'Energia', value: parseFloat(avg(last7, 'energy')), max: 10 },
    { subject: 'Estudo', value: Math.min(10, parseFloat(studyHrs7) / 2), max: 10 },
    { subject: 'Treino', value: Math.min(10, workouts7 * 2), max: 10 },
    { subject: 'Social', value: parseFloat(avg(last7, 'socialScore')), max: 10 },
    { subject: 'Hábitos', value: consistency7 / 10, max: 10 },
  ];

  const patterns = [];
  if (parseFloat(avg(last7, 'discipline')) < 6) patterns.push('⚠️ Disciplina consistentemente baixa. Priorize rotina fixa.');
  if (sugar7 > 3) patterns.push('🍬 Açúcar em mais da metade dos dias. Impacto direto na energia.');
  if (consistency7 < 50) patterns.push('📉 Menos de 50% dos hábitos cumpridos. Reduza a quantidade e foque nos essenciais.');
  if (workouts7 < 3) patterns.push('💪 Menos de 3 treinos na semana. Corpo parado = mente estagnada.');
  if (parseFloat(studyHrs7) > 20) patterns.push('📚 Excelente volume de estudo! Mantenha a qualidade com revisões espaçadas.');
  if (patterns.length === 0) patterns.push('✅ Sem padrões negativos identificados. Mantenha a consistência.');

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📊 Relatório Semanal</h1>
        <p>Resumo objetivo dos últimos 7 dias. Dados, não opiniões.</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          { label: 'Disciplina Média', value: avg(last7, 'discipline'), color: 'var(--autocontrole)' },
          { label: 'Horas de Estudo', value: studyHrs7 + 'h', color: 'var(--estudo)' },
          { label: 'Consistência', value: consistency7 + '%', color: consistency7 >= 70 ? 'var(--success)' : 'var(--danger)' },
          { label: 'Treinos', value: workouts7, color: 'var(--corpo)' },
        ].map((s, i) => (
          <div key={i} className="card stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Performance Semanal</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <XAxis dataKey="date" tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: '#555577', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, fontSize: 13 }} />
              <Bar dataKey="disciplina" fill="#a29bfe" radius={[4, 4, 0, 0]} />
              <Bar dataKey="energia" fill="#00cec9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Radar de Pilares</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#2a2a4a" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#8888aa', fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
              <Radar dataKey="value" stroke="#6c5ce7" fill="#6c5ce7" fillOpacity={0.25} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Padrões e Recomendações</span></div>
        {patterns.map((p, i) => (
          <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid rgba(42,42,74,0.3)', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {p}
          </div>
        ))}
      </div>
    </div>
  );
}
