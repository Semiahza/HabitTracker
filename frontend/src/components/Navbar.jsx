// src/components/Navbar.jsx
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./Navbar.module.css";

const navItems = [
  { to: "/",       icon: "⊞",  label: "Dashboard" },
  { to: "/habits", icon: "🔥", label: "Habits" },
  { to: "/tasks",  icon: "✓",  label: "Tasks" },
];

export default function Navbar() {
  const { userInfo, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">⚡</span>
        <span className="sidebar-logo-text">HabitFlow</span>
      </div>

      <div className="divider" style={{ margin: "0 1rem 1rem" }} />

      {/* Nav Items */}
      <ul className="sidebar-nav">
        {navItems.map(({ to, icon, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-link-icon">{icon}</span>
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      {/* User & Logout */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {userInfo?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{userInfo?.name || "User"}</span>
            <span className="sidebar-user-email">{userInfo?.email || ""}</span>
          </div>
        </div>
        <button
          id="logout-btn"
          className="btn btn-secondary btn-sm"
          onClick={handleLogout}
          style={{ width: "100%", justifyContent: "center", marginTop: "0.75rem" }}
        >
          Logout
        </button>
      </div>

      <style>{`
        .sidebar {
          position: fixed;
          left: 0; top: 0; bottom: 0;
          width: var(--sidebar-width);
          background: var(--bg-secondary);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          padding: 1.5rem 0;
          z-index: 100;
        }
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0 1.25rem 1rem;
        }
        .sidebar-logo-icon { font-size: 1.5rem; }
        .sidebar-logo-text {
          font-size: 1.125rem;
          font-weight: 800;
          background: linear-gradient(135deg, var(--primary-light), var(--accent));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .sidebar-nav {
          list-style: none;
          padding: 0 0.75rem;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.65rem 0.875rem;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
          transition: var(--transition);
          text-decoration: none;
        }
        .sidebar-link:hover {
          background: var(--bg-card-hover);
          color: var(--text-primary);
        }
        .sidebar-link.active {
          background: var(--primary-glow);
          color: var(--primary-light);
          font-weight: 600;
        }
        .sidebar-link-icon { font-size: 1.1rem; width: 20px; text-align: center; }
        .sidebar-footer {
          padding: 1rem 0.75rem 0;
          border-top: 1px solid var(--border);
          margin-top: auto;
        }
        .sidebar-user {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 0.5rem 0;
        }
        .sidebar-avatar {
          width: 34px; height: 34px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--accent));
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.875rem;
          flex-shrink: 0;
        }
        .sidebar-user-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .sidebar-user-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sidebar-user-email {
          font-size: 0.7rem;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
    </nav>
  );
}
