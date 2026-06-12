// src/pages/HabitsPage.jsx

import { useState, useEffect } from "react";
import { habitsApi } from "../api/api";
import HabitCard from "../components/HabitCard";
import HabitModal from "../components/HabitModal";
import CalendarView from "../components/CalendarView";

export default function HabitsPage() {
  const [habits, setHabits] = useState([]);
  const [streakMap, setStreakMap] = useState({}); // { habitId: streak }
  const [todayChecks, setTodayChecks] = useState(new Set());
  const [showModal, setShowModal] = useState(false);
  const [historyHabit, setHistoryHabit] = useState(null); // { habit, history }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const loadHabits = async () => {
    try {
      setLoading(true);
      const { data } = await habitsApi.getAll();
      setHabits(data.habits || []);

      // Load streak & today's check-in status untuk setiap habit
      const streaks = {};
      const checked = new Set();

      await Promise.all(
        (data.habits || []).map(async (h) => {
          try {
            const { data: hist } = await habitsApi.getHistory(h.habitId);
            streaks[h.habitId] = hist.currentStreak || 0;
            if (hist.checkIns?.some((c) => c.date === today)) {
              checked.add(h.habitId);
            }
          } catch {
            streaks[h.habitId] = 0;
          }
        })
      );

      setStreakMap(streaks);
      setTodayChecks(checked);
    } catch (err) {
      setError("Gagal memuat habits. Pastikan API sudah terhubung.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadHabits(); }, []);

  const handleCreate = async (formData) => {
    try {
      await habitsApi.create(formData);
      await loadHabits();
    } catch {
      setError("Gagal membuat habit");
    }
  };

  const handleCheckIn = async (habitId) => {
    try {
      const { data } = await habitsApi.checkIn(habitId);
      setTodayChecks((prev) => new Set([...prev, habitId]));
      setStreakMap((prev) => ({ ...prev, [habitId]: data.streak }));
    } catch (err) {
      const msg = err.response?.data?.error || "Check-in gagal";
      alert(msg);
    }
  };

  const handleDelete = async (habitId) => {
    if (!confirm("Hapus habit ini?")) return;
    try {
      await habitsApi.delete(habitId);
      setHabits((prev) => prev.filter((h) => h.habitId !== habitId));
    } catch {
      alert("Gagal menghapus habit");
    }
  };

  const handleViewHistory = async (habitId) => {
    try {
      const { data } = await habitsApi.getHistory(habitId);
      const habit = habits.find((h) => h.habitId === habitId);
      setHistoryHabit({ habit, history: data });
    } catch {
      alert("Gagal memuat history");
    }
  };

  const checkedCount = todayChecks.size;
  const totalHabits = habits.length;
  const progress = totalHabits > 0 ? Math.round((checkedCount / totalHabits) * 100) : 0;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>🔥 Habits</h1>
          <p>Track kebiasaan harian kamu</p>
        </div>
        <button id="add-habit-btn" className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Tambah Habit
        </button>
      </div>

      {/* Progress hari ini */}
      {totalHabits > 0 && (
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <div>
              <h4>Progress Hari Ini</h4>
              <p style={{ margin: 0, fontSize: "0.875rem" }}>
                {checkedCount}/{totalHabits} habit selesai
              </p>
            </div>
            <span className="gradient-text" style={{ fontSize: "2rem", fontWeight: 800 }}>
              {progress}%
            </span>
          </div>
          <div className="progress-bar-wrapper">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {error && (
        <div className="auth-error" style={{ marginBottom: "1rem" }}>{error}</div>
      )}

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      ) : habits.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">🎯</div>
          <h3>Belum ada habit</h3>
          <p>Mulai tambahkan habit pertama kamu untuk membangun kebiasaan positif!</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Tambah Habit Pertama
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {habits.map((habit) => (
            <HabitCard
              key={habit.habitId}
              habit={habit}
              streak={streakMap[habit.habitId] || 0}
              todayChecked={todayChecks.has(habit.habitId)}
              onCheckIn={handleCheckIn}
              onDelete={handleDelete}
              onViewHistory={handleViewHistory}
            />
          ))}
        </div>
      )}

      {showModal && (
        <HabitModal onClose={() => setShowModal(false)} onSave={handleCreate} />
      )}

      {historyHabit && (
        <CalendarView
          habitId={historyHabit.habit.habitId}
          habitName={historyHabit.habit.name}
          checkIns={historyHabit.history.checkIns || []}
          currentStreak={historyHabit.history.currentStreak || 0}
          onClose={() => setHistoryHabit(null)}
        />
      )}
    </div>
  );
}
