import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Card, CardContent } from "@/components/ui/card"
import { Text } from "@/components/ui/text"
import { Tenant } from "@/generated/prisma/client"

type TenantProfileItem = {
  href?: string
  icon: React.ReactNode
  label: string
  value: string
}

async function TenantProfile({ tenant }: { tenant: Tenant }) {
  const t = await getTranslations("features.tenants.TenantProfile")
  const profileItems: TenantProfileItem[] = []

  if (tenant.address) {
    profileItems.push({ icon: <MapPin />, label: t("address"), value: tenant.address })
  }

  if (tenant.openingHours) {
    profileItems.push({ icon: <Clock />, label: t("openingHours"), value: tenant.openingHours })
  }

  profileItems.push({
    href: `mailto:${tenant.email}`,
    icon: <Mail />,
    label: t("email"),
    value: tenant.email,
  })

  if (tenant.phoneNumber1) {
    profileItems.push({
      href: `tel:${tenant.phoneNumber1}`,
      icon: <Phone />,
      label: t("phone"),
      value: tenant.phoneNumber1,
    })
  }

  if (tenant.phoneNumber2) {
    profileItems.push({
      href: `tel:${tenant.phoneNumber2}`,
      icon: <Phone />,
      label: t("phone"),
      value: tenant.phoneNumber2,
    })
  }

  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      {profileItems.map((info, index) => (
        <Card className="gap-0 py-4 transition-colors" key={`${info.label}-${index}`}>
          <CardContent className="flex items-start gap-3 px-4">
            <Text tone="muted" variant="info">
              {info.icon}
            </Text>
            <div className="flex min-w-0 grow flex-col">
              <Text as="span" className="tracking-wide uppercase" tone="muted" variant="info">
                {info.label}
              </Text>
              {info.href ? (
                <a
                  className="hover:text-highlighted w-fit font-medium transition-colors"
                  href={info.href}
                >
                  {info.value}
                </a>
              ) : (
                <Text as="span">{info.value}</Text>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export { TenantProfile }
