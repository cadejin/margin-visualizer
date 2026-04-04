import { useState, useEffect } from 'react';

export interface PricePoint {
  date: string; // YYYY-MM
  timestamp: number;
  vooClose: number;
  qqqClose: number;
}

interface MarketData {
  voo: Record<string, number>;
  qqq: Record<string, number>;
}

export function useHistoricalData() {
  const [data, setData] = useState<PricePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [minDate, setMinDate] = useState('2010-10');
  const [maxDate, setMaxDate] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch('/market-data.json');
        if (!res.ok) throw new Error(`Failed to load market data: ${res.status}`);
        const raw: MarketData = await res.json();

        const vooMap = new Map(Object.entries(raw.voo));
        const qqqMap = new Map(Object.entries(raw.qqq));

        // Intersect months where both have data, starting from 2010-09 (VOO launch)
        const allMonths = Array.from(new Set([...vooMap.keys(), ...qqqMap.keys()]))
          .filter((m) => m >= '2010-09' && vooMap.has(m) && qqqMap.has(m))
          .sort();

        if (allMonths.length < 2) throw new Error('Not enough overlapping data');

        const points: PricePoint[] = allMonths.map((m) => ({
          date: m,
          timestamp: 0,
          vooClose: vooMap.get(m)!,
          qqqClose: qqqMap.get(m)!,
        }));

        if (!cancelled) {
          setData(points);
          setMinDate(allMonths[0]);
          setMaxDate(allMonths[allMonths.length - 1]);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Unknown error');
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error, minDate, maxDate };
}
