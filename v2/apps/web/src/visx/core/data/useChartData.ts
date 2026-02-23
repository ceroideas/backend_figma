import { useMemo } from 'react';
import type {
  DataError,
  DataWarning,
  UseChartDataOptions,
  UseChartDataResult,
} from './types';
import { getSchema } from './parsing/schemas';
import { parseData } from './parsing/parseData';
import { suggestMapping } from './inference/suggestMapping';
import type { MappingResult } from './inference/suggestMapping';
import { applyPipeline } from './transforms/pipeline';
import type { TransformPipeline } from './transforms/types';

export function useChartData(
  options: UseChartDataOptions,
): UseChartDataResult {
  const {
    shape,
    externalData,
    mapping: explicitMapping,
    transforms,
    dateFormat = 'auto',
    domainFromZero = false,
    domainPadding = 0.05,
  } = options;

  // Stabilize transforms reference via JSON serialization
  const stableTransforms = useMemo(
    () => transforms,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(transforms)],
  );

  // Apply transforms
  const transformedData = useMemo(() => {
    if (!externalData || externalData.length === 0) return externalData;
    if (!stableTransforms || stableTransforms.length === 0) return externalData;
    const pipeline: TransformPipeline = { steps: stableTransforms };
    return applyPipeline(externalData, pipeline);
  }, [externalData, stableTransforms]);

  // Compute suggestion once when data changes
  const suggestion = useMemo((): MappingResult | null => {
    if (!transformedData || transformedData.length === 0 || !shape) return null;
    const schema = getSchema(shape);
    if (!schema) return null;
    return suggestMapping(transformedData, schema);
  }, [transformedData, shape]);

  // Determine active mapping
  const activeMapping = useMemo(() => {
    if (explicitMapping) return explicitMapping;
    return suggestion?.mapping ?? {};
  }, [explicitMapping, suggestion]);

  // Parse data
  const result = useMemo(() => {
    if (!transformedData || transformedData.length === 0 || !shape) {
      return {
        data: null,
        errors: [] as DataError[],
        warnings: [] as DataWarning[],
      };
    }

    const warnings: DataWarning[] = [];

    // Warn about unmapped fields
    if (suggestion?.unmappedFields && suggestion.unmappedFields.length > 0) {
      for (const field of suggestion.unmappedFields) {
        warnings.push({
          field,
          message: `Required field "${field}" could not be matched to any column`,
        });
      }
    }

    const parsed = parseData(transformedData, shape, activeMapping, {
      dateFormat,
      domainFromZero,
      domainPadding,
    });

    if (parsed.ok) {
      return { data: parsed.data, errors: [] as DataError[], warnings };
    }
    return { data: null, errors: parsed.errors, warnings };
  }, [transformedData, shape, activeMapping, dateFormat, domainFromZero, domainPadding, suggestion]);

  return {
    data: result.data,
    errors: result.errors,
    warnings: result.warnings,
    mapping: activeMapping,
    unmappedFields: suggestion?.unmappedFields ?? [],
    unmappedColumns: suggestion?.unmappedColumns ?? [],
    // Backward compatibility
    suggestedMapping: suggestion?.mapping ?? null,
    suggestedConfidence: 0,
  };
}
