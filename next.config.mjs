/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Database drivers load native/WASM files at runtime; don't bundle them.
    serverComponentsExternalPackages: ["@electric-sql/pglite", "pg"],
  },
};

export default nextConfig;
