export function padDomain(min: number, max: number, pct = 0.05): [number, number] {
  const range = max - min || 1;
  return [min - range * pct, max + range * pct];
}

export function padDomainFromZero(max: number, pct = 0.05): [number, number] {
  return [0, max * (1 + pct)];
}
