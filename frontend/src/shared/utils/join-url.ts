export function joinUrl(base: string, path: string): string {
  if (path === '') return base;
  if (path.startsWith('?')) return `${base}${path}`;
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}
