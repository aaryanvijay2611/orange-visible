// Client- and server-safe link safety validation: blocks adult/NSFW domains and URL shorteners.

export const BLOCKED_ADULT_TLDS = [
  ".xxx",
  ".porn",
  ".sex",
  ".adult",
] as const;

export const BLOCKED_URL_SHORTENER_DOMAINS = [
  "bit.ly",
  "bitly.com",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "tiny.cc",
  "rebrand.ly",
  "s.id",
  "v.gd",
  "adf.ly",
  "bit.do",
  "t.ly",
  "short.io",
  "u.to",
  "clck.ru",
  "2u.pw",
  "bc.vc",
  "tiny.pl",
  "tr.im",
  "shorte.st",
  "mcaf.ee",
  "su.pr",
  "lnkd.in",
  "trib.al",
  "x.co",
  "soo.gd",
  "qr.ae",
  "snip.ly",
  "bl.ink",
  "dub.sh",
] as const;

export const BLOCKED_ADULT_DOMAINS = [
  "pornhub.com",
  "xvideos.com",
  "xnxx.com",
  "xhamster.com",
  "redtube.com",
  "youporn.com",
  "tube8.com",
  "spankbang.com",
  "chaturbate.com",
  "onlyfans.com",
  "fansly.com",
  "brazzers.com",
  "bangbros.com",
  "naughtyamerica.com",
  "realitykings.com",
  "youjizz.com",
  "eporner.com",
  "hqporner.com",
  "beeg.com",
  "txxx.com",
  "motherless.com",
  "rule34.xxx",
  "nhentai.net",
  "hanime.tv",
  "e-hentai.org",
  "stripchat.com",
  "bongacams.com",
  "cam4.com",
  "myfreecams.com",
  "livejasmin.com",
  "camsoda.com",
  "fetlife.com",
  "literotica.com",
  "adultfriendfinder.com",
  "ashleymadison.com",
] as const;

export type LinkSafetyResult =
  | { ok: true; url: string }
  | { ok: false; reason: "invalid" | "shortener" | "adult"; error: string };

const URL_IN_TEXT_REGEX = /https?:\/\/[^\s<>"'`]+/gi;

function normalizeHostname(hostname: string): string {
  return hostname.trim().toLowerCase().replace(/\.+$/, "");
}

function matchesBlockedDomain(
  hostname: string,
  domains: readonly string[]
): boolean {
  return domains.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
  );
}

/**
 * Validates that a string is a safe http(s) URL and does not point to a
 * blocked adult domain, adult TLD, or URL shortener.
 */
export function validateSafeHttpUrl(raw: string): LinkSafetyResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      reason: "invalid",
      error: "Link must be a valid http:// or https:// address.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      reason: "invalid",
      error: "Link must be a valid http:// or https:// address.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      reason: "invalid",
      error: "Link must be a valid http:// or https:// address.",
    };
  }

  const host = normalizeHostname(parsed.hostname);
  if (!host) {
    return {
      ok: false,
      reason: "invalid",
      error: "Link must be a valid http:// or https:// address.",
    };
  }

  if (matchesBlockedDomain(host, BLOCKED_URL_SHORTENER_DOMAINS)) {
    return {
      ok: false,
      reason: "shortener",
      error:
        "URL shorteners are not allowed. Please paste the full destination link.",
    };
  }

  if (
    BLOCKED_ADULT_TLDS.some((tld) => host.endsWith(tld)) ||
    matchesBlockedDomain(host, BLOCKED_ADULT_DOMAINS)
  ) {
    return {
      ok: false,
      reason: "adult",
      error: "This link domain is not allowed on ORANGE.",
    };
  }

  return { ok: true, url: parsed.toString() };
}

/**
 * Scans free-form text (such as post title or body) for http(s) URLs and
 * rejects any URL shortener or blocked adult domain found inline.
 */
export function findBlockedUrlInText(
  text: string
): { ok: true } | { ok: false; reason: "shortener" | "adult"; error: string } {
  const matches = text.match(URL_IN_TEXT_REGEX);
  if (!matches) {
    return { ok: true };
  }

  for (const rawMatch of matches) {
    const cleaned = rawMatch.replace(/[.,!?;:)\]]+$/, "");
    const check = validateSafeHttpUrl(cleaned);
    if (!check.ok && check.reason !== "invalid") {
      return { ok: false, reason: check.reason, error: check.error };
    }
  }

  return { ok: true };
}
