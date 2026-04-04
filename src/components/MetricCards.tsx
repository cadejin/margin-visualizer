import type { SimulationResult } from '../hooks/useSimulation';

const fmt = (n: number) => '$' + Math.round(n).toLocaleString();
const pct = (n: number) => (n * 100).toFixed(2) + '%';

interface Props {
  result: SimulationResult;
}

export function MetricCards({ result }: Props) {
  const { stats } = result;

  const cards = [
    { label: 'Final: Margin+VOO', value: fmt(stats.margin.finalValue), color: 'var(--color-margin)' },
    { label: 'Final: β-Equal', value: fmt(stats.betaEqual.finalValue), color: 'var(--color-beta)' },
    { label: 'Final: QQQ', value: fmt(stats.qqq.finalValue), color: 'var(--color-qqq)' },
    {
      label: 'Sharpe: Margin vs QQQ',
      value: `${stats.margin.sharpe.toFixed(2)} vs ${stats.qqq.sharpe.toFixed(2)}`,
      color: stats.margin.sharpe > stats.qqq.sharpe ? 'var(--color-margin)' : 'var(--color-qqq)',
    },
    { label: 'Ann. Return: VOO', value: pct(stats.voo.annualizedReturn), color: 'var(--color-voo)' },
    { label: 'Ann. Return: QQQ', value: pct(stats.qqq.annualizedReturn), color: 'var(--color-qqq)' },
    { label: 'Ann. Return: Margin', value: pct(stats.margin.annualizedReturn), color: 'var(--color-margin)' },
    { label: 'Ann. Return: β-Equal', value: pct(stats.betaEqual.annualizedReturn), color: 'var(--color-beta)' },
  ];

  return (
    <div className="metric-cards">
      {cards.map((c) => (
        <div key={c.label} className="metric-card" style={{ borderTopColor: c.color }}>
          <div className="metric-label">{c.label}</div>
          <div className="metric-value mono">{c.value}</div>
        </div>
      ))}
    </div>
  );
}
