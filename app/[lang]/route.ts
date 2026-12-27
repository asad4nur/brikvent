// The home page is a self-contained HTML design (home/home.html), so it is served as is:
// no Tailwind and no React, which would restyle it. Text pairs are written {{বাংলা|English}}.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { siWhatsapp } from "simple-icons";
import { gtmId, gtmScript, trackPage } from "@/lib/analytics";
import { company } from "@/lib/company";
import { homeSchema } from "@/lib/home-schema";
import { getDictionary, hasLocale, locales, type Locale } from "@/lib/i18n";
import { jsonLd, languageAlternates, shareImage, siteUrl } from "@/lib/seo";

const template = readFileSync(join(process.cwd(), "home/home.html"), "utf8");

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function headTags(lang: Locale, faq: { q: string; a: string }[]) {
  const { title, description } = getDictionary(lang).meta;
  const url = `${siteUrl}/${lang}`;
  const image = `${siteUrl}${shareImage.url}`;
  const meta = (attr: "name" | "property", key: string, value: string) =>
    `<meta ${attr}="${key}" content="${escape(value)}">`;
  return [
    `<title>${escape(title)}</title>`,
    meta("name", "description", description),
    `<link rel="canonical" href="${url}">`,
    ...Object.entries(languageAlternates("")).map(
      ([code, path]) => `<link rel="alternate" hreflang="${code}" href="${siteUrl}${path}">`,
    ),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:url", url),
    meta("property", "og:site_name", company.brand),
    meta("property", "og:type", "website"),
    meta("property", "og:locale", lang === "bn" ? "bn_BD" : "en_US"),
    meta("property", "og:image", image),
    meta("property", "og:image:alt", shareImage.alt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:image", image),
    process.env.GOOGLE_SITE_VERIFICATION
      ? meta("name", "google-site-verification", process.env.GOOGLE_SITE_VERIFICATION)
      : "",
    process.env.BING_SITE_VERIFICATION ? meta("name", "msvalidate.01", process.env.BING_SITE_VERIFICATION) : "",
    `<link rel="icon" href="/favicon.ico" sizes="any">`,
    `<link rel="icon" href="/icon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="/apple-icon.png">`,
    `<link rel="manifest" href="/manifest.webmanifest">`,
    // Prices as shown in the design: Starter, Premium, Enterprise.
    `<script type="application/ld+json">${jsonLd(homeSchema(lang, description, faq, [999, 1999, 9999]))}</script>`,
    trackPage ? `<script>${gtmScript}</script>` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function render(lang: Locale) {
  const page = template.replace(
    /\{\{([^{}|]*)\|([^{}|]*)\}\}/g,
    (_, bn: string, en: string) => `<span lang=${lang}>${lang === "bn" ? bn : en}</span>`,
  );
  const text = (html: string) => html.replace(/<[^>]+>/g, "");
  const faq = [...page.matchAll(/<summary>(.*?)<\/summary>\s*<p>(.*?)<\/p>/g)].map(([, q, a]) => ({
    q: text(q),
    a: text(a),
  }));
  const whatsapp = getDictionary(lang).whatsapp;
  const values: Record<string, string> = {
    __LANG__: lang,
    __OTHER__: lang === "bn" ? "/en" : "/bn",
    __HEAD__: headTags(lang, faq),
    __BODY_START__: trackPage
      ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
      : "",
    __WA__: `${company.whatsappHref}?text=${encodeURIComponent(whatsapp.message)}`,
    __WA_LABEL__: escape(whatsapp.label),
    __WA_ICON__: siWhatsapp.path,
  };
  return page.replace(/__(LANG|OTHER|HEAD|BODY_START|WA|WA_LABEL|WA_ICON)__/g, (key) => values[key]);
}

export async function GET(_request: Request, { params }: RouteContext<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return new Response("Not found", { status: 404 });
  return new Response(render(lang), { headers: { "content-type": "text/html; charset=utf-8" } });
}
