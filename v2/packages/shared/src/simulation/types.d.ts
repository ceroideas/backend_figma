export interface SimulationConfig {
    projectId: number;
    steps: number;
    activeNodeIds: number[];
    sceneryName: string;
    year: string;
}
export interface SimulationResult {
    samples: number[];
    csvData: CsvDataRow[];
    percentiles: Record<string, number>;
    executionTime: number;
}
export interface CsvDataRow {
    iteration: number;
    values: Record<number, number>;
    result: number;
}
export interface SimulationProgress {
    progress: number;
    total: number;
    status: "running" | "completed" | "failed";
    error?: string;
}
//# sourceMappingURL=types.d.ts.map