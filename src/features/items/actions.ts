"use server"

import "server-only"
import { getLocale, getTranslations } from "next-intl/server"
import { updateTag } from "next/cache"

import prisma from "@/clients/prisma.client"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { TAGS } from "@/constants/tag.constants"
import { requireTenantAdmin } from "@/features/access/dal"
import { tenantRedirect } from "@/features/tenants/utils"
import { cloudinaryDelete, cloudinaryUpload } from "@/services/cloudinary.service"
import { createActionError, parseValues } from "@/utils/action.utils"
import { computeEffectivePrice } from "@/utils/basic.utils"

import { queryExistingField, queryItem } from "./queries"
import {
  CreateItemOutput,
  createItemSchema,
  DeleteItemOutput,
  deleteItemSchema,
  UpdateItemOutput,
  updateItemSchema,
} from "./schema"
import { applyQuantityUnitConstraints, stripDisabledItemAttributes } from "./utils"

const PRISMA_ERROR_KEYS = { P2002: "actions.items.duplicateName" }

function updateTags(tenantId: string, id?: string) {
  updateTag(TAGS.TENANT_ITEMS(tenantId))
  updateTag(TAGS.TENANT_ITEM_CATEGORIES(tenantId))
  updateTag(TAGS.TENANT_ITEM_BRANDS(tenantId))
  updateTag(TAGS.TENANT_ITEM_FILTERS(tenantId))
  updateTag(TAGS.TENANT_ITEM_SUGGESTIONS(tenantId))
  if (id) updateTag(TAGS.TENANT_ITEM(tenantId, id))
}

export async function createItem(values: CreateItemOutput) {
  const parsed = await parseValues(createItemSchema, values)
  if (parsed.error) return parsed.error

  const [{ tenant }, locale] = await Promise.all([requireTenantAdmin(), getLocale()])

  const { image, ...data } = parsed.data

  const [brand, category] = await Promise.all([
    queryExistingField("brand", data.brand, tenant.id),
    queryExistingField("category", data.category, tenant.id),
  ])
  const cleanedData = applyQuantityUnitConstraints(
    stripDisabledItemAttributes(tenant.enabledAttributes, { ...data, brand, category }, "create")
  )
  const effectivePrice = computeEffectivePrice(cleanedData.price, cleanedData.discount)

  let uploadedImagePublicId = ""
  try {
    if (image) {
      const { public_id, secure_url } = await cloudinaryUpload(
        image,
        `negozen/${tenant.slug}/items`
      )
      uploadedImagePublicId = public_id
      await prisma.item.create({
        data: {
          ...cleanedData,
          effectivePrice,
          imagePublicId: public_id,
          imageUrl: secure_url,
          tenant: { connect: { id: tenant.id } },
        },
      })
    } else {
      await prisma.item.create({
        data: {
          ...cleanedData,
          effectivePrice,
          tenant: { connect: { id: tenant.id } },
        },
      })
    }
  } catch (error) {
    if (uploadedImagePublicId) {
      await cloudinaryDelete(uploadedImagePublicId)
    }
    return createActionError(error, PRISMA_ERROR_KEYS)
  }

  updateTags(tenant.id)
  tenantRedirect({ locale, path: TENANT_ROUTES.ADMIN_ITEMS, slug: tenant.slug })
}

export async function updateItem(values: UpdateItemOutput) {
  const parsed = await parseValues(updateItemSchema, values)
  if (parsed.error) return parsed.error

  const { tenant } = await requireTenantAdmin()

  const { image, ...data } = parsed.data
  const [brand, category] = await Promise.all([
    queryExistingField("brand", data.brand, tenant.id),
    queryExistingField("category", data.category, tenant.id),
  ])
  const cleanedData = applyQuantityUnitConstraints(
    stripDisabledItemAttributes(tenant.enabledAttributes, { ...data, brand, category }, "update")
  )
  const effectivePrice = computeEffectivePrice(cleanedData.price, cleanedData.discount)

  let uploadedImagePublicId = ""
  let previousImagePublicId = ""
  try {
    if (image) {
      const previous = await queryItem(cleanedData.id)
      previousImagePublicId = previous?.imagePublicId ?? ""
      const { public_id, secure_url } = await cloudinaryUpload(
        image,
        `negozen/${tenant.slug}/items`
      )
      uploadedImagePublicId = public_id
      await prisma.item.update({
        data: { ...cleanedData, effectivePrice, imagePublicId: public_id, imageUrl: secure_url },
        where: { id: cleanedData.id, tenantId: tenant.id },
      })
    } else {
      await prisma.item.update({
        data: { ...cleanedData, effectivePrice },
        where: { id: cleanedData.id, tenantId: tenant.id },
      })
    }
  } catch (error) {
    if (uploadedImagePublicId) {
      await cloudinaryDelete(uploadedImagePublicId)
    }
    return createActionError(error, PRISMA_ERROR_KEYS)
  }

  if (previousImagePublicId) {
    await cloudinaryDelete(previousImagePublicId)
  }

  updateTags(tenant.id, cleanedData.id)
}

export async function deleteItem(values: DeleteItemOutput) {
  const parsed = await parseValues(deleteItemSchema, values)
  if (parsed.error) return parsed.error

  const [{ tenant }, locale] = await Promise.all([requireTenantAdmin(), getLocale()])

  let deletedImagePublicId = ""
  try {
    const deleted = await prisma.item.delete({
      where: { id: parsed.data.id, tenantId: tenant.id },
    })
    deletedImagePublicId = deleted.imagePublicId ?? ""
  } catch (error) {
    return createActionError(error)
  }

  if (deletedImagePublicId) {
    await cloudinaryDelete(deletedImagePublicId)
  }

  updateTags(tenant.id)
  tenantRedirect({ locale, path: TENANT_ROUTES.ADMIN_ITEMS, slug: tenant.slug })
}

export async function deleteItemImage(values: DeleteItemOutput) {
  const parsed = await parseValues(deleteItemSchema, values)
  if (parsed.error) return parsed.error

  const { tenant } = await requireTenantAdmin()

  let previousImagePublicId = ""
  try {
    const previous = await queryItem(parsed.data.id)
    previousImagePublicId = previous?.imagePublicId ?? ""
    await prisma.item.update({
      data: { imagePublicId: "", imageUrl: "" },
      where: { id: parsed.data.id, tenantId: tenant.id },
    })
  } catch (error) {
    return createActionError(error)
  }

  if (previousImagePublicId) {
    await cloudinaryDelete(previousImagePublicId)
  }

  updateTags(tenant.id, parsed.data.id)
  const t = await getTranslations("actions.items")
  return { success: t("imageRemoved") }
}
