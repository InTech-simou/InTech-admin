export function availabilityOptions(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  if (typeof value !== 'string' || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return availabilityOptions(parsed);
  } catch {
    // Older requests store one readable string.
  }
  return value.trim().split(/\r?\n/).map(option => option.trim()).filter(Boolean);
}

export function formatAvailability(value: unknown): string {
  const options = availabilityOptions(value);
  return options.map(option => {
    const match = option.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s*:\s*(.+)$/);
    if (!match) return option;
    return `${match[1].padStart(2, '0')}/${match[2].padStart(2, '0')}/${match[3]} · ${match[4]}`;
  }).join('\n');
}
