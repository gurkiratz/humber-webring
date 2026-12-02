// Shared by validate.mjs (runs on pull requests) and health.mjs (runs weekly).

// A member's page must mention this, either in a link to next.html/prev.html or in the widget.js script tag.
export const RING = "gurkiratz.github.io/humber-webring";

const KEYS = ["name", "url", "program", "year", "github"];

export const norm = (s) =>
  String(s ?? "").trim().toLowerCase()
    .replace(/^[a-z]+:\/\//, "").replace(/^www\./, "")
    .replace(/[?#].*$/, "").replace(/\/+$/, "");

/** Returns a list of problems with the shape of members.json (empty when valid). */
export function validateShape(members) {
  if (!Array.isArray(members)) return ["members.json must be a JSON array"];
  const errors = [];
  const seen = new Map();
  const maxYear = new Date().getFullYear() + 6;
  const text = (v) => typeof v === "string" && v.trim() === v && v.length > 0 && v.length <= 80;

  members.forEach((m, i) => {
    const where = `Entry ${i + 1}${m && typeof m.name === "string" ? ` (${m.name})` : ""}`;
    const err = (msg) => errors.push(`${where}: ${msg}`);
    if (!m || typeof m !== "object" || Array.isArray(m)) return err("must be an object");

    for (const k of KEYS) if (!(k in m)) err(`missing "${k}"`);
    for (const k of Object.keys(m)) if (!KEYS.includes(k)) err(`unknown field "${k}"`);

    if ("name" in m && !text(m.name)) err('"name" must be 1-80 characters with no leading or trailing spaces');
    if ("program" in m && !text(m.program)) err('"program" must be 1-80 characters with no leading or trailing spaces');
    if ("year" in m && !(Number.isInteger(m.year) && m.year >= 1967 && m.year <= maxYear))
      err(`"year" must be a graduation year (a number, not a string) between 1967 and ${maxYear}`);
    if ("github" in m && !(typeof m.github === "string" && /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(m.github)))
      err('"github" must be your GitHub username, without the @');

    if ("url" in m) {
      let u = null;
      try { u = new URL(m.url); } catch {}
      if (typeof m.url !== "string" || !u || u.protocol !== "https:" || u.username || u.password) {
        err('"url" must be a full https:// address');
      } else {
        const key = norm(m.url);
        if (seen.has(key)) err(`"url" is already listed in entry ${seen.get(key) + 1}`);
        else seen.set(key, i);
      }
    }
  });
  return errors;
}

async function get(url) {
  return fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; humber-webring-check; +https://github.com/gurkiratz/humber-webring)",
      accept: "text/html,*/*",
    },
  });
}

const mentionsRing = (text) => text.toLowerCase().includes(RING);

/**
 * Loads a member's site and looks for the widget.
 * Returns { status: "ok" | "broken" | "unknown", reason }.
 * "unknown" means the site refused an automated visit, so a person has to look.
 */
export async function checkSite(url) {
  let res;
  for (let attempt = 0; ; attempt++) {
    try {
      res = await get(url);
      if (res.status < 500 || attempt === 1) break;
    } catch (e) {
      if (attempt === 1) return { status: "broken", reason: `the site did not load (${e.cause?.code ?? e.name})` };
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  if ([401, 403, 429].includes(res.status))
    return { status: "unknown", reason: `the site refused an automated visit (HTTP ${res.status})` };
  if (!res.ok) return { status: "broken", reason: `the site returned HTTP ${res.status}` };

  const html = await res.text();
  if (mentionsRing(html)) return { status: "ok", reason: "widget found" };

  // Sites built with React and similar keep their markup in script files, so look there too.
  const scripts = new Set();
  const tags = html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["'][^>]*>/gi);
  for (const [tag, src] of tags) {
    if (/^<link/i.test(tag) && !/modulepreload|preload/i.test(tag)) continue;
    try {
      const u = new URL(src, res.url);
      if (u.origin === new URL(res.url).origin && /\.m?js$/i.test(u.pathname)) scripts.add(u.href);
    } catch {}
  }
  for (const src of [...scripts].slice(0, 15)) {
    try {
      const r = await get(src);
      if (r.ok && mentionsRing(await r.text())) return { status: "ok", reason: "widget found in a script file" };
    } catch {}
  }
  return { status: "broken", reason: `the widget was not found (no mention of ${RING} on the page)` };
}
