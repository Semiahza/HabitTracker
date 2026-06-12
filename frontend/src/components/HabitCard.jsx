// src/components/HabitCard.jsx
// Card untuk menampilkan satu habit dengan tombol check-in, delete, dan streak

import StreakBadge from "./StreakBadge";

export default function HabitCard({ habit, todayChecked, streak, onCheckIn, onDelete, onViewHistory }) {
  return (
    <div className="habit-card card animate-in">
      {/* Color accent bar */}
      <div
        className="habit-card-bar"
        style={{ background: habit.color || "var(--primary)" }}
      />

      {/* Header */}
      <div className="habit-card-header">
        <div className="habit-card-left">
          {habit.iconUrl ? (
            <img src={habit.iconUrl} alt={habit.name} className="habit-icon-img" />
          ) : (
            <div className="habit-icon" style={{ background: `${habit.color}22`, color: habit.color }}>
              🎯
            </div>
          )}
          <div>
            <h4 style={{ marginBottom: "0.1rem" }}>{habit.name}</h4>
            {habit.description && (
              <p style={{ fontSize: "0.8rem", margin: 0 }}>{habit.description}</p>
            )}
          </div>
        </div>
        <StreakBadge streak={streak} size="md" />
      </div>

      {/* Actions */}
      <div className="habit-card-actions">
        <button
          id={`checkin-${habit.habitId}`}
          className={`btn ${todayChecked ? "btn-secondary" : "btn-primary"} btn-sm`}
          onClick={() => !todayChecked && onCheckIn(habit.habitId)}
          disabled={todayChecked}
          style={todayChecked ? { opacity: 0.7 } : {}}
        >
          {todayChecked ? "✓ Selesai Hari Ini" : "✓ Check-in"}
        </button>

        <div style={{ display: "flex", gap: "0.4rem" }}>
          <button
            className="btn-icon"
            onClick={() => onViewHistory(habit.habitId)}
            data-tooltip="Lihat History"
          >
            📅
          </button>
          <button
            className="btn-icon"
            onClick={() => onDelete(habit.habitId)}
            data-tooltip="Hapus Habit"
            style={{ color: "var(--danger)" }}
          >
            🗑
          </button>
        </div>
      </div>

      <style>{`
        .habit-card { position: relative; padding-left: 1.75rem; overflow: hidden; }
        .habit-card-bar {
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 4px;
          border-radius: 4px 0 0 4px;
        }
        .habit-card-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .habit-card-left {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex: 1;
          min-width: 0;
        }
        .habit-icon {
          width: 40px; height: 40px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          flex-shrink: 0;
        }
        .habit-icon-img {
          width: 40px; height: 40px;
          border-radius: var(--radius-sm);
          object-fit: cover;
          flex-shrink: 0;
        }
        .habit-card-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }
      `}</style>
    </div>
  );
}
