"use client"

import { X } from "lucide-react"
import { useLocale } from "next-intl"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Text } from "@/components/ui/text"
import { usePathname, useRouter } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { cn } from "@/utils/tailwind.utils"

export default function () {
  const pathname = usePathname()
  const router = useRouter()
  const locale = useLocale()
  return (
    <Drawer direction="left">
      <DrawerTrigger asChild>
        <div className="mx-auto px-4 py-50">
          <Button variant="outline">{"Open Drawer"}</Button>
        </div>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <div className="flex items-center gap-3">
            {routing.locales.map((loc) => (
              <DrawerClose
                className={cn(
                  "w-20 justify-center",
                  buttonVariants({ size: "sm", variant: locale === loc ? "default" : "outline" })
                )}
                key={loc}
                onClick={() => router.replace(pathname, { locale: loc })}
              >
                {loc}
              </DrawerClose>
            ))}
            <DrawerClose
              className={cn("ml-auto", buttonVariants({ size: "icon-lg", variant: "ghost" }))}
            >
              <X />
            </DrawerClose>
          </div>
        </DrawerHeader>
        <DrawerHeader>
          <DrawerTitle>Move Goal</DrawerTitle>
          <DrawerDescription>Set your daily activity goal.</DrawerDescription>
        </DrawerHeader>
        <ScrollArea className="bg-background border-border mx-4 min-h-0 flex-1 rounded-xl border p-3">
          {Array.from({ length: 10 }).map((_, index) => (
            <Text
              className="style-lyra:mb-2 style-lyra:leading-relaxed mb-4 leading-normal"
              key={index}
            >
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
              exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure
              dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
              Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt
              mollit anim id est laborum.
            </Text>
          ))}
        </ScrollArea>
        <DrawerFooter>
          <Button>Submit</Button>
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
