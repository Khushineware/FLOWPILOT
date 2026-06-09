import { useState } from 'react';
import { motion } from 'framer-motion';
import { BrainCircuit } from 'lucide-react';
import { predictDelay } from '../services/api';

const CITIES   = ['Mumbai', 'Pune', 'Delhi', 'Jaipur', 'Bangalore', 'Chennai', 'Hyderabad', 'Vijayawada', 'Ahmedabad', 'Surat', 'Kolkata'];
const WEATHER  = ['Clear', 'Cloudy', 'Rain', 'Storm'];
const TRAFFIC  = ['Low', 'Normal', 'High', 'Jam'];
const VEHICLES = ['Truck', 'Van', 'Rail', 'Bike'];

const mono = "'DM Mono', monospace";

const fieldStyle: React.CSSProperties = {
  width: '100%', padding: '8px 10px', borderRadius: 2,
  background: '#0f0f0d', border: '1px solid #2a2a26',
  color: '#e8e8e2', fontSize: 12, outline: 'none',
  boxSizing: 'border-box', fontFamily: mono,
  transition: 'border-color 0.15s',
};
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 9.5, color: '#52524c', fontWeight: 600,
  marginBottom: 5, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em',
};

export default function PredictionSimulator() {
  const [form, setForm] = useState({
    source: 'Mumbai', destination: 'Pune',
    distance_km: 150, vehicle: 'Truck', weather: 'Clear', traffic: 'Normal',
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const data = await predictDelay(form);
      setResult(data);
    } catch {}
    finally { setLoading(false); }
  };

  const focusIn  = (e: React.FocusEvent<any>) => { e.target.style.borderColor = '#4a7fa5'; };
  const focusOut = (e: React.FocusEvent<any>) => { e.target.style.borderColor = '#2a2a26'; };

  return (
    <div className="glass-card" style={{ padding: 22 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 2,
          background: 'rgba(74,127,165,0.1)', border: '1px solid #2a4a62',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <BrainCircuit size={15} color="#4a7fa5" />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#e8e8e2', letterSpacing: '-0.02em' }}>
            AI Delay Predictor
          </h2>
          <p style={{ margin: 0, fontSize: 10, color: '#52524c', fontFamily: mono }}>
            Test ML model with custom parameters
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 16 }}>
        {/* Source */}
        <div>
          <label style={labelStyle}>Source</label>
          <select value={form.source} onChange={e => setForm({...form, source: e.target.value})} style={fieldStyle} onFocus={focusIn} onBlur={focusOut}>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {/* Destination */}
        <div>
          <label style={labelStyle}>Destination</label>
          <select value={form.destination} onChange={e => setForm({...form, destination: e.target.value})} style={fieldStyle} onFocus={focusIn} onBlur={focusOut}>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        {/* Distance */}
        <div>
          <label style={labelStyle}>Distance (km)</label>
          <input type="number" value={form.distance_km} onChange={e => setForm({...form, distance_km: Number(e.target.value)})} style={fieldStyle} onFocus={focusIn} onBlur={focusOut} />
        </div>
        {/* Weather */}
        <div>
          <label style={labelStyle}>Weather</label>
          <select value={form.weather} onChange={e => setForm({...form, weather: e.target.value})} style={fieldStyle} onFocus={focusIn} onBlur={focusOut}>
            {WEATHER.map(w => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>
        {/* Traffic */}
        <div>
          <label style={labelStyle}>Traffic</label>
          <select value={form.traffic} onChange={e => setForm({...form, traffic: e.target.value})} style={fieldStyle} onFocus={focusIn} onBlur={focusOut}>
            {TRAFFIC.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        {/* Vehicle */}
        <div>
          <label style={labelStyle}>Vehicle</label>
          <select value={form.vehicle} onChange={e => setForm({...form, vehicle: e.target.value})} style={fieldStyle} onFocus={focusIn} onBlur={focusOut}>
            {VEHICLES.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
      </div>

      <button
        onClick={handlePredict} disabled={loading}
        style={{
          padding: '8px 16px', borderRadius: 2, cursor: loading ? 'wait' : 'pointer',
          background: 'rgba(74,127,165,0.1)',
          border: '1px solid #4a7fa5', color: '#4a7fa5',
          fontWeight: 600, fontSize: 10.5, fontFamily: mono,
          letterSpacing: '0.08em', transition: 'all 0.15s',
          marginBottom: result ? 16 : 0,
        }}
        onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'rgba(74,127,165,0.18)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(74,127,165,0.1)'; }}
      >
        {loading ? 'RUNNING INFERENCE…' : 'RUN PREDICTION'}
      </button>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            padding: 16, borderRadius: 2,
            background: '#111110', border: '1px solid #2a2a26',
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 16,
          }}
        >
          <div>
            <div style={{ fontSize: 9.5, color: '#52524c', fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Delay Prob.</div>
            <div style={{
              fontSize: 28, fontWeight: 700, letterSpacing: '-0.04em',
              color: result.delay_probability > 50 ? '#8a4040' : '#6b7c3a',
              fontFamily: "'Instrument Sans', sans-serif",
            }}>
              {result.delay_probability}%
            </div>
          </div>
          <div>
            <div style={{ fontSize: 9.5, color: '#52524c', fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>ETA</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#e8e8e2', letterSpacing: '-0.04em', fontFamily: "'Instrument Sans', sans-serif" }}>
              {result.eta_hours}h
            </div>
            <div style={{ fontSize: 10, color: '#8a4040', fontFamily: mono }}>+{result.delay_minutes}m delay</div>
          </div>
          <div>
            <div style={{ fontSize: 9.5, color: '#52524c', fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Risk</div>
            <span style={{
              fontSize: 11, fontWeight: 600, fontFamily: mono,
              padding: '3px 8px', borderRadius: 2,
              color: result.risk === 'High' ? '#8a4040' : result.risk === 'Medium' ? '#a07840' : '#6b7c3a',
              background: result.risk === 'High' ? 'rgba(138,64,64,0.1)' : result.risk === 'Medium' ? 'rgba(160,120,64,0.1)' : 'rgba(107,124,58,0.1)',
              border: `1px solid ${result.risk === 'High' ? '#5a2828' : result.risk === 'Medium' ? '#5c4520' : '#3d4822'}`,
            }}>
              {result.risk}
            </span>
          </div>
          <div>
            <div style={{ fontSize: 9.5, color: '#52524c', fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Model</div>
            <div style={{ fontSize: 11, color: '#4a7fa5', fontFamily: mono }}>{result.model_used}</div>
            <div style={{ fontSize: 10, color: '#52524c', fontFamily: mono, marginTop: 3 }}>conf: {result.confidence}%</div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
