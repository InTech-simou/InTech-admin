type Attempt = { key: string; createdAt: number };
const TTL = 7 * 24 * 60 * 60 * 1000;
const uuid = () => {
  if (typeof globalThis.crypto?.randomUUID === 'function') return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => { const n = Math.floor(Math.random() * 16); return (char === 'x' ? n : (n & 3) | 8).toString(16); });
};
const digest = async (bytes: ArrayBuffer) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).map(value => value.toString(16).padStart(2, '0')).join('');

export function createSubmissionTracker(scope: string, store?: Pick<Storage, 'getItem' | 'setItem'>) {
  const storageKey = `request-attempts-v1:${scope}`;
  const memory = new Map<string, Attempt>();
  const read = (): Record<string, Attempt> => {
    try {
      const parsed = JSON.parse(store?.getItem(storageKey) || '{}');
      return Object.fromEntries(Object.entries(parsed).filter(([, entry]) => entry && typeof (entry as Attempt).key === 'string' && (entry as Attempt).createdAt > Date.now() - TTL)) as Record<string, Attempt>;
    } catch { return {}; }
  };
  const write = (entries: Record<string, Attempt>) => { try { store?.setItem(storageKey, JSON.stringify(Object.fromEntries(Object.entries(entries).slice(-20)))); } catch { /* In-memory retries still work if browser storage is blocked. */ } };
  return {
    async prepare(payload: Record<string, string>, files: File[]) {
      const secureHash = !!globalThis.crypto?.subtle;
      const descriptions = await Promise.all(files.map(async file => ({ name: file.name, type: file.type, size: file.size, hash: secureHash ? await digest(await file.arrayBuffer()) : file.lastModified })));
      const signature = JSON.stringify([Object.entries(payload).sort(([a], [b]) => a.localeCompare(b)), descriptions]);
      // Only cryptographic fingerprints go into browser storage, never form values/photos/tokens.
      const fingerprint = secureHash ? await digest(new TextEncoder().encode(signature).buffer as ArrayBuffer) : signature;
      const entries = secureHash ? read() : {};
      const attempt = memory.get(fingerprint) || entries[fingerprint] || { key: uuid(), createdAt: Date.now() };
      memory.set(fingerprint, attempt);
      if (secureHash) write({ ...entries, [fingerprint]: attempt });
      return { key: attempt.key, confirm: () => { memory.delete(fingerprint); if (secureHash) { const current = read(); delete current[fingerprint]; write(current); } } };
    },
  };
}
