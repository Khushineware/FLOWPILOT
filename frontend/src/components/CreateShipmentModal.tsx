import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import { createShipment } from '../services/api';

const CITIES = [
  'Mumbai', 'Pune', 'Delhi', 'Jaipur', 'Bangalore', 'Chennai',
  'Hyderabad', 'Vijayawada', 'Ahmedabad', 'Surat', 'Kolkata',
  'Bhubaneswar', 'Lucknow', 'Varanasi', 'Chandigarh', 'Amritsar',
  'Nagpur', 'Indore', 'Patna', 'Kochi', 'Goa', 'Coimbatore',
  'Visakhapatnam', 'Bhopal', 'Thiruvananthapuram',
];
const VEHICLES = ['Truck', 'Van', 'Rail', 'Bike'];

interface Props { isOpen: boolean; onClose: () => void; onCreated: () => void; }

const mono = "'DM Mono', monospace";

export default function CreateShipmentModal({ isOpen, onClose, onCreated }: Props) {
  const [form, setForm] = useState({ source: 'Mumbai', destination: 'Pune', vehicle: 'Truck', driver: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (form.source === form.destination) { setError('Source and destination must differ'); return; }
    if (!form.driver.trim()) { setError('Driver name is required'); return; }
    setLoading(true); setError('');
    try {
      await createShipment(form);
      onCreated(); onClose();
      setForm({ source: 'Mumbai', destination: 'Pune', vehicle: 'Truck', driver: '' });
    } catch { setError('Failed to create shipment'); }
    finally { setLoading(false); }
  };

  const fieldStyle: React.CSSProperties = {
    width: '100%', padding: '9px 12px', borderRadius: 2,
    background: '#0f0f0d', border: '1px solid #2a2a26',
    color: '#e8e8e2', fontSize: 12.5, outline: 'none',
    boxSizing: 'border-box', fontFamily: mono,
    transition: 'border-color 0.15s',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 10, color: '#52524c', fontWeight: 600,
    marginBottom: 5, fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em',
  };
  const focusIn = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.target.style.borderColor = '#4a7fa5'; };
  const focusOut = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.target.style.borderColor = '#2a2a26'; };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 420, padding: 26,
              background: '#161614',
              border: '1px solid #3d3d38',
              borderRadius: 2,
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
              <div>
                <h2 style={{
                  margin: 0, fontSize: 15, fontWeight: 600, color: '#e8e8e2',
                  letterSpacing: '-0.02em',
                }}>
                  New Shipment
                </h2>
                <p style={{ margin: '3px 0 0', fontSize: 10.5, color: '#52524c', fontFamily: mono }}>
                  Dispatch a new delivery
                </p>
              </div>
              <button onClick={onClose} style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: '#52524c', padding: 4, display: 'flex', alignItems: 'center',
                transition: 'color 0.15s',
              }}
                onMouseEnter={e => { e.currentTarget.style.color = '#8a8a80'; }}
                onMouseLeave={e => { e.currentTarget.style.color = '#52524c'; }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Divider */}
            <div style={{ borderTop: '1px solid #2a2a26', marginBottom: 20 }} />

            {/* Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Source</label>
                  <select value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} style={fieldStyle} onFocus={focusIn} onBlur={focusOut}>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Destination</label>
                  <select value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} style={fieldStyle} onFocus={focusIn} onBlur={focusOut}>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Vehicle</label>
                  <select value={form.vehicle} onChange={e => setForm({ ...form, vehicle: e.target.value })} style={fieldStyle} onFocus={focusIn} onBlur={focusOut}>
                    {VEHICLES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Driver</label>
                  <input
                    type="text" value={form.driver}
                    onChange={e => setForm({ ...form, driver: e.target.value })}
                    placeholder="Driver name"
                    style={fieldStyle} onFocus={focusIn} onBlur={focusOut}
                  />
                </div>
              </div>

              {error && (
                <div style={{
                  padding: '8px 12px', borderRadius: 2, fontSize: 11.5,
                  background: 'rgba(138,64,64,0.1)', color: '#8a4040',
                  border: '1px solid #5a2828', fontFamily: mono,
                }}>
                  {error}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  padding: '10px', borderRadius: 2, cursor: loading ? 'wait' : 'pointer',
                  background: loading ? 'rgba(74,127,165,0.05)' : 'rgba(74,127,165,0.1)',
                  border: '1px solid #4a7fa5', color: '#4a7fa5',
                  fontWeight: 600, fontSize: 11,
                  fontFamily: mono, letterSpacing: '0.08em',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'rgba(74,127,165,0.18)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = loading ? 'rgba(74,127,165,0.05)' : 'rgba(74,127,165,0.1)'; }}
              >
                <Plus size={13} />
                {loading ? 'CREATING…' : 'CREATE SHIPMENT'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
