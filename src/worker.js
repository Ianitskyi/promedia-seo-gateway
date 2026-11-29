const ORIGIN = "https://promedia.report";

function xmlEscape(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Сторінки статичного сайту promedia.report (репозиторій promedia-news, main-site/static)
// і мови, якими кожна з них уже існує. Новини, проєкти й «Про нас» живуть на власних
// піддоменах зі своїми sitemap, тож сюди не потрапляють: раніше тут були /projects/…,
// /contacts і /en/projects/…, які давали 404 або переадресацію (Search Console, 30.11.2026).
// З'явилася нова сторінка чи мова — допишіть її сюди.
const PAGES = [
  { path: "/", langs: ["uk", "en", "crh", "de", "pl", "fr"] },
  { path: "/support/", langs: ["uk", "en", "crh", "de", "pl", "fr"] },
  { path: "/donation-offer/", langs: ["uk", "en", "crh", "de"] },
  { path: "/privacy-policy/", langs: ["uk", "en", "crh", "de"] }
];

function pageUrl(lang, path) {
  return `${ORIGIN}${lang === "uk" ? "" : `/${lang}`}${path}`;
}

function pageEntries({ path, langs }) {
  const alternates = langs.map((l) => `  <xhtml:link rel="alternate" hreflang="${l}" href="${xmlEscape(pageUrl(l, path))}" />`).join("\n");
  return langs.map((l) => `<url>
  <loc>${xmlEscape(pageUrl(l, path))}</loc>
${alternates}
  <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(pageUrl("uk", path))}" />
</url>`).join("\n");
}

function sitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.map(pageEntries).join("\n")}
</urlset>
`;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/robots.txt") {
      return new Response(`User-agent: *
Allow: /
Disallow: /admins/

Sitemap: ${ORIGIN}/sitemap.xml
`, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    if (url.pathname === "/sitemap.xml") {
      return new Response(sitemap(), {
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    return fetch(request);
  }
};
