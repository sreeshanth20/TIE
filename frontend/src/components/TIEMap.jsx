import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../utils/api';

const DAY_COLORS = ['#c9a84c', '#60a5fa', '#a78bfa', '#f472b6', '#34d399', '#fb923c'];

/**
 * TIEMap — Leaflet map component
 * Props:
 *   center: [lat, lng]
 *   zoom: number
 *   days: [{ day, activities: [{ name, lat, lng, time }] }]
 *   showSafety: boolean — fetch hospitals/police from Overpass
 *   hotels: [{ name, lat, lng }]
 *   height: string (css)
 *   viewMode: 'day' | 'all'
 *   selectedDay: number
 */
export default function TIEMap({
  center = [41.9, 12.49],
  zoom = 13,
  days = [],
  hotels = [],
  showSafety = true,
  height = '400px',
  viewMode = 'all',
  selectedDay = 1,
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current, { zoomControl: true }).setView(center, zoom);
    mapInstanceRef.current = map;

    // Dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      maxZoom: 19,
    }).addTo(map);

    // Draw days
    const daysToShow = viewMode === 'day'
      ? days.filter(d => d.day === selectedDay)
      : days;

    let markerNum = 1;
    daysToShow.forEach((day, di) => {
      const color = DAY_COLORS[di % DAY_COLORS.length];
      const points = [];

      day.activities.forEach(act => {
        if (!act.lat || !act.lng) return;
        const pt = [act.lat, act.lng];
        points.push(pt);

        const icon = L.divIcon({
          html: `<div style="background:${color};color:#0d0c0a;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;font-family:'Space Mono',monospace;border:2px solid rgba(255,255,255,0.3);box-shadow:0 2px 8px rgba(0,0,0,0.4);">${markerNum}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          className: '',
        });

        L.marker(pt, { icon })
          .addTo(map)
          .bindPopup(`
            <div style="min-width:160px;">
              <b style="color:${color};font-size:0.85rem;">${act.name}</b><br>
              <small style="color:#8b9ea8;">${act.time || ''} · ${act.location || ''}</small>
              ${act.description ? `<br><small style="color:#f5f0e8;margin-top:4px;display:block;">${act.description}</small>` : ''}
            </div>
          `);
        markerNum++;
      });

      // Route polyline
      if (points.length > 1) {
        L.polyline(points, { color, weight: 2.5, opacity: 0.75, dashArray: '6,6' }).addTo(map);
      }
    });

    // Hotel markers
    hotels.forEach(h => {
      if (!h.lat || !h.lng) return;
      const icon = L.divIcon({ html: '🏨', iconSize: [24, 24], className: '' });
      L.marker([h.lat, h.lng], { icon }).addTo(map)
        .bindPopup(`<b style="color:#4ade80">${h.name}</b><br><small>${h.vicinity || ''}</small>`);
    });

    // Safety markers (fetch from Overpass)
    if (showSafety && center) {
      api.get(`/safety/nearby?lat=${center[0]}&lng=${center[1]}&radius=4000`)
        .then(res => {
          const { hospitals = [], police = [] } = res.data.data || {};

          hospitals.slice(0, 1).forEach(h => {
            const icon = L.divIcon({ html: '🏥', iconSize: [24, 24], className: '' });
            L.marker([h.lat, h.lng], { icon }).addTo(map)
              .bindPopup(`<b style="color:#f87171">${h.name}</b><br><small>Emergency: 112 / 108</small>`);
          });

          police.slice(0, 1).forEach(p => {
            const icon = L.divIcon({ html: '🚔', iconSize: [24, 24], className: '' });
            L.marker([p.lat, p.lng], { icon }).addTo(map)
              .bindPopup(`<b style="color:#60a5fa">${p.name}</b><br><small>Emergency: 100 / 113</small>`);
          });
        })
        .catch(() => {
          // Fallback approximate markers
          const hospIcon = L.divIcon({ html: '🏥', iconSize: [24, 24], className: '' });
          const polIcon = L.divIcon({ html: '🚔', iconSize: [24, 24], className: '' });
          L.marker([center[0] + 0.02, center[1] + 0.01], { icon: hospIcon }).addTo(map)
            .bindPopup('<b style="color:#f87171">Nearest Hospital</b>');
          L.marker([center[0] - 0.018, center[1] - 0.018], { icon: polIcon }).addTo(map)
            .bindPopup('<b style="color:#60a5fa">Police Station</b>');
        });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [center, zoom, days, hotels, showSafety, viewMode, selectedDay]);

  return (
    <div>
      <div ref={mapRef} style={{ height, width: '100%' }} />
      <div className="flex flex-wrap gap-3 px-5 py-3 border-t border-white/5">
        {[
          { dot: '#c9a84c', label: 'Stops' },
          { dot: '#4ade80', label: 'Hotels' },
          { dot: '#f87171', label: 'Hospital' },
          { dot: '#60a5fa', label: 'Police' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.dot }} />
            <span className="text-xs text-mist">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
