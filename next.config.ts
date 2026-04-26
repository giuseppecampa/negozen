import { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    remotePatterns: [
      { hostname: "raw.githubusercontent.com" },
      { hostname: "res.cloudinary.com", protocol: "https" },
    ],
    unoptimized: true, // TODO: remove
  },
  reactCompiler: true,
  typedRoutes: true,
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
