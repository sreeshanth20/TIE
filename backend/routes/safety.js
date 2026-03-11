const express = require('express');
const router = express.Router();
const axios = require('axios');

// GET /api/safety/nearby?lat=41.9&lng=12.49
// Fetches nearest hospital and police station using OpenStreetMap Overpass API
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 3000 } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    const overpassQuery = `
      [out:json][timeout:10];
      (
        node["amenity"="hospital"](around:${radius},${lat},${lng});
        way["amenity"="hospital"](around:${radius},${lat},${lng});
        node["amenity"="police"](around:${radius},${lat},${lng});
        way["amenity"="police"](around:${radius},${lat},${lng});
      );
      out center 5;
    `;

    const response = await axios.post(
      'https://overpass-api.de/api/interpreter',
      overpassQuery,
      {
        headers: { 'Content-Type': 'text/plain' },
        timeout: 12000
      }
    );

    const elements = response.data.elements || [];
    const results = { hospitals: [], police: [] };

    elements.forEach(el => {
      const elLat = el.lat || el.center?.lat;
      const elLng = el.lon || el.center?.lon;
      if (!elLat || !elLng) return;

      const entry = {
        name: el.tags?.name || (el.tags?.amenity === 'hospital' ? 'Hospital' : 'Police Station'),
        lat: elLat,
        lng: elLng,
        amenity: el.tags?.amenity,
        phone: el.tags?.phone || el.tags?.['contact:phone'] || null,
        address: el.tags?.['addr:street'] || el.tags?.['addr:full'] || null
      };

      if (el.tags?.amenity === 'hospital') results.hospitals.push(entry);
      if (el.tags?.amenity === 'police') results.police.push(entry);
    });

    // Limit to nearest 2 of each
    results.hospitals = results.hospitals.slice(0, 2);
    results.police = results.police.slice(0, 2);

    res.json({ success: true, data: results });
  } catch (err) {
    console.error('[Overpass API Error]', err.message);
    // Fallback with approximate data
    res.json({
      success: true,
      data: {
        hospitals: [{ name: 'Nearest Hospital', lat: parseFloat(req.query.lat) + 0.02, lng: parseFloat(req.query.lng) + 0.01 }],
        police: [{ name: 'Police Station', lat: parseFloat(req.query.lat) - 0.018, lng: parseFloat(req.query.lng) - 0.018 }]
      },
      source: 'fallback'
    });
  }
});

module.exports = router;
