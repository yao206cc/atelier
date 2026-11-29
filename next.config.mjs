/** @type {import('next').NextConfig} */
const nextConfig = {
  // Emits .next/standalone so the runtime image only needs server.js + static files.
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default nextConfig;
