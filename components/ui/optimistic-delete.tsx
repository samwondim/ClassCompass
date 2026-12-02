"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "@/hooks/use-toast"
import { ToastAction } from "@/components/ui/toast"

/**
 * Optimistic delete with Undo (design system: DataTable / Toast).
 *
 * The row disappears immediately and a toast offers "ቀልብስ" (Undo). The DELETE
 * request is held for UNDO_WINDOW_MS so Undo never has to recreate anything
 * (and the teacher gets no Telegram notice for a delete that was undone). If
 * the page is closed inside that window the request is flushed with
 * `keepalive`. On failure the row comes back and an error toast is shown.
 */

export const UNDO_WINDOW_MS = 5000

interface PendingDelete {
  url: string
  timer: ReturnType<typeof setTimeout>
}

interface RemoveOptions {
  id: string
  url: string
  title: string
  description?: string
}

interface OptimisticDeleteContextValue {
  hiddenIds: ReadonlySet<string>
  remove: (options: RemoveOptions) => void
}

const OptimisticDeleteContext = React.createContext<OptimisticDeleteContextValue | null>(null)

export function OptimisticDeleteProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [hiddenIds, setHiddenIds] = React.useState<ReadonlySet<string>>(new Set())
  const pending = React.useRef(new Map<string, PendingDelete>())

  const setHidden = React.useCallback((id: string, hidden: boolean) => {
    setHiddenIds((prev) => {
      const next = new Set(prev)
      if (hidden) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  // Flush deletes still waiting out the undo window if the page goes away.
  React.useEffect(() => {
    const queue = pending.current
    const flush = () => {
      queue.forEach(({ url, timer }) => {
        clearTimeout(timer)
        fetch(url, { method: "DELETE", keepalive: true }).catch(() => {})
      })
      queue.clear()
    }
    window.addEventListener("pagehide", flush)
    return () => {
      window.removeEventListener("pagehide", flush)
      flush()
    }
  }, [])

  const commit = React.useCallback(
    async (id: string, url: string) => {
      pending.current.delete(id)
      try {
        const res = await fetch(url, { method: "DELETE" })
        if (!res.ok) throw new Error(`DELETE ${url} failed: ${res.status}`)
        router.refresh()
      } catch (error) {
        console.error(error)
        setHidden(id, false)
        toast({
          variant: "destructive",
          title: "ስህተት",
          description: "መሰረዝ አልተቻለም፤ ረድፉ ተመልሷል።",
        })
      }
    },
    [router, setHidden]
  )

  const remove = React.useCallback(
    ({ id, url, title, description }: RemoveOptions) => {
      if (pending.current.has(id)) return
      setHidden(id, true)
      const timer = setTimeout(() => commit(id, url), UNDO_WINDOW_MS)
      pending.current.set(id, { url, timer })

      const undo = () => {
        const entry = pending.current.get(id)
        if (!entry) return
        clearTimeout(entry.timer)
        pending.current.delete(id)
        setHidden(id, false)
      }

      toast({
        variant: "success",
        title,
        description,
        duration: UNDO_WINDOW_MS,
        action: (
          <ToastAction altText="ቀልብስ" onClick={undo}>
            ቀልብስ
          </ToastAction>
        ),
      })
    },
    [commit, setHidden]
  )

  const value = React.useMemo(() => ({ hiddenIds, remove }), [hiddenIds, remove])

  return <OptimisticDeleteContext.Provider value={value}>{children}</OptimisticDeleteContext.Provider>
}

/** Null outside an OptimisticDeleteProvider; callers fall back to a direct delete. */
export function useOptimisticDelete() {
  return React.useContext(OptimisticDeleteContext)
}
