// src/components/StreakBadge.jsx
// Komponen streak seperti TikTok fire

export default function StreakBadge({ streak, size = "md" }) {
  if (!streak || streak === 0) return null;

  const sizeMap = {
    sm: { font: "0.8rem", fire: "1rem" },
    md: { font: "1rem", fire: "1.25rem" },
    lg: { font: "1.4rem", fire: "1.75rem" },
    xl: { font: "2rem", fire: "2.5rem" },
  };

  const s = sizeMap[size] || sizeMap.md;

  // Warna berdasarkan milestone streak
  const getStreakColor = (n) => {
    if (n >= 100) return "#ff0040"; // merah tua — legendary
    if (n >= 30)  return "#ff6b00"; // oranye — master
    if (n >= 14)  return "#f59e0b"; // amber — advanced
    if (n >= 7)   return "#fbbf24"; // kuning — intermediate
    return "#fcd34d";               // kuning muda — beginner
  };

  const color = getStreakColor(streak);

  return (
    <div
      className="streak-fire"
      style={{ fontSize: s.font, color }}
      title={`${streak} hari berturut-turut!`}
    >
      <span
        className="fire-icon"
        style={{ fontSize: s.fire }}
        role="img"
        aria-label="fire"
      >
        🔥
      </span>
      <span style={{ fontWeight: 800 }}>{streak}</span>
    </div>
  );
}
