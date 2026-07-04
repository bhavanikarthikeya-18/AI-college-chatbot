import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
        <div className="text-5xl mb-4">👤</div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Not Logged In</h2>
        <button onClick={() => navigate("/login")} className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700">
          Login
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-700 to-purple-700 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-3xl">
            {user.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-blue-200">{user.email}</p>
            <span className={`text-xs px-3 py-1 rounded-full mt-1 inline-block ${user.role === "admin" ? "bg-red-500" : "bg-green-500"}`}>
              {user.role === "admin" ? "🛡️ Admin" : "👨🎓 Student"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: "❤️", label: "Saved Colleges", path: "/saved", color: "from-red-400 to-red-500" },
          { icon: "🔍", label: "Search Colleges", path: "/search", color: "from-blue-400 to-blue-500" },
          { icon: "🎯", label: "Predict Eligibility", path: "/predict", color: "from-green-400 to-green-500" },
        ].map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`bg-gradient-to-r ${item.color} text-white rounded-2xl p-5 text-left hover:opacity-90 transition shadow-md`}
          >
            <div className="text-2xl mb-1">{item.icon}</div>
            <div className="font-medium">{item.label}</div>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-bold text-gray-800 mb-4">Account Details</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">Name</span>
            <span className="font-medium">{user.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">Email</span>
            <span className="font-medium">{user.email}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Role</span>
            <span className="font-medium capitalize">{user.role}</span>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate("/"); }}
          className="mt-4 w-full bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-xl text-sm font-medium transition"
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
}
