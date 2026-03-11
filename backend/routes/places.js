const express = require('express');
const router = express.Router();
const axios = require('axios');

// GET /api/places/city?city=Rome&type=tourist_attraction
// Fetch real attractions from Google Places API
router.get('/city', async (req, res) => {
  try {
    const { city, type = 'tourist_attraction', limit = 12 } = req.query;
    if (!city) return res.status(400).json({ error: 'city query param required' });

    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      // Return curated demo data when API key not set
      return res.json({ success: true, places: getDemoPlaces(city), source: 'demo' });
    }

    // Step 1: Geocode city to get lat/lng
    const geoRes = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
      params: { address: city, key: apiKey }
    });
    const location = geoRes.data.results[0]?.geometry?.location;
    if (!location) return res.status(404).json({ error: 'City not found' });

    // Step 2: Nearby search for attractions
    const placesRes = await axios.get(
      'https://maps.googleapis.com/maps/api/place/nearbysearch/json',
      {
        params: {
          location: `${location.lat},${location.lng}`,
          radius: 10000,
          type,
          rankby: 'prominence',
          key: apiKey
        }
      }
    );

    const places = placesRes.data.results.slice(0, parseInt(limit)).map(p => ({
      id: p.place_id,
      name: p.name,
      type: p.types[0]?.replace(/_/g, ' ') || 'attraction',
      rating: p.rating,
      vicinity: p.vicinity,
      lat: p.geometry.location.lat,
      lng: p.geometry.location.lng,
      photo: p.photos?.[0]
        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${p.photos[0].photo_reference}&key=${apiKey}`
        : `https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70`
    }));

    res.json({ success: true, places, source: 'google', coords: location });
  } catch (err) {
    console.error('[Places API Error]', err.message);
    res.status(500).json({ error: 'Places fetch failed: ' + err.message });
  }
});

// GET /api/places/hotels?lat=41.9&lng=12.49
router.get('/hotels', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey || !lat || !lng) {
      return res.json({ success: true, hotels: getDemoHotels(), source: 'demo' });
    }

    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/place/nearbysearch/json',
      {
        params: { location: `${lat},${lng}`, radius: 3000, type: 'lodging', rankby: 'prominence', key: apiKey }
      }
    );

    const hotels = response.data.results.slice(0, 3).map(h => ({
      name: h.name,
      rating: h.rating,
      vicinity: h.vicinity,
      lat: h.geometry.location.lat,
      lng: h.geometry.location.lng,
      priceLevel: h.price_level
    }));

    res.json({ success: true, hotels });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Rich Demo Database — covers all cities in the app ────
function getDemoPlaces(city) {
  const db = {
    // ── ITALY ──────────────────────────────────────────────
    rome: [
      { name: 'Colosseum', type: 'Historic Site', rating: 4.8, vicinity: 'Piazza del Colosseo', lat: 41.8902, lng: 12.4922, photo: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&q=70' },
      { name: 'Vatican Museums', type: 'Museum', rating: 4.7, vicinity: 'Vatican City', lat: 41.9065, lng: 12.4534, photo: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=70' },
      { name: 'Trevi Fountain', type: 'Landmark', rating: 4.7, vicinity: 'Piazza di Trevi', lat: 41.9009, lng: 12.4833, photo: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400&q=70' },
      { name: 'Pantheon', type: 'Historic Site', rating: 4.7, vicinity: 'Piazza della Rotonda', lat: 41.8986, lng: 12.4769, photo: 'https://images.unsplash.com/photo-1582282073773-ac99e5f26e8c?w=400&q=70' },
      { name: 'Borghese Gallery', type: 'Museum', rating: 4.7, vicinity: 'Piazzale Scipione Borghese', lat: 41.9141, lng: 12.4922, photo: 'https://images.unsplash.com/photo-1551634979-2b11f8c218e4?w=400&q=70' },
      { name: 'Piazza Navona', type: 'Square', rating: 4.7, vicinity: 'Piazza Navona', lat: 41.8992, lng: 12.4731, photo: 'https://images.unsplash.com/photo-1560969184-10fe8719e047?w=400&q=70' },
      { name: 'Roman Forum', type: 'Historic Site', rating: 4.6, vicinity: 'Via Sacra', lat: 41.8925, lng: 12.4853, photo: 'https://images.unsplash.com/photo-1529154166925-574a0236a4f4?w=400&q=70' },
      { name: 'Castel Sant\'Angelo', type: 'Castle', rating: 4.6, vicinity: 'Lungotevere Castello', lat: 41.9031, lng: 12.4663, photo: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400&q=70' },
      { name: 'Spanish Steps', type: 'Landmark', rating: 4.6, vicinity: 'Piazza di Spagna', lat: 41.9060, lng: 12.4833, photo: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70' },
      { name: 'Trastevere District', type: 'Neighbourhood', rating: 4.7, vicinity: 'Trastevere', lat: 41.8896, lng: 12.4699, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
    ],
    florence: [
      { name: 'Uffizi Gallery', type: 'Museum', rating: 4.7, vicinity: 'Piazzale degli Uffizi', lat: 43.7677, lng: 11.2553, photo: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&q=70' },
      { name: 'Florence Cathedral (Duomo)', type: 'Cathedral', rating: 4.8, vicinity: 'Piazza del Duomo', lat: 43.7731, lng: 11.2560, photo: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400&q=70' },
      { name: 'Ponte Vecchio', type: 'Bridge', rating: 4.7, vicinity: 'Ponte Vecchio', lat: 43.7680, lng: 11.2531, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Piazzale Michelangelo', type: 'Viewpoint', rating: 4.8, vicinity: 'Piazzale Michelangelo', lat: 43.7629, lng: 11.2650, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Accademia Gallery', type: 'Museum', rating: 4.6, vicinity: 'Via Ricasoli', lat: 43.7766, lng: 11.2583, photo: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=70' },
      { name: 'Boboli Gardens', type: 'Garden', rating: 4.5, vicinity: 'Piazza Pitti', lat: 43.7637, lng: 11.2490, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
    ],
    venice: [
      { name: 'St. Mark\'s Basilica', type: 'Basilica', rating: 4.7, vicinity: 'Piazza San Marco', lat: 45.4345, lng: 12.3396, photo: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70' },
      { name: 'Doge\'s Palace', type: 'Palace', rating: 4.7, vicinity: 'Piazza San Marco', lat: 45.4337, lng: 12.3408, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Rialto Bridge', type: 'Bridge', rating: 4.6, vicinity: 'Ponte di Rialto', lat: 45.4380, lng: 12.3359, photo: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400&q=70' },
      { name: 'Grand Canal', type: 'Waterway', rating: 4.8, vicinity: 'Grand Canal', lat: 45.4371, lng: 12.3325, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Murano Island', type: 'Island', rating: 4.6, vicinity: 'Murano', lat: 45.4583, lng: 12.3558, photo: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&q=70' },
      { name: 'Gallerie dell\'Accademia', type: 'Museum', rating: 4.6, vicinity: 'Dorsoduro', lat: 45.4311, lng: 12.3284, photo: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&q=70' },
    ],
    milan: [
      { name: 'Milan Cathedral (Duomo)', type: 'Cathedral', rating: 4.8, vicinity: 'Piazza del Duomo', lat: 45.4641, lng: 9.1919, photo: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70' },
      { name: 'Sforza Castle', type: 'Castle', rating: 4.6, vicinity: 'Piazza Castello', lat: 45.4706, lng: 9.1797, photo: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400&q=70' },
      { name: 'The Last Supper', type: 'Historic Site', rating: 4.8, vicinity: 'Piazza Santa Maria delle Grazie', lat: 45.4659, lng: 9.1708, photo: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=70' },
      { name: 'Galleria Vittorio Emanuele II', type: 'Shopping Gallery', rating: 4.7, vicinity: 'Piazza del Duomo', lat: 45.4654, lng: 9.1902, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Brera District', type: 'Neighbourhood', rating: 4.7, vicinity: 'Brera', lat: 45.4724, lng: 9.1867, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Pinacoteca di Brera', type: 'Museum', rating: 4.6, vicinity: 'Via Brera', lat: 45.4721, lng: 9.1879, photo: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&q=70' },
    ],
    naples: [
      { name: 'Pompeii Ruins', type: 'Historic Site', rating: 4.8, vicinity: 'Via Villa dei Misteri, Pompeii', lat: 40.7506, lng: 14.4866, photo: 'https://images.unsplash.com/photo-1529154166925-574a0236a4f4?w=400&q=70' },
      { name: 'National Archaeological Museum', type: 'Museum', rating: 4.7, vicinity: 'Piazza Museo', lat: 40.8535, lng: 14.2509, photo: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=70' },
      { name: 'Castel Nuovo', type: 'Castle', rating: 4.5, vicinity: 'Piazza Municipio', lat: 40.8381, lng: 14.2538, photo: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400&q=70' },
      { name: 'Spaccanapoli', type: 'Street', rating: 4.6, vicinity: 'Historic Centre', lat: 40.8497, lng: 14.2574, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Mount Vesuvius', type: 'Volcano', rating: 4.7, vicinity: 'Parco Nazionale del Vesuvio', lat: 40.8210, lng: 14.4260, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Amalfi Coast', type: 'Coastal Area', rating: 4.9, vicinity: 'Amalfi, SA', lat: 40.6340, lng: 14.6027, photo: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&q=70' },
    ],

    // ── JAPAN ──────────────────────────────────────────────
    tokyo: [
      { name: 'Senso-ji Temple', type: 'Temple', rating: 4.7, vicinity: 'Asakusa', lat: 35.7148, lng: 139.7967, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Shibuya Crossing', type: 'Landmark', rating: 4.6, vicinity: 'Shibuya', lat: 35.6598, lng: 139.7004, photo: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=400&q=70' },
      { name: 'Meiji Shrine', type: 'Shrine', rating: 4.7, vicinity: 'Yoyogi', lat: 35.6764, lng: 139.6993, photo: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=400&q=70' },
      { name: 'teamLab Planets', type: 'Art Museum', rating: 4.6, vicinity: 'Toyosu', lat: 35.6494, lng: 139.7951, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Shinjuku Gyoen', type: 'Garden', rating: 4.7, vicinity: 'Shinjuku', lat: 35.6851, lng: 139.7100, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
      { name: 'Tsukiji Outer Market', type: 'Market', rating: 4.5, vicinity: 'Tsukiji', lat: 35.6654, lng: 139.7707, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
      { name: 'Tokyo Skytree', type: 'Tower', rating: 4.6, vicinity: 'Oshiage', lat: 35.7101, lng: 139.8107, photo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=70' },
      { name: 'Harajuku & Takeshita St.', type: 'Shopping Street', rating: 4.5, vicinity: 'Harajuku', lat: 35.6702, lng: 139.7027, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
    ],
    kyoto: [
      { name: 'Fushimi Inari Shrine', type: 'Shrine', rating: 4.8, vicinity: 'Fushimi', lat: 34.9671, lng: 135.7727, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
      { name: 'Arashiyama Bamboo Grove', type: 'Nature', rating: 4.7, vicinity: 'Arashiyama', lat: 35.0170, lng: 135.6717, photo: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=400&q=70' },
      { name: 'Kinkaku-ji (Golden Pavilion)', type: 'Temple', rating: 4.7, vicinity: 'Kinkakuji-cho', lat: 35.0394, lng: 135.7292, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Gion District', type: 'Historic District', rating: 4.7, vicinity: 'Gion', lat: 35.0036, lng: 135.7757, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Nishiki Market', type: 'Market', rating: 4.5, vicinity: 'Nakagyo Ward', lat: 35.0050, lng: 135.7650, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
      { name: 'Philosopher\'s Path', type: 'Walking Path', rating: 4.6, vicinity: 'Sakyo Ward', lat: 35.0265, lng: 135.7940, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
    ],
    osaka: [
      { name: 'Osaka Castle', type: 'Castle', rating: 4.6, vicinity: 'Chuo Ward', lat: 34.6873, lng: 135.5262, photo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=70' },
      { name: 'Dotonbori', type: 'Entertainment District', rating: 4.7, vicinity: 'Namba', lat: 34.6687, lng: 135.5014, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
      { name: 'Universal Studios Japan', type: 'Theme Park', rating: 4.5, vicinity: 'Sakurajima', lat: 34.6654, lng: 135.4323, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Shinsekai District', type: 'Historic District', rating: 4.4, vicinity: 'Naniwa Ward', lat: 34.6519, lng: 135.5061, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Kuromon Ichiba Market', type: 'Market', rating: 4.5, vicinity: 'Nipponbashi', lat: 34.6680, lng: 135.5073, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
    ],
    hiroshima: [
      { name: 'Peace Memorial Park', type: 'Memorial', rating: 4.8, vicinity: 'Naka Ward', lat: 34.3955, lng: 132.4530, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Atomic Bomb Dome', type: 'Historic Site', rating: 4.8, vicinity: 'Naka Ward', lat: 34.3955, lng: 132.4534, photo: 'https://images.unsplash.com/photo-1529154166925-574a0236a4f4?w=400&q=70' },
      { name: 'Hiroshima Castle', type: 'Castle', rating: 4.5, vicinity: 'Naka Ward', lat: 34.4022, lng: 132.4597, photo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=70' },
      { name: 'Itsukushima Shrine (Miyajima)', type: 'Shrine', rating: 4.9, vicinity: 'Miyajima Island', lat: 34.2957, lng: 132.3195, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Shukkeien Garden', type: 'Garden', rating: 4.5, vicinity: 'Kaminobori-cho', lat: 34.3998, lng: 132.4707, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
    ],
    nara: [
      { name: 'Todai-ji Temple', type: 'Temple', rating: 4.7, vicinity: 'Nara Park', lat: 34.6888, lng: 135.8398, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Nara Deer Park', type: 'Park', rating: 4.7, vicinity: 'Nara Park', lat: 34.6851, lng: 135.8428, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
      { name: 'Kasuga Taisha Shrine', type: 'Shrine', rating: 4.6, vicinity: 'Kasugacho', lat: 34.6813, lng: 135.8480, photo: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=400&q=70' },
      { name: 'Horyu-ji Temple', type: 'Temple', rating: 4.7, vicinity: 'Ikaruga', lat: 34.6148, lng: 135.7345, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
    ],

    // ── FRANCE ──────────────────────────────────────────────
    paris: [
      { name: 'Eiffel Tower', type: 'Landmark', rating: 4.7, vicinity: 'Champ de Mars', lat: 48.8584, lng: 2.2945, photo: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=400&q=70' },
      { name: 'The Louvre', type: 'Museum', rating: 4.7, vicinity: '1st arrondissement', lat: 48.8606, lng: 2.3376, photo: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&q=70' },
      { name: 'Notre-Dame Cathedral', type: 'Cathedral', rating: 4.7, vicinity: 'Île de la Cité', lat: 48.8530, lng: 2.3499, photo: 'https://images.unsplash.com/photo-1478391679764-b2d8b3cd1e94?w=400&q=70' },
      { name: 'Montmartre & Sacré-Cœur', type: 'District', rating: 4.7, vicinity: '18th arrondissement', lat: 48.8867, lng: 2.3431, photo: 'https://images.unsplash.com/photo-1431274172761-fca41d930114?w=400&q=70' },
      { name: 'Musée d\'Orsay', type: 'Museum', rating: 4.7, vicinity: '7th arrondissement', lat: 48.8600, lng: 2.3266, photo: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=400&q=70' },
      { name: 'Palace of Versailles', type: 'Palace', rating: 4.7, vicinity: 'Versailles', lat: 48.8049, lng: 2.1204, photo: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70' },
      { name: 'Champs-Élysées', type: 'Avenue', rating: 4.5, vicinity: '8th arrondissement', lat: 48.8698, lng: 2.3078, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Centre Pompidou', type: 'Museum', rating: 4.5, vicinity: '4th arrondissement', lat: 48.8606, lng: 2.3522, photo: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=70' },
    ],
    nice: [
      { name: 'Promenade des Anglais', type: 'Promenade', rating: 4.6, vicinity: 'Nice Seafront', lat: 43.6952, lng: 7.2650, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
      { name: 'Old Town (Vieux-Nice)', type: 'Historic District', rating: 4.7, vicinity: 'Vieux Nice', lat: 43.6965, lng: 7.2771, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Castle Hill', type: 'Viewpoint', rating: 4.7, vicinity: 'Colline du Château', lat: 43.6958, lng: 7.2814, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Cours Saleya Market', type: 'Market', rating: 4.6, vicinity: 'Vieux Nice', lat: 43.6955, lng: 7.2757, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
      { name: 'Matisse Museum', type: 'Museum', rating: 4.4, vicinity: 'Cimiez', lat: 43.7189, lng: 7.2778, photo: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&q=70' },
    ],

    // ── SPAIN ──────────────────────────────────────────────
    barcelona: [
      { name: 'Sagrada Família', type: 'Basilica', rating: 4.8, vicinity: 'Eixample', lat: 41.4036, lng: 2.1744, photo: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&q=70' },
      { name: 'Park Güell', type: 'Park', rating: 4.6, vicinity: 'Gràcia', lat: 41.4145, lng: 2.1527, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
      { name: 'La Barceloneta Beach', type: 'Beach', rating: 4.5, vicinity: 'Barceloneta', lat: 41.3780, lng: 2.1900, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
      { name: 'La Rambla', type: 'Boulevard', rating: 4.4, vicinity: 'Ciutat Vella', lat: 41.3818, lng: 2.1736, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Gothic Quarter', type: 'Historic District', rating: 4.7, vicinity: 'Barri Gòtic', lat: 41.3829, lng: 2.1776, photo: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70' },
      { name: 'Camp Nou Stadium', type: 'Stadium', rating: 4.6, vicinity: 'Les Corts', lat: 41.3809, lng: 2.1228, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Picasso Museum', type: 'Museum', rating: 4.5, vicinity: 'El Born', lat: 41.3851, lng: 2.1807, photo: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&q=70' },
    ],
    madrid: [
      { name: 'Prado Museum', type: 'Museum', rating: 4.8, vicinity: 'Paseo del Prado', lat: 40.4138, lng: -3.6921, photo: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&q=70' },
      { name: 'Royal Palace of Madrid', type: 'Palace', rating: 4.6, vicinity: 'Calle Bailén', lat: 40.4179, lng: -3.7143, photo: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70' },
      { name: 'Retiro Park', type: 'Park', rating: 4.7, vicinity: 'Retiro', lat: 40.4153, lng: -3.6844, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
      { name: 'Puerta del Sol', type: 'Square', rating: 4.5, vicinity: 'Centro', lat: 40.4168, lng: -3.7038, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Reina Sofía Museum', type: 'Museum', rating: 4.6, vicinity: 'Atocha', lat: 40.4083, lng: -3.6942, photo: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=70' },
      { name: 'Gran Vía', type: 'Boulevard', rating: 4.4, vicinity: 'Centro', lat: 40.4200, lng: -3.7056, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
    ],
    seville: [
      { name: 'Real Alcázar', type: 'Palace', rating: 4.8, vicinity: 'Santa Cruz', lat: 37.3836, lng: -5.9920, photo: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70' },
      { name: 'Seville Cathedral', type: 'Cathedral', rating: 4.7, vicinity: 'Santa Cruz', lat: 37.3857, lng: -5.9923, photo: 'https://images.unsplash.com/photo-1478391679764-b2d8b3cd1e94?w=400&q=70' },
      { name: 'Giralda Tower', type: 'Tower', rating: 4.7, vicinity: 'Santa Cruz', lat: 37.3860, lng: -5.9927, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Plaza de España', type: 'Square', rating: 4.8, vicinity: 'María Luisa Park', lat: 37.3774, lng: -5.9869, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Triana District', type: 'Neighbourhood', rating: 4.6, vicinity: 'Triana', lat: 37.3832, lng: -6.0004, photo: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&q=70' },
    ],
    granada: [
      { name: 'Alhambra Palace', type: 'Palace', rating: 4.9, vicinity: 'Alhambra', lat: 37.1760, lng: -3.5881, photo: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70' },
      { name: 'Generalife Gardens', type: 'Garden', description: 'Beautiful Islamic gardens', rating: 4.7, vicinity: 'Alhambra', lat: 37.1778, lng: -3.5840, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
      { name: 'Albaicín Quarter', type: 'Historic District', rating: 4.7, vicinity: 'Albaicín', lat: 37.1797, lng: -3.5939, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Granada Cathedral', type: 'Cathedral', rating: 4.6, vicinity: 'City Centre', lat: 37.1765, lng: -3.5993, photo: 'https://images.unsplash.com/photo-1478391679764-b2d8b3cd1e94?w=400&q=70' },
    ],

    // ── INDIA ──────────────────────────────────────────────
    mumbai: [
      { name: 'Gateway of India', type: 'Monument', rating: 4.5, vicinity: 'Apollo Bunder', lat: 18.9220, lng: 72.8347, photo: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=70' },
      { name: 'Marine Drive', type: 'Promenade', rating: 4.6, vicinity: 'Nariman Point', lat: 18.9439, lng: 72.8232, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
      { name: 'Elephanta Caves', type: 'Historic Site', rating: 4.4, vicinity: 'Elephanta Island', lat: 18.9633, lng: 72.9315, photo: 'https://images.unsplash.com/photo-1529154166925-574a0236a4f4?w=400&q=70' },
      { name: 'Dharavi', type: 'Cultural Site', rating: 4.2, vicinity: 'Central Mumbai', lat: 19.0422, lng: 72.8536, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Juhu Beach', type: 'Beach', rating: 4.2, vicinity: 'Juhu', lat: 19.0948, lng: 72.8258, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
      { name: 'Chhatrapati Shivaji Terminus', type: 'Railway Station', rating: 4.6, vicinity: 'Fort', lat: 18.9402, lng: 72.8356, photo: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=70' },
    ],
    delhi: [
      { name: 'Red Fort', type: 'Fort', rating: 4.4, vicinity: 'Chandni Chowk', lat: 28.6562, lng: 77.2410, photo: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=70' },
      { name: 'India Gate', type: 'Monument', rating: 4.6, vicinity: 'Rajpath', lat: 28.6129, lng: 77.2295, photo: 'https://images.unsplash.com/photo-1529154166925-574a0236a4f4?w=400&q=70' },
      { name: 'Qutub Minar', type: 'Monument', rating: 4.5, vicinity: 'Mehrauli', lat: 28.5244, lng: 77.1855, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Humayun\'s Tomb', type: 'Tomb', rating: 4.5, vicinity: 'Nizamuddin', lat: 28.5933, lng: 77.2507, photo: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=70' },
      { name: 'Lotus Temple', type: 'Temple', rating: 4.5, vicinity: 'Bahapur', lat: 28.5535, lng: 77.2588, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Chandni Chowk Market', type: 'Market', rating: 4.3, vicinity: 'Old Delhi', lat: 28.6508, lng: 77.2311, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
    ],
    jaipur: [
      { name: 'Amber Fort', type: 'Fort', rating: 4.7, vicinity: 'Amer', lat: 26.9855, lng: 75.8513, photo: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=70' },
      { name: 'Hawa Mahal', type: 'Palace', rating: 4.5, vicinity: 'Badi Choupad', lat: 26.9239, lng: 75.8267, photo: 'https://images.unsplash.com/photo-1529154166925-574a0236a4f4?w=400&q=70' },
      { name: 'City Palace', type: 'Palace', rating: 4.5, vicinity: 'Jaleb Chowk', lat: 26.9258, lng: 75.8237, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Jantar Mantar', type: 'Observatory', rating: 4.4, vicinity: 'Connaught Place', lat: 26.9247, lng: 75.8246, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Jal Mahal', type: 'Palace', rating: 4.4, vicinity: 'Man Sagar Lake', lat: 26.9516, lng: 75.8469, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
    ],
    goa: [
      { name: 'Baga Beach', type: 'Beach', rating: 4.4, vicinity: 'North Goa', lat: 15.5553, lng: 73.7517, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
      { name: 'Basilica of Bom Jesus', type: 'Basilica', rating: 4.6, vicinity: 'Old Goa', lat: 15.5009, lng: 73.9116, photo: 'https://images.unsplash.com/photo-1478391679764-b2d8b3cd1e94?w=400&q=70' },
      { name: 'Dudhsagar Waterfalls', type: 'Waterfall', rating: 4.7, vicinity: 'Sanguem', lat: 15.3143, lng: 74.3145, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Fort Aguada', type: 'Fort', rating: 4.4, vicinity: 'Candolim', lat: 15.4938, lng: 73.7729, photo: 'https://images.unsplash.com/photo-1529154166925-574a0236a4f4?w=400&q=70' },
      { name: 'Anjuna Flea Market', type: 'Market', rating: 4.3, vicinity: 'Anjuna', lat: 15.5803, lng: 73.7408, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
    ],
    varanasi: [
      { name: 'Dashashwamedh Ghat', type: 'Ghat', rating: 4.7, vicinity: 'Varanasi', lat: 25.3070, lng: 83.0124, photo: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=70' },
      { name: 'Kashi Vishwanath Temple', type: 'Temple', rating: 4.5, vicinity: 'Vishwanath Gali', lat: 25.3109, lng: 83.0107, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Sarnath', type: 'Buddhist Site', rating: 4.5, vicinity: 'Sarnath', lat: 25.3812, lng: 83.0243, photo: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=400&q=70' },
      { name: 'Assi Ghat', type: 'Ghat', rating: 4.6, vicinity: 'Assi', lat: 25.2838, lng: 83.0109, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
    ],

    // ── THAILAND ──────────────────────────────────────────
    bangkok: [
      { name: 'Grand Palace', type: 'Palace', rating: 4.6, vicinity: 'Phra Nakhon', lat: 13.7500, lng: 100.4913, photo: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&q=70' },
      { name: 'Wat Pho (Reclining Buddha)', type: 'Temple', rating: 4.6, vicinity: 'Phra Nakhon', lat: 13.7465, lng: 100.4930, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Wat Arun', type: 'Temple', rating: 4.7, vicinity: 'Bangkok Yai', lat: 13.7437, lng: 100.4888, photo: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?w=400&q=70' },
      { name: 'Chatuchak Weekend Market', type: 'Market', rating: 4.5, vicinity: 'Chatuchak', lat: 13.7999, lng: 100.5500, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
      { name: 'Khao San Road', type: 'Street', rating: 4.2, vicinity: 'Banglamphu', lat: 13.7590, lng: 100.4978, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Jim Thompson House', type: 'Museum', rating: 4.4, vicinity: 'Siam', lat: 13.7485, lng: 100.5313, photo: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=70' },
    ],
    'chiang mai': [
      { name: 'Doi Inthanon National Park', type: 'National Park', rating: 4.7, vicinity: 'Chom Thong', lat: 18.5876, lng: 98.4863, photo: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&q=70' },
      { name: 'Wat Phra That Doi Suthep', type: 'Temple', rating: 4.7, vicinity: 'Doi Suthep', lat: 18.8048, lng: 98.9219, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Night Bazaar', type: 'Market', rating: 4.4, vicinity: 'Chang Khlan', lat: 18.7861, lng: 99.0023, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
      { name: 'Old City Moat Area', type: 'Historic District', rating: 4.6, vicinity: 'Old City', lat: 18.7878, lng: 98.9847, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Elephant Nature Park', type: 'Sanctuary', rating: 4.9, vicinity: 'Mae Taeng', lat: 19.0678, lng: 98.8438, photo: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&q=70' },
    ],
    phuket: [
      { name: 'Patong Beach', type: 'Beach', rating: 4.3, vicinity: 'Patong', lat: 7.8956, lng: 98.2975, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
      { name: 'Big Buddha', type: 'Monument', rating: 4.6, vicinity: 'Chalong', lat: 7.8272, lng: 98.3093, photo: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&q=70' },
      { name: 'Phi Phi Islands', type: 'Island', rating: 4.8, vicinity: 'Phi Phi Don', lat: 7.7407, lng: 98.7784, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
      { name: 'Old Town Phuket', type: 'Historic District', rating: 4.5, vicinity: 'Phuket Town', lat: 7.8840, lng: 98.3922, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
      { name: 'Kata Beach', type: 'Beach', rating: 4.5, vicinity: 'Kata', lat: 7.8197, lng: 98.2973, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
    ],
  };

  // Normalize city name to key
  const key = city.toLowerCase().trim();

  // Direct match
  if (db[key]) return db[key];

  // Partial match (e.g. "Chiang Mai" → "chiang mai")
  const partialKey = Object.keys(db).find(k => key.includes(k) || k.includes(key));
  if (partialKey) return db[partialKey];

  // Fallback — generate generic places so UI always has something
  console.log(`[Places] No demo data for "${city}" — using generic fallback`);
  return [
    { name: `${city} City Centre`, type: 'Landmark', rating: 4.5, vicinity: city, lat: 0, lng: 0, photo: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70' },
    { name: `${city} Old Town`, type: 'Historic District', rating: 4.4, vicinity: city, lat: 0, lng: 0, photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=70' },
    { name: `${city} Central Museum`, type: 'Museum', rating: 4.3, vicinity: city, lat: 0, lng: 0, photo: 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=70' },
    { name: `${city} Main Market`, type: 'Market', rating: 4.3, vicinity: city, lat: 0, lng: 0, photo: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=70' },
    { name: `${city} Waterfront`, type: 'Promenade', rating: 4.4, vicinity: city, lat: 0, lng: 0, photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=70' },
    { name: `${city} Cultural Park`, type: 'Park', rating: 4.2, vicinity: city, lat: 0, lng: 0, photo: 'https://images.unsplash.com/photo-1552423314-cf29ab68ad73?w=400&q=70' },
  ];
}

function getDemoHotels() {
  return [
    { name: 'Hotel de Russie', rating: 4.8, vicinity: 'Via del Babuino, Rome', lat: 41.9065, lng: 12.4769, priceLevel: 4 },
    { name: 'Palazzo Manfredi', rating: 4.7, vicinity: 'Via Labicana, Rome', lat: 41.8894, lng: 12.4950, priceLevel: 4 },
  ];
}

module.exports = router;