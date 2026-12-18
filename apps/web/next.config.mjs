/** @type {import('next').NextConfig} */
// STATIC_EXPORT=1 builds a static site (out/) for Cloudflare Workers static assets.
// Rewrites need a server, so they are left out of that build; the app falls back to demo data.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig = {
  reactStrictMode: true,
  ...(staticExport
    ? { output: "export", images: { unoptimized: true } }
    : {
        async rewrites() {
          return [
            {
              source: "/api/py/:path*",
              destination: "http://127.0.0.1:8000/api/v1/:path*",
            },
          ];
        },
      }),
};

export default nextConfig;
