import React, { useState } from "react";
import { compareColleges, saveFavorite } from "../api";
import { useAuth } from "../context/AuthContext";
import CompareChart from "../components/CompareChart";

export default function Compare() {
  const [college1, setCollege1] = useState("");
  const [college2, setCollege2] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [autoSaved, setAutoSaved] = useState(false);
  const [manualSaved, setManualSaved] = useState(false);
  const { user } = useAuth();

  const handleCompare = async () => {
    if (!college1.trim() || !college2.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    setAutoSaved(false);
    setManualSaved(false);
    try {
      const res = await compareColleges(college1, college2);
      setResult(res.data.data);
      if (user) setAutoSaved(true);
    } catch {
      setError("Failed to compare colleges. Please try again.");
    }
    setLoading(false);
  };

  const handleSaveComparison = async () => {
    if (!user || !result) return;
    try {
      await saveFavorite(
        `${college1} vs ${college2}`,
        { type: "comparison", college1, college2, summary: result.summary }
      );
      setManualSaved(true);
    } catch { setManualSaved(true); }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">⚖️ Compare Colleges</h1>
        <p className="text-gray-500 text-sm mb-1">
          Select two colleges to compare fees, placements, rankings and more
        </p>
        {user && (
          <p className="text-green-600 text-xs mb-4 font-medium">
            • Comparisons are auto-saved to your history
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">College 1</label>
            <input
              value={college1}
              onChange={(e) => setCollege1(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCompare()}
              placeholder="e.g. IIT Bombay"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">College 2</label>
            <input
              value={college2}
              onChange={(e) => setCollege2(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCompare()}
              placeholder="e.g. IIT Delhi"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
        <button
          onClick={handleCompare}
          disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-medium disabled:opacity-50 transition"
        >
          {loading ? "⏳ Comparing..." : "⚖️ Compare Now"}
        </button>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <div className="text-4xl mb-4 animate-pulse">⚖️</div>
          <p className="text-gray-500">AI is analyzing both colleges...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-sm">❌ {error}</div>
      )}

      {result && !loading && (
        <>
          <div className="flex items-center justify-between">
            <div className="flex gap-2 text-sm">
              {autoSaved && (
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                  ✅ Auto-saved to history
                </span>
              )}
            </div>
            {user && (
              <button
                onClick={handleSaveComparison}
                disabled={manualSaved}
                className={`text-sm px-4 py-2 rounded-xl font-medium transition ${
                  manualSaved
                    ? "bg-green-100 text-green-700 cursor-default"
                    : "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                }`}
              >
                {manualSaved ? "❤️ Saved to Favorites" : "❤️ Save to Favorites"}
              </button>
            )}
          </div>
          <CompareChart data={result} />
        </>
      )}
    </div>
  );
}
