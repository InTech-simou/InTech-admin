import type { ApiRecord } from '../../../../types';

export function requestHistory(child: ApiRecord, request: ApiRecord): ApiRecord[] {
  const sources = [child.status_histories, child.status_history, child.statusHistory,
    child.histories, request.status_histories, request.status_history, request.history];
  for (const source of sources) {
    if (!Array.isArray(source)) continue;
    const events = source.filter((entry): entry is ApiRecord => Boolean(entry) && typeof entry === 'object' && !Array.isArray(entry));
    if (events.length) return events;
  }
  return [];
}
