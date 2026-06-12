// src/components/TaskCard.jsx
// Card satu task dengan toggle done, edit, dan delete

import { format } from "date-fns";
import { id } from "date-fns/locale";

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const isDone = task.status === "done";
  const isOverdue = task.dueDate && !isDone && new Date(task.dueDate) < new Date();

  const dueDateLabel = task.dueDate
    ? format(new Date(task.dueDate), "d MMM yyyy", { locale: id })
    : null;

  return (
    <div className={`task-card card animate-in ${isDone ? "task-done" : ""}`}>
      <div className="task-card-inner">
        {/* Checkbox */}
        <button
          id={`toggle-${task.taskId}`}
          className="task-checkbox"
          onClick={() => onToggle(task)}
          style={{
            background: isDone ? "var(--success)" : "transparent",
            borderColor: isDone ? "var(--success)" : "var(--border)",
          }}
          title={isDone ? "Tandai belum selesai" : "Tandai selesai"}
        >
          {isDone && <span style={{ color: "#fff", fontSize: "0.75rem" }}>✓</span>}
        </button>

        {/* Content */}
        <div className="task-content">
          <h4 style={{
            textDecoration: isDone ? "line-through" : "none",
            color: isDone ? "var(--text-muted)" : "var(--text-primary)",
            marginBottom: "0.2rem",
          }}>
            {task.title}
          </h4>

          {task.description && (
            <p style={{
              fontSize: "0.8rem",
              margin: "0 0 0.35rem",
              color: "var(--text-muted)",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}>
              {task.description}
            </p>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            {dueDateLabel && (
              <span
                className={`badge ${isOverdue ? "badge-danger" : isDone ? "badge-muted" : "badge-warning"}`}
                style={{ fontSize: "0.7rem" }}
              >
                📅 {dueDateLabel}
              </span>
            )}
            {isDone && <span className="badge badge-success" style={{ fontSize: "0.7rem" }}>✓ Selesai</span>}
            {task.attachmentUrl && (
              <a href={task.attachmentUrl} target="_blank" rel="noopener noreferrer">
                <span className="badge badge-muted" style={{ fontSize: "0.7rem", cursor: "pointer" }}>
                  📎 Lampiran
                </span>
              </a>
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "0.35rem", flexShrink: 0 }}>
          {!isDone && (
            <button className="btn-icon" onClick={() => onEdit(task)} data-tooltip="Edit">
              ✏️
            </button>
          )}
          <button
            className="btn-icon"
            onClick={() => onDelete(task.taskId)}
            data-tooltip="Hapus"
            style={{ color: "var(--danger)" }}
          >
            🗑
          </button>
        </div>
      </div>

      <style>{`
        .task-card { padding: 1rem 1.25rem; }
        .task-card.task-done { opacity: 0.7; }
        .task-card-inner {
          display: flex;
          align-items: flex-start;
          gap: 0.875rem;
        }
        .task-checkbox {
          width: 22px; height: 22px;
          border-radius: 50%;
          border: 2px solid var(--border);
          cursor: pointer;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
          margin-top: 2px;
        }
        .task-checkbox:hover { border-color: var(--success); }
        .task-content { flex: 1; min-width: 0; }
      `}</style>
    </div>
  );
}
