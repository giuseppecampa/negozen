import { cn } from "@/utils/tailwind.utils"

import styles from "./loader.module.css"

type LoaderProps = {
  backgroundColor?: `bg-${string}`
  className?: string
  type?: "simple" | "pro"
}

function Loader({ backgroundColor = "bg-loader", className, type = "simple" }: LoaderProps) {
  if (type === "simple") {
    return (
      <div className={cn(styles.loaderSimple, "loader relative size-4", className)}>
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
        <span className={backgroundColor} />
      </div>
    )
  }
  return <span className={cn(styles.loaderPro, "loader relative size-4", className)} />
}

export { Loader }
