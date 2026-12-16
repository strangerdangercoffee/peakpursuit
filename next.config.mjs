import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The gear rental page was removed (Dec 2026): what we lend is listed on each trek page.
  async redirects() {
    return [{ source: "/gear", destination: "/prepare", permanent: false }];
  },
};

// Lets `next dev` read Cloudflare bindings/vars from wrangler.jsonc and .dev.vars.
initOpenNextCloudflareForDev();

export default nextConfig;
