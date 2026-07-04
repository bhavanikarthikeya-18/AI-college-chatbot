# 🎓 AI-Based College Information Chatbot

A full-stack AI-powered college information platform with chatbot, multilingual support, comparison charts, and admission prediction.

---

## 🚀 How to Run Locally

### 1. Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000

---

### 2. Frontend (React)

```bash
cd frontend
npm install
npm start
```

Frontend runs at: http://localhost:3000

---

## 📁 Project Structure

```
college-ai-hackathoon/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env                     # MongoDB URI + OpenRouter API Key
│   ├── database/
│   │   └── connection.py        # MongoDB Atlas connection
│   ├── models/
│   │   └── college.py           # Pydantic models
│   ├── routes/
│   │   ├── search.py            # POST /search_college
│   │   ├── compare.py           # POST /compare_colleges
│   │   ├── translate.py         # POST /translate_content
│   │   ├── predict.py           # POST /predict_admission
│   │   └── chatbot.py           # POST /chatbot_query
│   └── services/
│       └── ai_service.py        # OpenRouter AI integration
│
└── frontend/
    └── src/
        ├── App.js
        ├── api.js               # Axios API calls
        ├── components/
        │   ├── Sidebar.jsx      # Navigation + language switcher
        │   ├── Chatbot.jsx      # Floating voice chatbot
        │   ├── CollegeCard.jsx  # College info display
        │   └── CompareChart.jsx # Chart.js comparison
        └── pages/
            ├── Home.jsx         # Dashboard homepage
            ├── Search.jsx       # College search
            ├── Compare.jsx      # College comparison
            └── Predict.jsx      # Admission predictor
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔍 College Search | Search any Indian college, AI fetches & stores data |
| ⚖️ Compare Colleges | Side-by-side comparison with bar charts |
| 🎯 Admission Predictor | Enter rank + branch → get Safe/Moderate/Dream colleges |
| 💬 Voice Chatbot | Floating chatbot with voice input & text-to-speech |
| 🌐 Multilingual | English, Hindi, Telugu support |
| 🗄️ Smart Caching | MongoDB stores AI responses to avoid repeat API calls |

---

## 🔑 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/search_college` | Search college info |
| POST | `/compare_colleges` | Compare two colleges |
| POST | `/translate_content` | Translate text |
| POST | `/predict_admission` | Predict admission chances |
| POST | `/chatbot_query` | Chat with AI assistant |

---

## 🛠️ Tech Stack

- **Frontend**: React.js, Tailwind CSS, Chart.js, SpeechRecognition API
- **Backend**: Python FastAPI, Motor (async MongoDB)
- **Database**: MongoDB Atlas
- **AI**: OpenRouter API (meta-llama/llama-3.1-8b-instruct)
