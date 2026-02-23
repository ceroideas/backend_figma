import type { ExportRow } from '@core/types';
import { findStringColumn, findColumn, numericColumns } from '@core/data';

export interface PortfolioDatum {
  name: string;
  risk: number;      // standard deviation %
  return_: number;   // expected return %
  isFrontier: boolean;
  isTangency?: boolean;
}

/** Risk-free rate for the Capital Market Line */
export const riskFreeRate = 2.5;

/** 30 portfolio combinations */
export const portfolioData: PortfolioDatum[] = [
  // Sub-optimal portfolios (below the frontier)
  { name: 'Cash Heavy',       risk: 3.2,  return_: 3.1,  isFrontier: false },
  { name: 'Ultra Safe',       risk: 4.1,  return_: 3.5,  isFrontier: false },
  { name: 'Bond Tilt A',      risk: 5.0,  return_: 3.8,  isFrontier: false },
  { name: 'Bond Tilt B',      risk: 5.5,  return_: 4.4,  isFrontier: false },
  { name: 'Income A',         risk: 6.8,  return_: 4.8,  isFrontier: false },
  { name: 'Income B',         risk: 7.5,  return_: 5.0,  isFrontier: false },
  { name: 'Balanced Lite',    risk: 8.2,  return_: 5.4,  isFrontier: false },
  { name: 'Mixed A',          risk: 9.5,  return_: 5.8,  isFrontier: false },
  { name: 'Mixed B',          risk: 10.2, return_: 6.2,  isFrontier: false },
  { name: 'Domestic Focus',   risk: 11.0, return_: 6.0,  isFrontier: false },
  { name: 'Equity Lite',      risk: 12.5, return_: 6.8,  isFrontier: false },
  { name: 'Global Mix',       risk: 13.0, return_: 7.0,  isFrontier: false },
  { name: 'Equity Tilt',      risk: 14.5, return_: 7.5,  isFrontier: false },
  { name: 'Growth Lite',      risk: 16.0, return_: 7.8,  isFrontier: false },
  { name: 'Intl Growth',      risk: 17.5, return_: 8.2,  isFrontier: false },
  { name: 'High Beta',        risk: 19.0, return_: 8.0,  isFrontier: false },
  { name: 'Spec A',           risk: 20.5, return_: 8.5,  isFrontier: false },
  { name: 'All Equity B',     risk: 22.0, return_: 9.0,  isFrontier: false },
  { name: 'Emerging Focus',   risk: 23.5, return_: 8.8,  isFrontier: false },

  // Efficient frontier portfolios (upper boundary)
  { name: 'Min Variance',     risk: 4.0,  return_: 4.2,  isFrontier: true },
  { name: 'Conservative',     risk: 5.5,  return_: 5.1,  isFrontier: true },
  { name: 'Defensive',        risk: 7.0,  return_: 6.0,  isFrontier: true },
  { name: 'Balanced',         risk: 9.0,  return_: 7.0,  isFrontier: true },
  { name: 'Moderate Growth',  risk: 11.0, return_: 8.0,  isFrontier: true },
  { name: 'Tangency',         risk: 12.5, return_: 8.8,  isFrontier: true, isTangency: true },
  { name: 'Growth',           risk: 14.5, return_: 9.5,  isFrontier: true },
  { name: 'Aggressive',       risk: 17.0, return_: 10.5, isFrontier: true },
  { name: 'High Growth',      risk: 20.0, return_: 11.5, isFrontier: true },
  { name: 'Max Return',       risk: 23.0, return_: 12.5, isFrontier: true },
  { name: 'Speculative',      risk: 25.0, return_: 13.0, isFrontier: true },
];

export const frontierData = portfolioData
  .filter((d) => d.isFrontier)
  .sort((a, b) => a.risk - b.risk);

export const tangencyPortfolio = portfolioData.find((d) => d.isTangency)!;

export const getRisk = (d: PortfolioDatum) => d.risk;
export const getReturn = (d: PortfolioDatum) => d.return_;
export const getName = (d: PortfolioDatum) => d.name;

export const xDomain: [number, number] = [0, 28];
export const yDomain: [number, number] = [0, 15];

/** Capital Market Line: from risk-free rate through tangency portfolio */
export const cmlPoints: { risk: number; return_: number }[] = (() => {
  const t = tangencyPortfolio;
  const slope = (t.return_ - riskFreeRate) / t.risk;
  return [
    { risk: 0, return_: riskFreeRate },
    { risk: 27, return_: riskFreeRate + slope * 27 },
  ];
})();

export function toExportRows(): ExportRow[] {
  return portfolioData.map((d, i) => ({
    '#': i + 1,
    Portfolio: d.name,
    'Risk (Std Dev %)': d.risk,
    'Expected Return (%)': d.return_,
    'On Frontier': d.isFrontier ? 'Yes' : 'No',
    'Tangency': d.isTangency ? 'Yes' : 'No',
  }));
}

export function fromExportRows(rows: ExportRow[]): PortfolioDatum[] {
  if (!rows.length) return [];
  const nameCol = findStringColumn(rows, ['portfolio', 'name', 'label', 'asset']);
  const riskCol = findColumn(rows, ['risk', 'std dev', 'volatility', 'sigma'], (v) => typeof v === 'number');
  const returnCol = findColumn(rows, ['return', 'expected return', 'yield'], (v) => typeof v === 'number');
  const frontierCol = findStringColumn(rows, ['frontier', 'on frontier', 'efficient']);
  const tangencyCol = findStringColumn(rows, ['tangency', 'optimal']);

  // Fallback: if risk/return not found by alias, use first two numeric columns
  const numCols = numericColumns(rows);
  const effectiveRiskCol = riskCol ?? numCols[0] ?? '';
  const effectiveReturnCol = returnCol ?? (numCols.length > 1 ? numCols[1] : numCols[0] ?? '');

  return rows.map((row) => {
    const frontierVal = frontierCol ? String(row[frontierCol]).toLowerCase() : '';
    const tangencyVal = tangencyCol ? String(row[tangencyCol]).toLowerCase() : '';
    return {
      name: nameCol ? String(row[nameCol]) : '',
      risk: Number(row[effectiveRiskCol]) || 0,
      return_: Number(row[effectiveReturnCol]) || 0,
      isFrontier: frontierVal === 'yes' || frontierVal === 'true' || frontierVal === '1',
      isTangency: tangencyVal === 'yes' || tangencyVal === 'true' || tangencyVal === '1',
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : portfolioData;
  const frontier = data.filter((d) => d.isFrontier).sort((a, b) => a.risk - b.risk);
  const tangency = data.find((d) => d.isTangency);

  // Compute domains from data
  const allRisks = data.map(getRisk);
  const allReturns = data.map(getReturn);
  const computedXDomain: [number, number] = extRows
    ? [0, Math.ceil(Math.max(...allRisks) * 1.15)]
    : xDomain;
  const computedYDomain: [number, number] = extRows
    ? [0, Math.ceil(Math.max(...allReturns) * 1.15)]
    : yDomain;

  // Compute CML from data
  const rf = riskFreeRate;
  const computedCmlPoints = tangency
    ? (() => {
        const slope = (tangency.return_ - rf) / tangency.risk;
        return [
          { risk: 0, return_: rf },
          { risk: computedXDomain[1] - 1, return_: rf + slope * (computedXDomain[1] - 1) },
        ];
      })()
    : cmlPoints;

  return {
    portfolioData: data,
    frontierData: frontier,
    tangencyPortfolio: tangency,
    xDomain: computedXDomain,
    yDomain: computedYDomain,
    cmlPoints: computedCmlPoints,
  };
}
