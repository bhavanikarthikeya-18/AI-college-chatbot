import React, { useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  RadialLinearScale, PointElement, LineElement, Filler,
  Title, Tooltip, Legend,
} from "chart.js";
import { Bar, Radar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  RadialLinearScale, PointElement, LineElement, Filler,
  Title, Tooltip, Legend
);

export default function CompareChart({ data }) {
  const [chartType, setChartType] = useState("bar");
  if (!data || !data.college1 || !data.college2) return null;

  const c1 = data.college1;
  const c2 = data.college2;

  const barData = {
    labels: ["Avg Fees (₹L)", "Avg Placement (₹L)", "Highest Placement (₹L)", "Courses"],
    datasets: [
      {
        label: c1.name || "College 1",
        data: [
          Math.round((c1.avg_fees || 0) / 100000),
          Math.round((c1.avg_placement || 0) / 100000),
          Math.round((c1.highest_placement || 0) / 100000),
          c1.courses_count || 0,
        ],
        backgroundColor: "rgba(59,130,246,0.7)",
        borderColor: "rgba(59,130,246,1)",
        borderWidth: 2, borderRadius: 6,
      },
      {
        label: c2.name || "College 2",
        data: [
          Math.round((c2.avg_fees || 0) / 100000),
          Math.round((c2.avg_placement || 0) / 100000),
          Math.round((c2.highest_placement || 0) / 100000),
          c2.courses_count || 0,
        ],
        backgroundColor: "rgba(139,92,246,0.7)",
        borderColor: "rgba(139,92,246,1)",
        borderWidth: 2, borderRadius: 6,
      },
    ],
  };

  const radarData = {
    labels: ["Fees", "Placement", "Ranking Score", "Faculty", "Infrastructure", "Courses"],
    datasets: [
      {
        label: c1.name || "College 1",
        data: [
          Math.min(10, Math.round((c1.avg_fees || 0) / 100000)),
          Math.min(10, Math.round((c1.avg_placement || 0) / 200000)),
          10 - Math.min(9, parseInt(c1.ranking) || 5),
          Math.min(10, Math.round((c1.faculty_strength || 100) / 20)),
          c1.infrastructure_score || 7,
          Math.min(10, Math.round((c1.courses_count || 15) / 3)),
        ],
        backgroundColor: "rgba(59,130,246,0.2)",
        borderColor: "rgba(59,130,246,1)",
        pointBackgroundColor: "rgba(59,130,246,1)",
        borderWidth: 2,
      },
      {
        label: c2.name || "College 2",
        data: [
          Math.min(10, Math.round((c2.avg_fees || 0) / 100000)),
          Math.min(10, Math.round((c2.avg_placement || 0) / 200000)),
          10 - Math.min(9, parseInt(c2.ranking) || 5),
          Math.min(10, Math.round((c2.faculty_strength || 100) / 20)),
          c2.infrastructure_score || 7,
          Math.min(10, Math.round((c2.courses_count || 15) / 3)),
        ],
        backgroundColor: "rgba(139,92,246,0.2)",
        borderColor: "rgba(139,92,246,1)",
        pointBackgroundColor: "rgba(139,92,246,1)",
        borderWidth: 2,
      },
    ],
  };

  const tableRows = [
    { label: "📍 Location", v1: c1.location, v2: c2.location },
    { label: "🏆 Ranking", v1: c1.ranking, v2: c2.ranking },
    { label: "💰 Avg Fees", v1: `₹${(c1.avg_fees || 0).toLocaleString()}`, v2: `₹${(c2.avg_fees || 0).toLocaleString()}` },
    { label: "💼 Avg Package", v1: `₹${(c1.avg_placement || 0).toLocaleString()}`, v2: `₹${(c2.avg_placement || 0).toLocaleString()}` },
    { label: "🚀 Highest Package", v1: `₹${(c1.highest_placement || 0).toLocaleString()}`, v2: `₹${(c2.highest_placement || 0).toLocaleString()}` },
    { label: "👨‍🏫 Faculty Strength", v1: c1.faculty_strength, v2: c2.faculty_strength },
    { label: "🏗️ Infrastructure", v1: `${c1.infrastructure_score || "N/A"}/10`, v2: `${c2.infrastructure_score || "N/A"}/10` },
    { label: "📚 Courses", v1: c1.courses_count, v2: c2.courses_count },
    { label: "🎓 Established", v1: c1.established, v2: c2.established },
    { label: "🌆 Location Advantage", v1: c1.location_advantage, v2: c2.location_advantage },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 space-y-6">
      {/* Chart toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setChartType("bar")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${chartType === "bar" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
        >
          📊 Bar Chart
        </button>
        <button
          onClick={() => setChartType("radar")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${chartType === "radar" ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
        >
          🕸️ Radar Chart
        </button>
      </div>

      <div style={{ height: "320px", position: "relative" }}>
        {chartType === "bar"
          ? <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "top" } }, scales: { y: { beginAtZero: true } } }} />
          : <Radar data={radarData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "top" } }, scales: { r: { beginAtZero: true, max: 10 } } }} />
        }
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left px-4 py-2 text-gray-500 font-medium">Parameter</th>
              <th className="text-center px-4 py-2 text-blue-700 font-bold">{c1.name}</th>
              <th className="text-center px-4 py-2 text-purple-700 font-bold">{c2.name}</th>
            </tr>
          </thead>
          <tbody>
            {tableRows.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                <td className="px-4 py-2 text-gray-600">{row.label}</td>
                <td className="px-4 py-2 text-center font-medium text-gray-800">{row.v1 || "N/A"}</td>
                <td className="px-4 py-2 text-center font-medium text-gray-800">{row.v2 || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.summary && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
          <p className="text-sm text-gray-700 leading-relaxed">
            <span className="font-semibold text-blue-800">🤖 AI Summary: </span>{data.summary}
          </p>
        </div>
      )}
    </div>
  );
}
