import type { ExportRow } from '@core/types';
import { findNumericColumn, numericColumns, remainingNumericColumns } from '@core/data';

export interface StreamDatum {
  year: number;
  Pop: number;
  Rock: number;
  'Hip-Hop': number;
  Electronic: number;
  Jazz: number;
}

export const streamData: StreamDatum[] = [
  { year: 2015, Pop: 45, Rock: 38, 'Hip-Hop': 32, Electronic: 28, Jazz: 15 },
  { year: 2016, Pop: 48, Rock: 36, 'Hip-Hop': 35, Electronic: 30, Jazz: 14 },
  { year: 2017, Pop: 52, Rock: 34, 'Hip-Hop': 38, Electronic: 32, Jazz: 13 },
  { year: 2018, Pop: 55, Rock: 32, 'Hip-Hop': 42, Electronic: 35, Jazz: 12 },
  { year: 2019, Pop: 58, Rock: 30, 'Hip-Hop': 45, Electronic: 38, Jazz: 11 },
  { year: 2020, Pop: 60, Rock: 28, 'Hip-Hop': 48, Electronic: 40, Jazz: 10 },
  { year: 2021, Pop: 62, Rock: 26, 'Hip-Hop': 52, Electronic: 43, Jazz: 10 },
  { year: 2022, Pop: 65, Rock: 25, 'Hip-Hop': 55, Electronic: 46, Jazz: 9 },
  { year: 2023, Pop: 68, Rock: 24, 'Hip-Hop': 58, Electronic: 48, Jazz: 9 },
  { year: 2024, Pop: 70, Rock: 23, 'Hip-Hop': 60, Electronic: 50, Jazz: 8 },
];

export const genres = ['Pop', 'Rock', 'Hip-Hop', 'Electronic', 'Jazz'] as const;

export const getYear = (d: StreamDatum) => d.year;

export const yearDomain = [2015, 2024] as [number, number];

export function toExportRows(): ExportRow[] {
  return streamData.map((d) => ({
    Year: d.year,
    Pop: d.Pop,
    Rock: d.Rock,
    'Hip-Hop': d['Hip-Hop'],
    Electronic: d.Electronic,
    Jazz: d.Jazz,
  }));
}

export function fromExportRows(rows: ExportRow[]): StreamDatum[] {
  if (!rows.length) return [];
  const yearCol = findNumericColumn(rows, ['year', 'date', 'time', 'period']);
  const seriesCols = yearCol
    ? remainingNumericColumns(rows, [yearCol])
    : numericColumns(rows);
  return rows.map(row => {
    const datum: Record<string, number> = {
      year: yearCol ? Number(row[yearCol]) || 0 : 0,
    };
    for (const col of seriesCols) {
      datum[col] = Number(row[col]) || 0;
    }
    return datum as unknown as StreamDatum;
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : streamData;
  const keys = data.length ? Object.keys(data[0]).filter(k => k !== 'year') : [...genres];
  const years = data.map(getYear);
  const minYear = years.length ? Math.min(...years) : yearDomain[0];
  const maxYear = years.length ? Math.max(...years) : yearDomain[1];
  return {
    streamData: data,
    genres: extRows ? keys as unknown as typeof genres : genres,
    yearDomain: [minYear, maxYear] as [number, number],
  };
}
