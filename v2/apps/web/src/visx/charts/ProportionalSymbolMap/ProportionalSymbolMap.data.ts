import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface SymbolMapDatum {
  city: string;
  country: string;
  lat: number;
  lon: number;
  population: number;
  projectedX: number;
  projectedY: number;
}

/* Simple equirectangular projection: x = (lon + 180) / 360, y = (90 - lat) / 180 */
function project(lat: number, lon: number): { projectedX: number; projectedY: number } {
  return {
    projectedX: (lon + 180) / 360,
    projectedY: (90 - lat) / 180,
  };
}

const raw: Array<{ city: string; country: string; lat: number; lon: number; population: number }> = [
  { city: 'New York', country: 'United States', lat: 40.7, lon: -74.0, population: 8.3 },
  { city: 'London', country: 'United Kingdom', lat: 51.5, lon: -0.1, population: 8.9 },
  { city: 'Tokyo', country: 'Japan', lat: 35.7, lon: 139.7, population: 13.9 },
  { city: 'Paris', country: 'France', lat: 48.9, lon: 2.3, population: 2.2 },
  { city: 'Sydney', country: 'Australia', lat: -33.9, lon: 151.2, population: 5.3 },
  { city: 'S\u00e3o Paulo', country: 'Brazil', lat: -23.5, lon: -46.6, population: 12.3 },
  { city: 'Mumbai', country: 'India', lat: 19.1, lon: 72.9, population: 20.7 },
  { city: 'Beijing', country: 'China', lat: 39.9, lon: 116.4, population: 21.5 },
  { city: 'Cairo', country: 'Egypt', lat: 30.0, lon: 31.2, population: 9.5 },
  { city: 'Moscow', country: 'Russia', lat: 55.8, lon: 37.6, population: 12.5 },
  { city: 'Mexico City', country: 'Mexico', lat: 19.4, lon: -99.1, population: 9.2 },
  { city: 'Lagos', country: 'Nigeria', lat: 6.5, lon: 3.4, population: 15.4 },
  { city: 'Istanbul', country: 'Turkey', lat: 41.0, lon: 29.0, population: 15.5 },
  { city: 'Buenos Aires', country: 'Argentina', lat: -34.6, lon: -58.4, population: 3.1 },
  { city: 'Karachi', country: 'Pakistan', lat: 24.9, lon: 67.0, population: 16.1 },
  { city: 'Jakarta', country: 'Indonesia', lat: -6.2, lon: 106.8, population: 10.6 },
  { city: 'Shanghai', country: 'China', lat: 31.2, lon: 121.5, population: 24.9 },
  { city: 'Delhi', country: 'India', lat: 28.6, lon: 77.2, population: 19.0 },
  { city: 'Seoul', country: 'South Korea', lat: 37.6, lon: 127.0, population: 9.7 },
  { city: 'Bangkok', country: 'Thailand', lat: 13.8, lon: 100.5, population: 10.5 },
  { city: 'Lima', country: 'Peru', lat: -12.0, lon: -77.0, population: 10.0 },
  { city: 'Dhaka', country: 'Bangladesh', lat: 23.8, lon: 90.4, population: 22.0 },
  { city: 'Nairobi', country: 'Kenya', lat: -1.3, lon: 36.8, population: 4.4 },
  { city: 'Toronto', country: 'Canada', lat: 43.7, lon: -79.4, population: 2.9 },
  { city: 'Berlin', country: 'Germany', lat: 52.5, lon: 13.4, population: 3.6 },
];

export const symbolMapData: SymbolMapDatum[] = raw.map((d) => ({
  ...d,
  ...project(d.lat, d.lon),
}));

export const getCity = (d: SymbolMapDatum) => d.city;
export const getCountry = (d: SymbolMapDatum) => d.country;
export const getLat = (d: SymbolMapDatum) => d.lat;
export const getLon = (d: SymbolMapDatum) => d.lon;
export const getPopulation = (d: SymbolMapDatum) => d.population;
export const getProjectedX = (d: SymbolMapDatum) => d.projectedX;
export const getProjectedY = (d: SymbolMapDatum) => d.projectedY;

export const populationDomain = [
  Math.min(...symbolMapData.map(getPopulation)),
  Math.max(...symbolMapData.map(getPopulation)),
];

export function toExportRows(): ExportRow[] {
  return raw.map((d) => ({
    City: d.city,
    Country: d.country,
    Latitude: d.lat,
    Longitude: d.lon,
    'Population (millions)': d.population,
  }));
}

export function fromExportRows(rows: ExportRow[]): SymbolMapDatum[] {
  if (!rows.length) return [];
  const cityKey = findStringColumn(rows, ['city']);
  if (!cityKey) return [];
  const countryKey = findStringColumn(rows, ['country']);
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => {
    const lat = Number(row[numCols[0] ?? ''] ?? 0) || 0;
    const lon = Number(row[numCols[1] ?? ''] ?? 0) || 0;
    return {
      city: String(row[cityKey] ?? ''),
      country: countryKey ? String(row[countryKey] ?? '') : '',
      lat,
      lon,
      population: Number(row[numCols[2] ?? ''] ?? 0) || 0,
      projectedX: (lon + 180) / 360,
      projectedY: (90 - lat) / 180,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : symbolMapData;
  return {
    symbolMapData: data,
    populationDomain: [
  Math.min(...data.map(getPopulation)),
  Math.max(...data.map(getPopulation)),
],
  };
}
