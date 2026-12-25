/** @type {import('next').NextConfig} */
const basePath = process.env.BASE_PATH || "";
const nextConfig = {
  reactStrictMode: true,
  // Set STATIC_EXPORT=1 to produce a fully static site in /out (no server needed).
  // Set BASE_PATH=/ai-motion-library for GitHub Pages project hosting.
  ...(process.env.STATIC_EXPORT === "1"
    ? {
        output: "export",
        trailingSlash: true,
        images: { unoptimized: true },
        ...(basePath ? { basePath, assetPrefix: basePath } : {}),
      }
    : {}),
  transpilePackages: ["three"],
};
export default nextConfig;
