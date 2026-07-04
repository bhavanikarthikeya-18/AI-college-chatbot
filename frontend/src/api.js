import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:8000" });

const authHeader = () => {
  const token = localStorage.getItem("college_ai_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const registerUser = (name, email, password) =>
  API.post("/register_user", { name, email, password });

export const loginUser = (email, password) =>
  API.post("/login_user", { email, password });

export const loginAdmin = (email, password) =>
  API.post("/login_admin", { email, password });

export const saveFavorite = (college_name, college_data) =>
  API.post("/save_favorite", { college_name, college_data }, { headers: authHeader() });

export const getFavorites = () =>
  API.get("/get_favorites", { headers: authHeader() });

export const removeFavorite = (college_name) =>
  API.delete(`/remove_favorite/${encodeURIComponent(college_name)}`, { headers: authHeader() });

export const getHistory = () =>
  API.get("/get_history", { headers: authHeader() });

export const searchCollege = (college_name) =>
  API.post("/search_college", { college_name });

export const compareColleges = (college1, college2) =>
  API.post("/compare_colleges", { college1, college2 }, { headers: authHeader() });

export const translateContent = (text, target_language) =>
  API.post("/translate_content", { text, target_language });

export const predictEligibility = (rank, branch, category, state, exam) =>
  API.post("/predict_eligibility", { rank, branch, category, state, exam }, { headers: authHeader() });

export const predictAdmission = (rank, branch) =>
  API.post("/predict_admission", { rank, branch });

export const chatbotQuery = (message, language) =>
  API.post("/chatbot_query", { message, language });

export const getFacultyDetails = (college_name, branch) =>
  API.post("/faculty_details", { college_name, branch });

export const getAdmissionModes = (college_name) =>
  API.post("/admission_modes", { college_name });

export const addFeedback = (college_name, rating, comment, reviewer_name) =>
  API.post("/add_feedback", { college_name, rating, comment, reviewer_name }, { headers: authHeader() });

export const getFeedback = (college_name) =>
  API.get(`/get_feedback/${encodeURIComponent(college_name)}`);

export const adminListColleges = () =>
  API.get("/admin/colleges", { headers: authHeader() });

export const adminUpdateCollege = (college_id, updated_data) =>
  API.put("/admin/update_college", { college_id, updated_data }, { headers: authHeader() });

export const adminDeleteCollege = (college_id) =>
  API.delete(`/admin/delete_college/${college_id}`, { headers: authHeader() });

export const adminGetAllFeedback = () =>
  API.get("/admin/all_feedback", { headers: authHeader() });

export const adminDeleteFeedback = (college_name) =>
  API.delete(`/admin/delete_feedback/${encodeURIComponent(college_name)}`, { headers: authHeader() });
