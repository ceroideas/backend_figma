/**
 * Compute a deterministic hash of the model configuration.
 * Used to verify two simulation runs used the same model structure.
 *
 * Uses a simple FNV-1a hash (no Node.js crypto dependency).
 */

function fnv1a(str: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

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
  // Two rounds of FNV-1a on different halves for a 12-char hash
  const mid = Math.floor(payload.length / 2);
  return fnv1a(payload.slice(0, mid)) + fnv1a(payload.slice(mid)).slice(0, 4);
}
