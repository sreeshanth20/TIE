import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import L from 'leaflet';

export default function SmartAlarm() {
  const [dest, setDest] = useState('');
  const [radius, setRadius] = useState(2);
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | tracking | triggered
  const [userPos, setUserPos] = useState(null);
  const [distance, setDistance] = useState(null);
  const watchRef = useRef(null);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const circleRef = useRef(null);
  const userMarkerRef = useRef(null);

  // Demo destination coordinates (in real app, geocode the input)
  const DEMO_DEST = [28.6139, 77.2090]; // New Delhi

  const haversineKm = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const initMap = (destCoords) => {
    if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; }
    const map = L.map(mapRef.current).setView(destCoords, 13);
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OSM © CARTO', maxZoom: 18
    }).addTo(map);

    // Radius circle
    circleRef.current = L.circle(destCoords, {
      radius: radius * 1000,
      color: '#c9a84c',
      fillColor: '#c9a84c',
      fillOpacity: 0.07,
      weight: 1.5
    }).addTo(map);

    // Destination pin
    const destIcon = L.divIcon({ html: '📍', iconSize: [30, 30], className: '' });
    L.marker(destCoords, { icon: destIcon }).addTo(map)
      .bindPopup(`<b style="color:var(--gold)">${dest || 'Destination'}</b><br>Alert radius: ${radius}km`)
      .openPopup();
  };

  const activate = () => {
    if (!dest) return;
    setActive(true);
    setStatus('tracking');

    setTimeout(() => initMap(DEMO_DEST), 300);

    if (navigator.geolocation) {
      watchRef.current = navigator.geolocation.watchPosition(
        pos => {
          const { latitude, longitude } = pos.coords;
          setUserPos([latitude, longitude]);
          const km = haversineKm(latitude, longitude, DEMO_DEST[0], DEMO_DEST[1]);
          setDistance(km);

          // Update user marker on map
          if (mapInstanceRef.current) {
            if (userMarkerRef.current) userMarkerRef.current.remove();
            const icon = L.divIcon({ html: '🧭', iconSize: [28, 28], className: '' });
            userMarkerRef.current = L.marker([latitude, longitude], { icon })
              .addTo(mapInstanceRef.current)
              .bindPopup(`<b>You are here</b><br>${km.toFixed(2)}km from destination`);
          }

          if (km <= radius) {
            setStatus('triggered');
            triggerAlert();
          }
        },
        () => {
          // Geolocation denied — simulate
          setDistance((radius + 1.5).toFixed(2));
        },
        { enableHighAccuracy: true }
      );
    } else {
      // No geolocation support — show demo
      setDistance((radius + 1.5).toFixed(2));
    }
  };

  const triggerAlert = () => {
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`TIE Alarm — ${dest}`, {
        body: `You have entered the ${radius}km radius around your destination!`,
        icon: '/tie-icon.png'
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(p => {
        if (p === 'granted') triggerAlert();
      });
    }
    // Vibrate if supported
    if (navigator.vibrate) navigator.vibrate([500, 200, 500]);
  };

  const deactivate = () => {
    setActive(false);
    setStatus('idle');
    setDistance(null);
    setUserPos(null);
    if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; }
  };

  useEffect(() => () => {
    if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
  }, []);

  const statusColor = { idle: 'var(--mist)', tracking: 'var(--gold)', triggered: '#4ade80' };
  const statusText = {
    idle: 'Tap the bell to activate',
    tracking: `Tracking · ${distance ? `${parseFloat(distance).toFixed(2)} km away` : 'Acquiring GPS...'}`,
    triggered: `🎉 Arrived! You are within ${radius}km of ${dest}`,
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-5 md:px-10 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="section-eyebrow">Feature 03</p>
        <h1 className="section-title mb-4">Smart Travel <em className="italic text-gold">Alarm</em></h1>
        <p className="text-mist text-sm leading-relaxed mb-8 max-w-lg">
          TIE silently tracks your GPS. When you enter the radius around your chosen destination, it fires an instant alert — so you never miss a bus stop, train station, or landmark.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Destination Name</label>
          <input
            className="form-input"
            placeholder="e.g. Delhi Airport T3"
            value={dest}
            onChange={e => setDest(e.target.value)}
            disabled={active}
          />
        </div>
        <div>
          <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Alert Radius (km)</label>
          <input
            className="form-input"
            type="number"
            min={0.5}
            max={50}
            step={0.5}
            value={radius}
            onChange={e => setRadius(+e.target.value)}
            disabled={active}
          />
        </div>
      </div>

      {/* Pulse animation */}
      <div className="relative w-64 h-64 mx-auto my-10 flex items-center justify-center">
        {[100, 70, 45].map((size, i) => (
          <div
            key={size}
            className="absolute rounded-full border"
            style={{
              width: `${size}%`, height: `${size}%`,
              borderColor: active ? 'rgba(201,168,76,0.35)' : 'rgba(255,255,255,0.08)',
              animation: active ? `pulsing 2.5s ease-in-out ${i * 0.5}s infinite` : 'none',
            }}
          />
        ))}
        <button
          onClick={active ? deactivate : activate}
          className="relative z-10 w-24 h-24 rounded-full border-2 flex items-center justify-center text-4xl transition-all duration-300"
          style={{
            background: active ? 'rgba(201,168,76,0.1)' : 'rgba(255,255,255,0.03)',
            borderColor: active ? 'var(--gold)' : 'rgba(255,255,255,0.15)',
            boxShadow: active ? '0 0 40px rgba(201,168,76,0.2)' : 'none',
          }}
        >
          {status === 'triggered' ? '✅' : active ? '🔕' : '🔔'}
        </button>
      </div>

      <p
        className="text-center font-mono text-xs tracking-widest uppercase mb-8"
        style={{ color: statusColor[status] }}
      >
        {statusText[status]}
      </p>

      {/* Map */}
      {active && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card overflow-hidden"
        >
          <div className="px-5 py-3 border-b border-white/5 font-mono text-mist text-xs uppercase tracking-widest">
            Live Location Tracking
          </div>
          <div ref={mapRef} style={{ height: '320px' }} />
        </motion.div>
      )}

      {/* Instructions */}
      {!active && (
        <div className="glass-card p-5 mt-4">
          <p className="font-mono text-gold text-xs tracking-widest uppercase mb-3">How It Works</p>
          <div className="flex flex-col gap-3">
            {[
              '1. Enter your destination name (e.g. train station, airport)',
              '2. Set your alert radius in kilometers',
              '3. Tap the bell — TIE silently watches your GPS in the background',
              '4. When you enter the radius, TIE fires a notification + vibration',
            ].map(s => (
              <p key={s} className="text-mist text-sm leading-relaxed">{s}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
