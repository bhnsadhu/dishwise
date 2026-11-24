import type { MetadataRoute } from "next";

// AI training and bulk-scrape crawlers: blocked entirely.
const BLOCKED_BOTS = [
  "GPTBot",
  "meta-externalagent",
  "meta-webindexer",
  "FacebookBot",
  "CCBot",
  "ClaudeBot",
  "anthropic-ai",
  "Bytespider",
  "Amazonbot",
  "Applebot-Extended",
  "Google-Extended",
  "cohere-ai",
  "Diffbot",
  "ImagesiftBot",
  "omgili",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: BLOCKED_BOTS, disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
    ],
    sitemap: "https://dishwise.bhanusadhu.com/sitemap.xml",
  };
}
