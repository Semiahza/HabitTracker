// src/components/TaskModal.jsx
// Modal untuk tambah/edit task

import { useState } from "react";
import FileUpload from "./FileUpload";

export default function TaskModal({ task, onClose, onSave }) {
  const isEdit = !!task;
  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    dueDate: task?.dueDate || "",
    attachmentUrl: task?.attachmentUrl || null,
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
          <h3>{isEdit ? "✏️ Edit Task" : "➕ Task Baru"}</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Judul Task</label>
              <input
                id="task-title"
                type="text"
                className="form-input"
                placeholder="Apa yang perlu diselesaikan?"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">Deskripsi (opsional)</label>
              <textarea
                id="task-desc"
                className="form-textarea"
                placeholder="Detail tambahan..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Deadline (opsional)</label>
              <input
                id="task-due"
                type="date"
                className="form-input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Attachment (opsional)</label>
              <FileUpload
                context="task"
                currentUrl={form.attachmentUrl}
                onUpload={(url) => setForm({ ...form, attachmentUrl: url })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Batal</button>
            <button id="task-save" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
