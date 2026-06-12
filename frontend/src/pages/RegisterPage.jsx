// src/pages/RegisterPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register, confirmSignUp } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState("register"); // "register" | "confirm"
  const [form, setForm] = useState({ name: "", email: "", password: "", code: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      return setError("Password minimal 8 karakter");
    }
    setLoading(true);
    try {
      await register(form.email, form.password, form.name);
      setStep("confirm");
    } catch (err) {
      setError(
        err.message.includes("UsernameExistsException")
          ? "Email sudah terdaftar. Silakan login."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await confirmSignUp(form.email, form.code);
      navigate("/login");
    } catch (err) {
      setError(
        err.message.includes("CodeMismatchException")
          ? "Kode tidak valid. Coba lagi."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">⚡</div>
          <h1>HabitFlow</h1>
          <p>{step === "register" ? "Buat akun baru" : "Verifikasi email"}</p>
        </div>

        {step === "register" ? (
          <form className="auth-form" onSubmit={handleRegister}>
            {error && <div className="auth-error">{error}</div>}

            <div className="form-group">
              <label className="form-label">Nama</label>
              <input
                id="reg-name"
                type="text"
                className="form-input"
                placeholder="Nama kamu"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                id="reg-email"
                type="email"
                className="form-input"
                placeholder="nama@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                id="reg-password"
                type="password"
                className="form-input"
                placeholder="Minimal 8 karakter"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button
              id="reg-submit"
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center", marginTop: "0.5rem" }}
            >
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Mendaftar...</> : "Daftar"}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleConfirm}>
            {error && <div className="auth-error">{error}</div>}
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", textAlign: "center" }}>
              Kode verifikasi telah dikirim ke <strong style={{ color: "var(--text-primary)" }}>{form.email}</strong>. Cek email kamu.
            </p>
            <div className="form-group">
              <label className="form-label">Kode Verifikasi</label>
              <input
                id="confirm-code"
                type="text"
                className="form-input"
                placeholder="123456"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
                autoFocus
                style={{ textAlign: "center", fontSize: "1.25rem", letterSpacing: "0.2em" }}
              />
            </div>
            <button
              id="confirm-submit"
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center" }}
            >
              {loading ? "Verifikasi..." : "Verifikasi Email"}
            </button>
          </form>
        )}

        <div className="auth-footer">
          Sudah punya akun?{" "}
          <a onClick={() => navigate("/login")}>Masuk</a>
        </div>
      </div>
    </div>
  );
}
