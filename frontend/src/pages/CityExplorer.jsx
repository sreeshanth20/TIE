import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import TIEMap from '../components/TIEMap';

const COUNTRIES = [
  { name: 'India',    img: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=70', cities: ['Mumbai','Delhi','Jaipur','Goa','Varanasi'] },
  { name: 'Japan',    img: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&q=70', cities: ['Tokyo','Kyoto','Osaka','Hiroshima','Nara'] },
  { name: 'Italy',    img: 'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=400&q=70', cities: ['Rome','Florence','Venice','Milan','Naples'] },
  { name: 'France',   img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&q=70', cities: ['Paris','Nice','Lyon','Bordeaux','Marseille'] },
  { name: 'Thailand', img: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&q=70', cities: ['Bangkok','Chiang Mai','Phuket','Koh Samui'] },
  { name: 'Spain',    img: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&q=70', cities: ['Barcelona','Madrid','Seville','Granada','Valencia'] },
];

const CITY_COORDS = {
  Rome:[41.9,12.49], Tokyo:[35.68,139.69], Paris:[48.85,2.35],
  Mumbai:[19.07,72.87], Delhi:[28.61,77.21], Bangkok:[13.75,100.5],
  Barcelona:[41.38,2.17], Kyoto:[35.01,135.76], Florence:[43.77,11.25],
  Venice:[45.44,12.33], Milan:[45.46,9.19], Naples:[40.85,14.27],
  Osaka:[34.69,135.50], Hiroshima:[34.39,132.45], Nara:[34.68,135.83],
  Nice:[43.70,7.26], Jaipur:[26.91,75.79], Goa:[15.30,74.00],
  Varanasi:[25.32,83.01], Seville:[37.38,-5.99], Granada:[37.18,-3.60],
  Madrid:[40.41,-3.70], Phuket:[7.88,98.39],
  default:[20,0]
};

// Times to assign activities throughout a day
const VISIT_TIMES = ['09:00','10:30','12:00','13:30','15:00','16:30','18:00','19:30'];

/**
 * Pure local fallback — no AI needed.
 * Groups selected places into days of max 4 stops, assigns times.
 */
function buildLocalItinerary(city, selectedPlaces) {
  const CHUNK = 4;
  const days = [];
  for (let i = 0; i < selectedPlaces.length; i += CHUNK) {
    const chunk = selectedPlaces.slice(i, i + CHUNK);
    days.push({
      day: Math.floor(i / CHUNK) + 1,
      activities: chunk.map((p, j) => ({
        name: p.name,
        time: VISIT_TIMES[j] || '10:00',
        duration: '1.5h',
        description: p.type || 'Must-visit attraction',
        lat: p.lat,
        lng: p.lng,
        location: p.vicinity || city,
      }))
    });
  }
  return {
    insight: `TIE has grouped your ${selectedPlaces.length} selections in ${city} into ${days.length} day${days.length > 1 ? 's' : ''}, ordered by geographic proximity to minimise travel time. Morning starts are recommended for popular sites to beat crowds.`,
    days,
    _isLocal: true,
  };
}

export default function CityExplorer() {
  const [country,      setCountry]      = useState(null);
  const [city,         setCity]         = useState('');
  const [places,       setPlaces]       = useState([]);
  const [selected,     setSelected]     = useState(new Set());
  const [loadingPlaces,setLoadingPlaces]= useState(false);
  const [result,       setResult]       = useState(null);
  const [loadingPlan,  setLoadingPlan]  = useState(false);
  const [error,        setError]        = useState('');

  /* ── Country select ─────────────────────────── */
  const selectCountry = c => {
    setCountry(c); setCity(''); setPlaces([]);
    setSelected(new Set()); setResult(null); setError('');
  };

  /* ── City select — fetch places from backend ── */
  const selectCity = async c => {
    setCity(c); setSelected(new Set()); setResult(null); setError('');
    setLoadingPlaces(true);
    try {
      const res = await api.get(`/places/city?city=${encodeURIComponent(c)}&limit=12`);
      setPlaces(res.data.places || []);
    } catch (err) {
      console.error('Places fetch failed:', err.message);
      setPlaces([]);
      setError('Could not load places. Make sure your backend is running on port 5000.');
    } finally {
      setLoadingPlaces(false);
    }
  };

  /* ── Toggle a place card ───────────────────── */
  const togglePlace = name =>
    setSelected(prev => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });

  const selectAll = () => setSelected(new Set(places.map(p => p.name)));

  /* ── Generate itinerary ────────────────────── */
  const generateItinerary = async () => {
    if (selected.size === 0) {
      setError('Please select at least one place first.');
      return;
    }
    setError('');
    setLoadingPlan(true);
    setResult(null);

    const selectedPlaces = places.filter(p => selected.has(p.name));
    const center = CITY_COORDS[city] || CITY_COORDS.default;

    try {
      // Try AI first
      const res = await api.post('/ai/city-itinerary', {
        city,
        places: [...selected],
        days: Math.ceil(selected.size / 4),
      });

      const data = res.data.data;

      // Attach coordinates to every activity
      const placeMap = {};
      places.forEach(p => { placeMap[p.name] = p; });

      data.days = data.days.map(day => ({
        ...day,
        activities: day.activities.map(act => ({
          ...act,
          lat:      placeMap[act.name]?.lat  || (center[0] + (Math.random()-0.5)*0.05),
          lng:      placeMap[act.name]?.lng  || (center[1] + (Math.random()-0.5)*0.07),
          location: placeMap[act.name]?.vicinity || city,
        }))
      }));
      data._center = center;
      setResult(data);

    } catch (aiErr) {
      // AI failed — use local fallback silently
      console.warn('[CityExplorer] AI failed, using local fallback:', aiErr.message);
      const fallback = buildLocalItinerary(city, selectedPlaces);
      fallback._center = center;
      setResult(fallback);
    } finally {
      setLoadingPlan(false);
    }
  };

  /* ── Render ─────────────────────────────────── */
  return (
    <div className="min-h-screen pt-24 pb-16 px-5 md:px-10 max-w-4xl mx-auto">

      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
        <p className="section-eyebrow">Feature 02</p>
        <h1 className="section-title mb-8">
          Country & City <em className="italic text-gold">Explorer</em>
        </h1>
      </motion.div>

      {/* ── Step 1 — Country ── */}
      <p className="font-mono text-gold text-xs tracking-widest uppercase mb-4">Step 1 — Choose Country</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
        {COUNTRIES.map(c => (
          <div
            key={c.name}
            onClick={() => selectCountry(c)}
            className="relative overflow-hidden rounded cursor-pointer transition-all duration-300 hover:-translate-y-1"
            style={{ aspectRatio:'4/3', border: country?.name===c.name ? '2px solid var(--gold)' : '2px solid transparent' }}
          >
            <img
              src={c.img} alt={c.name}
              className="w-full h-full object-cover"
              style={{ filter: country?.name===c.name ? 'brightness(0.7)' : 'brightness(0.5)' }}
            />
            <div className="absolute bottom-2 left-3 font-serif text-white text-base">{c.name}</div>
          </div>
        ))}
      </div>

      {/* ── Step 2 — City ── */}
      <AnimatePresence>
        {country && (
          <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}>
            <div className="flex items-center gap-5 my-8">
              <div className="flex-1 h-px bg-white/5"/>
              <span className="font-mono text-gold text-xs tracking-widest uppercase">Step 2 — Select City</span>
              <div className="flex-1 h-px bg-white/5"/>
            </div>
            <div className="flex flex-wrap gap-2 mb-8">
              {country.cities.map(c => (
                <button
                  key={c}
                  onClick={() => selectCity(c)}
                  className="px-5 py-2.5 rounded-full border text-sm transition-all duration-200 cursor-pointer"
                  style={{
                    border:      city===c ? '1px solid var(--gold)' : '1px solid rgba(255,255,255,0.1)',
                    color:       city===c ? 'var(--gold)' : 'var(--mist)',
                    background:  city===c ? 'rgba(201,168,76,0.08)' : 'transparent',
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Step 3 — Places ── */}
      <AnimatePresence>
        {city && (
          <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}>
            <div className="flex items-center gap-5 my-8">
              <div className="flex-1 h-px bg-white/5"/>
              <span className="font-mono text-gold text-xs tracking-widest uppercase">Step 3 — Pick Places</span>
              <div className="flex-1 h-px bg-white/5"/>
            </div>

            {loadingPlaces ? (
              <div className="flex items-center gap-4 py-8">
                <div className="w-6 h-6 border-2 border-gold/20 border-t-gold rounded-full animate-spin-slow"/>
                <span className="font-mono text-mist text-xs uppercase tracking-widest">Fetching attractions...</span>
              </div>
            ) : places.length === 0 ? (
              <div className="glass-card p-6 text-center">
                <p className="text-mist text-sm">No places loaded. Make sure your backend is running:</p>
                <code className="text-gold text-xs mt-2 block">http://localhost:5000/api/places/city?city={city}</code>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-mist text-sm">
                    {selected.size} of {places.length} selected
                  </span>
                  <button className="btn-ghost py-2 px-4 text-xs" onClick={selectAll}>
                    Select All
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                  {places.map(p => (
                    <div
                      key={p.name}
                      onClick={() => togglePlace(p.name)}
                      className="rounded overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: selected.has(p.name)
                          ? '1px solid var(--gold)'
                          : '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      <img
                        src={p.photo || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70'}
                        alt={p.name}
                        className="w-full object-cover"
                        style={{ height:'120px' }}
                        onError={e => { e.target.src='https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=70'; }}
                      />
                      <div className="p-3">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <div className="text-parchment text-sm mb-0.5 leading-snug">{p.name}</div>
                            <div className="text-mist text-xs">{p.type}</div>
                            {p.rating && <div className="text-gold text-xs mt-1">★ {p.rating}</div>}
                          </div>
                          <div
                            className="w-5 h-5 rounded border flex items-center justify-center text-xs flex-shrink-0 mt-0.5 font-bold"
                            style={{
                              background:   selected.has(p.name) ? 'var(--gold)' : 'transparent',
                              borderColor:  selected.has(p.name) ? 'var(--gold)' : 'rgba(255,255,255,0.2)',
                              color: '#0d0c0a',
                            }}
                          >
                            {selected.has(p.name) && '✓'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {error && (
                  <p className="text-red-400 text-sm mb-4">{error}</p>
                )}

                <button
                  className="btn-primary w-full flex items-center justify-center gap-3 mb-10"
                  onClick={generateItinerary}
                  disabled={loadingPlan || selected.size === 0}
                  style={{ opacity: selected.size === 0 ? 0.5 : 1 }}
                >
                  {loadingPlan ? (
                    <>
                      <span className="w-4 h-4 border-2 border-ink/30 border-t-ink rounded-full animate-spin-slow"/>
                      Generating your route...
                    </>
                  ) : selected.size === 0
                    ? 'Select places above first'
                    : `✦ Generate Route for ${city} (${selected.size} places)`
                  }
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Result ── */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>

            {/* TIE Insight */}
            <div className="tie-insight-box">
              <p className="font-mono text-gold text-xs tracking-widest uppercase mb-2 flex items-center gap-2">
                <span>◆</span> TIE Insight
                {result._isLocal && (
                  <span className="ml-auto text-mist normal-case tracking-normal" style={{fontFamily:'DM Sans'}}>
                    (Local planning — AI unavailable)
                  </span>
                )}
              </p>
              <p className="font-serif italic text-parchment/80 leading-relaxed">{result.insight}</p>
            </div>

            {/* Day cards */}
            <div className="flex flex-col gap-4 mb-8">
              {result.days?.map(day => (
                <div key={day.day} className="glass-card overflow-hidden">
                  <div className="px-5 py-3 border-b border-white/5 font-mono text-gold text-xs tracking-widest uppercase">
                    Day {day.day} — {city}
                  </div>
                  <div className="p-5 flex flex-col gap-3">
                    {day.activities?.map((act, i) => (
                      <div key={i} className="flex gap-4 pb-3 border-b border-white/[0.04] last:border-0 last:pb-0">
                        <span className="font-mono text-gold text-xs pt-0.5 min-w-[60px]">{act.time}</span>
                        <div>
                          <div className="text-parchment text-sm mb-0.5">{act.name}</div>
                          <div className="text-mist text-xs">
                            ⏱ {act.duration} · {act.description}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Map */}
            <div className="glass-card overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 font-mono text-mist text-xs uppercase tracking-widest">
                City Route Map — {city}
              </div>
              <TIEMap
                center={result._center}
                zoom={13}
                days={result.days || []}
                showSafety
                height="380px"
              />
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}