import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { adminListColleges, adminUpdateCollege, adminDeleteCollege, adminGetAllFeedback, adminDeleteFeedback } from "../api";

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("colleges");
  const [colleges, setColleges] = useState([]);
  const [allFeedback, setAllFeedback] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingCollege, setEditingCollege] = useState(null);
  const [editJson, setEditJson] = useState("");
  const [msg, setMsg] = useState("");

  const loadColleges = async () => {
    setLoading(true);
    try {
      const res = await adminListColleges();
      setColleges(res.data.colleges || []);
    } catch { setMsg("Failed to load colleges"); }
    setLoading(false);
  };

  const loadFeedback = async () => {
    setLoading(true);
    try {
      const res = await adminGetAllFeedback();
      setAllFeedback(res.data.feedback || []);
    } catch { setMsg("Failed to load feedback"); }
    setLoading(false);
  };

  useEffect(() => {
    if (activeSection === "colleges") loadColleges();
    if (activeSection === "feedback") loadFeedback();
  }, [activeSection]);

  if (!user || user.role !== "admin") {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
        <div className="text-5xl mb-4">🚫</div>
        <h2 className="text-xl font-bold text-gray-800">Admin Access Only</h2>
        <button onClick={() => navigate("/login")} className="mt-4 bg-red-600 text-white px-6 py-2 rounded-xl">
          Admin Login
        </button>
      </div>
    );
  }

  const handleEdit = (college) => {
    setEditingCollege(college);
    const { _id, ...rest } = college;
    setEditJson(JSON.stringify(rest, null, 2));
  };

  const handleSaveEdit = async () => {
    try {
      const parsed = JSON.parse(editJson);
      await adminUpdateCollege(editingCollege._id, parsed);
      setMsg("✅ College updated successfully");
      setEditingCollege(null);
      loadColleges();
    } catch (e) {
      setMsg("❌ Invalid JSON or update failed: " + e.message);
    }
    setTimeout(() => setMsg(""), 3000);
  };

  const handleDelete = async (college) => {
    if (!window.confirm(`Delete "${college.college_name}"? This cannot be undone.`)) return;
    try {
      await adminDeleteCollege(college._id);
      setMsg("✅ College deleted");
      setColleges((prev) => prev.filter((c) => c._id !== college._id));
    } catch { setMsg("❌ Delete failed"); }
    setTimeout(() => setMsg(""), 3000);
  };

  const handleDeleteFeedback = async (collegeName) => {
    if (!window.confirm(`Delete all feedback for "${collegeName}"?`)) return;
    try {
      await adminDeleteFeedback(collegeName);
      setMsg("✅ Feedback deleted");
      loadFeedback();
    } catch { setMsg("❌ Failed"); }
    setTimeout(() => setMsg(""), 3000);
  };

  const sections = [
    { id: "colleges", label: "🏫 Colleges", count: colleges.length },
    { id: "feedback", label: "⭐ Feedback", count: allFeedback.length },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-red-700 to-red-900 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold">🛡️ Admin Dashboard</h1>
        <p className="text-red-200 text-sm mt-1">Welcome, {user.name} — Full database control</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: "🏫", label: "Colleges in DB", val: colleges.length },
          { icon: "⭐", label: "Total Reviews", val: allFeedback.length },
          { icon: "👤", label: "Admin", val: user.name },
          { icon: "🔑", label: "Role", val: "Super Admin" },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100">
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className="text-xl font-bold text-gray-800">{s.val}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 bg-white rounded-2xl shadow-sm p-2">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition ${
              activeSection === s.id ? "bg-red-600 text-white" : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {s.label} {s.count > 0 && `(${s.count})`}
          </button>
        ))}
      </div>

      {msg && (
        <div className={`rounded-xl px-4 py-2 text-sm font-medium ${msg.startsWith("✅") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {msg}
        </div>
      )}

      {/* Edit Modal */}
      {editingCollege && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-bold text-gray-800">✏️ Edit: {editingCollege.college_name}</h2>
              <button onClick={() => setEditingCollege(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <p className="text-xs text-gray-500 mb-2">Edit the JSON data below. Do not include the _id field.</p>
              <textarea
                value={editJson}
                onChange={(e) => setEditJson(e.target.value)}
                className="w-full h-80 border border-gray-300 rounded-xl p-3 text-xs font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="p-4 border-t flex gap-3">
              <button
                onClick={handleSaveEdit}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl text-sm font-medium transition"
              >
                💾 Save Changes
              </button>
              <button
                onClick={() => setEditingCollege(null)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-xl text-sm font-medium transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Colleges Section */}
      {activeSection === "colleges" && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-bold text-gray-800">College Database</h2>
            <button onClick={loadColleges} className="text-sm text-blue-600 hover:underline">↻ Refresh</button>
          </div>
          {loading ? (
            <div className="p-12 text-center text-gray-500 animate-pulse">Loading...</div>
          ) : colleges.length === 0 ? (
            <div className="p-12 text-center text-gray-400">No colleges in database yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-3 text-gray-600 font-medium">College Name</th>
                    <th className="text-left px-4 py-3 text-gray-600 font-medium">Location</th>
                    <th className="text-left px-4 py-3 text-gray-600 font-medium">Ranking</th>
                    <th className="text-left px-4 py-3 text-gray-600 font-medium">Last Updated</th>
                    <th className="text-center px-4 py-3 text-gray-600 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {colleges.map((c, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-4 py-3 font-medium text-gray-800">{c.college_name}</td>
                      <td className="px-4 py-3 text-gray-600">{c.location || "—"}</td>
                      <td className="px-4 py-3 text-gray-600">{c.ranking || "—"}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{c.last_updated || "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleEdit(c)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs px-3 py-1.5 rounded-lg transition font-medium"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDelete(c)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 text-xs px-3 py-1.5 rounded-lg transition font-medium"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Feedback Section */}
      {activeSection === "feedback" && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-bold text-gray-800">All Student Reviews</h2>
            <button onClick={loadFeedback} className="text-sm text-blue-600 hover:underline">↻ Refresh</button>
          </div>
          {loading ? (
            <div className="p-12 text-center text-gray-500 animate-pulse">Loading...</div>
          ) : allFeedback.length === 0 ? (
            <div className="p-12 text-center text-gray-400">No feedback yet</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {allFeedback.map((fb, i) => (
                <div key={i} className="p-4 flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800 text-sm">{fb.college_name}</span>
                      <span className="text-yellow-400 text-sm">{"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}</span>
                    </div>
                    <p className="text-sm text-gray-600">{fb.comment}</p>
                    <p className="text-xs text-gray-400 mt-1">by {fb.reviewer_name} • {new Date(fb.created_at).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteFeedback(fb.college_name)}
                    className="text-red-400 hover:text-red-600 text-xs px-2 py-1 rounded flex-shrink-0"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
