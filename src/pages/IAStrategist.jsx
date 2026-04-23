import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext.jsx';
import { Brain, Loader, RefreshCw, Lightbulb, AlertTriangle, TrendingUp, Zap, Clock } from 'lucide-react';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
const CACHE_KEY = 'lifeos_ia_cache';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hora

// ---- Cache helpers ----
function saveCache(result) {
  localStorage.setItem(CACHE_KEY, JSON.stringify({ result, ts: Date.now() }));
}
function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { result, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL_MS) return null;
    return result;
  } catch { return null; }
}

// ---- Retry with exponential backoff ----
async function fetchWithRetry(url, body, retries = 3, delayMs = 1500) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) return res.json();

    if (res.status === 429) {
      if (attempt < retries) {
        const wait = delayMs * Math.pow(2, attempt); // 1.5s → 3s → 6s
        await new Promise(r => setTimeout(r, wait));
        continue;
      }
      throw new Error('RATE_LIMIT');
    }

    throw new Error(`API error ${res.status}`);
  }
}

// ---- Prompt builder ----
function buildPrompt(data) {
  const { dailyLogs, habits, workouts, studySessions, socialLogs, relapses, diaryEntries } = data;
  const last7 = dailyLogs.slice(-7);
  const avg = (arr, key) => arr.length > 0
    ? (arr.reduce((s, d) => s + (d[key] || 0), 0) / arr.length).toFixed(1) : '0';

  const totalHabits = habits.length * last7.length;
  const doneHabits = last7.reduce((s, d) => s + (d.habitsDone?.length || 0), 0);
  const consistency = totalHabits > 0 ? Math.round((doneHabits / totalHabits) * 100) : 0;
  const studyHrs = last7.reduce((s, d) => s + (d.studyHours || 0), 0).toFixed(1);
  const workoutDays = last7.filter(d => d.workouts > 0).length;
  const sugarDays = last7.filter(d => d.sugar > 0).length;
  const lastDiary = diaryEntries[0];

  return `Você é um treinador mental baseado em dados. Analise os dados e responda em JSON (sem markdown).

DADOS (7 dias):
- Disciplina média: ${avg(last7, 'discipline')}/10
- Energia média: ${avg(last7, 'energy')}/10
- Humor médio: ${avg(last7, 'humor')}/10
- Estudo: ${studyHrs}h | Treinos: ${workoutDays}/7 | Açúcar: ${sugarDays}/7 dias
- Hábitos: ${consistency}% | Interações: ${socialLogs.length} | Recaídas: ${relapses.length}
${lastDiary ? `- Último diário: avanço="${lastDiary.advance?.slice(0,80)}" falha="${lastDiary.fail?.slice(0,80)}"` : ''}

Responda SOMENTE com este JSON (sem texto fora):
{"resumo":"3 frases diretas sobre o estado atual","padroes":[{"tipo":"positivo|negativo|insight","titulo":"...","descricao":"..."},{"tipo":"...","titulo":"...","descricao":"..."},{"tipo":"...","titulo":"...","descricao":"..."}],"acoes":["ação 1","ação 2","ação 3","ação 4"],"frase_semana":"frase motivadora baseada nos dados"}`;
}

// ---- Types ----
const typeConfig = {
  positivo: { color: 'var(--success)', bg: 'rgba(0,184,148,0.08)', border: 'rgba(0,184,148,0.25)', icon: '✅' },
  negativo: { color: 'var(--danger)', bg: 'rgba(214,48,49,0.08)', border: 'rgba(214,48,49,0.25)', icon: '⚠️' },
  insight:  { color: 'var(--accent)', bg: 'rgba(108,92,231,0.08)', border: 'rgba(108,92,231,0.25)', icon: '💡' },
};

export default function IAStrategist() {
  const data = useData();
  const [result, setResult] = useState(() => loadCache());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cacheAge, setCacheAge] = useState(null);
  const [cooldown, setCooldown] = useState(0); // seconds left

  // Load cache age on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const { ts } = JSON.parse(raw);
        const mins = Math.round((Date.now() - ts) / 60000);
        setCacheAge(mins);
      }
    } catch {}
  }, [result]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const analyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const prompt = buildPrompt(data);
      const body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.6, maxOutputTokens: 800 },
      };

      const json = await fetchWithRetry(GEMINI_URL, body, 3, 1500);
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      saveCache(parsed);
      setCacheAge(0);
      setCooldown(30); // prevent spamming: 30s cooldown after success
    } catch (err) {
      if (err.message === 'RATE_LIMIT') {
        setError('Limite de requisições atingido (429). Aguardando retentativas automáticas falharam. Tente novamente em 1–2 minutos.');
        setCooldown(90);
      } else {
        setError(err.message || 'Erro ao conectar com a IA.');
        setCooldown(10);
      }
    } finally {
      setLoading(false);
    }
  };

  const canAnalyze = !loading && cooldown === 0;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🤖 IA Estrategista</h1>
        <p>Análise real dos seus dados pelo Gemini. Sem motivação vazia — apenas fatos.</p>
      </div>

      {/* Trigger card */}
      <div className="insight-card" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Brain size={22} color="var(--accent)" />
          <div>
            <div style={{ fontWeight: 700 }}>Análise com Gemini AI</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              {cacheAge !== null && result
                ? <><Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Última análise: {cacheAge === 0 ? 'agora mesmo' : `${cacheAge} min atrás`} (cache de 1h)</>
                : 'Cruza disciplina, treino, açúcar, estudo e comportamento social.'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <button className="btn btn-primary" onClick={analyze} disabled={!canAnalyze} style={{ opacity: canAnalyze ? 1 : 0.6 }}>
            {loading
              ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Analisando...</>
              : result
              ? <><RefreshCw size={16} /> Reanalisar</>
              : <><Zap size={16} /> Analisar Agora</>}
          </button>
          {cooldown > 0 && !loading && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <Clock size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
              Disponível em {cooldown}s
            </span>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 20 }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <Loader size={32} color="var(--accent)" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>Gemini está analisando seus dados...</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Retry automático em caso de 429 (até 3 tentativas)</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Frase da semana */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(108,92,231,0.15), rgba(0,206,201,0.08))',
            border: '1px solid rgba(108,92,231,0.3)', borderRadius: 'var(--radius)',
            padding: '20px 24px', fontStyle: 'italic', fontWeight: 600,
            fontSize: '1.05rem', color: 'var(--text-primary)', lineHeight: 1.6,
          }}>
            "{result.frase_semana}"
          </div>

          {/* Resumo */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <TrendingUp size={18} color="var(--accent)" />
              <span style={{ fontWeight: 700 }}>Diagnóstico da Semana</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{result.resumo}</p>
          </div>

          {/* Padrões */}
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>
              Padrões Identificados
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {result.padroes?.map((p, i) => {
                const cfg = typeConfig[p.tipo] || typeConfig.insight;
                return (
                  <div key={i} className="card" style={{ background: cfg.bg, borderColor: cfg.border }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <span style={{ fontSize: '1.1rem' }}>{cfg.icon}</span>
                      <span style={{ fontWeight: 700, color: cfg.color, fontSize: '0.95rem' }}>{p.titulo}</span>
                    </div>
                    <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>{p.descricao}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ações */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <Lightbulb size={18} color="var(--estudo)" />
              <span style={{ fontWeight: 700 }}>Ações para Esta Semana</span>
            </div>
            {result.acoes?.map((a, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: '10px 0', borderBottom: '1px solid rgba(42,42,74,0.3)',
              }}>
                <span style={{
                  minWidth: 22, height: 22, background: 'var(--accent)', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.72rem', fontWeight: 700, color: '#fff', flexShrink: 0,
                }}>{i + 1}</span>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{a}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!result && !loading && !error && (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <Brain size={40} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            Clique em <strong style={{ color: 'var(--accent)' }}>Analisar Agora</strong> para gerar sua análise semanal.<br />
            Quanto mais dados registrados, mais precisa será a análise.
          </p>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
