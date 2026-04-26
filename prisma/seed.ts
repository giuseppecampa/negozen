import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "@/generated/prisma/client"
import "dotenv/config"

import { decathlon } from "./tenants/decathlon"
import { giovanniGiudiceSrl } from "./tenants/giovanni-giudice-srl"

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({
  adapter,
})

const tenants = [decathlon, giovanniGiudiceSrl]

export async function main() {
  for (const tenant of tenants) {
    const t = await prisma.tenant.upsert({
      create: tenant.data,
      update: tenant.data,
      where: { slug: tenant.data.slug },
    })

    if (tenant.seedItems) {
      for (const i of tenant.items) {
        await prisma.item.upsert({
          create: { ...i, tenantId: t.id },
          update: { ...i, tenantId: t.id },
          where: { tenantId_name: { name: i.name, tenantId: t.id } },
        })
      }
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
