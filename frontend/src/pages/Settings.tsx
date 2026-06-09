import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getConfig, saveConfig } from '../services/api';

const mono = "'DM Mono', monospace";
const sans = "'Instrument Sans', sans-serif";

export default function Settings() {
  const [apiUrl, setApiUrl] = useState('');
  const [weatherKey, setWeatherKey] = useState('');
  const [twilioSid, setTwilioSid] = useState('');
  const [twilioToken, setTwilioToken] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const localApi = localStorage.getItem('fp_api_url') || import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
    setApiUrl(localApi);
    getConfig().then(data => {
      setWeatherKey(data.openweather_key || '');
      setTwilioSid(data.twilio_sid || '');
      setTwilioToken(data.twilio_token || '');
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setLoading(true);
    setStatus('');
    if (apiUrl) localStorage.setItem('fp_api_url', apiUrl);
    else localStorage.removeItem('fp_api_url');
    try {
      await saveConfig({ openweather_key: weatherKey, twilio_sid: twilioSid, twilio_token: twilioToken });
      setStatus('saved');
      setTimeout(() => window.location.reload(), 1500);
    } catch {
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '9px 12px', borderRadius: 2,
    background: '#0f0f0d', border: '1px solid #2a2a26',
    color: '#e8e8e2', fontSize: 12.5, outline: 'none',
    boxSizing: 'border-box',
    fontFamily: mono,
    transition: 'border-color 0.15s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 10, fontWeight: 600,
    color: '#52524c', marginBottom: 6,
    fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em',
  };

  const sectionTitle = (t: string) => (
    <h2 style={{ margin: '0 0 20px', fontSize: 11, fontWeight: 600, color: '#52524c', fontFamily: mono, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
      {t}
    </h2>
  );

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <Navbar title="Settings" subtitle="platform configuration" />
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 540 }}>

        {/* API Config */}
        <div className="glass-card" style={{ padding: 24 }}>
          {sectionTitle('API Configuration')}

          {[
            { label: 'Backend API URL', value: apiUrl,      setter: setApiUrl,      type: 'text',     ph: 'http://localhost:8000/api' },
            { label: 'OpenWeather Key', value: weatherKey,  setter: setWeatherKey,  type: 'password', ph: 'Enter API key' },
            { label: 'Twilio SID',      value: twilioSid,   setter: setTwilioSid,   type: 'password', ph: 'Enter Twilio SID' },
            { label: 'Twilio Token',    value: twilioToken, setter: setTwilioToken, type: 'password', ph: 'Enter Twilio Token' },
          ].map(({ label, value, setter, type, ph }) => (
            <div key={label} style={{ marginBottom: 16 }}>
              <label style={labelStyle}>{label}</label>
              <input
                value={value}
                onChange={e => setter(e.target.value)}
                type={type}
                placeholder={ph}
                style={inputStyle}
                onFocus={e => { e.target.style.borderColor = '#4a7fa5'; }}
                onBlur={e => { e.target.style.borderColor = '#2a2a26'; }}
              />
            </div>
          ))}

          {status && (
            <div style={{
              marginBottom: 16, padding: '9px 12px', borderRadius: 2, fontSize: 11.5,
              background: status === 'error' ? 'rgba(138,64,64,0.1)' : 'rgba(107,124,58,0.1)',
              color: status === 'error' ? '#8a4040' : '#6b7c3a',
              border: `1px solid ${status === 'error' ? '#5a2828' : '#3d4822'}`,
              fontFamily: mono,
            }}>
              {status === 'error' ? 'Failed to save settings.' : 'Settings saved. Reloading…'}
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={loading}
            style={{
              padding: '8px 18px', borderRadius: 2, cursor: loading ? 'wait' : 'pointer',
              background: 'transparent',
              border: '1px solid #4a7fa5', color: '#4a7fa5',
              fontWeight: 600, fontSize: 11,
              fontFamily: mono, letterSpacing: '0.06em',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = 'rgba(74,127,165,0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
          >
            {loading ? 'SAVING…' : 'SAVE SETTINGS'}
          </button>
        </div>

        {/* About */}
        <div className="glass-card" style={{ padding: 24 }}>
          {sectionTitle('About FlowPilot')}
          <p style={{ color: '#52524c', fontSize: 12, lineHeight: 1.8, margin: 0, fontFamily: mono }}>
            <span style={{ color: '#e8e8e2', fontFamily: sans }}>FlowPilot v1.0.0</span><br />
            Predict Delays · Optimize Routes · Deliver Smarter<br /><br />
            React + TypeScript + FastAPI + scikit-learn<br />
            Live map via OpenStreetMap + Leaflet
          </p>
        </div>
      </div>
    </div>
  );
}
