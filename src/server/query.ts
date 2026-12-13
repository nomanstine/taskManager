export function num(query: URLSearchParams, key: string) {
  const value = Number(query.get(key));
  return Number.isSafeInteger(value) && value > 0 ? value : undefined;
}

export function oneOf<T extends string>(query: URLSearchParams, key: string, allowed: readonly T[]) {
  return allowed.find((value) => value === query.get(key));
}
