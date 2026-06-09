type Status = 'On Time' | 'Delayed' | 'In Transit' | 'Delivered';
type Risk = 'Low' | 'Medium' | 'High' | 'None';

const statusMap: Record<Status, { cls: string; dot: string }> = {
  'On Time':    { cls: 'badge badge-green', dot: '#6b7c3a' },
  'Delayed':    { cls: 'badge badge-red',   dot: '#8a4040' },
  'In Transit': { cls: 'badge badge-blue',  dot: '#4a7fa5' },
  'Delivered':  { cls: 'badge badge-gray',  dot: '#52524c' },
};

const riskMap: Record<Risk, string> = {
  'High':   'badge badge-red',
  'Medium': 'badge badge-amber',
  'Low':    'badge badge-green',
  'None':   'badge badge-gray',
};

export function StatusBadge({ status }: { status: Status }) {
  const m = statusMap[status];
  return (
    <span className={m.cls}>
      <span style={{
        width: 4, height: 4, borderRadius: '50%',
        background: m.dot, display: 'inline-block', flexShrink: 0,
      }} />
      {status}
    </span>
  );
}

export function RiskBadge({ risk }: { risk: Risk }) {
  return <span className={riskMap[risk]}>{risk}</span>;
}

export default StatusBadge;
