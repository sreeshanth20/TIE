# TIE — Travel Intelligence Engine

> Next-generation AI travel intelligence platform powered by Google Gemini 1.5 Flash

## Quick Start

```bash
# 1. Clone / extract the project
cd TIE

# 2. Setup Backend
cd backend
cp .env.example .env          # fill in your API keys
npm install
npm run dev                   # runs on http://localhost:5000

# 3. Setup Frontend (new terminal)
cd ../frontend
cp .env.example .env          # set VITE_API_URL etc.
npm install
npm run dev                   # runs on http://localhost:5173
```

## Required API Keys (add to backend/.env)

| Key | Where to get |
|-----|-------------|
| `GEMINI_API_KEY` | https://aistudio.google.com/app/apikey |
| `GOOGLE_PLACES_API_KEY` | https://console.cloud.google.com (Places API) |
| `MONGODB_URI` | https://cloud.mongodb.com (free cluster) |
| `JWT_SECRET` | any random 32-char string |

## Features

- ✦ **AI Trip Planner** — Gemini 1.5 Flash generates day-wise itineraries
- 🌍 **Country → City → Places** — Google Places API with map routes
- 🔔 **Smart Location Alarm** — GPS proximity alerts
- 📍 **Live Trip Mode** — Real-time adaptive itinerary with delay detection
- 🗺 **Leaflet.js Maps** — OpenStreetMap + OSRM routing
- 🏥 **Safety Markers** — Overpass API for hospitals & police
- 🔐 **JWT Auth** — Signup / Login with protected routes

## Tech Stack

**Frontend:** React + Vite, Tailwind CSS, React Router, Leaflet.js  
**Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT  
**AI:** Google Gemini 1.5 Flash  
**Maps:** OpenStreetMap, OSRM, Leaflet.js  
**Data:** Google Places API, Overpass API  
