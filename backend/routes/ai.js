const express = require('express');
const router = express.Router();
const { callGemini, parseGeminiJSON, buildTripPrompt, buildReplanPrompt } = require('../utils/gemini');
const Trip = require('../models/Trip');
const { protect } = require('../middleware/auth');

// POST /api/ai/plan-trip
// Generate a full AI-powered trip itinerary via Gemini 1.5 Flash
router.post('/plan-trip', async (req, res) => {
  try {
    const { from, destination, days, budget, interests, pace } = req.body;

    // Validate required fields
    if (!destination || !days) {
      return res.status(400).json({ error: 'destination and days are required' });
    }

    const prompt = buildTripPrompt({
      from: from || 'your location',
      destination,
      days: parseInt(days),
      budget: budget || 2000,
      interests: Array.isArray(interests) ? interests : ['culture', 'food'],
      pace: pace || 'moderate'
    });

    // Call Gemini AI
    const raw = await callGemini(prompt, 4000);
    const tripData = parseGeminiJSON(raw);

    // Optionally save to DB if user is authenticated (non-blocking)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        await Trip.create({
          user: decoded.id,
          destination: tripData.destination,
          from,
          numberOfDays: parseInt(days),
          budget,
          interests,
          pace,
          itinerary: tripData.days,
          budgetBreakdown: tripData.budgetBreakdown,
          hotels: tripData.hotels,
          transport: tripData.transport,
          tieInsight: tripData.tieInsight
        });
      } catch (_) { /* not logged in — that's fine */ }
    }

    res.json({ success: true, data: tripData });
  } catch (err) {
    console.error('[AI Plan Trip Error]', err.message);
    res.status(500).json({ error: 'AI planning failed: ' + err.message });
  }
});

// POST /api/ai/replan-trip
// Live replanning when traveler is running late
router.post('/replan-trip', async (req, res) => {
  try {
    const { currentLocation, currentTime, remainingStops, missedStops, tripId } = req.body;

    if (!currentTime || !remainingStops) {
      return res.status(400).json({ error: 'currentTime and remainingStops required' });
    }

    const prompt = buildReplanPrompt({
      currentLocation: currentLocation || 'current location',
      currentTime,
      remainingStops: Array.isArray(remainingStops) ? remainingStops : [],
      missedStops: Array.isArray(missedStops) ? missedStops : []
    });

    const raw = await callGemini(prompt, 1000);
    const replanData = parseGeminiJSON(raw);

    res.json({ success: true, data: replanData });
  } catch (err) {
    console.error('[AI Replan Error]', err.message);
    res.status(500).json({ error: 'AI replanning failed: ' + err.message });
  }
});

// POST /api/ai/city-itinerary
// Generate optimized itinerary from manually selected places
router.post('/city-itinerary', async (req, res) => {
  try {
    const { city, places, days } = req.body;
    if (!city || !places || !places.length) {
      return res.status(400).json({ error: 'city and places array required' });
    }

    const prompt = `You are TIE (Travel Intelligence Engine). Plan an optimized visit itinerary for ${city}.

Places selected by the traveler: ${places.join(', ')}
Number of days available: ${days || Math.ceil(places.length / 4)}

Group places into days by walking proximity. Order within each day by logical visit sequence (opening times, crowd patterns, geographic clusters).

Respond ONLY with valid JSON:
{
  "insight": "2-sentence TIE insight on the optimized visit logic",
  "days": [
    {
      "day": 1,
      "activities": [
        { "name": "Place", "time": "09:00", "duration": "1.5h", "description": "Visit tip" }
      ]
    }
  ]
}`;

    const raw = await callGemini(prompt, 1500);
    const data = parseGeminiJSON(raw);
    res.json({ success: true, data });
  } catch (err) {
    console.error('[AI City Itinerary Error]', err.message);
    res.status(500).json({ error: 'AI city planning failed: ' + err.message });
  }
});

// POST /api/ai/nearby-suggestions
// Get nearby hidden gems while traveling between stops
router.post('/nearby-suggestions', async (req, res) => {
  try {
    const { location, nextStop, timeAvailable } = req.body;

    const prompt = `You are TIE. The traveler is walking from ${location} to ${nextStop} with ${timeAvailable || '20 minutes'} to spare.

Suggest 3 nearby hidden gems (cafes, viewpoints, local spots — NOT major tourist attractions).

Respond ONLY with valid JSON:
{
  "suggestions": [
    { "name": "Place", "type": "cafe|viewpoint|shop|market|park", "distanceMeters": 200, "description": "Why it's worth a quick stop", "timeNeeded": "10 min" }
  ]
}`;

    const raw = await callGemini(prompt, 500);
    const data = parseGeminiJSON(raw);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;