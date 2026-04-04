export function computeMonthlyReturns(values: number[]): number[] {
  const returns: number[] = [];
  for (let i = 1; i < values.length; i++) {
    returns.push(values[i] / values[i - 1] - 1);
  }
  return returns;
}

function mean(arr: number[]): number {
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function stddev(arr: number[]): number {
  const m = mean(arr);
  const variance = arr.reduce((s, v) => s + (v - m) ** 2, 0) / (arr.length - 1);
  return Math.sqrt(variance);
}

/** OLS slope: regress y on x */
export function beta(strategyReturns: number[], benchmarkReturns: number[]): number {
  if (strategyReturns.length !== benchmarkReturns.length || strategyReturns.length < 2) return 1;
  const mx = mean(benchmarkReturns);
  const my = mean(strategyReturns);
  let num = 0;
  let den = 0;
  for (let i = 0; i < strategyReturns.length; i++) {
    const dx = benchmarkReturns[i] - mx;
    num += dx * (strategyReturns[i] - my);
    den += dx * dx;
  }
  return den === 0 ? 1 : num / den;
}

export function annualizedVolatility(monthlyReturns: number[]): number {
  return stddev(monthlyReturns) * Math.sqrt(12);
}

export function annualizedReturn(finalValue: number, initialValue: number, numMonths: number): number {
  if (numMonths === 0 || initialValue === 0) return 0;
  return Math.pow(finalValue / initialValue, 12 / numMonths) - 1;
}

export function sharpeRatio(annReturn: number, riskFreeRate: number, annVol: number): number {
  if (annVol === 0) return 0;
  return (annReturn - riskFreeRate) / annVol;
}

export interface StrategyStats {
  beta: number;
  annualizedVol: number;
  annualizedReturn: number;
  sharpe: number;
  finalValue: number;
}

export function computeStrategyStats(
  values: number[],
  benchmarkReturns: number[],
  riskFreeRate: number,
): StrategyStats {
  const returns = computeMonthlyReturns(values);
  const b = beta(returns, benchmarkReturns);
  const vol = annualizedVolatility(returns);
  const annRet = annualizedReturn(values[values.length - 1], values[0], values.length - 1);
  const sr = sharpeRatio(annRet, riskFreeRate, vol);
  return {
    beta: b,
    annualizedVol: vol,
    annualizedReturn: annRet,
    sharpe: sr,
    finalValue: values[values.length - 1],
  };
}
