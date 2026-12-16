import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

// Lets `next dev` read Cloudflare bindings/vars from wrangler.jsonc and .dev.vars.
initOpenNextCloudflareForDev();

export default nextConfig;
