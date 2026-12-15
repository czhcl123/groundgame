import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  distDir: '/tmp/gg-next',
  output: 'export',
  trailingSlash: false,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
