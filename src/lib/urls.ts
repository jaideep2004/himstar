export function toLocalUrl(url: string): string {
  if (!url || url.startsWith("http")) return url;
  return url;
}
