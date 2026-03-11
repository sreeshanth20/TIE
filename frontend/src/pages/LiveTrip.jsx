import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import TIEMap from '../components/TIEMap';

const INITIAL_TIMELINE = [
  { id: 1, time: '08:30', newTime: null, name: 'Colosseum', detail: '2h visit · Ancient Roman amphitheatre', status: 'done' },
  { id: 2, time: '11:00', newTime: null, name: 'Roman Forum', detail: '1.5h visit · Historical ruins', status: 'done' },
  { id: 3, time: '13:00', newTime: null, name: 'Lunch — Trattoria da Enzo', detail: 'Traditional Roman pasta', status: 'done' },
  { id: 4, time: '14:30', newTime: null, name: 'Pantheon', detail: '1h visit · Best preserved ancient building', status: 'current' },
  { id: 5, time: '16:00', newTime: null, name: 'Trevi Fountain', detail: '45 min · Baroque masterpiece', status: 'upcoming' },
  { id: 6, time: '17:30', newTime: null, name: 'Piazza Navona', detail: '1h · Street artists & evening aperitivo', status: 'upcoming' },
];

const ROME_STOPS = [
  { day: 1, activities: [
    { name: 'Colosseum', time: '08:30', location: 'Colosseo', lat: 41.890, lng: 12.492 },
    { name: 'Roman Forum', time: '11:00', location: 'Via Sacra', lat: 41.892, lng: 12.485 },
    { name: 'Lunch', time: '13:00', location: 'Trastevere', lat: 41.896, lng: 12.470 },
    { name: 'Pantheon', time: '14:30', location: 'Piazza della Rotonda', lat: 41.899, lng: 12.477 },
    { name: 'Trevi Fountain', time: '16:00', location: 'Piazza di Trevi', lat: 41.901, lng: 12.483 },
    { name: 'Piazza Navona', time: '17:30', location: 'Piazza Navona', lat: 41.899, lng: 12.473 },
  ]}
];

const NEARBY = [
  { name: 'Sant\'Eustachio Caffè', dist: '180m', type: '☕ Must-try espresso', img: 'https://images.unsplash.com/photo-1554147090-e1221ad04382?w=400&q=70' },
  { name: 'Gelateria del Teatro', dist: '320m', type: '🍦 Artisan gelato', img: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&q=70' },
  { name: 'Hidden Rooftop View', dist: '450m', type: '👁 Secret viewpoint', img: 'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=400&q=70' },
  { name: 'Osteria dell\'Angelo', dist: '210m', type: '🍽 Roman cuisine', img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&q=70' },
];

const statusColors = { done: '#6b7280', current: '#4ade80', upcoming: '#c9a84c', skipped: '#f87171' };
const statusLabels = { done: 'Completed', current: '● In Progress', upcoming: 'Upcoming', skipped: 'Skipped' };

export default function LiveTrip() {
  const [timeline, setTimeline] = useState(INITIAL_TIMELINE);
  const [insight, setInsight] = useState('You are 14 minutes ahead of schedule. TIE suggests extending your time at the Pantheon — visitor density is currently low, optimal for photography. Crowd surge expected at 15:30 near the Trevi Fountain.');
  const [replanning, setReplanning] = useState(false);
  const [replanned, setReplanned] = useState(false);

  const handleLate = async () => {
    setReplanning(true);
    try {
      const remaining = timeline.filter(t => t.status === 'upcoming').map(t => t.name);
      const current = timeline.find(t => t.status === 'current');
      const res = await api.post('/ai/replan-trip', {
        currentLocation: current?.name || 'current stop',
        currentTime: current?.time || '15:00',
        remainingStops: remaining,
        missedStops: [],
      });

      const data = res.data.data;
      setInsight(data.insight || 'TIE has adjusted your evening itinerary based on current timing.');

      // Apply replan to timeline
      const adjustedMap = {};
      data.adjustedPlan?.forEach(a => { adjustedMap[a.name] = a.newTime; });
      const removed = new Set(data.removedStops || []);

      setTimeline(prev => prev.map(item => {
        if (item.status !== 'upcoming') return item;
        if (removed.has(item.name)) return { ...item, status: 'skipped' };
        if (adjustedMap[item.name]) return { ...item, newTime: adjustedMap[item.name] };
        return item;
      }));

      setReplanned(true);
    } catch {
      // Fallback demo replan
      setInsight('Running 30 minutes late. TIE adjusted your evening. Trevi Fountain visit shortened to 30 min (crowd eases after 17:00). Piazza Navona retained — perfect for dinner. Smart return route prepared.');
      setTimeline(prev => prev.map(item => {
        if (item.name === 'Trevi Fountain') return { ...item, newTime: '16:30' };
        return item;
      }));
      setReplanned(true);
    } finally {
      setReplanning(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-5 md:px-10 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="section-eyebrow">Feature 04</p>
        <h1 className="section-title mb-6">Live Trip <em className="italic text-gold">Intelligence</em></h1>
      </motion.div>

      {/* Live badge */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-live-pulse" style={{ boxShadow: '0 0 12px rgba(74,222,128,0.8)' }} />
        <span className="font-mono text-green-400 text-xs tracking-widest uppercase">Active Trip — Rome, Italy · Day 2 of 5</span>
      </div>

      {/* TIE insight */}
      <div className="tie-insight-box mb-6">
        <p className="font-mono text-gold text-xs tracking-widest uppercase mb-2 flex items-center gap-2"><span>◆</span> TIE Live Insight</p>
        <p className="font-serif italic text-parchment/80 leading-relaxed">{insight}</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="glass-card p-4 text-center">
          <div className="font-mono text-mist text-xs uppercase tracking-widest mb-2">Current Location</div>
          <div className="text-parchment">📍 Near Pantheon</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="font-mono text-mist text-xs uppercase tracking-widest mb-2">Trip Progress</div>
          <div className="text-parchment">3 of 6 stops ✓</div>
        </div>
      </div>

      {/* Timeline */}
      <p className="font-mono text-gold text-xs tracking-widest uppercase mb-5">Today's Timeline</p>
      <div className="relative pl-8 mb-6">
        {/* Vertical line */}
        <div className="absolute left-2 top-0 bottom-0 w-px" style={{ background: 'linear-gradient(180deg, var(--gold), transparent)' }} />

        {timeline.map((item, i) => (
          <motion.div
            key={item.id}
            className="relative pb-7 last:pb-0"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            {/* Timeline dot */}
            <div
              className="absolute rounded-full"
              style={{
                left: '-26px',
                top: item.status === 'current' ? '2px' : '5px',
                width: item.status === 'current' ? '14px' : '10px',
                height: item.status === 'current' ? '14px' : '10px',
                background: statusColors[item.status],
                boxShadow: item.status === 'current' ? '0 0 16px rgba(74,222,128,0.6)' : 'none',
                animation: item.status === 'current' ? 'livePulse 1.5s infinite' : 'none',
              }}
            />

            <div className={item.status === 'skipped' ? 'opacity-40' : ''}>
              <div className="font-mono text-xs mb-1" style={{ color: statusColors[item.status] }}>
                {item.newTime ? (
                  <><span style={{ textDecoration: 'line-through', color: 'var(--mist)' }}>{item.time}</span> → {item.newTime}</>
                ) : item.time}
              </div>
              <div className="text-parchment text-base mb-1">{item.name}</div>
              <div className="text-mist text-xs mb-1.5">{item.detail}</div>
              <span
                className="inline-block text-xs font-mono tracking-widest uppercase px-2.5 py-1 rounded-full"
                style={{
                  background: `${statusColors[item.status]}18`,
                  color: statusColors[item.status],
                  textDecoration: item.status === 'skipped' ? 'line-through' : 'none',
                }}
              >
                {statusLabels[item.status]}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Running Late button */}
      {!replanned && (
        <button
          onClick={handleLate}
          disabled={replanning}
          className="w-full flex items-center justify-center gap-3 py-4 rounded border transition-all duration-300 mb-8"
          style={{
            background: 'rgba(239,68,68,0.07)',
            border: '1px solid rgba(239,68,68,0.25)',
            color: '#f87171',
            fontFamily: 'Space Mono, monospace',
            fontSize: '0.62rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          {replanning ? (
            <><span className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin-slow" /> TIE is replanning...</>
          ) : '⚠ I\'m Running Late — Replan My Day'}
        </button>
      )}

      {replanned && (
        <div className="glass-card p-4 mb-8 border-green-400/20 flex items-center gap-3">
          <span className="text-green-400">✓</span>
          <span className="text-green-400 font-mono text-xs tracking-widest uppercase">Itinerary updated by TIE</span>
        </div>
      )}

      {/* Nearby suggestions */}
      <p className="font-mono text-gold text-xs tracking-widest uppercase mb-4">Nearby While You Travel</p>
      <div className="flex gap-3 overflow-x-auto pb-4 mb-8" style={{ scrollbarWidth: 'thin' }}>
        {NEARBY.map(n => (
          <div key={n.name} className="glass-card overflow-hidden flex-shrink-0" style={{ minWidth: '200px' }}>
            <img src={n.img} alt={n.name} className="w-full object-cover" style={{ height: '110px' }} />
            <div className="p-3">
              <div className="text-parchment text-sm mb-1">{n.name}</div>
              <div className="text-mist text-xs">{n.type} · {n.dist}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Live map */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-3 border-b border-white/5 font-mono text-mist text-xs uppercase tracking-widest">
          Live Map — Rome, Day 2
        </div>
        <TIEMap
          center={[41.898, 12.477]}
          zoom={14}
          days={ROME_STOPS}
          showSafety
          height="380px"
        />
      </div>
    </div>
  );
}
