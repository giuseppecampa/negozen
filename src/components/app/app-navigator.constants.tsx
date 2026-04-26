"use client"

import {
  ChartNoAxesCombined,
  Cog,
  House,
  Lock,
  Search,
  ShoppingBag,
  ShoppingCart,
  Users,
} from "lucide-react"
import React from "react"

import { TENANT_ROUTES } from "@/constants/routes.constants"
import { PersonType } from "@/features/tenants/queries"

type NavigatorLink = {
  classNameLabel?: string
  classNameLink?: string
  icon: React.ReactNode
  label?: string
  route: string
}

const ACCESS_LINK: NavigatorLink = {
  classNameLabel: "block",
  classNameLink: "w-auto px-3",
  icon: <Lock />,
  label: "Accedi",
  route: TENANT_ROUTES.ACCESS,
}

const HOME_LINK: NavigatorLink = {
  icon: <House />,
  label: "Home",
  route: TENANT_ROUTES.ANONYMOUS_HOME,
}

const ITEMS_LINK: NavigatorLink = {
  icon: <Search />,
  label: "Articoli",
  route: TENANT_ROUTES.ANONYMOUS_ITEMS,
}

const CART_LINK: NavigatorLink = {
  icon: <ShoppingCart />,
  label: "Carrello",
  route: TENANT_ROUTES.USER_CART,
}

const ORDERS_LINK: NavigatorLink = {
  icon: <ShoppingBag />,
  label: "Ordini",
  route: TENANT_ROUTES.CUSTOMER_ORDERS,
}

const SETTINGS_LINK: NavigatorLink = {
  icon: <Cog />,
  label: "Impostazioni",
  route: TENANT_ROUTES.USER_SETTINGS,
}

const ADMIN_LINKS = [
  { icon: <Search />, label: "Articoli", route: TENANT_ROUTES.ADMIN_ITEMS },
  { icon: <ShoppingBag />, label: "Ordini", route: TENANT_ROUTES.ADMIN_ORDERS },
  { icon: <Users />, label: "Clienti", route: TENANT_ROUTES.ADMIN_CUSTOMERS },
  { icon: <ChartNoAxesCombined />, label: "Statistiche", route: TENANT_ROUTES.ADMIN_STATISTICS },
]

export const NAVIGATOR_LINKS: Record<PersonType, NavigatorLink[]> = {
  ADMIN: ADMIN_LINKS,
  ANONYMOUS: [HOME_LINK, ITEMS_LINK, ACCESS_LINK],
  CUSTOMER: [HOME_LINK, ITEMS_LINK, CART_LINK, ORDERS_LINK, SETTINGS_LINK],
  OWNER: ADMIN_LINKS,
  USER: [HOME_LINK, ITEMS_LINK, CART_LINK, SETTINGS_LINK],
}
