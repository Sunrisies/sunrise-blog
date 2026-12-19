import type { APIRoute } from "astro";
import { withBase } from "../utils/url";
import { SITE_URL } from "../consts";

export const GET: APIRoute = ({ site }) => {
  const siteUrl = (site?.toString() ?? SITE_URL).replace(/\/$/, "");
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}${withBase("/sitemap-index.xml")}\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
