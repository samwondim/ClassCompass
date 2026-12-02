import * as React from "react"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export interface StatCardProps {
  /** Caption label (muted). */
  label: string
  /** The metric. Rendered 28px bold, tabular. */
  value: React.ReactNode
  /** One caption line of context. */
  sub?: string
  icon: LucideIcon
  /** Makes the whole card a link (use when it leads to a filtered list). */
  href?: string
  /** `destructive` only for an actionable problem; otherwise `default`. */
  tone?: "default" | "destructive"
  loading?: boolean
  className?: string
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  href,
  tone = "default",
  loading = false,
  className,
}: StatCardProps) {
  const body = loading ? (
    <div className="space-y-2" aria-busy="true">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-8 w-14" />
      <Skeleton className="h-4 w-24" />
    </div>
  ) : (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      </div>
      <p
        className={cn(
          "mt-1.5 text-[28px] font-bold leading-9 tabular-nums",
          tone === "destructive" ? "text-destructive" : "text-foreground"
        )}
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 truncate text-xs text-muted-foreground">{sub}</p>}
    </>
  )

  const classes = cn("block p-4", href && !loading && "transition-colors hover:bg-muted/50", className)

  if (href && !loading) {
    return (
      <Card>
        <Link
          href={href}
          className={cn(classes, "rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2")}
        >
          {body}
        </Link>
      </Card>
    )
  }
  return <Card className={classes}>{body}</Card>
}

/** 2 columns on phones, up to 4 on wide screens. */
export function StatCardGrid({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("grid grid-cols-2 gap-4 lg:grid-cols-4", className)} {...props} />
}
