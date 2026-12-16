/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
