import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import Chatbot from "./components/Chatbot";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Compare from "./pages/Compare";
import Predict from "./pages/Predict";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Saved from "./pages/Saved";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import "./index.css";

export default function App() {
  const [language, setLanguage] = useState("English");

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen bg-slate-100">
          <Sidebar language={language} setLanguage={setLanguage} />
          <main className="ml-64 flex-1 p-6 max-w-5xl">
            <Routes>
              <Route path="/" element={<Home language={language} />} />
              <Route path="/search" element={<Search />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/predict" element={<Predict language={language} />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/saved" element={<Saved />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/admin" element={<Admin />} />
            </Routes>
          </main>
          <Chatbot language={language} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
