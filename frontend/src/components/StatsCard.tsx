import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  color: 'cyan' | 'blue' | 'green' | 'red' | 'amber';
  trend?: number;
  index?: number;
}

const colorMap = {
  cyan:  { accent: '#4a7fa5', glow: 'rgba(74,127,165,0.08)',  border: '#2a4a62' },
  blue:  { accent: '#4a7fa5', glow: 'rgba(74,127,165,0.08)',  border: '#2a4a62' },
  green: { accent: '#6b7c3a', glow: 'rgba(107,124,58,0.08)', border: '#3d4822' },
  red:   { accent: '#8a4040', glow: 'rgba(138,64,64,0.08)',   border: '#5a2828' },
  amber: { accent: '#a07840', glow: 'rgba(160,120,64,0.08)', border: '#5c4520' },
};

export default function StatsCard({
  title, value, subtitle, icon, color, trend, index = 0,
}: StatsCardProps) {
  const c = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35, ease: 'easeOut' }}
      className="glass-card stat-card"
      style={{ padding: '18px 20px' }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <p style={{
          margin: 0,
          fontSize: 10,
          color: '#52524c',
          fontWeight: 600,
          fontFamily: "'DM Mono', monospace",
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}>
          {title}
        </p>
        <div style={{
          width: 32, height: 32, borderRadius: 2,
          background: c.glow,
          border: `1px solid ${c.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: c.accent,
          flexShrink: 0,
        }}>
          {icon}
        </div>
      </div>

      {/* Value */}
      <p style={{
        margin: '10px 0 0',
        fontSize: 26,
        fontWeight: 700,
        color: '#e8e8e2',
        letterSpacing: '-0.04em',
        lineHeight: 1,
        fontFamily: "'Instrument Sans', sans-serif",
      }}>
        {value}
      </p>

      {/* Subtitle + Trend */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
        {subtitle && (
          <p style={{ margin: 0, fontSize: 11, color: '#52524c' }}>{subtitle}</p>
        )}
        {trend !== undefined && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            {trend >= 0
              ? <TrendingUp  size={11} color="#6b7c3a" />
              : <TrendingDown size={11} color="#8a4040" />}
            <span style={{
              fontSize: 10,
              fontFamily: "'DM Mono', monospace",
              color: trend >= 0 ? '#6b7c3a' : '#8a4040',
            }}>
              {trend >= 0 ? '+' : ''}{trend}%
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
