import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface WardleyMapDatum {
  id: string;
  name: string;
  evolution: number;
  visibility: number;
  dependencies: string[];
}

export type WardleyComponent = WardleyMapDatum;

export const wardleyData: WardleyComponent[] = [
  { id: 'user-needs', name: 'User Needs', evolution: 0.95, visibility: 0.95, dependencies: [] },
  { id: 'web-app', name: 'Web App', evolution: 0.7, visibility: 0.85, dependencies: ['user-needs'] },
  { id: 'api-gateway', name: 'API Gateway', evolution: 0.65, visibility: 0.7, dependencies: ['web-app'] },
  { id: 'auth-service', name: 'Auth Service', evolution: 0.75, visibility: 0.6, dependencies: ['api-gateway'] },
  { id: 'database', name: 'Database', evolution: 0.8, visibility: 0.5, dependencies: ['api-gateway'] },
  { id: 'ml-pipeline', name: 'ML Pipeline', evolution: 0.3, visibility: 0.65, dependencies: ['api-gateway'] },
  { id: 'compute', name: 'Compute', evolution: 0.85, visibility: 0.35, dependencies: ['database', 'ml-pipeline'] },
  { id: 'storage', name: 'Storage', evolution: 0.9, visibility: 0.3, dependencies: ['database'] },
  { id: 'cdn', name: 'CDN', evolution: 0.88, visibility: 0.4, dependencies: ['web-app'] },
  { id: 'monitoring', name: 'Monitoring', evolution: 0.6, visibility: 0.45, dependencies: ['api-gateway', 'compute'] },
  { id: 'data-lake', name: 'Data Lake', evolution: 0.4, visibility: 0.5, dependencies: ['ml-pipeline'] },
  { id: 'feature-store', name: 'Feature Store', evolution: 0.2, visibility: 0.55, dependencies: ['ml-pipeline'] },
];

export const getEvolution = (d: WardleyComponent) => d.evolution;
export const getVisibility = (d: WardleyComponent) => d.visibility;
export const getName = (d: WardleyComponent) => d.name;
export const getId = (d: WardleyComponent) => d.id;
export const getDependencies = (d: WardleyComponent) => d.dependencies;

/** Stage boundaries at evolution 0.25, 0.50, 0.75 */
export const stageBoundaries = [0.25, 0.5, 0.75];

/** Evolution stage labels */
export const stageLabels = ['Genesis', 'Custom Built', 'Product', 'Commodity'];

/** Stage ranges for tooltip display */
export function getEvolutionStage(evolution: number): string {
  if (evolution < 0.25) return 'Genesis';
  if (evolution < 0.5) return 'Custom Built';
  if (evolution < 0.75) return 'Product';
  return 'Commodity';
}

/** Build resolved edges from dependency references */
export interface WardleyEdge {
  sourceId: string;
  targetId: string;
}

export const wardleyEdges: WardleyEdge[] = wardleyData.flatMap((component) =>
  component.dependencies.map((depId) => ({
    sourceId: component.id,
    targetId: depId,
  })),
);

/** Nodes sorted by visibility descending (high visibility = top = animated first) */
export const nodesByVisibility = [...wardleyData].sort(
  (a, b) => b.visibility - a.visibility,
);

export function toExportRows(): ExportRow[] {
  return wardleyData.map((d) => ({
    Name: d.name,
    Evolution: d.evolution,
    Visibility: d.visibility,
    Stage: getEvolutionStage(d.evolution),
    Dependencies: d.dependencies.join(', '),
  }));
}

export function fromExportRows(rows: ExportRow[]): { nodes: WardleyComponent[], links: WardleyEdge[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const nameKey = findStringColumn(rows, ['name', 'component', 'label']);
  const depsKey = findColumn(rows, ['dependencies', 'deps'], v => typeof v === 'string');
  const evolutionKey = findNumericColumn(rows, ['evolution']);
  const visibilityKey = findNumericColumn(rows, ['visibility']);

  if (!nameKey) return { nodes: [], links: [] };

  const nodes: WardleyComponent[] = rows.map((row, i) => {
    const name = String(row[nameKey] ?? '');
    const id = name.toLowerCase().replace(/\s+/g, '-');
    const depsStr = depsKey ? String(row[depsKey] ?? '') : '';
    const dependencies = depsStr ? depsStr.split(',').map(s => s.trim()).filter(Boolean) : [];
    return {
      id,
      name,
      evolution: evolutionKey ? Number(row[evolutionKey] ?? 0) || 0 : 0.5,
      visibility: visibilityKey ? Number(row[visibilityKey] ?? 0) || 0 : 0.5,
      dependencies,
    };
  });

  const links: WardleyEdge[] = nodes.flatMap(component =>
    component.dependencies.map(depId => ({
      sourceId: component.id,
      targetId: depId,
    })),
  );

  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    const nodes = parsed.nodes;
    const links = parsed.links;
    return {
      wardleyData: nodes,
      wardleyEdges: links,
      nodesByVisibility: [...nodes].sort(
        (a, b) => b.visibility - a.visibility,
      ),
    };
  }
  return {
    wardleyData,
    wardleyEdges,
    nodesByVisibility: [...wardleyData].sort(
      (a, b) => b.visibility - a.visibility,
    ),
  };
}
