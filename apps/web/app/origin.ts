export function trustedAuthOrigin(
  origin: string | null,
  host: string | null,
  requireHttps: boolean,
): URL | null {
  if (!origin || !host) return null;

  const url = URL.parse(origin);
  if (!url || url.origin !== origin || url.host !== host) return null;
  if (url.protocol === "https:") return url;
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  return url.protocol === "http:" && loopback && !requireHttps ? url : null;
}
