import React, { useState } from "react";
import { predictEligibility, saveFavorite } from "../api";
import { useAuth } from "../context/AuthContext";
import { t } from "../translations";

const branches = [
  "Computer Science Engineering", "Electronics and Communication",
  "Mechanical Engineering", "Civil Engineering", "Electrical Engineering",
  "Information Technology", "Chemical Engineering", "Biotechnology",
  "Data Science", "Artificial Intelligence",
];

const categories = ["General", "OBC", "SC", "ST", "EWS"];

const states = [
  "All India", "Andhra Pradesh", "Telangana", "Maharashtra", "Karnataka",
  "Tamil Nadu", "Delhi", "Rajasthan", "Gujarat", "West Bengal", "Uttar Pradesh",
  "Bihar", "Madhya Pradesh", "Punjab", "Haryana", "Kerala", "Odisha",
];

const exams = [
  { value: "JEE Main", label: "JEE Main", desc: "NITs, IIITs, GFTIs" },
  { value: "JEE Advanced", label: "JEE Advanced", desc: "IITs only" },
  { value: "EAMCET (AP)", label: "AP EAMCET", desc: "Andhra Pradesh colleges" },
  { value: "EAMCET (TS)", label: "TS EAMCET", desc: "Telangana colleges" },
  { value: "KCET", label: "KCET", desc: "Karnataka colleges" },
  { value: "MHT-CET", label: "MHT-CET", desc: "Maharashtra colleges" },
  { value: "WBJEE", label: "WBJEE", desc: "West Bengal colleges" },
  { value: "COMEDK", label: "COMEDK", desc: "Karnataka private colleges" },
  { value: "BITSAT", label: "BITSAT", desc: "BITS campuses" },
  { value: "VITEEE", label: "VITEEE", desc: "VIT campuses" },
  { value: "SRMJEEE", label: "SRMJEEE", desc: "SRM campuses" },
];

const categoryColors = {
  safe: { bg: "bg-green-50", border: "border-green-200", badge: "bg-green-100 text-green-800", icon: "✅", label: "Safe" },
  moderate: { bg: "bg-yellow-50", border: "border-yellow-200", badge: "bg-yellow-100 text-yellow-800", icon: "⚡", label: "Moderate" },
  dream: { bg: "bg-purple-50", border: "border-purple-200", badge: "bg-purple-100 text-purple-800", icon: "🌟", label: "Dream" },
};

export default function Predict({ language = "English" }) {
  const [form, setForm] = useState({
    rank: "",
    branch: branches[0],
    category: "General",
    state: "All India",
    exam: "JEE Main",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [manualSaved, setManualSaved] = useState(false);
  const { user } = useAuth();

  const T = (key) => t(language, key);
  const selectedExam = exams.find((e) => e.value === form.exam);

  const handlePredict = async () => {
    if (!form.rank || isNaN(form.rank)) {
      setError("Please enter a valid rank.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    setSaved(false);
    setManualSaved(false);
    try {
      const res = await predictEligibility(
        parseInt(form.rank), form.branch, form.category, form.state, form.exam
      );
      setResult(res.data.data);
      if (user) setSaved(true);
    } catch {
      setError("Prediction failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">🎯 {T("predict")}</h1>
        <p className="text-gray-500 text-sm mb-6">
          Enter your exam details to get personalized college suggestions
          {user && <span className="ml-2 text-green-600 font-medium">• Results will be saved to your history</span>}
        </p>

        {/* Exam selector — prominent at top */}
        <div className="mb-5">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            📝 Select Entrance Exam
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {exams.map((ex) => (
              <button
                key={ex.value}
                onClick={() => setForm({ ...form, exam: ex.value })}
                className={`text-left px-3 py-2.5 rounded-xl border-2 transition text-sm ${
                  form.exam === ex.value
                    ? "border-blue-500 bg-blue-50 text-blue-800"
                    : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"
                }`}
              >
                <div className="font-semibold">{ex.label}</div>
                <div className="text-xs text-gray-400 mt-0.5">{ex.desc}</div>
              </button>
            ))}
          </div>
          {selectedExam && (
            <p className="mt-2 text-xs text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg inline-block">
              Selected: <strong>{selectedExam.label}</strong> — {selectedExam.desc}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {T("rank")} <span className="text-gray-400 text-xs">({form.exam})</span>
            </label>
            <input
              type="number"
              value={form.rank}
              onChange={(e) => setForm({ ...form, rank: e.target.value })}
              placeholder="e.g. 5000"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{T("branch")}</label>
            <select
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
            >
              {branches.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{T("category")}</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
            >
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{T("state")}</label>
            <select
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
            >
              {states.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <button
          onClick={handlePredict}
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium disabled:opacity-50 transition"
        >
          {loading ? "⏳ Predicting..." : `🎯 ${T("predictBtn")} via ${form.exam}`}
        </button>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <div className="text-4xl mb-4 animate-bounce">🎯</div>
          <p className="text-gray-500">AI is finding the best <strong>{form.exam}</strong> colleges for you...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-sm">❌ {error}</div>
      )}

      {result && !loading && (
        <div className="space-y-6">
          {/* Summary bar */}
          <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-4 text-white flex items-center justify-between">
            <div>
              <p className="font-bold">Results for {form.exam} Rank {form.rank}</p>
              <p className="text-sm text-white/80">
                {form.branch} • {form.category} • {form.state}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              {saved && (
                <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full">
                  ✅ Auto-saved to history
                </span>
              )}
              {user && (
                <button
                  onClick={async () => {
                    try {
                      await saveFavorite(
                        `Prediction: ${form.exam} Rank ${form.rank} - ${form.branch}`,
                        { type: "prediction", ...form, result }
                      );
                      setManualSaved(true);
                    } catch { setManualSaved(true); }
                  }}
                  disabled={manualSaved}
                  className={`text-xs px-3 py-1 rounded-full font-medium transition ${
                    manualSaved ? "bg-white/30 cursor-default" : "bg-white/20 hover:bg-white/30"
                  }`}
                >
                  {manualSaved ? "❤️ Saved!" : "❤️ Save to Favorites"}
                </button>
              )}
            </div>
          </div>

          {["dream", "moderate", "safe"].map((cat) => {
            const colleges = result[cat] || [];
            const style = categoryColors[cat];
            return (
              <div key={cat}>
                <h2 className="text-lg font-bold text-gray-800 mb-3">
                  {style.icon} {style.label} Colleges
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {colleges.map((c, i) => (
                    <div key={i} className={`${style.bg} border ${style.border} rounded-2xl p-4`}>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-gray-800 text-sm">{c.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${style.badge}`}>
                          {c.type || cat}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-1">📍 {c.location}</p>
                      <p className="text-xs text-gray-600">✂️ Cutoff: {c.cutoff}</p>
                      <p className="text-xs text-gray-600">💰 Fees: {c.fees}</p>
                      {c.exam_accepted && (
                        <p className="text-xs text-blue-600 mt-1">📝 {c.exam_accepted}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
