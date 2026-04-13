import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import ChartErrorBoundary from '../../components/ui/ChartErrorBoundary';
import ChartContainer from '../../components/ui/ChartContainer';

const ROLE_COLORS = {
  recruiting_admin: '#7F77DD',
  hiring_manager:   '#378ADD',
  contributor:      '#EF9F27',
  employee:         '#1D9E75',
  reviewer:         '#D85A30',
  super_admin:      '#534AB7',
  external_recruiter: '#888780',
};

const ROLE_LABELS = {
  recruiting_admin:   'Recruiting admin',
  hiring_manager:     'Hiring manager',
  contributor:        'Contributor',
  employee:           'Employee',
  reviewer:           'Reviewer',
  super_admin:        'Super admin',
  external_recruiter: 'External recruiter',
};

export default function RoleDonutChart({ data = [] }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>No user data</p>
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + (item.count || 0), 0);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 140, height: 140, flexShrink: 0, position: 'relative' }}>
        <ChartErrorBoundary height={140}>
          <ChartContainer height={140}>
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="role"
                cx="50%"
                cy="50%"
                innerRadius={38}
                outerRadius={62}
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={ROLE_COLORS[entry.role] || '#888780'}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--color-background-primary)',
                  border: '0.5px solid var(--color-border-secondary)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(value, name) => [value, ROLE_LABELS[name] || name]}
              />
            </PieChart>
          </ChartContainer>
        </ChartErrorBoundary>
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center', pointerEvents: 'none',
        }}>
          <div style={{ fontSize: 18, fontWeight: 500, color: 'var(--color-text-primary)', lineHeight: 1 }}>{total}</div>
          <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', marginTop: 2 }}>Users</div>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {data.map((entry, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
              background: ROLE_COLORS[entry.role] || '#888780',
            }} />
            <span style={{ flex: 1, color: 'var(--color-text-secondary)' }}>
              {ROLE_LABELS[entry.role] || entry.role}
            </span>
            <span style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>{entry.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
