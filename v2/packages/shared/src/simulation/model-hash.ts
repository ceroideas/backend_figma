import { createHash } from "crypto";

/**
 * Compute a deterministic hash of the model configuration.
 * Used to verify two simulation runs used the same model structure.
 */
export function computeModelHash(
  nodes: Array<{ id: string; name: string; type: string; formula: unknown; distributionShape: unknown }>,
  sceneryName: string,
  year: string | number,
  activeNodeIds: string[]
): string {
  const sorted = [...nodes].sort((a, b) => a.id.localeCompare(b.id));
  const payload = JSON.stringify({
    nodes: sorted.map((n) => ({
      id: n.id,
      name: n.name,
      type: n.type,
      formula: n.formula,
      distributionShape: n.distributionShape,
    })),
    sceneryName,
    year: String(year),
    activeNodeIds: [...activeNodeIds].sort(),
  });
  return createHash("sha256").update(payload).digest("hex").slice(0, 12);
}
