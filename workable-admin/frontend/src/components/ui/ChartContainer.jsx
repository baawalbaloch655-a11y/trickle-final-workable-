import { ResponsiveContainer } from 'recharts';

export default function ChartContainer({ height = 260, children, className = '' }) {
  return (
    <div
      className={className}
      style={{ width: '100%', height, minHeight: height, minWidth: 0, position: 'relative' }}
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}
