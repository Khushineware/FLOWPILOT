import type { Alert } from '../types/shipment';
import { Clock, MapPin, Package } from 'lucide-react';

const severityStyle: Record<Alert['severity'], { color: string; bg: string; border: string; label: string }> = {
  High:   { color: '#8a4040', bg: 'rgba(138,64,64,0.07)',   border: '#5a2828', label: 'badge badge-red'   },
  Medium: { color: '#a07840', bg: 'rgba(160,120,64,0.07)', border: '#5c4520', label: 'badge badge-amber' },
  Low:    { color: '#6b7c3a', bg: 'rgba(107,124,58,0.07)', border: '#3d4822', label: 'badge badge-green' },
};

export default function AlertPanel({ alert }: { alert: Alert }) {
  const s = severityStyle[alert.severity] ?? severityStyle.Low;
  const time = Number.isNaN(new Date(alert.timestamp).getTime())
    ? 'Unknown'
    : new Date(alert.timestamp).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit', hour12: true,
    });

  return (
    <div style={{
      padding: '14px 16px',
      borderRadius: 2,
      background: s.bg,
      border: `1px solid ${s.border}`,
      marginBottom: 10,
      display: 'flex',
      gap: 14,
      alignItems: 'flex-start',
      transition: 'border-color 0.15s',
    }}>
      {/* Severity bar */}
      <div style={{
        width: 3, alignSelf: 'stretch', background: s.color,
        borderRadius: 2, flexShrink: 0,
      }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Title row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{
            fontWeight: 600, fontSize: 13.5, color: '#e8e8e2',
            letterSpacing: '-0.01em',
          }}>
            {alert.title}
          </span>
          <span className={s.label}>{alert.severity}</span>
          <span style={{
            background: 'transparent',
            border: '1px solid #2a2a26',
            borderRadius: 2,
            padding: '1px 6px', fontSize: 10, color: '#52524c',
            fontFamily: "'DM Mono', monospace",
            letterSpacing: '0.06em',
          }}>
            {typeof alert.type === 'string' ? alert.type.toUpperCase() : 'UNKNOWN'}
          </span>
        </div>

        {/* Description */}
        <p style={{
          margin: '7px 0 10px',
          fontSize: 12.5, color: '#8a8a80', lineHeight: 1.6,
        }}>
          {alert.description}
        </p>

        {/* Meta row */}
        <div style={{
          display: 'flex', gap: 16, flexWrap: 'wrap',
          fontSize: 11, color: '#52524c',
          fontFamily: "'DM Mono', monospace",
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={10} /> {alert.location}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={10} /> {time}
          </span>
          {alert.affected_shipments?.length > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Package size={10} /> {alert.affected_shipments.join(', ')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
