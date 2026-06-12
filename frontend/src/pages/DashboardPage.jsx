// src/pages/DashboardPage.jsx
// Homepage dengan ringkasan semua fitur

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { habitsApi, tasksApi } from "../api/api";
import StreakBadge from "../components/StreakBadge";
import { format } from "date-fns";
import { id } from "date-fns/locale";

export default function DashboardPage() {
  const { userInfo } = useAuth();
  const navigate = useNavigate();
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const [stats, setStats] = useState({
    totalHabits: 0,
    checkedToday: 0,
    bestStreak: 0,
    totalTasks: 0,
    pendingTasks: 0,
    doneTasks: 0,
  });
  const [recentHabits, setRecentHabits] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [habitsRes, tasksRes] = await Promise.all([
          habitsApi.getAll(),
          tasksApi.getAll(),
        ]);

        const habits = habitsRes.data.habits || [];
        const tasks = tasksRes.data.tasks || [];

        // Load streaks
        let checkedToday = 0;
        let bestStreak = 0;
        const habitsWithStreak = await Promise.all(
          habits.slice(0, 6).map(async (h) => {
            try {
              const { data } = await habitsApi.getHistory(h.habitId);
              const streak = data.currentStreak || 0;
              const doneToday = data.checkIns?.some((c) => c.date === todayStr);
              if (doneToday) checkedToday++;
              if (streak > bestStreak) bestStreak = streak;
              return { ...h, streak, doneToday };
            } catch {
              return { ...h, streak: 0, doneToday: false };
            }
          })
        );

        const pending = tasks.filter((t) => t.status === "pending");

        setStats({
          totalHabits: habits.length,
          checkedToday,
          bestStreak,
          totalTasks: tasks.length,
          pendingTasks: pending.length,
          doneTasks: tasks.filter((t) => t.status === "done").length,
        });
        setRecentHabits(habitsWithStreak);
        setPendingTasks(pending.slice(0, 5));
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const greeting = () => {
    const h = today.getHours();
    if (h < 12) return "Selamat pagi";
    if (h < 17) return "Selamat siang";
    return "Selamat malam";
  };

  if (loading) {
    return (
      <div className="loading-screen" style={{ minHeight: "60vh" }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
        <p>Memuat dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ marginBottom: "0.25rem" }}>
          {greeting()}, {userInfo?.name?.split(" ")[0] || "Pengguna"}! 👋
        </h1>
        <p style={{ color: "var(--text-muted)" }}>
          {format(today, "EEEE, d MMMM yyyy", { locale: id })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid-4" style={{ marginBottom: "2rem" }}>
        {[
          {
            icon: "🔥",
            label: "Best Streak",
            value: stats.bestStreak,
            sub: "hari",
            color: "var(--streak-light)",
            glow: "var(--streak-glow)",
          },
          {
            icon: "✓",
            label: "Habit Hari Ini",
            value: `${stats.checkedToday}/${stats.totalHabits}`,
            sub: "selesai",
            color: "var(--primary-light)",
            glow: "var(--primary-glow)",
          },
          {
            icon: "📋",
            label: "Task Pending",
            value: stats.pendingTasks,
            sub: "task",
            color: "var(--accent-light)",
            glow: "var(--accent-glow)",
          },
          {
            icon: "🎉",
            label: "Task Selesai",
            value: stats.doneTasks,
            sub: "task",
            color: "var(--success)",
            glow: "rgba(16,185,129,0.3)",
          },
        ].map(({ icon, label, value, sub, color, glow }) => (
          <div
            key={label}
            className="card"
            style={{ textAlign: "center", boxShadow: `0 0 20px ${glow}` }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.4rem" }}>{icon}</div>
            <div style={{ fontSize: "1.75rem", fontWeight: 800, color, lineHeight: 1 }}>
              {value}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
              {sub}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "0.4rem", fontWeight: 500 }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Habits hari ini */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h3>🔥 Habits Hari Ini</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate("/habits")}>
              Lihat Semua
            </button>
          </div>

          {recentHabits.length === 0 ? (
            <div className="empty-state" style={{ padding: "1.5rem" }}>
              <div className="empty-icon" style={{ fontSize: "2rem" }}>🎯</div>
              <p>Belum ada habit. <a onClick={() => navigate("/habits")} style={{ color: "var(--primary-light)", cursor: "pointer" }}>Tambah sekarang</a></p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {recentHabits.map((h) => (
                <div
                  key={h.habitId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.625rem",
                    borderRadius: "var(--radius-md)",
                    background: h.doneToday ? "rgba(16,185,129,0.08)" : "var(--bg-card)",
                    border: `1px solid ${h.doneToday ? "rgba(16,185,129,0.3)" : "var(--border)"}`,
                  }}
                >
                  <div
                    style={{
                      width: 8, height: 8,
                      borderRadius: "50%",
                      background: h.doneToday ? "var(--success)" : (h.color || "var(--primary)"),
                    }}
                  />
                  <span style={{
                    flex: 1,
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: h.doneToday ? "var(--text-muted)" : "var(--text-primary)",
                    textDecoration: h.doneToday ? "line-through" : "none",
                  }}>
                    {h.name}
                  </span>
                  {h.streak > 0 && <StreakBadge streak={h.streak} size="sm" />}
                  {h.doneToday && <span style={{ fontSize: "0.75rem", color: "var(--success)" }}>✓</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tasks pending */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h3>📋 Task Pending</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate("/tasks")}>
              Lihat Semua
            </button>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: "1.5rem" }}>
              <div className="empty-icon" style={{ fontSize: "2rem" }}>🎉</div>
              <p>Semua task selesai!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {pendingTasks.map((t) => {
                const isOverdue = t.dueDate && new Date(t.dueDate) < today;
                return (
                  <div
                    key={t.taskId}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.625rem",
                      borderRadius: "var(--radius-md)",
                      background: "var(--bg-card)",
                      border: `1px solid ${isOverdue ? "rgba(239,68,68,0.3)" : "var(--border)"}`,
                    }}
                  >
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: isOverdue ? "var(--danger)" : "var(--accent)",
                      flexShrink: 0,
                    }} />
                    <span style={{ flex: 1, fontSize: "0.875rem", fontWeight: 500 }}>
                      {t.title}
                    </span>
                    {isOverdue && <span className="badge badge-danger" style={{ fontSize: "0.7rem" }}>Terlambat</span>}
                    {t.dueDate && !isOverdue && (
                      <span className="badge badge-warning" style={{ fontSize: "0.7rem" }}>
                        {format(new Date(t.dueDate), "d MMM", { locale: id })}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
