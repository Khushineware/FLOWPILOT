import { Bell, RefreshCw, Wifi } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  alertCount?: number;
}

export default function Navbar({ title, subtitle, onRefresh, alertCount = 0 }: NavbarProps) {
  const [spinning, setSpinning] = useState(false);

  const handleRefresh = () => {
    setSpinning(true);
    setTimeout(() => setSpinning(false), 800);
    onRefresh?.();
  };

  const now = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  });

  const btnBase: React.CSSProperties = {
    background: 'transparent',
    border: '1px solid #2a2a26',
    borderRadius: 2,
    padding: '6px 9px',
    cursor: 'pointer',
    color: '#52524c',
    display: 'flex',
    alignItems: 'center',
    transition: 'all 0.15s',
  };

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 24px',
      borderBottom: '1px solid #2a2a26',
      background: '#0d0d0b',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <h1 style={{
          margin: 0, fontSize: 17, fontWeight: 600,
          color: '#e8e8e2', letterSpacing: '-0.025em',
          fontFamily: "'Instrument Sans', sans-serif",
        }}>
          {title}
        </h1>
        {subtitle && (
          <span style={{
            fontSize: 11.5, color: '#52524c',
            fontFamily: "'DM Mono', monospace",
          }}>
            {subtitle}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Time */}
        <span style={{
          fontSize: 11, color: '#52524c', marginRight: 4,
          fontFamily: "'DM Mono', monospace",
        }}>
          {now} IST
        </span>

        {/* Refresh */}
        <button onClick={handleRefresh} style={btnBase}
          onMouseEnter={e => (e.currentTarget.style.color = '#8a8a80')}
          onMouseLeave={e => (e.currentTarget.style.color = '#52524c')}
        >
          <RefreshCw size={13}
            style={{
              transform: spinning ? 'rotate(360deg)' : 'none',
              transition: 'transform 0.8s ease',
            }}
          />
        </button>

        {/* Bell */}
        <button style={{ ...btnBase, position: 'relative' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#8a8a80')}
          onMouseLeave={e => (e.currentTarget.style.color = '#52524c')}
        >
          <Bell size={13} />
          {alertCount > 0 && (
            <span style={{
              position: 'absolute', top: -5, right: -5,
              background: '#8a4040',
              borderRadius: 2,
              width: 15, height: 15,
              fontSize: 8.5, fontWeight: 700,
              color: '#e8e8e2',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'DM Mono', monospace",
            }}>
              {alertCount}
            </span>
          )}
        </button>

        {/* API Status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '5px 10px',
          background: '#111110',
          borderRadius: 2, border: '1px solid #2a2a26',
        }}>
          <Wifi size={11} color="#6b7c3a" />
          <span style={{
            fontSize: 10.5, color: '#6b7c3a', fontWeight: 500,
            fontFamily: "'DM Mono', monospace",
            letterSpacing: '0.04em',
          }}>
            API
          </span>
        </div>
      </div>
    </header>
  );
}
