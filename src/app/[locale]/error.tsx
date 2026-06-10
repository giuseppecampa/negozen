"use client"

import { TriangleAlert } from "lucide-react"
import { useTranslations } from "next-intl"
import { useParams } from "next/navigation"

import { Text } from "@/components/ui/text"
import { ROUTES } from "@/constants/routes.constants"
import { Link } from "@/i18n/navigation"

export default function () {
  const t = useTranslations("pages.Error")
  const { slug } = useParams<{ slug?: string }>()
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4">
      <TriangleAlert className="size-10" />
      <Text align="center" className="p-4 text-balance" variant="lead">
        {t("message")}
      </Text>
      <Link
        className="btn-primary-solid"
        href={slug ? `${ROUTES.ANONYMOUS_HOME(slug)}?welcome=1` : ROUTES.HOME}
      >
        {t("home")}
      </Link>
    </div>
  )
}
