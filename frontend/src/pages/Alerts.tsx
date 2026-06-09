import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import AlertPanel from '../components/AlertPanel';
import { getAlerts } from '../services/api';
import type { Alert } from '../types/shipment';

const FALLBACK_ALERTS: Alert[] = [
  {
    id: 'AL001', type: 'Weather', severity: 'High',
    title: 'Heavy Rain Warning',
    description: 'Heavy rainfall on NH48 Mumbai-Pune corridor. Reduced visibility, slippery roads. Delay expected 45-90 min.',
    location: 'Mumbai-Pune Highway', lat: 18.9, lng: 73.2,
    affected_shipments: ['FP101'], timestamp: '2026-04-26T05:30:00Z', icon: '',
  },
  {
    id: 'AL002', type: 'Traffic', severity: 'High',
    title: 'Traffic Congestion on NH44',
    description: 'Major traffic jam near Srisailam junction. Expected delay of 2-3 hours for all southbound vehicles.',
    location: 'NH44, Hyderabad Outskirts', lat: 17.1, lng: 79.0,
    affected_shipments: ['FP103'], timestamp: '2026-04-26T06:15:00Z', icon: '',
  },
  {
    id: 'AL003', type: 'Delay', severity: 'Medium',
    title: 'Shipment FP106 Running Late',
    description: 'FP106 Kolkata→Bhubaneswar is delayed 90 minutes due to road construction near Balasore.',
    location: 'Balasore, Odisha', lat: 21.5, lng: 86.8,
    affected_shipments: ['FP106'], timestamp: '2026-04-26T04:45:00Z', icon: '',
  },
  {
    id: 'AL004', type: 'Weather', severity: 'Medium',
    title: 'Strong Wind Advisory',
    description: 'Wind speeds above 45 km/h near coastal Surat. High-profile vehicles advised to slow down.',
    location: 'Surat Coastal Area', lat: 21.3, lng: 72.8,
    affected_shipments: ['FP105'], timestamp: '2026-04-26T07:00:00Z', icon: '',
  },
  {
    id: 'AL005', type: 'Accident', severity: 'Low',
    title: 'Minor Accident Cleared',
    description: 'Two-vehicle accident near Jaipur bypass has been cleared. Traffic now moving normally.',
    location: 'Jaipur Bypass', lat: 27.0, lng: 75.9,
    affected_shipments: [], timestamp: '2026-04-26T08:10:00Z', icon: '',
  },
];

const FILTERS = ['All', 'High', 'Medium', 'Low', 'Weather', 'Traffic', 'Delay', 'Accident'];

export default function Alerts() {
  const [filter, setFilter] = useState('All');
  const [alerts, setAlerts] = useState<Alert[]>(FALLBACK_ALERTS);

  useEffect(() => {
    getAlerts()
      .then(data => setAlerts(data.alerts || data))
      .catch(() => {});
  }, []);

  const filtered = alerts.filter(a => {
    if (filter === 'All') return true;
    if (['High', 'Medium', 'Low'].includes(filter)) return a.severity === filter;
    return a.type === filter;
  });

  const counts = {
    High:   alerts.filter(a => a.severity === 'High').length,
    Medium: alerts.filter(a => a.severity === 'Medium').length,
    Low:    alerts.filter(a => a.severity === 'Low').length,
  };

  const summaryCards = [
    { label: 'High Severity',  count: counts.High,   color: '#8a4040', bg: 'rgba(138,64,64,0.07)',  border: '#5a2828' },
    { label: 'Medium Severity',count: counts.Medium, color: '#a07840', bg: 'rgba(160,120,64,0.07)', border: '#5c4520' },
    { label: 'Low / Resolved', count: counts.Low,    color: '#6b7c3a', bg: 'rgba(107,124,58,0.07)', border: '#3d4822' },
  ];

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <Navbar title="Alerts" subtitle="risk notifications and disruptions" alertCount={counts.High} />

      <div style={{ padding: 24 }}>

        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          {summaryCards.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              style={{
                padding: '16px 18px',
                borderRadius: 2,
                background: c.bg,
                border: `1px solid ${c.border}`,
              }}
            >
              <div style={{
                fontSize: 28, fontWeight: 700, color: c.color,
                letterSpacing: '-0.04em',
                fontFamily: "'Instrument Sans', sans-serif",
              }}>
                {c.count}
              </div>
              <div style={{
                fontSize: 10, color: '#52524c', marginTop: 5,
                fontFamily: "'DM Mono', monospace",
                textTransform: 'uppercase', letterSpacing: '0.08em',
              }}>
                {c.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 18, flexWrap: 'wrap' }}>
          {FILTERS.map(f => {
            const active = filter === f;
            return (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '5px 12px', borderRadius: 2, cursor: 'pointer',
                fontSize: 10.5, fontWeight: 500, transition: 'all 0.15s',
                fontFamily: "'DM Mono', monospace",
                letterSpacing: '0.06em',
                background: active ? '#4a7fa5' : 'transparent',
                border: `1px solid ${active ? '#4a7fa5' : '#2a2a26'}`,
                color: active ? '#0d0d0b' : '#52524c',
              }}>
                {f.toUpperCase()}
              </button>
            );
          })}
        </div>

        {/* Alert feed */}
        {filtered.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: 48, color: '#52524c',
            fontFamily: "'DM Mono', monospace", fontSize: 12,
          }}>
            No alerts matching "{filter}"
          </div>
        ) : (
          filtered.map((alert, i) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <AlertPanel alert={alert} />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
