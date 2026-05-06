import { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(process.env.NODE_ENV === "production"
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains; preload",
        },
      ]
    : []),
]

const nextConfig: NextConfig = {
  cacheComponents: true,
  headers: async () => [{ headers: securityHeaders, source: "/:path*" }],
  images: {
    remotePatterns: [
      { hostname: "raw.githubusercontent.com" },
      { hostname: "res.cloudinary.com", protocol: "https" },
      {
        hostname: "giovanni-giudice-srl-thumbnails-prod.s3.eu-south-1.amazonaws.com",
        protocol: "https",
      },
    ],
    unoptimized: process.env.NODE_ENV === "development",
  },
  reactCompiler: true,
  typedRoutes: true,
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
