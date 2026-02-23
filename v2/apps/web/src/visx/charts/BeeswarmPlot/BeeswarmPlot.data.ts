import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';
import { padDomain } from '@core/utils/domainPad';

export interface BeeswarmDatum {
  id: number;
  department: string;
  salary: number;
  yOffset: number;
}

const defaultDepartments = ['Engineering', 'Marketing', 'Sales', 'Design', 'Finance'];

const rawValues: { department: string; salary: number }[] = [
  // Engineering
  { department: 'Engineering', salary: 95 },
  { department: 'Engineering', salary: 102 },
  { department: 'Engineering', salary: 110 },
  { department: 'Engineering', salary: 98 },
  { department: 'Engineering', salary: 115 },
  { department: 'Engineering', salary: 105 },
  { department: 'Engineering', salary: 120 },
  { department: 'Engineering', salary: 99 },
  { department: 'Engineering', salary: 108 },
  { department: 'Engineering', salary: 113 },
  // Marketing
  { department: 'Marketing', salary: 72 },
  { department: 'Marketing', salary: 78 },
  { department: 'Marketing', salary: 85 },
  { department: 'Marketing', salary: 68 },
  { department: 'Marketing', salary: 82 },
  { department: 'Marketing', salary: 76 },
  { department: 'Marketing', salary: 90 },
  { department: 'Marketing', salary: 74 },
  { department: 'Marketing', salary: 80 },
  { department: 'Marketing', salary: 88 },
  // Sales
  { department: 'Sales', salary: 65 },
  { department: 'Sales', salary: 70 },
  { department: 'Sales', salary: 95 },
  { department: 'Sales', salary: 80 },
  { department: 'Sales', salary: 55 },
  { department: 'Sales', salary: 88 },
  { department: 'Sales', salary: 72 },
  { department: 'Sales', salary: 60 },
  { department: 'Sales', salary: 85 },
  { department: 'Sales', salary: 78 },
  // Design
  { department: 'Design', salary: 82 },
  { department: 'Design', salary: 88 },
  { department: 'Design', salary: 75 },
  { department: 'Design', salary: 92 },
  { department: 'Design', salary: 86 },
  { department: 'Design', salary: 79 },
  { department: 'Design', salary: 95 },
  { department: 'Design', salary: 84 },
  { department: 'Design', salary: 90 },
  { department: 'Design', salary: 77 },
  // Finance
  { department: 'Finance', salary: 88 },
  { department: 'Finance', salary: 95 },
  { department: 'Finance', salary: 102 },
  { department: 'Finance', salary: 85 },
  { department: 'Finance', salary: 98 },
  { department: 'Finance', salary: 92 },
  { department: 'Finance', salary: 105 },
  { department: 'Finance', salary: 90 },
  { department: 'Finance', salary: 100 },
  { department: 'Finance', salary: 96 },
];

/** Simple collision avoidance: offset y within band based on proximity to other points */
function computeOffsets(data: { department: string; salary: number }[]): BeeswarmDatum[] {
  const result: BeeswarmDatum[] = [];
  const placed: Record<string, { salary: number; offset: number }[]> = {};

  // Initialize for all unique departments in the data
  const depts = [...new Set(data.map(d => d.department))];
  for (const dept of depts) {
    placed[dept] = [];
  }

  data.forEach((d, i) => {
    const group = placed[d.department] ?? (placed[d.department] = []);
    let offset = 0;
    const radius = 5;

    // Find a y-offset that avoids overlap with already-placed points in same department
    for (let attempt = 0; attempt < 20; attempt++) {
      const candidateOffset = attempt % 2 === 0 ? Math.ceil(attempt / 2) : -Math.ceil(attempt / 2);
      const conflict = group.some(
        (p) => Math.abs(p.salary - d.salary) < radius * 2 && Math.abs(p.offset - candidateOffset) < 1,
      );
      if (!conflict) {
        offset = candidateOffset;
        break;
      }
    }

    group.push({ salary: d.salary, offset });
    result.push({ id: i, department: d.department, salary: d.salary, yOffset: offset });
  });

  return result;
}

export const beeswarmData: BeeswarmDatum[] = computeOffsets(rawValues);

export const getDepartment = (d: BeeswarmDatum) => d.department;
export const getSalary = (d: BeeswarmDatum) => d.salary;

export const departments = defaultDepartments;

export const salaryDomain: [number, number] = padDomain(
  Math.min(...beeswarmData.map(getSalary)),
  Math.max(...beeswarmData.map(getSalary)),
  0.05,
);

export function toExportRows(): ExportRow[] {
  return beeswarmData.map((d) => ({
    Department: d.department,
    'Salary (k$)': d.salary,
  }));
}

export function fromExportRows(rows: ExportRow[]): BeeswarmDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['department', 'name', 'label', 'category', 'region', 'group']);
  const valueKey = findNumericColumn(rows, ['salary', 'value', 'amount', 'score', 'price']);
  if (!labelKey || !valueKey) return [];
  const raw = rows.map(row => ({
    department: String(row[labelKey] ?? ''),
    salary: Number(row[valueKey] ?? 0) || 0,
  }));
  return computeOffsets(raw);
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : beeswarmData;
  const depts = extRows ? [...new Set(data.map(getDepartment))] : defaultDepartments;
  const salaries = data.map(getSalary);
  return {
    beeswarmData: data,
    departments: depts,
    salaryDomain: padDomain(
      Math.min(...salaries),
      Math.max(...salaries),
      0.05,
    ),
  };
}
