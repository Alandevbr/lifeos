import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../utils/supabase.js';

const DataContext = createContext();
export const useData = () => useContext(DataContext);

const STORAGE_KEY = 'lifeos_data';

const defaultHabits = [
  { id: 'h1', name: 'Treino', pillar: 'corpo', emoji: '💪' },
  { id: 'h2', name: 'Leitura 30min', pillar: 'estudo', emoji: '📖' },
  { id: 'h3', name: 'Sem açúcar', pillar: 'autocontrole', emoji: '🚫' },
  { id: 'h4', name: 'Iniciar conversa', pillar: 'social', emoji: '💬' },
  { id: 'h5', name: 'Meditação', pillar: 'autocontrole', emoji: '🧘' },
  { id: 'h6', name: 'Estudar 4h+', pillar: 'estudo', emoji: '📚' },
  { id: 'h7', name: 'Dormir antes 23h', pillar: 'corpo', emoji: '😴' },
];

const defaultGoals = [
  { id: 'g1', text: 'Treinar 5x na semana', pillar: 'corpo', type: 'semanal', done: false },
  { id: 'g2', text: 'Estudar 30h no mês', pillar: 'estudo', type: 'mensal', done: false },
  { id: 'g3', text: 'Zero recaídas açúcar', pillar: 'autocontrole', type: 'semanal', done: false },
  { id: 'g4', text: '3 interações novas', pillar: 'social', type: 'semanal', done: false },
];

function getToday() { return new Date().toISOString().split('T')[0]; }

function getLocalState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) { /* ignore */ }
  return null;
}

function getDefaultState() {
  return {
    habits: defaultHabits,
    goals: defaultGoals,
    dailyLogs: [],
    diaryEntries: [],
    workouts: [],
    studySessions: [],
    socialLogs: [],
    relapses: [],
  };
}

// ---- Supabase helpers ----

async function fetchAllFromSupabase() {
  try {
    const [habits, goals, dailyLogs, workouts, studySessions, socialLogs, relapses, diaryEntries] = await Promise.all([
      supabase.from('habits').select('*').order('created_at'),
      supabase.from('goals').select('*').order('created_at'),
      supabase.from('daily_logs').select('*').order('date'),
      supabase.from('workouts').select('*').order('date', { ascending: false }),
      supabase.from('study_sessions').select('*').order('date', { ascending: false }),
      supabase.from('social_logs').select('*').order('date', { ascending: false }),
      supabase.from('relapses').select('*').order('date', { ascending: false }),
      supabase.from('diary_entries').select('*').order('date', { ascending: false }),
    ]);

    // Map snake_case from DB to camelCase used in app
    const mapDailyLog = (d) => ({
      date: d.date,
      discipline: d.discipline,
      energy: d.energy,
      humor: d.humor,
      studyHours: d.study_hours,
      workouts: d.workouts,
      sugar: d.sugar,
      socialScore: d.social_score,
      habitsDone: d.habits_done || [],
    });

    const hasData = [habits, goals, dailyLogs, workouts, studySessions, socialLogs, relapses, diaryEntries]
      .some(r => r.data && r.data.length > 0);

    if (!hasData) return null;

    return {
      habits: habits.data?.map(h => ({ id: h.id, name: h.name, pillar: h.pillar, emoji: h.emoji })) || [],
      goals: goals.data?.map(g => ({ id: g.id, text: g.text, pillar: g.pillar, type: g.type, done: g.done })) || [],
      dailyLogs: dailyLogs.data?.map(mapDailyLog) || [],
      workouts: workouts.data?.map(w => ({ id: w.id, date: w.date, type: w.type, duration: w.duration, energy: w.energy })) || [],
      studySessions: studySessions.data?.map(s => ({ id: s.id, date: s.date, subject: s.subject, hours: s.hours, questions: s.questions, score: s.score })) || [],
      socialLogs: socialLogs.data?.map(s => ({ id: s.id, date: s.date, description: s.description, comfort: s.comfort, initiative: s.initiative, type: s.type })) || [],
      relapses: relapses.data?.map(r => ({ id: r.id, date: r.date, type: r.type, trigger: r.trigger, notes: r.notes })) || [],
      diaryEntries: diaryEntries.data?.map(e => ({ id: e.id, date: e.date, advance: e.advance, fail: e.fail, social: e.social, discipline: e.discipline, humor: e.humor, energy: e.energy })) || [],
    };
  } catch (err) {
    console.error('Supabase fetch error:', err);
    return null;
  }
}

// ---- Provider ----

export function DataProvider({ children }) {
  const [data, setData] = useState(() => getLocalState() || getDefaultState());
  const [loaded, setLoaded] = useState(false);

  // On mount: try to load from Supabase first
  useEffect(() => {
    fetchAllFromSupabase().then(remote => {
      if (remote) {
        setData(remote);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
      }
      setLoaded(true);
    });
  }, []);

  // Save to localStorage on every change
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, loaded]);

  // ---- Supabase write helpers ----

  const sbInsert = useCallback(async (table, row) => {
    const { error } = await supabase.from(table).insert(row);
    if (error) console.error(`Insert ${table} error:`, error.message);
  }, []);

  const sbUpsert = useCallback(async (table, row) => {
    const { error } = await supabase.from(table).upsert(row);
    if (error) console.error(`Upsert ${table} error:`, error.message);
  }, []);

  const sbUpdate = useCallback(async (table, id, updates) => {
    const { error } = await supabase.from(table).update(updates).eq('id', id);
    if (error) console.error(`Update ${table} error:`, error.message);
  }, []);

  const sbDelete = useCallback(async (table, id) => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) console.error(`Delete ${table} error:`, error.message);
  }, []);

  // ---- Actions ----

  const addDailyLog = (log) => {
    const entry = { date: getToday(), ...log };
    setData(prev => ({ ...prev, dailyLogs: [...prev.dailyLogs, entry] }));
    sbInsert('daily_logs', {
      date: entry.date, discipline: entry.discipline, energy: entry.energy,
      humor: entry.humor, study_hours: entry.studyHours, workouts: entry.workouts,
      sugar: entry.sugar, social_score: entry.socialScore, habits_done: entry.habitsDone || [],
    });
  };

  const toggleHabit = (habitId) => {
    const today = getToday();
    setData(prev => {
      const logs = [...prev.dailyLogs];
      let todayLog = logs.find(l => l.date === today);
      if (!todayLog) {
        todayLog = { date: today, habitsDone: [], discipline: 5, energy: 5, humor: 5, studyHours: 0, workouts: 0, sugar: 0, socialScore: 5 };
        logs.push(todayLog);
      } else {
        const idx = logs.indexOf(todayLog);
        todayLog = { ...todayLog };
        logs[idx] = todayLog;
      }
      const done = todayLog.habitsDone || [];
      todayLog.habitsDone = done.includes(habitId) ? done.filter(id => id !== habitId) : [...done, habitId];

      // Sync habits_done to Supabase
      sbUpsert('daily_logs', {
        date: todayLog.date, discipline: todayLog.discipline, energy: todayLog.energy,
        humor: todayLog.humor, study_hours: todayLog.studyHours, workouts: todayLog.workouts,
        sugar: todayLog.sugar, social_score: todayLog.socialScore, habits_done: todayLog.habitsDone,
      });

      return { ...prev, dailyLogs: logs };
    });
  };

  const addDiaryEntry = (entry) => {
    const id = 'de' + Date.now();
    const full = { id, date: getToday(), ...entry };
    setData(prev => ({ ...prev, diaryEntries: [full, ...prev.diaryEntries] }));
    sbInsert('diary_entries', { id, date: full.date, advance: full.advance, fail: full.fail, social: full.social, discipline: full.discipline, humor: full.humor, energy: full.energy });
  };

  const addWorkout = (w) => {
    const id = 'w' + Date.now();
    const full = { id, date: getToday(), ...w };
    setData(prev => ({ ...prev, workouts: [...prev.workouts, full] }));
    sbInsert('workouts', { id, date: full.date, type: full.type, duration: full.duration, energy: full.energy });
  };

  const addStudySession = (s) => {
    const id = 's' + Date.now();
    const full = { id, date: getToday(), ...s };
    setData(prev => ({ ...prev, studySessions: [...prev.studySessions, full] }));
    sbInsert('study_sessions', { id, date: full.date, subject: full.subject, hours: full.hours, questions: full.questions, score: full.score });
  };

  const addSocialLog = (s) => {
    const id = 'sl' + Date.now();
    const full = { id, date: getToday(), ...s };
    setData(prev => ({ ...prev, socialLogs: [...prev.socialLogs, full] }));
    sbInsert('social_logs', { id, date: full.date, description: full.description, comfort: full.comfort, initiative: full.initiative, type: full.type });
  };

  const addRelapse = (r) => {
    const id = 'r' + Date.now();
    const full = { id, date: getToday(), ...r };
    setData(prev => ({ ...prev, relapses: [...prev.relapses, full] }));
    sbInsert('relapses', { id, date: full.date, type: full.type, trigger: full.trigger, notes: full.notes });
  };

  const toggleGoal = (goalId) => {
    setData(prev => {
      const goals = prev.goals.map(g => g.id === goalId ? { ...g, done: !g.done } : g);
      const goal = goals.find(g => g.id === goalId);
      if (goal) sbUpdate('goals', goalId, { done: goal.done });
      return { ...prev, goals };
    });
  };

  const addGoal = (g) => {
    const id = 'g' + Date.now();
    const full = { id, done: false, ...g };
    setData(prev => ({ ...prev, goals: [...prev.goals, full] }));
    sbInsert('goals', { id, text: full.text, pillar: full.pillar, type: full.type, done: false });
  };

  const addHabit = (h) => {
    const id = 'h' + Date.now();
    const full = { id, ...h };
    setData(prev => ({ ...prev, habits: [...prev.habits, full] }));
    sbInsert('habits', { id, name: full.name, pillar: full.pillar, emoji: full.emoji });
  };

  const deleteHabit = (id) => {
    setData(prev => ({ ...prev, habits: prev.habits.filter(h => h.id !== id) }));
    sbDelete('habits', id);
  };

  const deleteGoal = (id) => {
    setData(prev => ({ ...prev, goals: prev.goals.filter(g => g.id !== id) }));
    sbDelete('goals', id);
  };

  const deleteWorkout = (id) => {
    setData(prev => ({ ...prev, workouts: prev.workouts.filter(w => w.id !== id) }));
    sbDelete('workouts', id);
  };

  const deleteStudySession = (id) => {
    setData(prev => ({ ...prev, studySessions: prev.studySessions.filter(s => s.id !== id) }));
    sbDelete('study_sessions', id);
  };

  const deleteSocialLog = (id) => {
    setData(prev => ({ ...prev, socialLogs: prev.socialLogs.filter(s => s.id !== id) }));
    sbDelete('social_logs', id);
  };

  const deleteRelapse = (id) => {
    setData(prev => ({ ...prev, relapses: prev.relapses.filter(r => r.id !== id) }));
    sbDelete('relapses', id);
  };

  const deleteDiaryEntry = (id) => {
    setData(prev => ({ ...prev, diaryEntries: prev.diaryEntries.filter(e => e.id !== id) }));
    sbDelete('diary_entries', id);
  };

  const resetData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setData(getDefaultState());
  };

  const getStreak = (habitId) => {
    let streak = 0;
    const sorted = [...data.dailyLogs].sort((a, b) => b.date.localeCompare(a.date));
    for (const log of sorted) {
      if (log.habitsDone?.includes(habitId)) streak++;
      else break;
    }
    return streak;
  };

  const getWeeklyStats = () => {
    const last7 = data.dailyLogs.slice(-7);
    if (last7.length === 0) return { discipline: 0, energy: 0, studyHours: 0, workouts: 0, consistency: 0 };
    const avg = (arr, key) => arr.reduce((s, d) => s + (d[key] || 0), 0) / arr.length;
    const totalHabits = data.habits.length * last7.length;
    const doneHabits = last7.reduce((s, d) => s + (d.habitsDone?.length || 0), 0);
    return {
      discipline: avg(last7, 'discipline').toFixed(1),
      energy: avg(last7, 'energy').toFixed(1),
      studyHours: last7.reduce((s, d) => s + (d.studyHours || 0), 0).toFixed(1),
      workouts: last7.reduce((s, d) => s + (d.workouts || 0), 0),
      consistency: totalHabits > 0 ? Math.round((doneHabits / totalHabits) * 100) : 0,
    };
  };

  return (
    <DataContext.Provider value={{
      ...data,
      addDailyLog, toggleHabit,
      addDiaryEntry, deleteDiaryEntry,
      addWorkout, deleteWorkout,
      addStudySession, deleteStudySession,
      addSocialLog, deleteSocialLog,
      addRelapse, deleteRelapse,
      toggleGoal, addGoal, deleteGoal,
      addHabit, deleteHabit,
      resetData, getStreak, getWeeklyStats, getToday,
    }}>
      {children}
    </DataContext.Provider>
  );
}
