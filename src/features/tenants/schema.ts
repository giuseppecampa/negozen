import z from "zod"

import { Tenant } from "@/generated/prisma/client"
import { REGEX_SLUG } from "@/regex"
import { safeField } from "@/utils/safety.utils"

export type CreateTenantInput = z.input<typeof createTenantSchema>
export type CreateTenantOutput = z.output<typeof createTenantSchema>
export type UpdateTenantInput = z.input<typeof updateTenantSchema>
export type UpdateTenantOutput = z.output<typeof updateTenantSchema>

export const createTenantSchema = z.object({
  address: z.string().trim().optional(),
  email: z.email("features.tenants.schema.email.invalid"),
  isApprovalRequired: z.boolean().default(false),
  logoUrl: z.url("features.tenants.schema.logoUrl.invalid"),
  name: z.string().trim().min(1, "features.tenants.schema.name.required"),
  openingHours: z.string().trim().optional(),
  phoneNumber1: z.string().trim().optional(),
  phoneNumber2: z.string().trim().optional(),
  slug: z
    .string()
    .trim()
    .min(1, "features.tenants.schema.slug.required")
    .regex(REGEX_SLUG, "features.tenants.schema.slug.invalid"),
})

export const updateTenantSchema = createTenantSchema.extend(
  z.object({ id: z.string().min(1) }).shape
)

export const tenantAdapter = {
  toData: (
    values: CreateTenantInput
  ): Omit<Tenant, "createdAt" | "enabledAttributes" | "id" | "isActive" | "updatedAt"> => {
    const shape = createTenantSchema.shape
    return {
      address: safeField(shape.address, values.address, null) ?? null,
      email: safeField(shape.email, values.email, values.email),
      isApprovalRequired: safeField(shape.isApprovalRequired, values.isApprovalRequired, false),
      logoUrl: safeField(shape.logoUrl, values.logoUrl, values.logoUrl),
      name: safeField(shape.name, values.name, values.name),
      openingHours: safeField(shape.openingHours, values.openingHours, null) ?? null,
      phoneNumber1: safeField(shape.phoneNumber1, values.phoneNumber1, null) ?? null,
      phoneNumber2: safeField(shape.phoneNumber2, values.phoneNumber2, null) ?? null,
      slug: safeField(shape.slug, values.slug, values.slug),
    }
  },
  toForm: (tenant: Tenant): UpdateTenantInput => ({
    address: tenant.address ?? "",
    email: tenant.email,
    id: tenant.id,
    isApprovalRequired: tenant.isApprovalRequired ?? false,
    logoUrl: tenant.logoUrl,
    name: tenant.name,
    openingHours: tenant.openingHours ?? "",
    phoneNumber1: tenant.phoneNumber1 ?? "",
    phoneNumber2: tenant.phoneNumber2 ?? "",
    slug: tenant.slug,
  }),
}
