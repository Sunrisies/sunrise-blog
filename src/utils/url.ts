export function withBase(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const base = import.meta.env.BASE_URL || "/";
  if (base === "/") return normalized;
  return `${base.replace(/\/$/, "")}${normalized}`;
}
