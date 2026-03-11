/**
 * TIE — Gemini AI Integration
 * Fixed for free-tier keys: gemini-2.0-flash has limit:0, use gemini-2.5-flash instead
 */
const axios = require('axios');

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// Confirmed available from YOUR ListModels output.
// gemini-2.0-flash is EXCLUDED — your free tier quota for it is 0.
// gemini-2.5-flash is the correct free-tier model.
const MODELS_TO_TRY = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-flash-latest',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash-001',
  'gemini-2.5-pro',
];

let workingModel = null;

async function callGemini(prompt, maxTokens = 2000) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('your_gemini') || apiKey.includes('paste_your')) {
    throw new Error('GEMINI_API_KEY not set in backend/.env');
  }

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.8, topP: 0.95, maxOutputTokens: maxTokens }
  };

  const orderedModels = workingModel
    ? [workingModel, ...MODELS_TO_TRY.filter(m => m !== workingModel)]
    : MODELS_TO_TRY;

  let lastError = null;

  for (const model of orderedModels) {
    try {
      console.log(`[Gemini] Trying: ${model}`);
      const url = `${GEMINI_BASE}/${model}:generateContent?key=${apiKey}`;
      const response = await axios.post(url, body, { timeout: 60000 });
      const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Empty response');
      workingModel = model;
      console.log(`[Gemini] ✅ Success: ${model}`);
      return text;
    } catch (err) {
      lastError = err;
      const status = err.response?.status;
      const msg = err.response?.data?.error?.message || err.message;
      console.warn(`[Gemini] ✗ ${model} (${status}): ${msg.substring(0, 100)}`);
      if (status === 403 || status === 401) throw new Error('Gemini API key unauthorized');
      if (status === 429) {
        const wait = Math.min(5000, (msg.match(/retry in ([\d.]+)s/) || [])[1] * 1000 || 3000);
        console.log(`[Gemini] Rate limited, waiting ${(wait/1000).toFixed(1)}s...`);
        await new Promise(r => setTimeout(r, wait));
      }
      continue;
    }
  }

  throw new Error('All Gemini models failed: ' + (lastError?.response?.data?.error?.message || lastError?.message || 'Unknown').substring(0, 150));
}

function parseGeminiJSON(raw) {
  // Strip markdown fences
  let cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  // Extract the JSON object
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) cleaned = match[0];

  // Attempt 1: direct parse
  try {
    return JSON.parse(cleaned);
  } catch (e1) {
    // Attempt 2: fix common Gemini JSON issues
    try {
      const fixed = cleaned
        // Remove trailing commas before } or ]
        .replace(/,\s*([}\]])/g, '$1')
        // Fix unescaped newlines inside strings
        .replace(/("(?:[^"\\]|\\.)*")|\n/g, (m, str) => str ? m : ' ')
        // Fix single quotes used instead of double quotes (rare)
        .replace(/:\s*'([^']*)'/g, ': "$1"');
      return JSON.parse(fixed);
    } catch (e2) {
      // Attempt 3: truncated JSON — try to close open structures
      try {
        let partial = cleaned;
        // Count open braces/brackets and close them
        const opens = (partial.match(/[{[]/g) || []).length;
        const closes = (partial.match(/[}\]]/g) || []).length;
        const diff = opens - closes;
        // Remove any trailing incomplete key-value pair
        partial = partial.replace(/,?\s*"[^"]*"\s*:\s*[^,}\]]*$/, '');
        for (let i = 0; i < diff; i++) partial += i === diff - 1 ? '}' : ']';
        return JSON.parse(partial);
      } catch (e3) {
        throw new Error('JSON parse failed after all repair attempts: ' + e1.message);
      }
    }
  }
}

function buildTripPrompt({ from, destination, days, budget, interests, pace }) {
  const maxAct = days <= 3 ? 4 : 3;
  const lines = [
    "You are TIE (Travel Intelligence Engine), expert AI travel planner.",
    "",
    `Plan a ${days}-day trip from ${from} to ${destination}.`,
    `Budget: $${budget} USD. Interests: ${interests.join(", ")}. Pace: ${pace}.`,
    `Keep descriptions under 10 words. Max ${maxAct} activities per day.`,
    "",
    "Return ONLY compact valid JSON, no markdown, no trailing commas:",
    JSON.stringify({
      destination: "City, Country",
      intentAnalysis: "One sentence insight",
      tieInsight: "One sentence on itinerary logic",
      days: [{ day: 1, theme: "Theme", activities: [{ name: "Place", time: "09:00", duration: "1.5h", location: "Area", description: "Short tip", category: "landmark" }] }],
      budgetBreakdown: { travel: "$X", stay: "$X/night", food: "$X/day", activities: "$X" },
      hotels: [{ name: "Hotel", stars: 4, area: "District", pricePerNight: "$X", highlight: "One line" }],
      transport: ["Option 1", "Option 2"]
    }, null, 2)
  ];
  return lines.join("\n");
}
function buildReplanPrompt({ currentLocation, currentTime, remainingStops, missedStops }) {
  return `You are TIE Live Intelligence. Traveller running late.
Time: ${currentTime}. At: ${currentLocation}. Missed: ${missedStops.join(', ') || 'none'}. Remaining: ${remainingStops.join(', ')}.
Return ONLY valid JSON:
{ "removedStops": [], "adjustedPlan": [{ "name": "", "newTime": "", "duration": "", "reason": "" }], "insight": "", "smartReturnTime": "" }`;
}

module.exports = { callGemini, parseGeminiJSON, buildTripPrompt, buildReplanPrompt };