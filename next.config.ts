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
  cacheLife: {
    tagged: { expire: 60 * 60 * 24 * 7, revalidate: 60 * 60 * 24, stale: 60 * 5 },
  },
  headers: async () => [{ headers: securityHeaders, source: "/:path*" }],
  images: { unoptimized: true },
  reactCompiler: true,
  typedRoutes: true,
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
