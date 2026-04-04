import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Cell,
} from 'recharts';
import type { SimulationResult } from '../hooks/useSimulation';

interface Props {
  result: SimulationResult;
}

const COLORS: Record<string, string> = {
  VOO: '#8b8b8b',
  QQQ: '#4a9eff',
  'Margin+VOO': '#2dd4bf',
  'RF+VOO': '#86efac',
  'β-Equal': '#f87171',
};

export function RiskCharts({ result }: Props) {
  const { stats } = result;

  const betaData = [
    { name: 'VOO', value: stats.voo.beta },
    { name: 'QQQ', value: stats.qqq.beta },
    { name: 'Margin+VOO', value: stats.margin.beta },
    { name: 'RF+VOO', value: stats.riskFree.beta },
    { name: 'β-Equal', value: stats.betaEqual.beta },
  ];

  const volData = [
    { name: 'VOO', value: stats.voo.annualizedVol * 100 },
    { name: 'QQQ', value: stats.qqq.annualizedVol * 100 },
    { name: 'Margin+VOO', value: stats.margin.annualizedVol * 100 },
    { name: 'RF+VOO', value: stats.riskFree.annualizedVol * 100 },
    { name: 'β-Equal', value: stats.betaEqual.annualizedVol * 100 },
  ];

  const tooltipStyle = { background: '#0f172a', border: '1px solid #334155', borderRadius: 8 };

  return (
    <div className="risk-charts">
      <div className="chart-container half">
        <h3>Effective Beta</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={betaData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
            <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => Number(v).toFixed(2)}
            />
            <ReferenceLine
              y={stats.qqq.beta}
              stroke="#4a9eff"
              strokeDasharray="5 5"
              label={{ value: 'QQQ β', fill: '#4a9eff', fontSize: 11 }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {betaData.map((d) => (
                <Cell key={d.name} fill={COLORS[d.name]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-container half">
        <h3>Annualized Volatility</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={volData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
            <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={(v: number) => v.toFixed(0) + '%'} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => Number(v).toFixed(2) + '%'}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {volData.map((d) => (
                <Cell key={d.name} fill={COLORS[d.name]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
