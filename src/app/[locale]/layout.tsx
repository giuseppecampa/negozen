import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { routing } from "@/i18n/routing"
import DialogProvider from "@/providers/dialog.provider"
import OverlayProvider from "@/providers/overlay.provider"

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "metadata" })
  return {
    description: t("description"),
    title: t("title"),
  }
}

// Enable static rendering
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  // Enable static rendering
  setRequestLocale(locale)

  return (
    <NextIntlClientProvider locale={locale}>
      {children}
      <DialogProvider />
      <OverlayProvider />
    </NextIntlClientProvider>
  )
}
