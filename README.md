
# PixelSnitch 🔍

**PixelSnitch is an AI-powered UX audit tool that exposes usability issues in any website.**

Instead of relying on subjective design reviews, PixelSnitch scans a webpage, analyzes its structure and content, and generates **evidence-backed UX recommendations** using AI.

It helps founders, designers, and developers identify usability problems **before users do.**

---

# 🚀 Live Demo

Frontend  
https://pixelsnitch.vercel.app

Backend API  
https://pixelsnitch-backend.onrender.com

---

# ✨ Features

### 🔎 Automated UX Analysis
Paste any public URL and PixelSnitch scans the page to detect UX issues.

### 🕷️ Page Crawling Engine
The backend fetches the page, extracts DOM structure, and gathers UX signals.

### 🤖 AI-Powered UX Diagnosis
Gemini LLM evaluates the page across multiple UX categories:

- Clarity
- Layout
- Navigation
- Accessibility
- Trust signals
- Conversion flow

### 📊 Actionable Reports
Each analysis returns:
- UX issues
- Explanation of why the issue matters
- Evidence from the page
- Suggested improvements

### 📜 Scan History
Users can view previous website audits.

### ⚙️ System Status Monitoring
Status dashboard tracks:
- Backend API health
- LLM availability
- Crawl engine readiness

---

# 🧠 How PixelSnitch Works

1️⃣ User submits a URL  
2️⃣ Backend crawls the page and extracts DOM signals  
3️⃣ Extracted data is sent to Gemini AI  
4️⃣ AI analyzes usability patterns  
5️⃣ A structured UX report is generated  

Average analysis time: **~20–30 seconds**

---

# 🏗️ Architecture

User Browser
      │
      ▼
React Frontend (Vite)
      │
      │ API Requests
      ▼
Node.js Backend (Express)
      │
      │ Page crawling + DOM extraction
      ▼
Gemini AI API
      │
      ▼
Structured UX Report

---

# 🧰 Tech Stack

## Frontend
- React
- Vite
- CSS
- Axios

## Backend
- Node.js
- Express
- Google Gemini API
- Express Rate Limit
- CORS Protection

## Deployment
- Vercel (Frontend)
- Render (Backend)

---

# 🛡️ Security & API Protection

To prevent API abuse and control AI usage costs:

- Rate limiting on `/api/analyze`
- Global daily request cap
- CORS restricted to frontend domain
- Request body size limits

---

# 📂 Project Structure

PixelSnitch
│
├── frontend
│   ├── src
│   │   ├── pages
│   │   ├── components
│   │   ├── styles
│   │   └── utils
│   │
│   └── vite.config.js
│
├── backend
│   ├── routes
│   │   ├── analyze.js
│   │   ├── history.js
│   │   └── status.js
│   │
│   ├── services
│   │   └── gemini.js
│   │
│   └── index.js
│
└── README.md

---

# ⚙️ Running Locally

## 1️⃣ Clone the repository

git clone https://github.com/anmoltiwari0712/PixelSnitch.git
cd PixelSnitch

---

# Backend Setup

cd backend
npm install

Create `.env`

GEMINI_API_KEY=your_api_key
PORT=3001

Run backend

npm run dev

---

# Frontend Setup

cd frontend
npm install

Create `.env`

VITE_API_URL=http://localhost:3001

Run frontend

npm run dev

---

# 🌍 Deployment

### Backend
Hosted on **Render**

Environment variables configured via Render dashboard.

### Frontend
Hosted on **Vercel**

Environment variables configured via Vercel dashboard.

---

# 📸 Screenshots

### Homepage
(Add screenshot here)

### UX Analysis Report
(Add screenshot here)

### System Status Dashboard
(Add screenshot here)

---

# 📈 Future Improvements

- UX scoring system
- Screenshot evidence for issues
- Website comparison mode
- Export report as PDF
- User authentication
- Team collaboration

---

# 👨‍💻 Author

**Anmol Tiwari**

GitHub  
https://github.com/anmoltiwari0712
