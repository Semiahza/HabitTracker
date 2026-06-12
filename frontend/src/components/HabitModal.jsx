// src/components/HabitModal.jsx
// Modal untuk tambah habit baru

import { useState } from "react";
import FileUpload from "./FileUpload";

const PRESET_COLORS = [
  "#7c3aed", "#2563eb", "#0891b2", "#059669",
  "#d97706", "#dc2626", "#db2777", "#7c3aed",
];

const PRESET_NAMES = [
  "Olahraga", "Meditasi", "Membaca", "Minum Air",
  "Tidur Cukup", "Journaling", "Belajar", "Diet Sehat",
];

export default function HabitModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    color: "#7c3aed",
    iconUrl: null,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>✨ Habit Baru</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Quick select nama */}
            <div className="form-group">
              <label className="form-label">Nama Habit</label>
              <input
                id="habit-name"
                type="text"
                className="form-input"
                placeholder="Contoh: Olahraga 30 menit"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                autoFocus
              />
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.35rem" }}>
                {PRESET_NAMES.map((n) => (
                  <button
                    key={n} type="button"
                    className="chip"
                    style={{ cursor: "pointer" }}
                    onClick={() => setForm({ ...form, name: n })}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Deskripsi (opsional)</label>
              <textarea
                id="habit-desc"
                className="form-textarea"
                placeholder="Jelaskan habit ini..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
              />
            </div>

            {/* Color picker */}
            <div className="form-group">
              <label className="form-label">Warna</label>
              <div className="color-picker-row">
                {PRESET_COLORS.map((c) => (
                  <div
                    key={c}
                    className={`color-dot ${form.color === c ? "selected" : ""}`}
                    style={{ background: c }}
                    onClick={() => setForm({ ...form, color: c })}
                  />
                ))}
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  style={{ width: 28, height: 28, border: "none", padding: 0, borderRadius: "50%", cursor: "pointer", background: "none" }}
                  title="Custom color"
                />
              </div>
            </div>

            {/* Upload icon/foto */}
            <div className="form-group">
              <label className="form-label">Foto / Icon (opsional)</label>
              <FileUpload
                context="habit"
                onUpload={(url) => setForm({ ...form, iconUrl: url })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Batal</button>
            <button id="habit-save" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan Habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
