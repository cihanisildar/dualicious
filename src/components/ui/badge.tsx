import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "border-transparent bg-accent text-white",
    secondary: "border-transparent bg-muted text-foreground",
    destructive: "border-transparent bg-red-600 text-white",
    outline: "text-foreground border-border",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded border px-2.5 py-0.5 text-xs font-medium transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
