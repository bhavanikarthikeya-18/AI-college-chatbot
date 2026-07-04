import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getFavorites, removeFavorite, getHistory } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Saved() {
  const [tab, setTab] = useState("favorites");
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    Promise.all([
      getFavorites().then((r) => setFavorites(r.data.favorites || [])),
      getHistory().then((r) => setHistory(r.data.history || [])),
    ]).finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (name) => {
    try {
      await removeFavorite(name);
      setFavorites((prev) => prev.filter((f) => f.college_name !== name));
    } catch {}
  };

  if (!user) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Login Required</h2>
        <p className="text-gray-500 mb-4">Please login to view your saved data</p>
        <button onClick={() => navigate("/login")} className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700">
          Login
        </button>
      </div>
    );
  }

  const predictions = history.filter((h) => h.type === "prediction");
  const comparisons = history.filter((h) => h.type === "comparison");

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-800">My Saved Data</h1>
        <p className="text-gray-500 text-sm mt-1">
          {favorites.length} saved • {predictions.length} predictions • {comparisons.length} comparisons
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-2xl shadow-sm p-2">
        {[
          { id: "favorites", label: `❤️ Favorites (${favorites.length})` },
          { id: "predictions", label: `🎯 Predictions (${predictions.length})` },
          { id: "comparisons", label: `⚖️ Comparisons (${comparisons.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition ${
              tab === t.id ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div className="text-center py-12 text-gray-500 animate-pulse">Loading...</div>}

      {/* Favorites Tab */}
      {!loading && tab === "favorites" && (
        <>
          {favorites.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-gray-500">No saved colleges yet.</p>
              <button onClick={() => navigate("/search")} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700">
                Search Colleges
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favorites.map((fav, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100 hover:border-blue-300 transition">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-800">{fav.college_name}</h3>
                      <p className="text-sm text-gray-500">📍 {fav.college_data?.location || "N/A"}</p>
                    </div>
                    <button onClick={() => handleRemove(fav.college_name)} className="text-red-400 hover:text-red-600 text-sm">🗑️</button>
                  </div>
                  {fav.college_data?.ranking && (
                    <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">🏆 {fav.college_data.ranking}</span>
                  )}
                  <button
                    onClick={() => navigate(`/search?q=${encodeURIComponent(fav.college_name)}`)}
                    className="mt-3 w-full bg-blue-50 text-blue-600 text-xs py-2 rounded-lg hover:bg-blue-100 transition"
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Predictions Tab */}
      {!loading && tab === "predictions" && (
        <>
          {predictions.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <div className="text-5xl mb-4">🎯</div>
              <p className="text-gray-500">No predictions yet.</p>
              <button onClick={() => navigate("/predict")} className="mt-4 bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700">
                Predict Now
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {predictions.map((p, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-gray-800">
                        {p.input?.exam || "JEE"} Rank {p.input?.rank}
                      </p>
                      <p className="text-sm text-gray-500">
                        {p.input?.branch} • {p.input?.category} • {p.input?.state}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(p.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mt-3">
                    {["dream", "moderate", "safe"].map((cat) => {
                      const colleges = p.result?.[cat] || [];
                      const colors = {
                        dream: "bg-purple-50 text-purple-700 border-purple-200",
                        moderate: "bg-yellow-50 text-yellow-700 border-yellow-200",
                        safe: "bg-green-50 text-green-700 border-green-200",
                      };
                      const icons = { dream: "🌟", moderate: "⚡", safe: "✅" };
                      return (
                        <div key={cat} className={`rounded-xl p-3 border ${colors[cat]}`}>
                          <p className="text-xs font-bold mb-1">{icons[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}</p>
                          {colleges.slice(0, 2).map((c, j) => (
                            <p key={j} className="text-xs truncate">{c.name}</p>
                          ))}
                          {colleges.length > 2 && <p className="text-xs opacity-60">+{colleges.length - 2} more</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Comparisons Tab */}
      {!loading && tab === "comparisons" && (
        <>
          {comparisons.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <div className="text-5xl mb-4">⚖️</div>
              <p className="text-gray-500">No comparisons yet.</p>
              <button onClick={() => navigate("/compare")} className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-xl hover:bg-purple-700">
                Compare Now
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {comparisons.map((c, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-blue-100 text-blue-700 text-sm font-bold px-3 py-1 rounded-lg">
                        {c.input?.college1}
                      </span>
                      <span className="text-gray-400 font-bold">vs</span>
                      <span className="bg-purple-100 text-purple-700 text-sm font-bold px-3 py-1 rounded-lg">
                        {c.input?.college2}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>

                  {c.result?.summary && (
                    <p className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 leading-relaxed">
                      {c.result.summary}
                    </p>
                  )}

                  <button
                    onClick={() => navigate(`/compare`)}
                    className="mt-3 text-xs text-purple-600 hover:underline"
                  >
                    Compare again →
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
