import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: false,
  // what the static HTML treats as "today" until the browser takes over (semester, timeline, footer year)
  env: { BUILD_TIME: new Date().toISOString() },
};

export default nextConfig;
