// src/components/CalendarView.jsx
// Menampilkan check-in history dalam bentuk calendar grid

import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth } from "date-fns";
import { id } from "date-fns/locale";

export default function CalendarView({ habitId, habitName, checkIns, currentStreak, onClose }) {
  const today = new Date();
  const checkedDates = new Set(checkIns.map((c) => c.date)); // Set of "YYYY-MM-DD"

  const months = [0, 1, 2].map((offset) => {
    const d = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    return { date: d, days: eachDayOfInterval({ start: startOfMonth(d), end: endOfMonth(d) }) };
  }).reverse();

  const formatKey = (d) => format(d, "yyyy-MM-dd");

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <div>
            <h3>📅 History — {habitName}</h3>
            <p style={{ margin: 0, fontSize: "0.85rem" }}>
              Streak saat ini: <strong style={{ color: "var(--streak-light)" }}>🔥 {currentStreak} hari</strong>
            </p>
          </div>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        {/* Calendar grid per bulan */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxHeight: "60vh", overflowY: "auto" }}>
          {months.map(({ date, days }) => (
            <div key={date.toISOString()}>
              <p style={{ fontWeight: 600, marginBottom: "0.75rem", color: "var(--text-secondary)", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {format(date, "MMMM yyyy", { locale: id })}
              </p>

              {/* Day labels */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 4 }}>
                {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
                  <div key={d} style={{ textAlign: "center", fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {d}
                  </div>
                ))}
              </div>

              {/* Days grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
                {/* Padding awal bulan */}
                {Array.from({ length: days[0].getDay() }).map((_, i) => (
                  <div key={`pad-${i}`} />
                ))}

                {days.map((day) => {
                  const key = formatKey(day);
                  const isChecked = checkedDates.has(key);
                  const isToday = key === formatKey(today);
                  const isFuture = day > today;

                  return (
                    <div
                      key={key}
                      style={{
                        aspectRatio: "1",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.75rem",
                        fontWeight: isToday ? 700 : 400,
                        background: isChecked
                          ? "linear-gradient(135deg, var(--primary), var(--accent))"
                          : isToday
                          ? "rgba(255,255,255,0.08)"
                          : "transparent",
                        color: isChecked ? "#fff" : isFuture ? "var(--text-muted)" : "var(--text-secondary)",
                        outline: isToday ? "2px solid var(--primary)" : "none",
                        outlineOffset: "2px",
                        cursor: "default",
                        transition: "all 0.15s",
                        position: "relative",
                      }}
                      title={isChecked ? `✓ Check-in: ${key}` : key}
                    >
                      {day.getDate()}
                      {isChecked && (
                        <span style={{
                          position: "absolute",
                          bottom: -2, right: -2,
                          fontSize: "0.5rem",
                          lineHeight: 1,
                        }}>🔥</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: "1.5rem", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.75rem", color: "var(--text-muted)" }}>
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: "linear-gradient(135deg, var(--primary), var(--accent))" }} />
            Sudah check-in
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.75rem", color: "var(--text-muted)" }}>
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: "rgba(255,255,255,0.08)", outline: "2px solid var(--primary)", outlineOffset: "1px" }} />
            Hari ini
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>
  );
}
