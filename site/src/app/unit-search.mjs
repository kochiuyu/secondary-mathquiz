export function matchesUnitSearch(query, unit, text) {
  const value = query.normalize('NFKC').trim().toLowerCase();
  if (!value) return true;
  const number = /^(?:unit\s*|第\s*)?(\d+)(?:\s*單元)?$/u.exec(value);
  if (number) return Number(number[1]) === unit;
  const words = text.normalize('NFKC').toLowerCase();
  return value.split(/\s+/u).every(word => words.includes(word));
}
