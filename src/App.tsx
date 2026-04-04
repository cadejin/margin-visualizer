import { useState, useEffect } from 'react';
import { useHistoricalData } from './hooks/useHistoricalData';
import { useSimulation } from './hooks/useSimulation';
import type { SimulationParams } from './hooks/useSimulation';
import { Controls } from './components/Controls';
import { MetricCards } from './components/MetricCards';
import { GrowthChart } from './components/GrowthChart';
import { RiskCharts } from './components/RiskCharts';

const DEFAULT_PARAMS: SimulationParams = {
  capital: 10000,
  borrowPct: 20,
  marginRate: 5.14,
  riskFreeRate: 4.5,
  startDate: '2010-09',
  endDate: '2025-03',
};

function InsightBar({ result }: { result: NonNullable<ReturnType<typeof useSimulation>> }) {
  const { stats } = result;
  const strategies = [
    { name: 'VOO', final: stats.voo.finalValue },
    { name: 'QQQ', final: stats.qqq.finalValue },
    { name: 'Margin+VOO', final: stats.margin.finalValue },
    { name: 'β-Equal+VOO', final: stats.betaEqual.finalValue },
  ];
  const winner = strategies.reduce((a, b) => (a.final > b.final ? a : b));
  const qqq = stats.qqq.finalValue;
  const margin = stats.margin.finalValue;
  const diff = margin - qqq;
  const marginWorthIt = diff > 0;

  return (
    <div className="insight-bar">
      <strong>{winner.name}</strong> won over this period with a final value of{' '}
      <span className="mono">${Math.round(winner.final).toLocaleString()}</span>.{' '}
      {marginWorthIt
        ? `Margin+VOO beat QQQ by $${Math.round(diff).toLocaleString()} — the margin cost was worth it.`
        : `QQQ beat Margin+VOO by $${Math.round(-diff).toLocaleString()} — the margin cost was not justified.`}
    </div>
  );
}

export default function App() {
  const { data, loading, error, minDate, maxDate } = useHistoricalData();
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);

  useEffect(() => {
    if (minDate && maxDate) {
      setParams((p) => ({ ...p, startDate: minDate, endDate: maxDate }));
    }
  }, [minDate, maxDate]);

  const percentParams = {
    ...params,
    borrowPct: params.borrowPct / 100,
    marginRate: params.marginRate / 100,
    riskFreeRate: params.riskFreeRate / 100,
  };

  const result = useSimulation(data, percentParams);

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner" />
        <p>Fetching historical data from Alpha Vantage…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-error">
        <h2>Error Loading Data</h2>
        <p>{error}</p>
        <p>Please check your network connection and try again.</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1>Margin vs Equity Backtester</h1>
        <p className="subtitle">Compare margin borrowing strategies against direct equity investing using real historical data</p>
      </header>

      <div className="layout">
        <aside>
          <Controls
            params={params}
            onChange={setParams}
            minDate={minDate}
            maxDate={maxDate}
            betaEqualPct={result?.betaEqualPct ?? null}
          />
        </aside>

        <main>
          {result && (
            <>
              <MetricCards result={result} />
              <GrowthChart series={result.series} />
              <RiskCharts result={result} />
              <InsightBar result={result} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}
