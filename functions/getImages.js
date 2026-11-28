// NASA moved APOD to science.nasa.gov in 2026. The old endpoint
// (api.nasa.gov/planetary/apod) now answers with a NASA logo placeholder for
// every picture, so this reads the replacement "APOD Basic" API instead.
// It needs no API key.
// Guide: https://api.nasa.gov/assets/files/apod/APOD-APIs-and-RSS-info.pdf
const API_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
const FIELDS = "date,title,media_type,explanation,copyright,hdurl,permalink";

const FIRST_APOD = Date.UTC(1995, 5, 20);
const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 25; // the API returns at most 25 posts per request
const WINDOWS = 2; // random date windows fetched in parallel
const TIMEOUT_MS = 8000; // Netlify stops a function after 10s
const MAX_RESULTS = 30;
const PREVIEW_WIDTH = 1200;

const respond = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// The API filters by the legacy APOD date code: YYMMDD
const dateCode = (time) =>
  new Date(time).toISOString().slice(2, 10).replace(/-/g, "");

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

// The new API returns HTML where the old one returned plain text
function toPlainText(html = "") {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match)
    .replace(/\s+/g, " ")
    .replace(/ ([.,;:!?)]|'s\b)/g, "$1")
    .replace(/\( /g, "(")
    .trim();
}

function toResult(post) {
  const explanation = toPlainText(post.explanation)
    .replace(/^Explanation:\s*/i, "")
    .replace(/\s*(APOD's email for image submissions|Tomorrow's picture:).*$/i, "");
  const copyright = toPlainText(post.copyright).replace(
    /^[^:]{0,40}(credit|copyright)[^:]{0,40}:\s*/i,
    ""
  );
  // hdurl is the full-size picture. The image server resizes on request, so
  // the cards get a lighter version of the same file.
  const preview = new URL(post.hdurl);
  preview.search = `?w=${PREVIEW_WIDTH}&fit=clip`;

  return {
    date: post.date,
    title: toPlainText(post.title),
    explanation,
    media_type: post.media_type,
    url: preview.href,
    hdurl: post.hdurl,
    permalink: post.permalink,
    ...(copyright && { copyright }),
  };
}

// Videos have no picture to show, and some of the oldest posts only carry a
// generic placeholder thumbnail instead of the real image.
const hasRealImage = (post) =>
  post.media_type === "image" &&
  typeof post.hdurl === "string" &&
  post.hdurl.includes("/apod/");

async function fetchRandomWindow() {
  const latestStart = Date.now() - WINDOW_DAYS * DAY_MS;
  const start = FIRST_APOD + Math.random() * (latestStart - FIRST_APOD);
  const end = start + (WINDOW_DAYS - 1) * DAY_MS;
  const query = new URLSearchParams({
    date_from: dateCode(start),
    date_to: dateCode(end),
    per_page: String(WINDOW_DAYS),
    _fields: FIELDS,
  });

  const response = await fetch(`${API_URL}?${query}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`NASA API responded with HTTP ${response.status}`);
  }
  const posts = await response.json();
  if (!Array.isArray(posts)) {
    throw new Error("NASA API returned an unexpected response");
  }
  return posts;
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

exports.handler = async () => {
  const windows = await Promise.allSettled(
    Array.from({ length: WINDOWS }, fetchRandomWindow)
  );
  const succeeded = windows.filter((result) => result.status === "fulfilled");

  if (succeeded.length === 0) {
    const reason = windows[0].reason;
    console.log("NASA API error:", reason);
    return respond(502, {
      error: `Failed to fetch data from NASA API: ${reason.message}`,
    });
  }

  const seen = new Set();
  const images = succeeded
    .flatMap((result) => result.value)
    .filter(hasRealImage)
    .filter((post) => !seen.has(post.date) && seen.add(post.date))
    .map(toResult);

  return respond(200, shuffle(images).slice(0, MAX_RESULTS));
};
