import React, { useState } from "react";
import { getFacultyDetails, getAdmissionModes, saveFavorite, addFeedback, getFeedback } from "../api";
import { useAuth } from "../context/AuthContext";

export default function CollegeCard({ data }) {
  const [tab, setTab] = useState("overview");
  const [faculty, setFaculty] = useState(null);
  const [admission, setAdmission] = useState(null);
  const [feedbackList, setFeedbackList] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loadingFaculty, setLoadingFaculty] = useState(false);
  const [loadingAdmission, setLoadingAdmission] = useState(false);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [branch, setBranch] = useState("Computer Science Engineering");
  const [savedMsg, setSavedMsg] = useState("");
  const [fbForm, setFbForm] = useState({ rating: 5, comment: "" });
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbMsg, setFbMsg] = useState("");
  const { user } = useAuth();

  if (!data) return null;

  const loadFeedback = async () => {
    setLoadingFeedback(true);
    try {
      const res = await getFeedback(data.college_name);
      setFeedbackList(res.data.feedback || []);
      setAvgRating(res.data.average_rating || 0);
    } catch {}
    setLoadingFeedback(false);
  };

  const handleTabChange = async (newTab) => {
    setTab(newTab);
    if (newTab === "faculty" && !faculty) {
      setLoadingFaculty(true);
      try {
        const res = await getFacultyDetails(data.college_name, branch);
        setFaculty(res.data.data);
      } catch { setFaculty({ error: true }); }
      setLoadingFaculty(false);
    }
    if (newTab === "admission" && !admission) {
      setLoadingAdmission(true);
      try {
        const res = await getAdmissionModes(data.college_name);
        setAdmission(res.data.data);
      } catch { setAdmission({ error: true }); }
      setLoadingAdmission(false);
    }
    if (newTab === "feedback" && feedbackList.length === 0) {
      await loadFeedback();
    }
  };

  const handleSave = async () => {
    if (!user) { setSavedMsg("Login to save"); setTimeout(() => setSavedMsg(""), 2000); return; }
    try {
      await saveFavorite(data.college_name, data);
      setSavedMsg("✅ Saved!");
    } catch { setSavedMsg("Already saved"); }
    setTimeout(() => setSavedMsg(""), 2000);
  };

  const handleFacultyBranchChange = async (newBranch) => {
    setBranch(newBranch);
    setFaculty(null);
    setLoadingFaculty(true);
    try {
      const res = await getFacultyDetails(data.college_name, newBranch);
      setFaculty(res.data.data);
    } catch { setFaculty({ error: true }); }
    setLoadingFaculty(false);
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!fbForm.comment.trim()) return;
    setFbSubmitting(true);
    try {
      await addFeedback(data.college_name, fbForm.rating, fbForm.comment);
      setFbMsg("✅ Feedback submitted!");
      setFbForm({ rating: 5, comment: "" });
      await loadFeedback();
    } catch { setFbMsg("Failed to submit feedback"); }
    setFbSubmitting(false);
    setTimeout(() => setFbMsg(""), 3000);
  };

  const tabs = [
    { id: "overview", label: "📋 Overview" },
    { id: "faculty", label: "👨🏫 Faculty" },
    { id: "admission", label: "🚪 Admission" },
    { id: "feedback", label: `⭐ Reviews${avgRating > 0 ? ` (${avgRating})` : ""}` },
  ];

  const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n); // eslint-disable-line

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold">{data.college_name}</h2>
            <p className="text-blue-200 text-sm mt-1">📍 {data.location}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            {data.ranking && (
              <span className="bg-yellow-400 text-blue-900 text-xs font-bold px-3 py-1 rounded-full">
                🏆 {data.ranking}
              </span>
            )}
            <button
              onClick={handleSave}
              className="bg-white/20 hover:bg-white/30 text-white text-xs px-3 py-1 rounded-full transition"
            >
              {savedMsg || "❤️ Save"}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => handleTabChange(tb.id)}
            className={`flex-shrink-0 px-4 py-3 text-sm font-medium transition whitespace-nowrap ${
              tab === tb.id
                ? "border-b-2 border-blue-600 text-blue-600 bg-blue-50"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      <div className="p-6">
        {/* Overview Tab */}
        {tab === "overview" && (
          <div className="space-y-4">
            {data.overview && (
              <p className="text-gray-600 text-sm leading-relaxed border-l-4 border-blue-400 pl-3">
                {data.overview}
              </p>
            )}
            {data.courses?.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">📚 Courses Offered</h3>
                <div className="flex flex-wrap gap-2">
                  {data.courses.map((c, i) => (
                    <span key={i} className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full border border-blue-200">{c}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.fees && Object.keys(data.fees).length > 0 && (
                <div className="bg-green-50 rounded-xl p-4">
                  <h3 className="font-semibold text-green-800 mb-2">💰 Fee Structure</h3>
                  {Object.entries(data.fees).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm text-gray-700">
                      <span>{k}</span><span className="font-medium">{v}</span>
                    </div>
                  ))}
                </div>
              )}
              {data.placements && (
                <div className="bg-purple-50 rounded-xl p-4">
                  <h3 className="font-semibold text-purple-800 mb-2">💼 Placements</h3>
                  <div className="text-sm text-gray-700 space-y-1">
                    {data.placements.average_package && (
                      <div className="flex justify-between"><span>Avg Package</span><span className="font-medium">{data.placements.average_package}</span></div>
                    )}
                    {data.placements.highest_package && (
                      <div className="flex justify-between"><span>Highest</span><span className="font-medium">{data.placements.highest_package}</span></div>
                    )}
                    {data.placements.top_recruiters?.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 mb-1">Top Recruiters:</p>
                        <div className="flex flex-wrap gap-1">
                          {data.placements.top_recruiters.slice(0, 4).map((r, i) => (
                            <span key={i} className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded">{r}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            {data.cutoff && Object.keys(data.cutoff).length > 0 && (
              <div className="bg-orange-50 rounded-xl p-4">
                <h3 className="font-semibold text-orange-800 mb-2">✂️ Cutoff Details</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(data.cutoff).map(([k, v]) => (
                    <div key={k} className="text-sm">
                      <span className="text-gray-500">{k}: </span>
                      <span className="font-medium text-gray-800">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Faculty Tab */}
        {tab === "faculty" && (
          <div className="space-y-4">
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">Select Branch</label>
                <select
                  value={branch}
                  onChange={(e) => handleFacultyBranchChange(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none"
                >
                  {["Computer Science Engineering","Electronics and Communication","Mechanical Engineering","Civil Engineering","Electrical Engineering","Information Technology"].map(b => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>
            {loadingFaculty && <div className="text-center py-8 text-gray-500 animate-pulse">Loading faculty details...</div>}
            {faculty && !loadingFaculty && faculty.faculty?.length > 0 && (
              <div className="space-y-3">
                {faculty.faculty.map((f, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-800">{f.name}</p>
                        <p className="text-sm text-blue-600">{f.designation}</p>
                      </div>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{f.experience}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">🎓 {f.qualification}</p>
                    {f.research_areas?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {f.research_areas.map((r, j) => (
                          <span key={j} className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">{r}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Admission Tab */}
        {tab === "admission" && (
          <div className="space-y-4">
            {loadingAdmission && <div className="text-center py-8 text-gray-500 animate-pulse">Loading admission pathways...</div>}
            {admission && !loadingAdmission && (
              <div className="space-y-4">
                {admission.entrance_exams?.length > 0 && (
                  <div className="bg-blue-50 rounded-xl p-4">
                    <h3 className="font-semibold text-blue-800 mb-2">📝 Entrance Exams Accepted</h3>
                    <div className="flex flex-wrap gap-2">
                      {admission.entrance_exams.map((e, i) => (
                        <span key={i} className="bg-blue-100 text-blue-700 text-sm px-3 py-1 rounded-full">{e}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Management Quota", val: admission.management_quota, icon: "🏢" },
                    { label: "Direct Admission", val: admission.direct_admission, icon: "✅" },
                    { label: "NRI Quota", val: admission.nri_quota, icon: "🌍" },
                    { label: "Spot Admission", val: admission.spot_admission, icon: "⚡" },
                  ].map((item, i) => (
                    <div key={i} className={`rounded-xl p-3 text-sm ${item.val ? "bg-green-50 border border-green-200" : "bg-gray-50 border border-gray-200"}`}>
                      <span className="mr-1">{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                      <span className={`ml-2 text-xs font-bold ${item.val ? "text-green-600" : "text-gray-400"}`}>
                        {item.val ? "Available" : "N/A"}
                      </span>
                    </div>
                  ))}
                </div>
                {admission.scholarships?.length > 0 && (
                  <div className="bg-yellow-50 rounded-xl p-4">
                    <h3 className="font-semibold text-yellow-800 mb-2">🎓 Scholarships</h3>
                    <ul className="space-y-1">
                      {admission.scholarships.map((s, i) => <li key={i} className="text-sm text-gray-700">• {s}</li>)}
                    </ul>
                  </div>
                )}
                {admission.counselling_steps?.length > 0 && (
                  <div className="bg-purple-50 rounded-xl p-4">
                    <h3 className="font-semibold text-purple-800 mb-2">📋 Counselling Process</h3>
                    <ol className="space-y-1">
                      {admission.counselling_steps.map((s, i) => (
                        <li key={i} className="text-sm text-gray-700 flex gap-2">
                          <span className="bg-purple-200 text-purple-800 text-xs w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">{i + 1}</span>
                          {s}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {admission.contact && (
                  <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 space-y-1">
                    <h3 className="font-semibold text-gray-800 mb-2">📞 Contact</h3>
                    {admission.contact.phone && <p>📱 {admission.contact.phone}</p>}
                    {admission.contact.email && <p>📧 {admission.contact.email}</p>}
                    {admission.contact.website && <p>🌐 {admission.contact.website}</p>}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Feedback Tab */}
        {tab === "feedback" && (
          <div className="space-y-5">
            {/* Rating summary */}
            {avgRating > 0 && (
              <div className="bg-yellow-50 rounded-xl p-4 flex items-center gap-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-yellow-600">{avgRating}</p>
                  <p className="text-yellow-500 text-lg">{"★".repeat(Math.round(avgRating))}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">Overall Rating</p>
                  <p className="text-sm text-gray-500">{feedbackList.length} review{feedbackList.length !== 1 ? "s" : ""}</p>
                </div>
              </div>
            )}

            {/* Add feedback form */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h3 className="font-semibold text-gray-800 mb-3">✍️ Write a Review</h3>
              <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Your Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFbForm({ ...fbForm, rating: star })}
                        className={`text-2xl transition ${star <= fbForm.rating ? "text-yellow-400" : "text-gray-300"}`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-gray-500 self-center">{fbForm.rating}/5</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Your Comment</label>
                  <textarea
                    value={fbForm.comment}
                    onChange={(e) => setFbForm({ ...fbForm, comment: e.target.value })}
                    placeholder="Share your experience about this college..."
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
                {fbMsg && <p className="text-sm text-green-600">{fbMsg}</p>}
                <button
                  type="submit"
                  disabled={fbSubmitting || !fbForm.comment.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition"
                >
                  {fbSubmitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>

            {/* Feedback list */}
            {loadingFeedback && <div className="text-center py-4 text-gray-500 animate-pulse">Loading reviews...</div>}
            {!loadingFeedback && feedbackList.length === 0 && (
              <p className="text-center text-gray-400 py-4">No reviews yet. Be the first to review!</p>
            )}
            <div className="space-y-3">
              {feedbackList.map((fb, i) => (
                <div key={i} className="bg-white border border-gray-100 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-1">
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{fb.reviewer_name}</p>
                      <p className="text-yellow-400 text-sm">{"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}</p>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(fb.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{fb.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
