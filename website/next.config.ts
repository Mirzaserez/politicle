import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The sample puzzle is copied into .generated/ by scripts/sync-assets.mjs.
  // Include it in the server bundle so template previews work without a sheet.
  outputFileTracingIncludes: {
    '/api/**/*': ['./.generated/**/*'],
  },
};

export default nextConfig;
