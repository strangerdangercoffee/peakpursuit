/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The gear rental page was removed (Dec 2026): what we lend is listed on each trek page.
  async redirects() {
    return [{ source: "/gear", destination: "/prepare", permanent: false }];
  },
  experimental: {
    // Database drivers load native/WASM files at runtime; don't bundle them.
    serverComponentsExternalPackages: ["@electric-sql/pglite", "pg"],
    // The packing-list PDF reads its fonts and logo from disk at request time.
    outputFileTracingIncludes: {
      "/treks/[slug]/packing-list": ["./lib/pdf-assets/**"],
    },
  },
};

export default nextConfig;
