// src/pages/TasksPage.jsx

import { useState, useEffect } from "react";
import { tasksApi } from "../api/api";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState("all"); // "all" | "pending" | "done"

  const loadTasks = async () => {
    try {
      setLoading(true);
      const { data } = await tasksApi.getAll();
      setTasks(data.tasks || []);
    } catch {
      setError("Gagal memuat tasks. Pastikan API sudah terhubung.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTasks(); }, []);

  const handleCreate = async (formData) => {
    await tasksApi.create(formData);
    await loadTasks();
  };

  const handleUpdate = async (formData) => {
    await tasksApi.update(editTask.taskId, formData);
    await loadTasks();
  };

  const handleToggle = async (task) => {
    const newStatus = task.status === "done" ? "pending" : "done";
    try {
      await tasksApi.update(task.taskId, { status: newStatus });
      setTasks((prev) =>
        prev.map((t) => t.taskId === task.taskId ? { ...t, status: newStatus } : t)
      );
    } catch {
      alert("Gagal mengupdate task");
    }
  };

  const handleDelete = async (taskId) => {
    if (!confirm("Hapus task ini?")) return;
    try {
      await tasksApi.delete(taskId);
      setTasks((prev) => prev.filter((t) => t.taskId !== taskId));
    } catch {
      alert("Gagal menghapus task");
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditTask(null);
  };

  const filtered = tasks.filter((t) => {
    if (filter === "all") return true;
    return t.status === filter;
  });

  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>✓ Tasks</h1>
          <p>Kelola tugas-tugas kamu</p>
        </div>
        <button id="add-task-btn" className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Tambah Task
        </button>
      </div>

      {/* Stats */}
      {tasks.length > 0 && (
        <div className="grid-3" style={{ marginBottom: "1.5rem" }}>
          {[
            { label: "Total Task", value: tasks.length, color: "var(--primary-light)" },
            { label: "Pending", value: pendingCount, color: "var(--streak-light)" },
            { label: "Selesai", value: doneCount, color: "var(--success)" },
          ].map(({ label, value, color }) => (
            <div key={label} className="card" style={{ textAlign: "center", padding: "1rem" }}>
              <div style={{ fontSize: "1.75rem", fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 500 }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
        {[
          { key: "all", label: `Semua (${tasks.length})` },
          { key: "pending", label: `Pending (${pendingCount})` },
          { key: "done", label: `Selesai (${doneCount})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            id={`filter-${key}`}
            className={`btn btn-sm ${filter === key ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <div className="auth-error" style={{ marginBottom: "1rem" }}>{error}</div>}

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">{filter === "done" ? "🎉" : "📋"}</div>
          <h3>
            {filter === "done"
              ? "Belum ada task selesai"
              : filter === "pending"
              ? "Tidak ada task pending"
              : "Belum ada task"}
          </h3>
          <p>
            {filter === "all"
              ? "Tambahkan task pertama kamu!"
              : filter === "done"
              ? "Selesaikan beberapa task untuk melihatnya di sini"
              : "Semua task sudah selesai! 🎉"}
          </p>
          {filter === "all" && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Tambah Task Pertama
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          {filtered.map((task) => (
            <TaskCard
              key={task.taskId}
              task={task}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showModal && (
        <TaskModal
          task={editTask}
          onClose={handleCloseModal}
          onSave={editTask ? handleUpdate : handleCreate}
        />
      )}
    </div>
  );
}
