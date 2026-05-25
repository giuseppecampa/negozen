"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Minus, Pencil, Plus, Trash, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { FormInputText } from "@/components/input/input-text"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldSet } from "@/components/ui/field"
import { Image } from "@/components/ui/image"
import { InputGroupText } from "@/components/ui/input-group"
import { Text } from "@/components/ui/text"
import { TENANT_ROUTES } from "@/constants/routes.constants"
import { clientCartItemQuantitySchema } from "@/features/cart/schema"
import { sanitizeCartItemQuantity } from "@/features/cart/utils"
import { ITEM_QUANTITY_UNIT_CONFIG } from "@/features/items/constants"
import {
  formatItemQuantity,
  getItemPriceUnit,
  getItemQuantityConstraints,
} from "@/features/items/utils"
import { Item, TenantMemberRole } from "@/generated/prisma/browser"
import { TenantLink, useTenantRouter } from "@/i18n/tenant-navigation"
import { CartContextProviderValue, useCartProviderOptional } from "@/providers/cart.provider"
import { dialog } from "@/services/dialog.service"
import { formatAmount } from "@/utils/format.utils"
import { cn } from "@/utils/tailwind.utils"

import { ItemDiscountBadge } from "./item-discount-badge"
import { ItemExciseBadge } from "./item-excise-badge"
import { ItemPriceTag } from "./item-price-tag"

const ITEM_CARD_IMAGE_SIZES = {
  CART_ROW_THUMB: "112px",
  DEFAULT: "(max-width: 639px) 50vw, (max-width: 767px) 33vw, (max-width: 1279px) 25vw, 17vw",
  DETAIL_PAGE: "(max-width: 639px) 100vw, 50vw",
  HOME_DISCOUNTED: "(max-width: 639px) 50vw, 25vw",
  PREVIEW_DIALOG: "240px",
  PREVIEW_SIDEBAR: "280px",
}

type QuantityDialogProps = {
  isOpen: boolean
  item: ItemCardProps["item"]
  onRemove: () => void
  onUpdate: (quantity: number) => void
  quantity: number
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
}

function QuantityDialog({
  isOpen,
  item,
  onRemove,
  onUpdate,
  quantity,
  setIsOpen,
}: QuantityDialogProps) {
  const t = useTranslations("features.items.QuantityDialog")
  const tQuantity = useTranslations("features.items.schema.quantity")
  const cfg = ITEM_QUANTITY_UNIT_CONFIG[item.quantityUnit]

  const form = useForm({
    defaultValues: { quantity: formatAmount(quantity, cfg.decimals) },
    mode: "onChange",
    resolver: zodResolver(clientCartItemQuantitySchema(item, tQuantity)),
  })
  const { isValid } = form.formState

  useEffect(() => {
    if (isOpen) form.reset({ quantity: formatAmount(quantity, cfg.decimals) })
  }, [isOpen, quantity, form])

  return (
    <Dialog onOpenChange={setIsOpen} open={isOpen}>
      <DialogContent
        className="gap-8 p-4 sm:max-w-xs"
        isDisabled={form.formState.isSubmitting}
        isOutsideClickAllowed
      >
        <FieldSet className="contents">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription className="sr-only">{t("title")}</DialogDescription>
            <DialogClose asChild>
              <Button size="icon" variant="ghost">
                <X />
              </Button>
            </DialogClose>
          </DialogHeader>
          <form
            className="flex flex-col gap-3"
            onSubmit={form.handleSubmit(({ quantity: next }) => onUpdate(next))}
          >
            <FieldGroup>
              <FormInputText
                addons={
                  cfg.symbol
                    ? [
                        {
                          align: "inline-end",
                          children: <InputGroupText>{cfg.symbol}</InputGroupText>,
                        },
                      ]
                    : undefined
                }
                autoFocus
                className="col-span-full"
                control={form.control}
                inputMode={cfg.inputMode}
                name="quantity"
                onFocus={(e) => {
                  const end = e.target.value.length
                  e.target.setSelectionRange(end, end)
                }}
                required
              />
            </FieldGroup>
            <DialogFooter>
              <Field className="gap-4" orientation="horizontal">
                <Button onClick={onRemove} type="button" variant="outline">
                  <Trash />
                  {t("remove")}
                </Button>
                <Button className="flex-1" disabled={!isValid} type="submit">
                  {t("submit")}
                </Button>
              </Field>
            </DialogFooter>
          </form>
        </FieldSet>
      </DialogContent>
    </Dialog>
  )
}

type CartQuantityControlsProps = {
  cart: CartContextProviderValue
  isPending: boolean
  item: ItemCardProps["item"]
  quantity: number
}

function CartQuantityControls({ cart, item, quantity }: CartQuantityControlsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { min, step } = getItemQuantityConstraints(item)

  const isTrash = !item.available || quantity <= min

  function updateQuantity(next: number) {
    cart?.setItemQuantity(item.id, next, item.quantityUnit)
    setIsOpen(false)
  }

  function removeQuantity() {
    updateQuantity(0)
  }

  function decrementQuantity() {
    cart?.setItemQuantity(
      item.id,
      sanitizeCartItemQuantity(item, quantity - step),
      item.quantityUnit
    )
  }

  return (
    <>
      <div
        className={cn(
          "flex min-w-0 items-center gap-1.5 overflow-hidden transition-[max-width,opacity,margin] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] sm:transition-[max-width] sm:ease-out",
          {
            "-ml-1.5 max-w-0 opacity-0 sm:opacity-100": quantity === 0,
            "flex-1": item.available,
            "max-w-full opacity-100": quantity > 0 && item.available,
          }
        )}
      >
        <Button
          disabled={quantity === 0}
          onClick={isTrash ? removeQuantity : decrementQuantity}
          size="icon"
          variant="outline"
        >
          {isTrash ? <Trash /> : <Minus />}
        </Button>
        {item.available && (
          <>
            <button
              className="text-primary flex min-w-0 flex-1 cursor-pointer items-center justify-center text-sm font-semibold disabled:pointer-events-none disabled:opacity-50 sm:hidden"
              disabled={quantity === 0}
              onClick={() => setIsOpen(true)}
              type="button"
            >
              <Text
                as="span"
                className="min-w-0 truncate underline decoration-dotted decoration-1 underline-offset-4"
              >
                {formatItemQuantity(quantity, item.quantityUnit)}
              </Text>
            </button>
            <Button
              className="relative hidden min-w-0 flex-1 rounded-full sm:inline-flex"
              disabled={quantity === 0}
              onClick={() => setIsOpen(true)}
              size="sm"
              variant="outline"
            >
              {formatItemQuantity(quantity, item.quantityUnit)}
              <Pencil className="size-3" />
            </Button>
          </>
        )}
      </div>
      {quantity > 0 && item.available && (
        <QuantityDialog
          isOpen={isOpen}
          item={item}
          onRemove={removeQuantity}
          onUpdate={updateQuantity}
          quantity={quantity}
          setIsOpen={setIsOpen}
        />
      )}
    </>
  )
}

function UnavailableBadge({ isPending }: { isPending: boolean }) {
  const t = useTranslations("features.items.ItemCard")
  return (
    <Badge className="grow self-stretch rounded-lg" size="md" variant="outline">
      {isPending ? (
        <Loader2 className="size-5 animate-spin" />
      ) : (
        <Text className="text-sm leading-none" tone="muted">
          {t("unavailable")}
        </Text>
      )}
    </Badge>
  )
}

type AddToCartButtonProps = { role: TenantMemberRole } & CartQuantityControlsProps

function AddToCartButton({ cart, item, quantity, role }: AddToCartButtonProps) {
  const t = useTranslations("features.items.ItemCard")
  const router = useTenantRouter()
  const { max, min, step } = getItemQuantityConstraints(item)

  async function handleClick() {
    if (role !== TenantMemberRole.CUSTOMER) {
      toast(t("addToCartAdminBlocked"))
      return
    }
    if (!cart) {
      const confirmed = await dialog.confirm({
        description: t("loginRequiredDescription"),
        title: t("loginRequiredTitle"),
        titleCancel: t("loginRequiredCancel"),
        titleConfirm: t("loginRequiredConfirm"),
      })
      if (confirmed) {
        router.push(TENANT_ROUTES.ACCESS)
      }
      return
    }
    cart.addItem(item.id, quantity === 0 ? min : step, item.quantityUnit)
  }

  return (
    <Button
      className="rounded-full"
      disabled={quantity + step > max + 1e-9}
      onClick={handleClick}
      size="icon"
    >
      <Plus />
    </Button>
  )
}

type ItemCardProps = {
  className?: string
  href?: string
  item: Omit<Item, "createdAt" | "imagePublicId" | "tenantId" | "updatedAt">
  priority?: boolean
  role: TenantMemberRole
  sizes?: string
  uploadedImage?: File
}

function ItemCardFooter({ className, item, role }: ItemCardProps) {
  const cart = useCartProviderOptional()
  const quantity = cart?.items.find((i) => i.itemId === item.id)?.quantity ?? 0
  const isPending = !!cart?.pendingItemIds.has(item.id)
  const slotProps = { cart, isPending, item, quantity }
  return (
    <CardFooter className={cn("justify-between gap-1.5 p-1.5 lg:p-2", className)}>
      <CartQuantityControls {...slotProps} />
      {item.available ? (
        <AddToCartButton {...slotProps} role={role} />
      ) : (
        <UnavailableBadge isPending={isPending} />
      )}
    </CardFooter>
  )
}

function ItemCard(props: ItemCardProps) {
  const { href = "", item, priority, sizes = ITEM_CARD_IMAGE_SIZES.DEFAULT, uploadedImage } = props
  const t = useTranslations("features.items.ItemCard")
  const isLinkable = !!href
  return (
    <Card className="relative w-full gap-0 overflow-hidden p-0">
      <TenantLink className={cn("contents", { "pointer-events-none": !isLinkable })} href={href}>
        <Image
          alt={item.name}
          classNameContainer={cn(
            "aspect-square w-full overflow-hidden",
            !item.available && "opacity-50"
          )}
          classNamePlaceholder="border-b"
          fetchPriority={priority ? "high" : undefined}
          fill
          imageFile={uploadedImage}
          imageUrl={item.imageUrl}
          loading={priority ? "eager" : undefined}
          sizes={sizes}
        />
        <ItemDiscountBadge discount={item.discount} />
        <CardHeader className="grid-rows-none p-1.5 lg:p-2">
          <CardTitle
            className={cn("text-base underline-offset-2", {
              "hover:underline": isLinkable,
            })}
          >
            {item.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="mt-auto flex flex-col gap-4 p-1.5 lg:gap-5 lg:p-2">
          {item.packagingSize > 1 && (
            <Badge className="flex items-center justify-between self-end" variant="highlighted">
              {t.rich("packagingHint", {
                count: item.packagingSize,
                priced: item.effectivePrice && !item.weightPerPiece ? "yes" : "no",
                unit: (chunks) => <Text as="span">{chunks}</Text>,
                unitPrice: item.effectivePrice ? formatAmount(item.effectivePrice, 2) : "",
              })}
            </Badge>
          )}
          {!!item.weightPerPiece && item.weightPerPiece > 0 && (
            <Badge className="flex items-center justify-between self-end" variant="highlighted">
              {t.rich("weightPerPieceHint", {
                priced: item.effectivePrice ? "yes" : "no",
                unit: (chunks) => <Text as="span">{chunks}</Text>,
                unitPrice: item.effectivePrice ? formatAmount(item.effectivePrice, 2) : "",
                weightPerPiece: formatAmount(item.weightPerPiece, 2),
                wUnit: ITEM_QUANTITY_UNIT_CONFIG[getItemPriceUnit(item)].symbol,
              })}
            </Badge>
          )}
          <ItemPriceTag
            discount={item.discount}
            effectivePrice={item.effectivePrice}
            packagingSize={item.packagingSize}
            price={item.price}
            quantityUnit={item.quantityUnit}
            vat={item.vat}
            weightPerPiece={item.weightPerPiece}
          />
        </CardContent>
      </TenantLink>
      <ItemExciseBadge className="mx-1.5 lg:mx-2" excise={item.excise} />
      <ItemCardFooter {...props} />
    </Card>
  )
}

export { ITEM_CARD_IMAGE_SIZES, ItemCard, ItemCardFooter }
