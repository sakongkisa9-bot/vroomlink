import { createFileRoute } from "@tanstack/react-router";
import {
  getRailwayCustomDomainYard,
  getRailwayPublicYardMarketplace,
} from "@/lib/railway.server";
import { normalizeCustomDomainHost } from "@/lib/custom-domain";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function sitemapXml(origin: string, yardSlug: string, vehicleIds: string[]) {
  const urls = [
    origin,
    ...vehicleIds.map(
      (id) =>
        `${origin}/cars/${encodeURIComponent(id)}?yard=${encodeURIComponent(yardSlug)}`,
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`)
  .join("\n")}
</urlset>`;
}

async function sitemapHandler({ request }: { request: Request }) {
  const host = request.headers.get("host");
  const normalizedHost = host ? normalizeCustomDomainHost(host) : null;
  if (!normalizedHost)
    return new Response("Custom domain not found.", { status: 404 });

  const yard = await getRailwayCustomDomainYard(normalizedHost);
  if (!yard)
    return new Response("Custom domain not found.", { status: 404 });

  const marketplace = await getRailwayPublicYardMarketplace(yard.slug);
  const origin = `https://${normalizedHost}`;
  const body = sitemapXml(
    origin,
    yard.slug,
    marketplace.vehicles.map((vehicle) => vehicle.id),
  );
  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: sitemapHandler,
    },
  },
});
