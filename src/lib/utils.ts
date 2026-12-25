export function makeSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}-${stamp}-${random}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
