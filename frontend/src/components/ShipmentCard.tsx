import type { Shipment } from '../types/shipment';
import { StatusBadge, RiskBadge } from './StatusBadge';
import { MapPin } from 'lucide-react';

interface ShipmentCardProps {
  shipment: Shipment;
  compact?: boolean;
}

const vehicleLabel: Record<string, string> = {
  Truck: 'Truck', Van: 'Van', Rail: 'Rail', Bike: 'Bike',
};

function DelayBar({ value }: { value: number }) {
  const color = value > 60 ? '#8a4040' : value > 30 ? '#a07840' : '#6b7c3a';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        flex: 1, height: 3, background: '#2a2a26', borderRadius: 0, minWidth: 52,
      }}>
        <div style={{
          width: `${value}%`, height: '100%', background: color, transition: 'width 0.3s',
        }} />
      </div>
      <span style={{
        fontSize: 11, color: '#52524c', minWidth: 28,
        fontFamily: "'DM Mono', monospace",
      }}>
        {value}%
      </span>
    </div>
  );
}

export default function ShipmentCard({ shipment, compact }: ShipmentCardProps) {
  const progress =
    shipment.status === 'Delivered'  ? 100 :
    shipment.status === 'On Time'    ? 55  :
    shipment.status === 'In Transit' ? 40  : 25;

  if (compact) {
    return (
      <tr>
        <td>
          <span style={{
            fontWeight: 600, color: '#e8e8e2', fontSize: 12,
            fontFamily: "'DM Mono', monospace",
          }}>
            {shipment.id}
          </span>
        </td>
        <td>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#8a8a80' }}>
            <MapPin size={10} color="#52524c" />
            <span style={{ color: '#e8e8e2' }}>{shipment.source}</span>
            <span style={{ color: '#52524c' }}>→</span>
            <span style={{ color: '#8a8a80' }}>{shipment.destination}</span>
          </div>
        </td>
        <td>
          <span style={{ fontSize: 12, color: '#8a8a80' }}>{vehicleLabel[shipment.vehicle] ?? shipment.vehicle}</span>
        </td>
        <td><StatusBadge status={shipment.status} /></td>
        <td><DelayBar value={shipment.delay_probability} /></td>
        <td>
          <span style={{
            fontSize: 11.5, color: '#8a8a80',
            fontFamily: "'DM Mono', monospace",
          }}>
            {shipment.status === 'Delivered' ? 'Done' : `${shipment.eta_hours}h`}
          </span>
        </td>
        <td><RiskBadge risk={shipment.risk} /></td>
      </tr>
    );
  }

  return (
    <div className="glass-card" style={{ padding: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{
            fontWeight: 700, color: '#e8e8e2', fontSize: 14,
            fontFamily: "'DM Mono', monospace",
            letterSpacing: '-0.01em',
          }}>
            {shipment.id}
          </span>
          <div style={{ marginTop: 5, fontSize: 12.5, color: '#8a8a80', display: 'flex', alignItems: 'center', gap: 5 }}>
            <MapPin size={11} color="#52524c" />
            {shipment.source}
            <span style={{ color: '#3d3d38' }}>→</span>
            {shipment.destination}
          </div>
        </div>
        <StatusBadge status={shipment.status} />
      </div>

      {/* Progress */}
      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 10, color: '#52524c', fontFamily: "'DM Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Progress
          </span>
          <span style={{ fontSize: 10, color: '#52524c', fontFamily: "'DM Mono', monospace" }}>{progress}%</span>
        </div>
        <div style={{ height: 3, background: '#2a2a26', borderRadius: 0 }}>
          <div style={{
            width: `${progress}%`, height: '100%',
            background: '#4a7fa5', transition: 'width 0.5s ease',
          }} />
        </div>
      </div>

      {/* Meta */}
      <div style={{
        display: 'flex', gap: 16, marginTop: 14, flexWrap: 'wrap',
        fontSize: 11.5, color: '#52524c',
        fontFamily: "'DM Mono', monospace",
      }}>
        <span>{shipment.vehicle}</span>
        <span>{shipment.distance_km} km</span>
        <span>ETA {shipment.eta_hours}h</span>
        <span>{shipment.co2_kg} kg CO₂</span>
      </div>
    </div>
  );
}
