import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { searchCollege } from "../api";
import CollegeCard from "../components/CollegeCard";

export default function Search() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) { setQuery(q); handleSearch(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (name) => {
    const searchName = name || query;
    if (!searchName.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await searchCollege(searchName);
      setResult(res.data.data);
      setSource(res.data.source);
    } catch (e) {
      setError("Failed to fetch college data. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">🔍 College Search</h1>
        <div className="flex gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Enter college name (e.g. IIT Bombay, VIT Vellore)..."
            className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-sm font-medium disabled:opacity-50 transition"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <div className="text-4xl mb-4 animate-bounce">🔍</div>
          <p className="text-gray-500">Fetching college information from AI...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-sm">
          ❌ {error}
        </div>
      )}

      {result && !loading && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${source === "database" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
              {source === "database" ? "✅ From Database" : "🤖 From AI"}
            </span>
          </div>
          <CollegeCard data={result} />
        </div>
      )}
    </div>
  );
}
