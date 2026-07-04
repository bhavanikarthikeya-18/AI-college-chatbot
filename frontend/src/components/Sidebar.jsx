import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { t } from "../translations";

const navItems = (T) => [
  { path: "/", label: `🏠 ${T("home")}` },
  { path: "/search", label: `🔍 ${T("search")}` },
  { path: "/compare", label: `⚖️ ${T("compare")}` },
  { path: "/predict", label: `🎯 ${T("predict")}` },
  { path: "/saved", label: `❤️ ${T("saved")}` },
  { path: "/profile", label: `👤 ${T("profile")}` },
];

export default function Sidebar({ language, setLanguage }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const T = (key) => t(language, key);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="w-64 min-h-screen bg-blue-900 text-white flex flex-col fixed left-0 top-0 z-10">
      <div className="p-5 border-b border-blue-700">
        <h1 className="text-xl font-bold text-yellow-400">🎓 CollegeAI</h1>
        <p className="text-xs text-blue-300 mt-1">Smart College Guide</p>
      </div>

      {/* User info */}
      {user && (
        <div className="px-4 py-3 bg-blue-800 border-b border-blue-700">
          <p className="text-xs text-blue-300">Logged in as</p>
          <p className="text-sm font-semibold text-white truncate">{user.name}</p>
          <span className={`text-xs px-2 py-0.5 rounded-full ${user.role === "admin" ? "bg-red-500" : "bg-green-600"}`}>
            {user.role}
          </span>
        </div>
      )}

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems(T).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              location.pathname === item.path
                ? "bg-yellow-400 text-blue-900"
                : "hover:bg-blue-700 text-blue-100"
            }`}
          >
            {item.label}
          </Link>
        ))}

        {user?.role === "admin" && (
          <Link
            to="/admin"
            className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              location.pathname === "/admin"
                ? "bg-red-400 text-white"
                : "hover:bg-red-700 text-red-200"
            }`}
          >
            🛡️ {T("admin")}
          </Link>
        )}
      </nav>

      <div className="p-4 border-t border-blue-700 space-y-3">
        <div>
          <p className="text-xs text-blue-300 mb-1">🌐 {T("language")}</p>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full bg-blue-800 text-white text-sm rounded-lg px-3 py-2 border border-blue-600 focus:outline-none"
          >
            <option value="English">English</option>
            <option value="Hindi">हिंदी</option>
            <option value="Telugu">తెలుగు</option>
          </select>
        </div>

        {user ? (
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 text-white text-sm py-2 rounded-lg transition"
          >
            🚪 {T("logout")}
          </button>
        ) : (
          <div className="flex gap-2">
            <Link to="/login" className="flex-1 text-center bg-blue-600 hover:bg-blue-500 text-white text-xs py-2 rounded-lg transition">
              {T("login")}
            </Link>
            <Link to="/register" className="flex-1 text-center bg-yellow-500 hover:bg-yellow-400 text-blue-900 text-xs py-2 rounded-lg font-medium transition">
              {T("register")}
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
