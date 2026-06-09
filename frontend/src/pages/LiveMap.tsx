import { useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import { mockShipments } from '../data/mockData';
import { getShipments } from '../services/api';
import type { Shipment } from '../types/shipment';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const STATUS_COLOR: Record<string, string> = {
  'On Time':    '#6b7c3a',
  'Delayed':    '#8a4040',
  'In Transit': '#4a7fa5',
  'Delivered':  '#52524c',
};

const mono = "'DM Mono', monospace";

export default function LiveMap() {
  const mapRef    = useRef<L.Map | null>(null);
  const mapElRef  = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shipments, setShipments] = useState<Shipment[]>(mockShipments);
  const [positions, setPositions] = useState(() =>
    Object.fromEntries(mockShipments.map(s => [s.id, { lat: s.current_lat, lng: s.current_lng }]))
  );

  useEffect(() => {
    getShipments()
      .then((data: Shipment[]) => {
        setShipments(data);
        setPositions(Object.fromEntries(data.map(s => [s.id, { lat: s.current_lat, lng: s.current_lng }])));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      getShipments()
        .then((data: Shipment[]) => {
          data.forEach(s => {
            const marker = markersRef.current.get(s.id);
            if (marker) marker.setLatLng([s.current_lat, s.current_lng]);
          });
        })
        .catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (mapRef.current || !mapElRef.current) return;
    const map = L.map(mapElRef.current, {
      center: [20.5937, 78.9629], zoom: 5, zoomControl: true,
      maxBounds: [[6.46, 68.1], [35.51, 97.4]], maxBoundsViscosity: 1.0,
    });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors, © CARTO', maxZoom: 18,
    }).addTo(map);
    mapRef.current = map;

    mockShipments.forEach(s => {
      const color = STATUS_COLOR[s.status] || '#4a7fa5';
      L.polyline([[s.source_lat, s.source_lng], [s.dest_lat, s.dest_lng]], {
        color, weight: 2, opacity: 0.5, dashArray: '5, 5',
      }).addTo(map);
      L.circleMarker([s.source_lat, s.source_lng], {
        radius: 4, fillColor: '#e8e8e2', color: '#0d0d0b', weight: 1.5, fillOpacity: 1,
      }).bindTooltip(s.source, { permanent: false }).addTo(map);
      L.circleMarker([s.dest_lat, s.dest_lng], {
        radius: 4, fillColor: '#52524c', color: '#0d0d0b', weight: 1.5, fillOpacity: 1,
      }).bindTooltip(s.destination, { permanent: false }).addTo(map);

      const icon = L.divIcon({
        html: `<div style="background:${color};width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid #0d0d0b;box-shadow:0 0 6px ${color}60;">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5"/><path d="M14 17h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>
        </div>`,
        iconSize: [24, 24], className: '',
      });
      const marker = L.marker([s.current_lat, s.current_lng], { icon })
        .bindPopup(`<div style="font-family:'DM Mono',monospace;font-size:11px;line-height:1.6;background:#161614;color:#e8e8e2;border:1px solid #2a2a26;padding:10px;border-radius:2px;min-width:160px"><strong style="color:#e8e8e2">${s.id}</strong><br/>${s.source} → ${s.destination}<br/>Status: <span style="color:${color}">${s.status}</span><br/>ETA: ${s.eta_hours}h · Risk: ${s.risk}</div>`, {
          className: 'fp-popup',
        })
        .addTo(map);
      markersRef.current.set(s.id, marker);
    });

    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setPositions(prev => {
        const next = { ...prev };
        mockShipments.forEach(s => {
          if (s.status === 'Delivered') return;
          const cur = prev[s.id];
          const latDiff = s.dest_lat - s.source_lat;
          const lngDiff = s.dest_lng - s.source_lng;
          const step = 0.008;
          next[s.id] = {
            lat: cur.lat + (latDiff / Math.abs(latDiff || 1)) * step,
            lng: cur.lng + (lngDiff / Math.abs(lngDiff || 1)) * step,
          };
          const marker = markersRef.current.get(s.id);
          if (marker) marker.setLatLng([next[s.id].lat, next[s.id].lng]);
        });
        return next;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Navbar title="Live Map" subtitle="real-time shipment tracking" alertCount={2} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar list */}
        <div style={{
          width: 248, overflowY: 'auto',
          borderRight: '1px solid #2a2a26',
          padding: 14,
          background: '#0d0d0b',
        }}>
          <p style={{
            fontSize: 9.5, color: '#52524c', fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.12em',
            margin: '0 0 10px', fontFamily: mono,
          }}>
            Active Shipments
          </p>
          {shipments.map(s => {
            const isActive = selectedId === s.id;
            const color = STATUS_COLOR[s.status];
            return (
              <div
                key={s.id}
                onClick={() => {
                  setSelectedId(s.id);
                  const pos = positions[s.id];
                  mapRef.current?.setView([pos.lat, pos.lng], 8, { animate: true });
                  markersRef.current.get(s.id)?.openPopup();
                }}
                style={{
                  padding: '10px 12px',
                  borderRadius: 2,
                  marginBottom: 6,
                  cursor: 'pointer',
                  border: `1px solid ${isActive ? color + '60' : '#2a2a26'}`,
                  background: isActive ? color + '0d' : 'transparent',
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: '#e8e8e2', fontSize: 12, fontFamily: mono }}>{s.id}</span>
                  <span style={{
                    fontSize: 9, fontWeight: 600, padding: '2px 5px', borderRadius: 2,
                    background: color + '18', color, fontFamily: mono, letterSpacing: '0.06em',
                    border: `1px solid ${color}40`,
                  }}>
                    {s.status.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#8a8a80', marginTop: 4, fontFamily: mono }}>
                  {s.source} → {s.destination}
                </div>
                <div style={{ fontSize: 10, color: '#52524c', marginTop: 2, fontFamily: mono }}>
                  {s.vehicle} · {s.distance_km} km · ETA {s.eta_hours}h
                </div>
              </div>
            );
          })}
        </div>

        {/* Map */}
        <div style={{ flex: 1, position: 'relative' }}>
          <div ref={mapElRef} style={{ width: '100%', height: '100%', minHeight: 400 }} />

          {/* Legend */}
          <div style={{
            position: 'absolute', bottom: 20, right: 20, zIndex: 1000,
            background: '#161614', border: '1px solid #2a2a26',
            borderRadius: 2, padding: '12px 14px',
          }}>
            <p style={{ margin: '0 0 8px', fontSize: 9.5, fontWeight: 600, color: '#52524c', fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Legend
            </p>
            {Object.entries(STATUS_COLOR).map(([status, color]) => (
              <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: '#8a8a80', fontFamily: mono }}>{status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
