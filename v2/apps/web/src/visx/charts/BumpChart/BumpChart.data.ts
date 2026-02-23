import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface BumpDatum {
  month: string;
  team: string;
  rank: number;
}

export type TeamKey = 'alpha' | 'beta' | 'gamma' | 'delta' | 'epsilon' | 'zeta';

export const teamKeys: TeamKey[] = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta'];

// 6 teams × 8 months ranking data (each month has unique ranks 1-6)
export const bumpData: BumpDatum[] = [
  // January
  { month: 'Jan', team: 'alpha', rank: 1 },
  { month: 'Jan', team: 'beta', rank: 2 },
  { month: 'Jan', team: 'gamma', rank: 3 },
  { month: 'Jan', team: 'delta', rank: 4 },
  { month: 'Jan', team: 'epsilon', rank: 5 },
  { month: 'Jan', team: 'zeta', rank: 6 },
  // February
  { month: 'Feb', team: 'alpha', rank: 1 },
  { month: 'Feb', team: 'gamma', rank: 2 },
  { month: 'Feb', team: 'beta', rank: 3 },
  { month: 'Feb', team: 'epsilon', rank: 4 },
  { month: 'Feb', team: 'delta', rank: 5 },
  { month: 'Feb', team: 'zeta', rank: 6 },
  // March
  { month: 'Mar', team: 'gamma', rank: 1 },
  { month: 'Mar', team: 'alpha', rank: 2 },
  { month: 'Mar', team: 'epsilon', rank: 3 },
  { month: 'Mar', team: 'beta', rank: 4 },
  { month: 'Mar', team: 'zeta', rank: 5 },
  { month: 'Mar', team: 'delta', rank: 6 },
  // April
  { month: 'Apr', team: 'gamma', rank: 1 },
  { month: 'Apr', team: 'epsilon', rank: 2 },
  { month: 'Apr', team: 'alpha', rank: 3 },
  { month: 'Apr', team: 'zeta', rank: 4 },
  { month: 'Apr', team: 'beta', rank: 5 },
  { month: 'Apr', team: 'delta', rank: 6 },
  // May
  { month: 'May', team: 'epsilon', rank: 1 },
  { month: 'May', team: 'gamma', rank: 2 },
  { month: 'May', team: 'zeta', rank: 3 },
  { month: 'May', team: 'alpha', rank: 4 },
  { month: 'May', team: 'delta', rank: 5 },
  { month: 'May', team: 'beta', rank: 6 },
  // June
  { month: 'Jun', team: 'epsilon', rank: 1 },
  { month: 'Jun', team: 'zeta', rank: 2 },
  { month: 'Jun', team: 'gamma', rank: 3 },
  { month: 'Jun', team: 'delta', rank: 4 },
  { month: 'Jun', team: 'alpha', rank: 5 },
  { month: 'Jun', team: 'beta', rank: 6 },
  // July
  { month: 'Jul', team: 'zeta', rank: 1 },
  { month: 'Jul', team: 'epsilon', rank: 2 },
  { month: 'Jul', team: 'delta', rank: 3 },
  { month: 'Jul', team: 'gamma', rank: 4 },
  { month: 'Jul', team: 'alpha', rank: 5 },
  { month: 'Jul', team: 'beta', rank: 6 },
  // August
  { month: 'Aug', team: 'zeta', rank: 1 },
  { month: 'Aug', team: 'delta', rank: 2 },
  { month: 'Aug', team: 'epsilon', rank: 3 },
  { month: 'Aug', team: 'gamma', rank: 4 },
  { month: 'Aug', team: 'beta', rank: 5 },
  { month: 'Aug', team: 'alpha', rank: 6 },
];

export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];

export const teamData: Record<TeamKey, BumpDatum[]> = {
  alpha: bumpData.filter((d) => d.team === 'alpha'),
  beta: bumpData.filter((d) => d.team === 'beta'),
  gamma: bumpData.filter((d) => d.team === 'gamma'),
  delta: bumpData.filter((d) => d.team === 'delta'),
  epsilon: bumpData.filter((d) => d.team === 'epsilon'),
  zeta: bumpData.filter((d) => d.team === 'zeta'),
};

export const getMonth = (d: BumpDatum) => d.month;
export const getRank = (d: BumpDatum) => d.rank;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const month of months) {
    const row: ExportRow = { Month: month };
    for (const team of teamKeys) {
      const datum = bumpData.find((d) => d.month === month && d.team === team);
      if (datum) {
        row[team.charAt(0).toUpperCase() + team.slice(1)] = datum.rank;
      }
    }
    rows.push(row);
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): BumpDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['month', 'period', 'time', 'date', 'label']);
  if (!labelKey) return [];
  // Pivoted format: each numeric column is a team with rank values
  const numCols = remainingNumericColumns(rows, []);
  const result: BumpDatum[] = [];
  for (const row of rows) {
    const month = String(row[labelKey] ?? '');
    for (const col of numCols) {
      result.push({
        month,
        team: col.toLowerCase(),
        rank: Number(row[col] ?? 0) || 0,
      });
    }
  }
  return result;
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const data = fromExportRows(extRows);
    const derivedMonths = [...new Set(data.map(getMonth))];
    const derivedTeamKeys = [...new Set(data.map((d) => d.team))] as TeamKey[];
    const derivedTeamData = {} as Record<TeamKey, BumpDatum[]>;
    for (const key of derivedTeamKeys) {
      derivedTeamData[key] = data.filter((d) => d.team === key);
    }
    return {
      bumpData: data,
      teamKeys: derivedTeamKeys,
      teamData: derivedTeamData,
      months: derivedMonths,
    };
  }
  return {
    bumpData,
    teamKeys,
    teamData,
    months,
  };
}
