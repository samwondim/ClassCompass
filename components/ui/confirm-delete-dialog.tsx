"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

/**
 * Modal confirm for irreversible deletes with wider effects (design system:
 * Dialog). Render it as a sibling of the dropdown that opens it and control it
 * with `open` / `onOpenChange`, so the menu closing does not take the dialog
 * with it. Sends `DELETE url`; on success toasts and refreshes the route, on
 * failure toasts and keeps the dialog open.
 */

interface ConfirmDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Name of the item being deleted, shown in the title. */
  itemName: string
  /** Short consequence line. */
  description: string
  /** DELETE endpoint. */
  url: string
  /** Toast shown on success. */
  successMessage?: string
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  itemName,
  description,
  url,
  successMessage = "ተሰርዟል",
}: ConfirmDeleteDialogProps) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)

  const handleConfirm = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (pending) return
    setPending(true)
    try {
      const res = await fetch(url, { method: "DELETE" })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      toast({ variant: "success", title: successMessage })
      onOpenChange(false)
      router.refresh()
    } catch (err) {
      console.error(err)
      toast({
        variant: "destructive",
        title: "መሰረዝ አልተሳካም",
        description: "እባክዎ እንደገና ይሞክሩ።",
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>“{itemName}” ይሰረዝ?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>ይቅር</AlertDialogCancel>
          <Button variant="destructive" onClick={handleConfirm} disabled={pending}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
            አጥፋ
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
