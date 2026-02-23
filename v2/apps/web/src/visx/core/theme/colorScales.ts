import { seriesPalette } from './tokens';

export const categoricalColors = seriesPalette;

export const sequentialColors = {
  blue: ['#012536', '#013c4e', '#014d64', '#016f8e', '#01a2d9'],
  teal: ['#005570', '#007a9e', '#01a2d9', '#4dbde0', '#8dd4ea'],
  emerald: ['#1c4d35', '#2a7350', '#3a9a6e', '#68b48f', '#96ceb0'],
  amber: ['#654d1c', '#977328', '#d4a340', '#e0bc6a', '#edd798'],
  heat: ['#014d64', '#01a2d9', '#6794a7', '#76c0c1', '#d4a340', '#c15a50'],
} as const;

