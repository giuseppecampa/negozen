"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"

function ModeToggle() {
  const { setTheme } = useTheme()
  return (
    <Button
      className="bg-card"
      onClick={() => setTheme((previous) => (previous === "dark" ? "light" : "dark"))}
      size="icon"
      variant="outline"
    >
      <Sun className="scale-100 rotate-0 transition-all duration-300 dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute scale-0 rotate-90 transition-all duration-300 dark:scale-100 dark:rotate-0" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}

export { ModeToggle }
