import type { ChartSchema, OverrideMap } from '../playground.types';
import { getChartById } from '@core/registry';
import { serializeOverrides } from './serializeOverrides';

export function generateCode(
  chartType: string,
  overrides: OverrideMap,
  _schema: ChartSchema,
): string {
  const entry = getChartById(chartType);
  if (!entry) return `// Unknown chart type: ${chartType}`;

  const { componentName } = entry.meta;
  const importPath = `./charts/${entry.folderName}/${entry.folderName}`;

  const hasOverrides = Object.keys(overrides).length > 0;

  const overridesCode = hasOverrides
    ? `\nconst styleOverrides = ${serializeOverrides(overrides)};\n`
    : '';

  const propsStr = hasOverrides
    ? `width={800} height={450} animate styleOverrides={styleOverrides}`
    : `width={800} height={450} animate`;

  return `import { ${componentName} } from '${importPath}';
${overridesCode}
export function MyChart() {
  return (
    <${componentName}
      ${propsStr}
    />
  );
}
`;
}
