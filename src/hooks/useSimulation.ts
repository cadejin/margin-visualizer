import { useMemo } from 'react';
import type { PricePoint } from './useHistoricalData';
import { computeMonthlyReturns, beta, computeStrategyStats } from './useStats';
import type { StrategyStats } from './useStats';

export interface SimulationParams {
  capital: number;
  borrowPct: number; // 0–100, percentage of current equity to borrow each month
  marginRate: number;
  riskFreeRate: number;
  startDate: string;
  endDate: string;
}

export interface MonthPoint {
  date: string;
  voo: number;
  qqq: number;
  margin: number;
  riskFree: number;
  betaEqual: number;
}

export interface SimulationResult {
  series: MonthPoint[];
  stats: {
    voo: StrategyStats;
    qqq: StrategyStats;
    margin: StrategyStats;
    riskFree: StrategyStats;
    betaEqual: StrategyStats;
  };
  betaEqualPct: number;
  vooBeta: number;
  qqqBeta: number;
}

export function useSimulation(data: PricePoint[], params: SimulationParams): SimulationResult | null {
  return useMemo(() => {
    if (data.length < 2) return null;

    const filtered = data.filter((p) => p.date >= params.startDate && p.date <= params.endDate);
    if (filtered.length < 2) return null;

    const { capital, borrowPct, marginRate, riskFreeRate } = params;
    const borrowFrac = borrowPct; // already 0–1 (converted in App.tsx)
    const monthlyMarginRate = marginRate / 12;
    const monthlyRiskFreeRate = riskFreeRate / 12;

    // Compute betas from full filtered price data for β-equal calculation
    const vooReturns = computeMonthlyReturns(filtered.map((p) => p.vooClose));
    const qqqReturns = computeMonthlyReturns(filtered.map((p) => p.qqqClose));
    const vooBeta = beta(vooReturns, vooReturns); // always 1
    const qqqBeta = beta(qqqReturns, vooReturns);
    const betaEqualPct = Math.max(0, (qqqBeta / vooBeta - 1));

    // Run simulation
    const vooValues: number[] = [capital];
    const qqqValues: number[] = [capital];
    const marginValues: number[] = [capital];
    const riskFreeValues: number[] = [capital];
    const betaEqualValues: number[] = [capital];

    for (let i = 1; i < filtered.length; i++) {
      const vooReturn = filtered[i].vooClose / filtered[i - 1].vooClose - 1;
      const qqqReturn = filtered[i].qqqClose / filtered[i - 1].qqqClose - 1;

      // VOO only
      vooValues.push(vooValues[i - 1] * (1 + vooReturn));

      // QQQ direct
      qqqValues.push(qqqValues[i - 1] * (1 + qqqReturn));

      // Margin + VOO (borrow = borrowFrac * current equity each month)
      {
        const eq = marginValues[i - 1];
        const borrow = eq * borrowFrac;
        const total = (eq + borrow) * (1 + vooReturn) - borrow * monthlyMarginRate;
        marginValues.push(total - borrow);
      }

      // Risk-free + VOO (same borrow %, but at risk-free rate)
      {
        const eq = riskFreeValues[i - 1];
        const borrow = eq * borrowFrac;
        const total = (eq + borrow) * (1 + vooReturn) - borrow * monthlyRiskFreeRate;
        riskFreeValues.push(total - borrow);
      }

      // β-equalized Margin + VOO (borrow % locked to β-equal ratio)
      {
        const eq = betaEqualValues[i - 1];
        const borrow = eq * betaEqualPct;
        const total = (eq + borrow) * (1 + vooReturn) - borrow * monthlyMarginRate;
        betaEqualValues.push(total - borrow);
      }
    }

    const series: MonthPoint[] = filtered.map((p, i) => ({
      date: p.date,
      voo: vooValues[i],
      qqq: qqqValues[i],
      margin: marginValues[i],
      riskFree: riskFreeValues[i],
      betaEqual: betaEqualValues[i],
    }));

    const benchmarkReturns = computeMonthlyReturns(vooValues);

    const stats = {
      voo: computeStrategyStats(vooValues, benchmarkReturns, riskFreeRate),
      qqq: computeStrategyStats(qqqValues, benchmarkReturns, riskFreeRate),
      margin: computeStrategyStats(marginValues, benchmarkReturns, riskFreeRate),
      riskFree: computeStrategyStats(riskFreeValues, benchmarkReturns, riskFreeRate),
      betaEqual: computeStrategyStats(betaEqualValues, benchmarkReturns, riskFreeRate),
    };

    return { series, stats, betaEqualPct, vooBeta, qqqBeta };
  }, [data, params]);
}
