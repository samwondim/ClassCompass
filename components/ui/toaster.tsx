"use client"

import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react"

import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

const toneIcons = {
  success: <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-chart-2" aria-hidden="true" />,
  warning: <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />,
  destructive: <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />,
} as const

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        const icon = props.variant && props.variant !== "default" ? toneIcons[props.variant] : null
        return (
          <Toast
            key={id}
            // Radix always renders role="status"; "foreground" makes errors announce assertively.
            type={props.variant === "destructive" ? "foreground" : "background"}
            {...props}
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              {icon}
              <div className="grid gap-1">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && (
                  <ToastDescription>{description}</ToastDescription>
                )}
              </div>
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
