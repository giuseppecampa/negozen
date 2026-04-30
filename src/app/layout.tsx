import { Metadata } from "next"

import "../styles/globals.css"

import { Geist, Geist_Mono } from "next/font/google"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import { Suspense } from "react"

import { Toaster } from "@/components/ui/sonner"
import { LayoutProps } from "@/lib/types"
import CloudinaryProvider from "@/providers/cloudinary.provider"
import { ContextProvider } from "@/providers/context.provider"
import QueryClientProvider from "@/providers/query-client.provider"
import ThemeProvider from "@/providers/theme.provider"
import { cn } from "@/utils/tailwind.utils"

const geistSans = Geist({
  preload: true,
  subsets: ["latin"],
  variable: "--font-geist-sans",
})

const geistMono = Geist_Mono({
  preload: true,
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

const description = "Il tuo negozio online, senza stress."

export const metadata: Metadata = {
  description,
  icons: {
    apple: "/apple-icon.png",
    icon: "/icon.png",
    shortcut: "/favicon.ico",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL!),
  openGraph: {
    description,
    siteName: "Negozen",
    title: "Negozen",
    type: "website",
  },
  title: "Negozen",
  twitter: {
    card: "summary",
    description,
    title: "Negozen",
  },
}

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(geistSans.variable, geistMono.variable, "antialiased")}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <ContextProvider>
            <QueryClientProvider>
              <Suspense>
                <NuqsAdapter defaultOptions={{ shallow: false }}>{children}</NuqsAdapter>
              </Suspense>
            </QueryClientProvider>
          </ContextProvider>
          <CloudinaryProvider />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
