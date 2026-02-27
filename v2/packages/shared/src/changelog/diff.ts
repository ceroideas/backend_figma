/**
 * Compute field-level diffs between two versions of a node (or any entity).
 */
export interface FieldDiff {
  field: string;
  oldValue: unknown;
  newValue: unknown;
}

const DEFAULT_TRACKED_FIELDS = [
  "name",
  "description",
  "type",
  "unit",
  "formula",
  "newFormula",
  "distributionShape",
  "hiddenTable",
  "hiddenNode",
  "defaultYear",
  "lineColor",
  "defaultGrowth",
  "defaultGrowthPercentage",
  "assumptionSource",
  "assumptionOwner",
  "assumptionNotes",
  "constraintMin",
  "constraintMax",
  "fitMethod",
];

export function computeNodeDiff(
  oldFields: Record<string, unknown>,
  newFields: Record<string, unknown>,
  trackedFields: string[] = DEFAULT_TRACKED_FIELDS
): FieldDiff[] {
  const diffs: FieldDiff[] = [];

  for (const field of trackedFields) {
    if (!(field in newFields)) continue;

    const oldVal = oldFields[field];
    const newVal = newFields[field];

    // Skip if identical (deep compare via JSON)
    if (JSON.stringify(oldVal) === JSON.stringify(newVal)) continue;

    diffs.push({ field, oldValue: oldVal, newValue: newVal });
  }

  return diffs;
}
