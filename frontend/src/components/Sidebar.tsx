import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Map, TrendingUp, AlertTriangle,
  Settings, Truck, Activity,
} from 'lucide-react';

const navItems = [
  { to: '/',        icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/map',     icon: Map,             label: 'Live Map'  },
  { to: '/routes',  icon: TrendingUp,      label: 'Routes'    },
  { to: '/alerts',  icon: AlertTriangle,   label: 'Alerts'    },
  { to: '/settings',icon: Settings,        label: 'Settings'  },
];

export default function Sidebar() {
  return (
    <aside style={{
      width: 208,
      minHeight: '100vh',
      background: '#0d0d0b',
      borderRight: '1px solid #2a2a26',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 10px',
      position: 'fixed',
      left: 0, top: 0, bottom: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '4px 8px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32,
            background: '#4a7fa5',
            borderRadius: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Truck size={15} color="#0d0d0b" />
          </div>
          <div>
            <div style={{
              fontWeight: 700, fontSize: 14, color: '#e8e8e2',
              letterSpacing: '-0.02em', lineHeight: 1.2,
              fontFamily: "'Instrument Sans', sans-serif",
            }}>
              FlowPilot
            </div>
            <div style={{
              fontSize: 9.5,
              color: '#52524c',
              letterSpacing: '0.12em',
              fontFamily: "'DM Mono', monospace",
              marginTop: 1,
            }}>
              LOGISTICS AI
            </div>
          </div>
        </div>
      </div>

      {/* Live indicator */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 7,
        padding: '7px 10px', marginBottom: 18,
        background: '#111110',
        borderRadius: 2,
        border: '1px solid #2a2a26',
      }}>
        <div className="live-dot"><span /></div>
        <span style={{
          fontSize: 10, color: '#6b7c3a', fontWeight: 600,
          fontFamily: "'DM Mono', monospace", letterSpacing: '0.08em',
        }}>
          SYSTEM LIVE
        </span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={15} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '14px 8px 0', borderTop: '1px solid #2a2a26' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <Activity size={11} color="#52524c" />
          <span style={{
            fontSize: 10, color: '#52524c',
            fontFamily: "'DM Mono', monospace",
          }}>
            v1.0.0 · Hackathon Build
          </span>
        </div>
      </div>
    </aside>
  );
}
