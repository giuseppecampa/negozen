import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/utils/tailwind.utils"

const buttonVariants = cva(
  "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20! dark:aria-invalid:ring-destructive/40! aria-invalid:border-destructive! inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg sm:rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-aria-busy/fieldset:pointer-events-none",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        bare: "h-6",
        default:
          "h-11 sm:h-9 px-4 has-[>.loader]:px-3 has-[>svg]:px-3 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4",
        icon: "size-11 sm:size-9 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4",
        "icon-2xs": "size-5.5 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg":
          "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5.5 sm:[&_svg:not([class*='size-'])]:size-5",
        "icon-sm":
          "size-11 sm:size-8 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4",
        "icon-xs":
          "size-11 sm:size-7 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 sm:h-10 px-6 has-[>.loader]:px-4 has-[>svg]:px-4 [&_svg:not([class*='size-'])]:size-5.5 sm:[&_svg:not([class*='size-'])]:size-4.5 text-sm sm:text-base",
        sm: "h-11 sm:h-8 gap-1.5 px-4 sm:px-3 has-[>.loader]:px-3 sm:has-[>.loader]:px-2.5 has-[>svg]:px-3 sm:has-[>svg]:px-2.5 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-3.5",
        table:
          "h-6 gap-1.5 px-3 has-[>.loader]:px-2.5 has-[>svg]:px-2.5 [&_svg:not([class*='size-'])]:size-3.5 text-xs",
        xs: "h-11 sm:h-7 gap-1 px-4 sm:px-2.5 has-[>.loader]:px-3 sm:has-[>.loader]:px-2 has-[>svg]:px-3 sm:has-[>svg]:px-2 text-sm sm:text-xs [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3",
      },
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60 text-destructive-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        ghostHighlighted: "hover:text-highlighted",
        hero: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/25 hover:shadow-primary/40 rounded-xl shadow-lg transition-shadow",
        highlighted:
          "bg-highlighted hover:bg-highlighted/90 focus-visible:ring-highlighted/20 dark:focus-visible:ring-highlighted/40 dark:bg-highlighted/60 text-highlighted-foreground",
        input:
          "input-shadow px-3 text-base md:text-sm bg-background hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 border justify-between disabled:input-disabled group-aria-busy/fieldset:bg-background group-aria-busy/fieldset:loading-skeleton group-aria-busy/fieldset:*:opacity-0 backdrop-blur-xl",
        link: "text-foreground underline-offset-4 hover:underline",
        linkHighlighted:
          "text-highlighted underline-offset-4 hover:underline hover:text-highlighted!",
        outline:
          "bg-background hover:bg-accent hover:text-accent-foreground dark:bg-[#181818]/80 dark:border-input dark:hover:bg-input/50 border",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        success:
          "bg-success hover:bg-success/90 focus-visible:ring-success/20 dark:focus-visible:ring-success/40 dark:bg-success/60 text-success-foreground",
        warning:
          "bg-warning hover:bg-warning/90 focus-visible:ring-warning/20 dark:focus-visible:ring-warning/40 text-warning-foreground",
      },
    },
  }
)

function Button({
  asChild = false,
  className,
  size,
  variant,
  ...props
}: {
  asChild?: boolean
} & React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      className={cn(buttonVariants({ className, size, variant }))}
      data-size={size}
      data-slot="button"
      data-variant={variant}
      {...props}
    />
  )
}

export { Button, buttonVariants }
