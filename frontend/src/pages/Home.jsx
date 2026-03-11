import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const FEATURES = [
  {
    num: '01',
    title: 'Plan My Trip',
    subtitle: 'with AI',
    desc: 'Tell TIE your dream, budget, and pace. Gemini 1.5 Flash crafts a hyper-personalized itinerary with day-wise plans, transport options, and cost breakdowns.',
    img: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80',
    path: '/plan',
  },
  {
    num: '02',
    title: 'Choose Country',
    subtitle: '& City',
    desc: 'Browse destinations visually. Select your country, city, and attractions. TIE generates optimized visit sequences and renders live map routes.',
    img: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80',
    path: '/explore',
  },
  {
    num: '03',
    title: 'Smart Travel',
    subtitle: 'Alarm',
    desc: 'Never miss a stop again. Set proximity alarms for stations, airports, or landmarks. TIE silently watches your GPS and alerts you at the right moment.',
    img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    path: '/alarm',
  },
  {
    num: '04',
    title: 'My Trip',
    subtitle: 'Live Mode',
    desc: 'TIE becomes your real-time co-pilot. Adaptive timelines, delay detection, hidden gem suggestions, and crowd-aware routing — all live.',
    img: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80',
    path: '/live',
  },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      {/* ── HERO ── */}
      <div className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 animate-hero-zoom"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920&q=80')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, rgba(13,12,10,0.85) 0%, rgba(13,12,10,0.5) 50%, rgba(13,12,10,0.75) 100%)' }}
        />

        <motion.div
          className="relative z-10 text-center px-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
        >
          <p className="section-eyebrow">Travel Intelligence Engine</p>
          <h1 className="font-serif font-light text-parchment leading-none mb-3" style={{ fontSize: 'clamp(3.5rem,10vw,8rem)' }}>
            Where AI<br />Meets <em className="italic text-gold">Wanderlust</em>
          </h1>
          <p className="font-serif italic text-parchment/60 mb-12" style={{ fontSize: 'clamp(1rem,3vw,1.5rem)' }}>
            Intelligent itineraries. Adaptive routes. Cinematic journeys.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button className="btn-primary" onClick={() => navigate('/plan')}>Start Planning</button>
            <button
              className="btn-ghost"
              onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
            >
              Explore Features
            </button>
          </div>
        </motion.div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30 animate-bounce">
          <span className="font-mono text-xs tracking-widest uppercase">Scroll</span>
          <span>↓</span>
        </div>
      </div>

      {/* ── STATS ── */}
      <div className="border-y border-white/5 bg-white/[0.01]">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4">
          {[
            { num: '190+', label: 'Countries' },
            { num: '12K', label: 'Destinations' },
            { num: 'AI', label: 'Powered Planning' },
            { num: 'Live', label: 'Trip Intelligence' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              className="text-center py-12 px-6 border-r border-white/5 last:border-r-0"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="font-serif font-light text-gold mb-2" style={{ fontSize: '3rem', lineHeight: 1 }}>{s.num}</div>
              <div className="font-mono text-mist uppercase tracking-widest text-xs">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── FEATURE CARDS ── */}
      <div id="features" className="px-10 py-20 max-w-screen-xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="section-eyebrow">Core Features</p>
          <h2 className="section-title">
            Four Ways to<br /><em className="italic text-gold">Travel Smarter</em>
          </h2>
          <p className="text-mist text-sm leading-relaxed max-w-md mx-auto mt-3">
            TIE transforms how you plan, navigate, and experience every destination — from the first search to the last sunset.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0.5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.num}
              className="relative overflow-hidden cursor-pointer group"
              style={{ aspectRatio: '3/4', background: '#1a1915' }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.015, zIndex: 2 }}
              onClick={() => navigate(f.path)}
            >
              {/* Bg image */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-all duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url('${f.img}')`, filter: 'brightness(0.4)' }}
              />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 30%, rgba(13,12,10,0.95) 100%)' }} />

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-7">
                <div className="font-mono text-gold text-xs tracking-widest uppercase mb-2">{f.num}</div>
                <div className="font-serif font-light text-parchment text-2xl leading-tight mb-3">
                  {f.title}<br />{f.subtitle}
                </div>
                <p className="text-parchment/60 text-xs leading-relaxed mb-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                  {f.desc}
                </p>
                <button className="font-mono text-xs tracking-widest uppercase text-gold border border-gold/40 px-4 py-2.5 rounded-sm bg-transparent cursor-pointer transition-all duration-200 hover:bg-gold hover:text-ink hover:border-gold">
                  Explore ↗
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <div className="border-t border-white/5 px-10 py-20 max-w-screen-xl mx-auto">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
          <p className="section-eyebrow">The Intelligence</p>
          <h2 className="section-title">How TIE <em className="italic text-gold">Thinks</em></h2>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-14">
          {[
            { n: '01', title: 'Intent Analysis', body: 'TIE decodes your travel style, pace, and interests to understand the kind of journey you\'re seeking — not just where to go, but how to experience it.' },
            { n: '02', title: 'Route Intelligence', body: 'Using OSRM and OpenStreetMap, TIE clusters nearby attractions, minimizes backtracking, and builds sequences that respect your energy across the day.' },
            { n: '03', title: 'Live Adaptation', body: 'During your trip, TIE monitors time, location, and pace — quietly reordering, removing, or suggesting stops as your actual journey evolves in real time.' },
          ].map((item, i) => (
            <motion.div
              key={item.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <div className="font-serif font-light mb-4" style={{ fontSize: '5rem', lineHeight: 1, color: 'rgba(201,168,76,0.12)' }}>{item.n}</div>
              <h3 className="font-serif text-parchment text-xl mb-3">{item.title}</h3>
              <p className="text-mist text-sm leading-relaxed">{item.body}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/5 px-10 py-14 max-w-screen-xl mx-auto">
        <div className="flex justify-between items-start flex-wrap gap-8 mb-12">
          <div>
            <div className="font-serif font-light text-3xl tracking-widest text-parchment">
              T<span className="text-gold">I</span>E
            </div>
            <div className="font-mono text-mist text-xs tracking-widest uppercase mt-1">Travel Intelligence Engine</div>
          </div>
          <div className="flex gap-12 flex-wrap">
            {[
              { title: 'Features', links: [['Plan Trip', '/plan'], ['Destinations', '/explore'], ['Alarm', '/alarm'], ['Live Mode', '/live']] },
              { title: 'Technology', links: [['Gemini 1.5 Flash', '#'], ['Leaflet.js Maps', '#'], ['OpenStreetMap', '#'], ['OSRM Routing', '#']] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="font-mono text-gold text-xs tracking-widest uppercase mb-4">{col.title}</h4>
                {col.links.map(([label, href]) => (
                  <a key={label} href={href} className="block text-mist text-sm no-underline mb-2.5 hover:text-parchment transition-colors">{label}</a>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-white/5 pt-6 flex justify-between flex-wrap gap-4">
          <p className="font-mono text-mist/50 text-xs uppercase tracking-widest">© 2025 TIE — Travel Intelligence Engine</p>
          <p className="font-mono text-mist/50 text-xs uppercase tracking-widest">Built for MakeMyTrip · Goibibo · Ixigo · RedBus</p>
        </div>
      </footer>
    </div>
  );
}
