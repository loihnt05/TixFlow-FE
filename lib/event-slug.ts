const SLUG_ALIASES: Record<string, string> = {
  "the-secret-sauce-summit-2026": "the-secret-sauce-summit-2026-the-age-of-builders",
  "jambox-asia-pillars-music-connection-09": "jamboxxmusicconnection-09",
  "police-in-love-official-showcase": "police-in-love-md",
  "sala-saneha-naza": "naza-documentary-screening",
};

export function normalizeEventSlug(slug: string): string {
  const lower = slug.trim().toLowerCase();
  return SLUG_ALIASES[lower] ?? lower;
}
