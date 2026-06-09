import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import PredictionSimulator from '../components/PredictionSimulator';
import { getRoutes } from '../services/api';
import { Zap, Circle, Leaf, Diamond } from 'lucide-react';

const mono = "'DM Mono', monospace";

// Mode accent mapping — muted versions
const MODE_STYLE: Record<string, { color: string; border: string; glow: string }> = {
  'Fastest':  { color: '#4a7fa5', border: '#2a4a62', glow: 'rgba(74,127,165,0.07)'  },
  'Cheapest': { color: '#6b7c3a', border: '#3d4822', glow: 'rgba(107,124,58,0.07)' },
  'Green':    { color: '#6b7c3a', border: '#3d4822', glow: 'rgba(107,124,58,0.07)' },
  'Balanced': { color: '#a07840', border: '#5c4520', glow: 'rgba(160,120,64,0.07)' },
};

const formatETA  = (h: number) => `${Math.floor(h)}h ${Math.round((h - Math.floor(h)) * 60)}m`;
const formatCost = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const formatCO2  = (n: number) => `${n} kg`;

interface RouteDisplay {
  mode: string; icon: string; color: string; border: string; glow: string;
  eta: string; eta_hours: number; cost: string; cost_inr: number;
  co2: string; co2_kg: number; score: number; desc: string;
  highlights: string[]; recommended: boolean;
}

const FALLBACK_ROUTES: RouteDisplay[] = [
  { mode: 'Fastest',  icon: 'Zap', ...MODE_STYLE['Fastest'],  eta: '3h 40m', eta_hours: 3.7,  cost: '₹1,275', cost_inr: 1275, co2: '21.6 kg', co2_kg: 21.6, score: 72, desc: 'Highway express via NH48. Uses toll roads for speed.',                highlights: ['Toll roads used', 'Avg 85 km/h', 'Real-time rerouting'],   recommended: false },
  { mode: 'Cheapest', icon: 'Circle', ...MODE_STYLE['Cheapest'], eta: '5h 10m', eta_hours: 5.2,  cost: '₹878',   cost_inr: 878,  co2: '19.8 kg', co2_kg: 19.8, score: 68, desc: 'State highways avoiding all toll booths.',                           highlights: ['No toll charges', '31% cost saving', 'Local roads'],       recommended: false },
  { mode: 'Green',    icon: 'Leaf', ...MODE_STYLE['Green'],    eta: '5h 35m', eta_hours: 5.6,  cost: '₹1,071', cost_inr: 1071, co2: '12.2 kg', co2_kg: 12.2, score: 81, desc: 'Eco-optimized route with lowest carbon footprint.',                  highlights: ['43% lower CO₂', 'Smooth gradient roads', 'Eco profile'],   recommended: false },
  { mode: 'Balanced', icon: 'Diamond', ...MODE_STYLE['Balanced'], eta: '4h 20m', eta_hours: 4.3,  cost: '₹1,104', cost_inr: 1104, co2: '16.2 kg', co2_kg: 16.2, score: 88, desc: 'Best overall score balancing time, cost and emissions.',             highlights: ['Score 88/100', '8% cost saving', '10% lower CO₂'],         recommended: true  },
];

const VEHICLE_DATA = [
  { v: 'Mumbai → Pune',        km: 150, vehicle: 'Truck', id: 'FP101' },
  { v: 'Delhi → Jaipur',       km: 270, vehicle: 'Van',   id: 'FP102' },
  { v: 'Bangalore → Chennai',  km: 346, vehicle: 'Truck', id: 'FP103' },
];

export default function Routes() {
  const [selected, setSelected] = useState('Balanced');
  const [activeRoute, setActiveRoute] = useState(VEHICLE_DATA[0]);
  const [routes, setRoutes] = useState<RouteDisplay[]>(FALLBACK_ROUTES);

  useEffect(() => {
    getRoutes(activeRoute.id, activeRoute.km, activeRoute.vehicle)
      .then(data => {
        setRoutes(data.routes.map((r: any) => {
          const s = MODE_STYLE[r.mode] || MODE_STYLE['Fastest'];
          return {
            mode: r.mode, icon: r.icon, ...s,
            eta: formatETA(r.eta_hours), eta_hours: r.eta_hours,
            cost: formatCost(r.cost_inr), cost_inr: r.cost_inr,
            co2: formatCO2(r.co2_kg), co2_kg: r.co2_kg,
            score: r.score, desc: r.description,
            highlights: r.highlights, recommended: r.recommended,
          };
        }));
      })
      .catch(() => setRoutes(FALLBACK_ROUTES));
  }, [activeRoute]);

  const sectionHead = (text: string) => (
    <h3 style={{ margin: 0, fontSize: 10, fontWeight: 600, fontFamily: mono, color: '#52524c', textTransform: 'uppercase' as const, letterSpacing: '0.1em' }}>{text}</h3>
  );

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <Navbar title="Routes" subtitle="compare and optimize delivery paths" />

      <div style={{ padding: 24 }}>

        {/* Route selector */}
        <div className="glass-card" style={{ padding: '14px 18px', marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 10, color: '#52524c', fontWeight: 600, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Select Route
          </span>
          <div style={{ width: 1, height: 14, background: '#2a2a26' }} />
          {VEHICLE_DATA.map(r => {
            const active = activeRoute.v === r.v;
            return (
              <button key={r.v} onClick={() => setActiveRoute(r)} style={{
                padding: '5px 12px', cursor: 'pointer',
                fontSize: 11.5, fontWeight: 500, transition: 'all 0.15s',
                fontFamily: mono,
                background: active ? 'rgba(74,127,165,0.1)' : 'transparent',
                border: `1px solid ${active ? '#4a7fa5' : '#2a2a26'}`,
                color: active ? '#4a7fa5' : '#52524c',
                borderRadius: 2,
              }}>
                {r.v}
              </button>
            );
          })}
          <span style={{ marginLeft: 'auto', fontSize: 11, color: '#52524c', fontFamily: mono }}>
            {activeRoute.km} km · {activeRoute.vehicle}
          </span>
        </div>

        {/* Route cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 24 }}>
          {routes.map((r, i) => (
            <motion.div
              key={r.mode}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              onClick={() => setSelected(r.mode)}
              style={{
                padding: 18, cursor: 'pointer', borderRadius: 2, position: 'relative',
                background: selected === r.mode ? r.glow : '#161614',
                border: `1px solid ${selected === r.mode ? r.border : '#2a2a26'}`,
                transition: 'all 0.15s',
              }}
            >
              {r.recommended && (
                <div style={{
                  position: 'absolute', top: -9, right: 14,
                  background: '#0d0d0b', border: `1px solid ${r.border}`,
                  padding: '2px 8px', fontSize: 9, fontWeight: 700,
                  color: r.color, fontFamily: mono, letterSpacing: '0.1em',
                }}>
                  RECOMMENDED
                </div>
              )}

              {/* Mode header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ fontSize: 13, color: r.color, display: 'flex' }}>
                    {r.mode === 'Fastest' && <Zap size={14} />}
                    {r.mode === 'Cheapest' && <Circle size={14} />}
                    {r.mode === 'Green' && <Leaf size={14} />}
                    {r.mode === 'Balanced' && <Diamond size={14} />}
                  </span>
                  <span style={{ fontWeight: 700, fontSize: 14, color: r.color, fontFamily: mono, letterSpacing: '-0.01em' }}>{r.mode}</span>
                </div>
                <div style={{
                  width: 34, height: 34,
                  background: r.glow, border: `1px solid ${r.border}`,
                  borderRadius: 2,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, color: r.color, fontFamily: mono,
                }}>
                  {r.score}
                </div>
              </div>

              <p style={{ margin: '0 0 14px', fontSize: 11.5, color: '#8a8a80', lineHeight: 1.6 }}>{r.desc}</p>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 14 }}>
                {[['ETA', r.eta], ['Cost', r.cost], ['CO₂', r.co2]].map(([label, val]) => (
                  <div key={label} style={{
                    textAlign: 'center', padding: '7px 4px',
                    background: '#111110', border: '1px solid #2a2a26', borderRadius: 2,
                  }}>
                    <div style={{ fontSize: 9, color: '#52524c', fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: '#e8e8e2', marginTop: 3, fontFamily: mono }}>{val}</div>
                  </div>
                ))}
              </div>

              {r.highlights.map(h => (
                <div key={h} style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
                  <span style={{ color: r.color, fontSize: 9, fontWeight: 700 }}>✓</span>
                  <span style={{ fontSize: 11, color: '#52524c', fontFamily: mono }}>{h}</span>
                </div>
              ))}
            </motion.div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="glass-card" style={{ overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #2a2a26' }}>
            {sectionHead('Route Comparison')}
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="fp-table">
              <thead>
                <tr><th>Mode</th><th>ETA</th><th>Cost</th><th>CO₂</th><th>Score</th><th>Status</th></tr>
              </thead>
              <tbody>
                {routes.map(r => (
                  <tr key={r.mode} onClick={() => setSelected(r.mode)} style={{ cursor: 'pointer' }}>
                    <td>
                      <span style={{ color: r.color, fontWeight: 600, fontFamily: mono, fontSize: 12 }}>
                        {r.icon} {r.mode}
                      </span>
                    </td>
                    <td style={{ fontFamily: mono, fontSize: 12 }}>{r.eta}</td>
                    <td style={{ fontFamily: mono, fontSize: 12 }}>{r.cost}</td>
                    <td style={{ fontFamily: mono, fontSize: 12 }}>{r.co2}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 3, background: '#2a2a26', minWidth: 56 }}>
                          <div style={{ width: `${r.score}%`, height: '100%', background: r.color }} />
                        </div>
                        <span style={{ fontSize: 11, color: '#8a8a80', fontFamily: mono }}>{r.score}</span>
                      </div>
                    </td>
                    <td>{r.recommended ? <span className="badge badge-amber">Best</span> : <span style={{ color: '#52524c', fontFamily: mono, fontSize: 11 }}>—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Predictor */}
        <PredictionSimulator />
      </div>
    </div>
  );
}
