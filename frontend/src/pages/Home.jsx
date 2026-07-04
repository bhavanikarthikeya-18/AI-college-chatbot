import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { t } from "../translations";

const trendingColleges = [
  { name: "IIT Bombay", location: "Mumbai, Maharashtra", rank: "#1 NIRF", tag: "🔥 Top Ranked" },
  { name: "IIT Delhi", location: "New Delhi", rank: "#2 NIRF", tag: "⭐ Premier" },
  { name: "NIT Trichy", location: "Tiruchirappalli, TN", rank: "#8 NIRF", tag: "🏆 Top NIT" },
  { name: "BITS Pilani", location: "Pilani, Rajasthan", rank: "#26 NIRF", tag: "💡 Autonomous" },
  { name: "VIT Vellore", location: "Vellore, TN", rank: "#11 NIRF", tag: "🌟 Popular" },
  { name: "IIIT Hyderabad", location: "Hyderabad, TS", rank: "#Top 10 CS", tag: "💻 CS Focused" },
];

export default function Home({ language }) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const T = (key) => t(language, key);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/search?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-700 to-purple-700 rounded-2xl p-10 text-white text-center">
        {user && <p className="text-blue-200 text-sm mb-2">👋 Welcome back, {user.name}!</p>}
        <h1 className="text-4xl font-bold mb-3">{T("heroTitle")}</h1>
        <p className="text-blue-200 mb-8 text-lg">{T("heroSub")}</p>
        <form onSubmit={handleSearch} className="flex max-w-xl mx-auto gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={T("searchPlaceholder")}
            className="flex-1 px-5 py-3 rounded-xl text-gray-800 text-sm focus:outline-none shadow-lg"
          />
          <button type="submit" className="bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-bold px-6 py-3 rounded-xl shadow-lg transition">
            {T("searchBtn")}
          </button>
        </form>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: "🔍", label: T("search"), path: "/search", color: "from-blue-500 to-blue-600" },
          { icon: "⚖️", label: T("compare"), path: "/compare", color: "from-purple-500 to-purple-600" },
          { icon: "🎯", label: T("predict"), path: "/predict", color: "from-green-500 to-green-600" },
          { icon: "❤️", label: T("saved"), path: "/saved", color: "from-red-400 to-red-500" },
        ].map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`bg-gradient-to-r ${item.color} text-white rounded-2xl p-5 text-left hover:opacity-90 transition shadow-md`}
          >
            <div className="text-2xl mb-1">{item.icon}</div>
            <div className="font-semibold text-sm">{item.label}</div>
          </button>
        ))}
      </div>

      {/* Trending Colleges */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">🔥 {T("trending")}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trendingColleges.map((c) => (
            <div
              key={c.name}
              onClick={() => navigate(`/search?q=${encodeURIComponent(c.name)}`)}
              className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md cursor-pointer transition border border-gray-100 hover:border-blue-300"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-gray-800">{c.name}</h3>
                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{c.tag}</span>
              </div>
              <p className="text-sm text-gray-500">📍 {c.location}</p>
              <p className="text-sm text-yellow-600 font-medium mt-1">🏆 {c.rank}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Compare Widget */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">⚖️ Quick Compare</h2>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/compare")}
            className="flex-1 bg-purple-50 hover:bg-purple-100 text-purple-700 py-3 rounded-xl text-sm font-medium transition"
          >
            Compare Two Colleges →
          </button>
          <button
            onClick={() => navigate("/predict")}
            className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 py-3 rounded-xl text-sm font-medium transition"
          >
            Check Eligibility →
          </button>
        </div>
      </div>
    </div>
  );
}
