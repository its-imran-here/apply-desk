export function extractUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const match = /https?:\/\/[^\s)]+/i.exec(value);
  return match?.[0] ?? null;
}
