import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import nimbus, {
  defineConfig as defineNimbusConfig,
} from "@cloudflare/nimbus-docs";
import { tableScroll } from "@cloudflare/nimbus-docs/markdown";

// Canonical origin: drives canonical tags, absolute OG image URLs, robots.txt,
// and sitemap.
const site = process.env.SITE || "https://vx.nknighta.me";

const nimbusConfig = defineNimbusConfig({
  site,
  title: "vx3",
  description: "vx3 — The Developer-First Web3 Toolkit",
  locale: "en",
  github: "https://github.com/nk4dev/vx3",
  socialImageAlt: "vx3 — Developer-First Web3 Toolkit",
  sidebar: {
    items: [{ autogenerate: { collection: "docs" } }],
  },
});

export default defineConfig({
  server: {
    allowedHosts: ["pctunnel.nknighta.me"]
  },
  site,
  output: "static",
  redirects: {
    "/nft-payments-wallet": "/guides",
    "/nft-payments-wallet/nft": "/guides/nft",
    "/nft-payments-wallet/payments": "/guides/payments",
    "/nft-payments-wallet/wallets": "/guides/wallets",
    "/ja/nft-payments-wallet": "/ja/guides",
    "/ja/nft-payments-wallet/nft": "/ja/guides/nft",
    "/ja/nft-payments-wallet/payments": "/ja/guides/payments",
    "/ja/nft-payments-wallet/wallets": "/ja/guides/wallets",
  },
  vite: {
    plugins: [tailwindcss()],
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  integrations: [
    nimbus(nimbusConfig, {
      rules: {
        "nimbus/frontmatter-shape": "error",
        "nimbus/internal-link": "error",
      },
      markdown: {
        hastPlugins: [tableScroll()],
        features: { headingAttributes: true },
      },
      sitemap: {
        serialize(item) {
          const url = item.url;
          const isJa = url.includes("/ja/") || url.endsWith("/ja");

          // Dynamic priority & change frequency
          let priority = 0.6;
          let changefreq: "daily" | "weekly" | "monthly" = "weekly";

          const path = new URL(url).pathname.replace(/\/$/, "");

          if (path === "" || path === "/ja") {
            priority = 1.0;
            changefreq = "daily";
          } else if (
            path === "/getting-started" ||
            path === "/local-rpc-metamask" ||
            path === "/intro" ||
            path.startsWith("/guides") ||
            path === "/api" ||
            path === "/commands" ||
            path.startsWith("/components") ||
            path.startsWith("/compiler") ||
            path === "/skills" ||
            path === "/legal" ||
            path === "/ja/getting-started" ||
            path === "/ja/local-rpc-metamask" ||
            path === "/ja/intro" ||
            path.startsWith("/ja/guides") ||
            path === "/ja/api" ||
            path === "/ja/commands" ||
            path.startsWith("/ja/components") ||
            path.startsWith("/ja/compiler") ||
            path === "/ja/skills" ||
            path === "/ja/legal"
          ) {
            priority = 0.8;
            changefreq = "weekly";
          } else if (path.includes("/preview")) {
            priority = 0.4;
            changefreq = "monthly";
          }

          // Dynamic multilingual alternates (hreflang)
          const baseOrigin = "https://vx.nknighta.me";
          let enPath = path;
          let jaPath = path;

          if (isJa) {
            enPath = path.replace(/^\/ja/, "") || "/";
            jaPath = path || "/ja";
          } else {
            enPath = path || "/";
            jaPath = `/ja${path === "/" ? "" : path}`;
          }

          const normalizeUrl = (p: string) => `${baseOrigin}${p.endsWith("/") ? p : `${p}/`}`;
          const enUrl = normalizeUrl(enPath);
          const jaUrl = normalizeUrl(jaPath);

          return {
            ...item,
            lastmod: item.lastmod || new Date().toISOString(),
            priority,
            changefreq,
            links: [
              { lang: "ja", url: jaUrl },
              { lang: "en", url: enUrl },
              { lang: "x-default", url: enUrl },
            ],
          };
        },
      },
    }),
  ],
});
