import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import TIEMap from '../components/TIEMap';

const INTERESTS = ['Culture', 'Food & Cuisine', 'Nature', 'Adventure', 'History', 'Photography', 'Nightlife', 'Shopping', 'Wellness', 'Architecture'];
const PACES = [{ label: '🐢 Slow', value: 'slow' }, { label: '🚶 Moderate', value: 'moderate' }, { label: '⚡ Fast', value: 'fast' }];

// Approximate city coordinates for map centering
const CITY_COORDS = {
  rome: [41.9, 12.49], paris: [48.85, 2.35], tokyo: [35.68, 139.69],
  london: [51.51, -0.12], barcelona: [41.38, 2.17], bali: [-8.34, 115.09],
  dubai: [25.2, 55.27], bangkok: [13.75, 100.5], new: [40.71, -74.01],
  default: [20, 0]
};

function getCenterFromDest(dest = '') {
  const key = dest.toLowerCase().split(/[\s,]/)[0];
  return CITY_COORDS[key] || CITY_COORDS.default;
}

// Build a rich local fallback itinerary — no AI needed
function buildLocalFallback(dest, numDays, budget, interests, pace) {
  const days = parseInt(numDays) || 3;
  const bud  = parseInt(budget)  || 2000;
  const center = getCenterFromDest(dest);

  const templates = [
    [
      { name:'City Centre & Main Square',   time:'09:00', duration:'1.5h', location:'City Centre',   description:'Start with an orientation walk' },
      { name:'Central Museum',              time:'10:45', duration:'2h',   location:'Museum District', description:'Top-rated local museum' },
      { name:'Lunch at Local Market',       time:'13:00', duration:'1h',   location:'Market Area',    description:'Try local street food' },
      { name:'Historic Old Town',           time:'14:30', duration:'2h',   location:'Old Town',       description:'Wander the historic quarter' },
      { name:'Rooftop Bar / Sunset View',   time:'18:00', duration:'1.5h', location:'City Viewpoint', description:'Best sunset panorama' },
    ],
    [
      { name:'Morning Temple / Cathedral',  time:'08:30', duration:'1.5h', location:'Religious Site', description:'Peaceful morning visit' },
      { name:'Local Neighbourhood Walk',    time:'10:30', duration:'2h',   location:'Local Quarter',  description:'Hidden gems & street art' },
      { name:'Lunch — Traditional Cuisine', time:'12:30', duration:'1h',   location:'Restaurant Row', description:'Authentic regional dishes' },
      { name:'Art Gallery',                 time:'14:00', duration:'1.5h', location:'Arts District',  description:'Contemporary & classical art' },
      { name:'Night Market / Street Food',  time:'19:00', duration:'2h',   location:'Night Market',   description:'Evening food & culture' },
    ],
    [
      { name:'Day Trip — Nature Excursion', time:'08:00', duration:'3h',   location:'Outside City',   description:'Scenic nature escape' },
      { name:'Picnic Lunch',                time:'12:00', duration:'1h',   location:'Scenic Spot',    description:'Al fresco lunch with a view' },
      { name:'Local Craft Workshop',        time:'14:00', duration:'2h',   location:'Arts Quarter',   description:'Hands-on cultural experience' },
      { name:'Farewell Dinner',             time:'19:30', duration:'2h',   location:'Top Restaurant', description:'Best restaurant in the city' },
    ],
  ];

  const itDays = Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    theme: ['Arrival & Exploration','Culture & Local Life','Day Trip & Farewell'][i % 3],
    activities: enrichDaysWithCoords(
      [{ activities: templates[i % templates.length] }],
      center
    )[0].activities,
  }));

  return {
    destination: dest,
    intentAnalysis: `Exploring ${dest} with a focus on ${interests.slice(0,2).join(' and ')} at a ${pace} pace.`,
    tieInsight: `Here is a curated ${days}-day itinerary for ${dest} based on your interests in ${interests.slice(0,2).join(" and ")}. Activities are grouped by area to minimise travel time between stops.`,
    _isLocal: true,
    days: itDays,
    budgetBreakdown: {
      travel:     `$${Math.round(bud * 0.35)}`,
      stay:       `$${Math.round(bud * 0.30 / days)}/night`,
      food:       `$${Math.round(bud * 0.20 / days)}/day`,
      activities: `$${Math.round(bud * 0.15)}`,
    },
    hotels: [
      { name:`${dest} Grand Hotel`, stars:4, area:'City Centre', pricePerNight:`$${Math.round(bud*0.30/days)}` },
      { name:`${dest} Boutique Inn`, stars:3, area:'Old Town',   pricePerNight:`$${Math.round(bud*0.20/days)}` },
    ],
    transport: [`Flight to ${dest}`, 'Local metro / taxi', 'Walking recommended'],
    _center: center,
  };
}

// Spread activities across approximate coords around center
function enrichDaysWithCoords(days, center) {
  return days.map(day => ({
    ...day,
    activities: day.activities.map(act => ({
      ...act,
      lat: act.lat || (center[0] + (Math.random() - 0.5) * 0.06),
      lng: act.lng || (center[1] + (Math.random() - 0.5) * 0.08),
    }))
  }));
}

export default function PlanTrip() {
  const [form, setForm] = useState({ from: '', destination: '', days: '', budget: '', pace: 'moderate' });
  const [interests, setInterests] = useState(['Culture', 'Nature']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [mapMode, setMapMode] = useState('all');
  const [selectedDay, setSelectedDay] = useState(1);

  const toggleInterest = (i) =>
    setInterests(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);

  const handleSubmit = async () => {
    if (!form.destination || !form.days) {
      setError('Please fill in destination and number of days.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const res = await api.post('/ai/plan-trip', {
        from: form.from || 'my location',
        destination: form.destination,
        days: parseInt(form.days),
        budget: parseInt(form.budget) || 2000,
        interests,
        pace: form.pace,
      });

      const data = res.data.data;
      const center = getCenterFromDest(data.destination || form.destination);
      data.days = enrichDaysWithCoords(data.days || [], center);
      data._center = center;
      setResult(data);
    } catch (err) {
      // AI failed — use rich local demo fallback
      console.warn('AI failed, using local fallback:', err.message);
      console.warn('Full error:', err.response?.data?.error?.message || err.message);
      const fallback = buildLocalFallback(form.destination, form.days, form.budget, interests, form.pace);
      setResult(fallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-5 md:px-10 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="section-eyebrow">Feature 01</p>
        <h1 className="section-title mb-8">AI Trip <em className="italic text-gold">Planner</em></h1>
      </motion.div>

      {/* ── FORM ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        <div>
          <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Starting Location</label>
          <input className="form-input" placeholder="e.g. Mumbai, India" value={form.from} onChange={e => setForm(f => ({ ...f, from: e.target.value }))} />
        </div>
        <div>
          <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Destination / Region *</label>
          <input className="form-input" placeholder="e.g. Italy or Southeast Asia" value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} />
        </div>
        <div>
          <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Number of Days *</label>
          <input className="form-input" type="number" min={1} max={30} placeholder="e.g. 7" value={form.days} onChange={e => setForm(f => ({ ...f, days: e.target.value }))} />
        </div>
        <div>
          <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Total Budget (USD)</label>
          <input className="form-input" type="number" placeholder="e.g. 2000" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} />
        </div>
      </div>

      {/* Interests */}
      <div className="mb-5">
        <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-3">Interests</label>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map(i => (
            <button
              key={i}
              onClick={() => toggleInterest(i)}
              className="px-4 py-2 rounded-full text-sm border transition-all duration-200 cursor-pointer"
              style={{
                border: interests.includes(i) ? '1px solid var(--gold)' : '1px solid rgba(255,255,255,0.1)',
                background: interests.includes(i) ? 'rgba(201,168,76,0.12)' : 'transparent',
                color: interests.includes(i) ? 'var(--gold)' : 'var(--mist)',
              }}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      {/* Pace */}
      <div className="mb-7">
        <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-3">Travel Pace</label>
        <div className="flex gap-3">
          {PACES.map(p => (
            <button
              key={p.value}
              onClick={() => setForm(f => ({ ...f, pace: p.value }))}
              className="flex-1 py-3 rounded border text-sm transition-all duration-200 cursor-pointer"
              style={{
                border: form.pace === p.value ? '1px solid var(--gold)' : '1px solid rgba(255,255,255,0.1)',
                background: form.pace === p.value ? 'rgba(201,168,76,0.1)' : 'transparent',
                color: form.pace === p.value ? 'var(--gold)' : 'var(--mist)',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <button
        className="btn-primary w-full flex items-center justify-center gap-3"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-ink/30 border-t-ink rounded-full animate-spin-slow" />
            TIE is thinking...
          </>
        ) : '✦ Generate My Intelligent Itinerary'}
      </button>

      {/* ── RESULT ── */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10"
          >
            {/* TIE Insight */}
            <div className="tie-insight-box">
              <p className="font-mono text-gold text-xs tracking-widest uppercase mb-2 flex items-center gap-2">
                <span>◆</span> TIE Insight
                
              </p>
              <p className="font-serif italic text-parchment/80 leading-relaxed">
                {result.tieInsight || result.intentAnalysis}
              </p>
            </div>

            {/* Destination header */}
            <h2 className="font-serif font-light text-3xl text-parchment mb-1">{result.destination}</h2>
            <p className="text-mist text-sm mb-6">
              {result.days?.length}-day itinerary · {result.hotels?.map(h => typeof h === 'string' ? h : h.name).join(', ')}
            </p>

            {/* Day-wise itinerary */}
            <div className="flex flex-col gap-4 mb-8">
              {result.days?.map(day => (
                <div key={day.day} className="glass-card overflow-hidden">
                  <div className="px-5 py-3 border-b border-white/5 font-mono text-gold text-xs tracking-widest uppercase">
                    Day {day.day}{day.theme ? ` — ${day.theme}` : ''}
                  </div>
                  <div className="p-5 flex flex-col gap-3">
                    {day.activities?.map((act, i) => (
                      <div key={i} className="flex gap-4 pb-3 border-b border-white/[0.04] last:border-0 last:pb-0">
                        <span className="font-mono text-gold text-xs pt-0.5 min-w-[60px]">{act.time}</span>
                        <div>
                          <div className="text-parchment text-sm mb-0.5">{act.name}</div>
                          <div className="text-mist text-xs">
                            📍 {act.location}
                            {act.description ? ` — ${act.description}` : ''}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Budget breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              {Object.entries(result.budgetBreakdown || {}).map(([k, v]) => (
                <div key={k} className="glass-card p-4 text-center">
                  <div className="font-mono text-mist text-xs uppercase tracking-widest mb-2">{k}</div>
                  <div className="text-gold text-lg font-medium">{v}</div>
                </div>
              ))}
            </div>

            {/* Hotels */}
            {result.hotels?.length > 0 && (
              <div className="mb-8">
                <p className="font-mono text-gold text-xs tracking-widest uppercase mb-4">🏨 Where to Stay</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  {result.hotels.map((h, i) => {
                    const hotel = typeof h === 'string' ? { name: h, stars: 3, area: result.destination, pricePerNight: 'Check prices', highlight: '' } : h;
                    const IMGS = ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500&q=70','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500&q=70','https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500&q=70','https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500&q=70'];
                    const bookingUrl = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotel.name + ' ' + (result.destination || form.destination))}`;
                    return (
                      <div key={i} className="glass-card overflow-hidden flex flex-row" style={{ minHeight: '110px' }}>
                        <img src={hotel.img || IMGS[i % IMGS.length]} alt={hotel.name} className="object-cover flex-shrink-0" style={{ width: '110px' }} onError={e => { e.target.src = IMGS[0]; }} />
                        <div className="p-3 flex flex-col justify-between flex-1">
                          <div>
                            <div className="text-parchment text-sm font-medium leading-snug">{hotel.name}</div>
                            <div className="text-gold text-xs mt-0.5">{'★'.repeat(Math.min(hotel.stars || 3, 5))} · {hotel.area}</div>
                            {hotel.highlight && <div className="text-mist text-xs mt-1 leading-snug">{hotel.highlight}</div>}
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-gold text-xs font-mono">{hotel.pricePerNight || hotel.price || 'Check prices'}</span>
                            <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className="text-xs px-2.5 py-1 rounded font-mono" style={{ background: 'rgba(201,168,76,0.15)', color: 'var(--gold)', border: '1px solid rgba(201,168,76,0.3)' }}>Book →</a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <a href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(result.destination || form.destination)}`} target="_blank" rel="noopener noreferrer" className="text-mist text-xs underline underline-offset-4 hover:text-gold transition-colors">
                  Search all hotels in {result.destination || form.destination} on Booking.com →
                </a>
              </div>
            )}

            {/* Flights */}
            <div className="mb-8">
              <p className="font-mono text-gold text-xs tracking-widest uppercase mb-4">✈ Find Flights</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                {[
                  { name: 'Google Flights', desc: 'Price calendar & fare alerts', logo: '🔍', url: `https://www.google.com/travel/flights?q=flights+to+${encodeURIComponent(result.destination || form.destination)}` },
                  { name: 'Skyscanner', desc: 'Compare 100s of airlines', logo: '🛫', url: `https://www.skyscanner.com/transport/flights/anywhere/${encodeURIComponent((result.destination || form.destination).split(',')[0].trim().toLowerCase().replace(/ /g,'-'))}/` },
                  { name: 'MakeMyTrip', desc: 'Best for India routes', logo: '🇮🇳', url: `https://www.makemytrip.com/flights/` },
                ].map((site, i) => (
                  <a key={i} href={site.url} target="_blank" rel="noopener noreferrer" className="glass-card p-4 flex items-center gap-3 transition-all duration-200 hover:-translate-y-0.5" style={{ textDecoration: 'none' }}>
                    <span style={{ fontSize: '1.5rem' }}>{site.logo}</span>
                    <div>
                      <div className="text-parchment text-sm font-medium">{site.name}</div>
                      <div className="text-mist text-xs">{site.desc}</div>
                    </div>
                    <span className="ml-auto text-mist text-xs">→</span>
                  </a>
                ))}
              </div>
              {result.transport?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {result.transport.map((t, i) => (
                    <span key={i} className="glass-card px-3 py-1.5 text-xs text-mist">🚌 {t}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Map */}
            <div className="glass-card overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-3 border-b border-white/5 flex-wrap">
                <span className="font-mono text-mist text-xs uppercase tracking-widest mr-auto">Route Map</span>
                {['all', 'day'].map(mode => (
                  <button
                    key={mode}
                    onClick={() => setMapMode(mode)}
                    className="font-mono text-xs tracking-widest uppercase px-3 py-1.5 rounded border transition-all cursor-pointer"
                    style={{
                      border: mapMode === mode ? '1px solid var(--gold)' : '1px solid rgba(255,255,255,0.1)',
                      color: mapMode === mode ? 'var(--gold)' : 'var(--mist)',
                      background: mapMode === mode ? 'rgba(201,168,76,0.08)' : 'transparent',
                    }}
                  >
                    {mode === 'all' ? 'All Days' : 'Day View'}
                  </button>
                ))}
                {mapMode === 'day' && (
                  <select
                    value={selectedDay}
                    onChange={e => setSelectedDay(+e.target.value)}
                    className="form-input py-1.5 w-auto text-xs"
                  >
                    {result.days?.map(d => (
                      <option key={d.day} value={d.day}>Day {d.day}</option>
                    ))}
                  </select>
                )}
              </div>
              <TIEMap
                center={result._center}
                zoom={13}
                days={result.days || []}
                hotels={(result.hotels || []).map((h, i) => ({
                  name: typeof h === 'string' ? h : h.name,
                  lat: result._center[0] + 0.01 * (i + 1),
                  lng: result._center[1] - 0.01 * (i + 1),
                }))}
                showSafety
                height="420px"
                viewMode={mapMode}
                selectedDay={selectedDay}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}