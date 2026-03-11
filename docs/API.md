# TIE — API Documentation

Base URL: `http://localhost:5000/api`

---

## Authentication

### POST /auth/signup
Register a new user.
```json
Body: { "name": "Alice", "email": "alice@example.com", "password": "secret123" }
Response: { "token": "JWT_TOKEN", "user": { "id", "name", "email" } }
```

### POST /auth/login
```json
Body: { "email": "alice@example.com", "password": "secret123" }
Response: { "token": "JWT_TOKEN", "user": { ... } }
```

---

## AI Endpoints (rate limited: 30 requests / 15 min)

### POST /ai/plan-trip
Generate a full AI trip itinerary via Gemini 1.5 Flash.
```json
Body: {
  "from": "Mumbai",
  "destination": "Italy",
  "days": 5,
  "budget": 2000,
  "interests": ["Culture", "Food"],
  "pace": "moderate"
}
Response: {
  "success": true,
  "data": {
    "destination": "Rome, Italy",
    "intentAnalysis": "...",
    "days": [ { "day": 1, "activities": [...] } ],
    "budgetBreakdown": { "travel": "$600", "stay": "$120/night", "food": "$60/day", "activities": "$200" },
    "hotels": [ { "name": "...", "stars": 4, "area": "...", "pricePerNight": "$120" } ],
    "transport": ["..."],
    "tieInsight": "..."
  }
}
```

### POST /ai/replan-trip
Live replanning when traveler is running late.
```json
Body: {
  "currentLocation": "Pantheon",
  "currentTime": "15:30",
  "remainingStops": ["Trevi Fountain", "Piazza Navona"],
  "missedStops": []
}
```

### POST /ai/city-itinerary
Generate optimized itinerary from selected places.
```json
Body: { "city": "Rome", "places": ["Colosseum", "Vatican"], "days": 2 }
```

### POST /ai/nearby-suggestions
Get hidden gems between stops.
```json
Body: { "location": "Pantheon", "nextStop": "Trevi Fountain", "timeAvailable": "20 minutes" }
```

---

## Places

### GET /places/city?city=Rome&limit=12
Fetch attractions from Google Places API (or demo data if key not set).

### GET /places/hotels?lat=41.9&lng=12.49
Fetch nearby hotels.

---

## Safety (Overpass API)

### GET /safety/nearby?lat=41.9&lng=12.49&radius=3000
Returns nearest hospitals and police stations.

---

## Trips (requires JWT)

### GET /trips — all user trips
### GET /trips/active — active trip
### GET /trips/:id — single trip
### PATCH /trips/:id/activate — start a trip
### DELETE /trips/:id — delete trip
