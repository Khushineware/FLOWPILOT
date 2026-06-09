import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Package, AlertTriangle, Clock, TrendingUp, Zap, Leaf, Plus } from 'lucide-react';
import Navbar from '../components/Navbar';
import StatsCard from '../components/StatsCard';
import ShipmentCard from '../components/ShipmentCard';
import CreateShipmentModal from '../components/CreateShipmentModal';
import { mockShipments, mockDelayChartData } from '../data/mockData';
import { getShipments, getStats } from '../services/api';
import type { Shipment, Stats } from '../types/shipment';

// Muted accent colors for charts
const PIE_COLORS = ['#6b7c3a', '#8a4040', '#4a7fa5', '#52524c'];

const TooltipStyle = {
  contentStyle: {
    background: '#161614',
    border: '1px solid #2a2a26',
    borderRadius: 2,
    fontSize: 11.5,
    color: '#e8e8e2',
    fontFamily: "'DM Mono', monospace",
    boxShadow: 'none',
  },
  cursor: { fill: 'rgba(255,255,255,0.03)' },
};

export default function Dashboard() {
  const [shipments, setShipments] = useState<Shipment[]>(mockShipments);
  const [apiStats, setApiStats] = useState<Stats | null>(null);
  const [tick, setTick] = useState(0);
  const [showCreate, setShowCreate] = useState(false);

  const fetchData = () => {
    Promise.all([
      getShipments().catch(() => null),
      getStats().catch(() => null),
    ]).then(([shipData, statsData]) => {
      if (shipData) setShipments(shipData);
      if (statsData) setApiStats(statsData);
    });
  };

  useEffect(() => { fetchData(); }, []);
  useEffect(() => {
    const t = setInterval(() => setTick(v => v + 1), 5000);
    return () => clearInterval(t);
  }, []);

  const stats = {
    total:     shipments.length,
    delayed:   shipments.filter(s => s.status === 'Delayed').length,
    onTime:    shipments.filter(s => s.status === 'On Time').length,
    inTransit: shipments.filter(s => s.status === 'In Transit').length,
    delivered: shipments.filter(s => s.status === 'Delivered').length,
    avgDelay:  Math.round(shipments.reduce((a, s) => a + s.delay_probability, 0) / shipments.length),
    totalCO2:  shipments.reduce((a, s) => a + s.co2_kg, 0).toFixed(1),
  };

  const pieData = [
    { name: 'On Time',    value: stats.onTime    },
    { name: 'Delayed',    value: stats.delayed   },
    { name: 'In Transit', value: stats.inTransit },
    { name: 'Delivered',  value: stats.delivered },
  ];

  const sectionHead = (text: string) => (
    <h3 style={{
      margin: '0 0 0',
      fontSize: 10,
      fontWeight: 600,
      fontFamily: "'DM Mono', monospace",
      color: '#52524c',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
    }}>
      {text}
    </h3>
  );

  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <Navbar
        title="Dashboard"
        subtitle="real-time logistics overview"
        alertCount={stats.delayed + 2}
      />

      <div style={{ padding: '24px' }}>

        {/* ── Stats Grid ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 12,
          marginBottom: 24,
        }}>
          <StatsCard title="Total Shipments" value={stats.total}               subtitle="active today"      icon={<Package size={16} />}       color="cyan"  trend={12} index={0} />
          <StatsCard title="Delayed"          value={stats.delayed}             subtitle="needs attention"   icon={<AlertTriangle size={16} />}  color="red"   trend={-5} index={1} />
          <StatsCard title="ETA Accuracy"     value={`${100 - stats.avgDelay}%`} subtitle="avg prediction"  icon={<Clock size={16} />}          color="blue"  trend={3}  index={2} />
          <StatsCard title="Alerts Today"     value={apiStats?.alerts_today ?? 4} subtitle="2 high severity" icon={<Zap size={16} />}           color="amber" trend={-8} index={3} />
          <StatsCard title="CO₂ Emitted"     value={`${stats.totalCO2}kg`}     subtitle="all routes today"  icon={<Leaf size={16} />}           color="green"        index={4} />
          <StatsCard title="On-Time Rate"     value={`${Math.round((stats.onTime / stats.total) * 100)}%`} subtitle="fleet performance" icon={<TrendingUp size={16} />} color="cyan" trend={7} index={5} />
        </div>

        {/* ── Charts ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 14,
          marginBottom: 24,
        }}>
          {/* Bar Chart */}
          <div className="glass-card" style={{ padding: '20px 20px 16px' }}>
            <div style={{ marginBottom: 16 }}>
              {sectionHead('Shipments vs Delays — Last 7 Hours')}
            </div>
            <ResponsiveContainer width="100%" height={192}>
              <BarChart data={mockDelayChartData} barSize={12} barGap={4}>
                <XAxis
                  dataKey="hour"
                  tick={{ fill: '#52524c', fontSize: 10, fontFamily: "'DM Mono', monospace" }}
                  axisLine={false} tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#52524c', fontSize: 10, fontFamily: "'DM Mono', monospace" }}
                  axisLine={false} tickLine={false}
                />
                <Tooltip {...TooltipStyle} />
                <Bar dataKey="shipments" fill="#4a7fa5" radius={[2, 2, 0, 0]} name="Shipments" />
                <Bar dataKey="delayed"   fill="#8a4040" radius={[2, 2, 0, 0]} name="Delayed"   />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="glass-card" style={{ padding: '20px 20px 16px' }}>
            <div style={{ marginBottom: 16 }}>
              {sectionHead('Status Distribution')}
            </div>
            <ResponsiveContainer width="100%" height={192}>
              <PieChart>
                <Pie
                  data={pieData} cx="50%" cy="45%"
                  innerRadius={52} outerRadius={76}
                  paddingAngle={2} dataKey="value"
                  strokeWidth={0}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip {...TooltipStyle} />
                <Legend
                  iconType="circle" iconSize={7}
                  wrapperStyle={{
                    fontSize: 10, color: '#52524c',
                    fontFamily: "'DM Mono', monospace",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Shipments Table ── */}
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <div style={{
            padding: '16px 20px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            borderBottom: '1px solid #2a2a26',
          }}>
            {sectionHead('Active Shipments')}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{
                fontSize: 10.5, color: '#52524c',
                fontFamily: "'DM Mono', monospace",
              }}>
                {tick > 0 ? `${tick * 5}s ago` : 'just now'}
              </span>
              <button
                onClick={() => setShowCreate(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '6px 12px', borderRadius: 2, cursor: 'pointer',
                  background: 'transparent',
                  border: '1px solid #4a7fa5',
                  color: '#4a7fa5',
                  fontWeight: 600, fontSize: 11.5,
                  fontFamily: "'DM Mono', monospace",
                  letterSpacing: '0.04em',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(74,127,165,0.1)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <Plus size={12} /> NEW SHIPMENT
              </button>
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="fp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Route</th>
                  <th>Vehicle</th>
                  <th>Status</th>
                  <th>Delay Risk</th>
                  <th>ETA</th>
                  <th>Risk</th>
                </tr>
              </thead>
              <tbody>
                {shipments.map(s => (
                  <ShipmentCard key={s.id} shipment={s} compact />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <CreateShipmentModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={fetchData}
      />
    </div>
  );
}
