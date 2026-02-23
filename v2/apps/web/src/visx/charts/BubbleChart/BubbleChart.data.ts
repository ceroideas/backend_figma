import type { ExportRow } from '@core/types';
import { padDomain, padDomainFromZero } from '@core/utils/domainPad';
import { findStringColumn, remainingNumericColumns, findColumn } from '@core/data';

export interface BubbleDatum {
  country: string;
  gdpPerCapita: number;
  lifeExpectancy: number;
  population: number;
  continent: string;
}

export const bubbleData: BubbleDatum[] = [
  { country: 'United States', gdpPerCapita: 65280, lifeExpectancy: 78.9, population: 331900000, continent: 'Americas' },
  { country: 'China', gdpPerCapita: 10500, lifeExpectancy: 76.9, population: 1411778000, continent: 'Asia' },
  { country: 'Japan', gdpPerCapita: 40247, lifeExpectancy: 84.6, population: 125800000, continent: 'Asia' },
  { country: 'Germany', gdpPerCapita: 46445, lifeExpectancy: 81.3, population: 83200000, continent: 'Europe' },
  { country: 'India', gdpPerCapita: 2277, lifeExpectancy: 69.7, population: 1393409000, continent: 'Asia' },
  { country: 'United Kingdom', gdpPerCapita: 42330, lifeExpectancy: 81.3, population: 67900000, continent: 'Europe' },
  { country: 'France', gdpPerCapita: 40494, lifeExpectancy: 82.7, population: 67390000, continent: 'Europe' },
  { country: 'Brazil', gdpPerCapita: 8717, lifeExpectancy: 75.9, population: 214300000, continent: 'Americas' },
  { country: 'Italy', gdpPerCapita: 33190, lifeExpectancy: 83.6, population: 59550000, continent: 'Europe' },
  { country: 'Canada', gdpPerCapita: 46195, lifeExpectancy: 82.3, population: 38250000, continent: 'Americas' },
  { country: 'South Korea', gdpPerCapita: 31846, lifeExpectancy: 83.5, population: 51780000, continent: 'Asia' },
  { country: 'Australia', gdpPerCapita: 51812, lifeExpectancy: 83.4, population: 25690000, continent: 'Oceania' },
  { country: 'Nigeria', gdpPerCapita: 2097, lifeExpectancy: 54.7, population: 211400000, continent: 'Africa' },
  { country: 'Mexico', gdpPerCapita: 9946, lifeExpectancy: 75.1, population: 126014000, continent: 'Americas' },
  { country: 'Spain', gdpPerCapita: 29565, lifeExpectancy: 83.6, population: 47350000, continent: 'Europe' },
];

export const getCountry = (d: BubbleDatum) => d.country;
export const getGdpPerCapita = (d: BubbleDatum) => d.gdpPerCapita;
export const getLifeExpectancy = (d: BubbleDatum) => d.lifeExpectancy;
export const getPopulation = (d: BubbleDatum) => d.population;
export const getContinent = (d: BubbleDatum) => d.continent;

export const continents = [...new Set(bubbleData.map(getContinent))];

export const gdpDomain = padDomainFromZero(Math.max(...bubbleData.map(getGdpPerCapita)), 0.05);

export const lifeExpectancyDomain = padDomain(
  Math.min(...bubbleData.map(getLifeExpectancy)),
  Math.max(...bubbleData.map(getLifeExpectancy)),
  0.03,
);

export const populationDomain = [
  Math.min(...bubbleData.map(getPopulation)),
  Math.max(...bubbleData.map(getPopulation)),
];

export function toExportRows(): ExportRow[] {
  return bubbleData.map((d) => ({
    Country: d.country,
    'GDP per Capita': d.gdpPerCapita,
    'Life Expectancy': d.lifeExpectancy,
    Population: d.population,
    Continent: d.continent,
  }));
}

export function fromExportRows(rows: ExportRow[]): BubbleDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['country']);
  if (!labelKey) return [];
  const continentKey = findStringColumn(rows, ['continent', 'region']);
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    country: String(row[labelKey] ?? ''),
    gdpPerCapita: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    lifeExpectancy: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    population: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    continent: continentKey ? String(row[continentKey] ?? '') : '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : bubbleData;
  return {
    bubbleData: data,
    continents: [...new Set(data.map(getContinent))],
    gdpDomain: padDomainFromZero(Math.max(...data.map(getGdpPerCapita)), 0.05),
    lifeExpectancyDomain: padDomain(
  Math.min(...data.map(getLifeExpectancy)),
  Math.max(...data.map(getLifeExpectancy)),
  0.03,
),
    populationDomain: [
  Math.min(...data.map(getPopulation)),
  Math.max(...data.map(getPopulation)),
],
  };
}
