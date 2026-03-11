# TIE — Travel Intelligence Engine

TIE (Travel Intelligence Engine) is a full-stack AI-powered travel planning web application that helps users plan trips intelligently with AI-generated itineraries, real-time location exploration, and safety insights.

## 🌐 Live Demo

Frontend: https://tie-chi.vercel.app
Backend API: https://tie-st7i.onrender.com

## 🚀 Features

* AI-generated travel itinerary planning
* User authentication with JWT
* City exploration and place recommendations
* Live trip management
* Smart travel alarm system
* Safety information for travel locations

## 🛠 Tech Stack

Frontend

* React (Vite)
* TailwindCSS
* Axios

Backend

* Node.js
* Express.js
* MongoDB (Atlas)
* JWT Authentication

AI & APIs

* Gemini AI API
* External Places API

Deployment

* Frontend: Vercel
* Backend: Render

## 📁 Project Structure

```
TIE
├── backend
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── utils
│   └── server.js
│
├── frontend
│   ├── src
│   │   ├── components
│   │   ├── hooks
│   │   ├── pages
│   │   ├── styles
│   │   └── utils
│   └── App.jsx
│
├── docs
└── README.md
```

## ⚙️ Installation (Local Setup)

Clone the repository

```
git clone https://github.com/sreeshanth20/TIE.git
cd TIE
```

Install backend dependencies

```
cd backend
npm install
```

Install frontend dependencies

```
cd ../frontend
npm install
```

Run backend

```
npm run dev
```

Run frontend

```
npm run dev
```

## 🔑 Environment Variables

Backend `.env`

```
MONGODB_URI=
GEMINI_API_KEY=
JWT_SECRET=
```

Frontend `.env`

```
VITE_API_URL=http://localhost:5000
```

## 📌 Future Improvements

* Real-time travel alerts
* Mobile responsive improvements
* Trip sharing between users
* More AI-based travel suggestions

---

Built by **Sreeshanth Reddy**
