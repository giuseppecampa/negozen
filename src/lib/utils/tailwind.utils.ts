import { ClassValue, clsx } from "clsx"
import { Transition } from "framer-motion"
import { twMerge } from "tailwind-merge"

export const noTransition: Transition = { duration: 0 }

export const transition: Transition = { duration: 0.2, ease: "easeInOut" }

export const fastTransition: Transition = { duration: 0.1, ease: "easeInOut" }

export const slowTransition: Transition = { duration: 0.3, ease: "easeInOut" }

export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes))
}
