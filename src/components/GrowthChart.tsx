import {
  LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import type { MonthPoint } from '../hooks/useSimulation';

interface Props {
  series: MonthPoint[];
}

const fmt = (v: number) => '$' + Math.round(v).toLocaleString();

const STRATEGIES = [
  { key: 'voo' as const, name: 'VOO', color: 'var(--color-voo)' },
  { key: 'qqq' as const, name: 'QQQ', color: 'var(--color-qqq)' },
  { key: 'margin' as const, name: 'Margin+VOO', color: 'var(--color-margin)' },
  { key: 'riskFree' as const, name: 'Risk-Free+VOO', color: 'var(--color-riskfree)' },
  { key: 'betaEqual' as const, name: 'β-Equal+VOO', color: 'var(--color-beta)' },
];

// Resolve CSS custom properties to actual colors for Recharts
function resolveColor(cssVar: string): string {
  const map: Record<string, string> = {
    'var(--color-voo)': '#8b8b8b',
    'var(--color-qqq)': '#4a9eff',
    'var(--color-margin)': '#2dd4bf',
    'var(--color-riskfree)': '#86efac',
    'var(--color-beta)': '#f87171',
  };
  return map[cssVar] || cssVar;
}

export function GrowthChart({ series }: Props) {
  return (
    <div className="chart-container growth-chart">
      <h3>Portfolio Value Over Time</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={series} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="date"
            stroke="#64748b"
            tick={{ fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#64748b"
            tick={{ fontSize: 11 }}
            tickFormatter={(v: number) => '$' + (v / 1000).toFixed(0) + 'k'}
          />
          <Tooltip
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#94a3b8' }}
            formatter={(value) => fmt(Number(value))}
          />
          <Legend />
          {STRATEGIES.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={resolveColor(s.color)}
              dot={false}
              strokeWidth={2}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
