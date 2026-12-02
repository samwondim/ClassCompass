"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"
import { Schedule } from "@/app/models/models"
import { useOptimisticDelete } from "@/components/ui/optimistic-delete"
import { toast } from "@/hooks/use-toast"

/**
 * Delete handler for a schedule row or card. Inside a PaginatedTable it is
 * optimistic with an Undo toast (a schedule delete is reversible, so no
 * confirm dialog); elsewhere it falls back to confirm + delete + refresh.
 */
export function useScheduleDelete(schedule: Schedule) {
  const optimistic = useOptimisticDelete()
  const router = useRouter()
  const url = `/api/schedules/${schedule.schedule_id}`

  return useCallback(async () => {
    const courseName = schedule.course?.course_name || schedule.course?.course_description || ""

    if (optimistic) {
      optimistic.remove({
        id: schedule.schedule_id,
        url,
        title: "መርሃ ግብር ተሰርዟል",
        description: courseName || undefined,
      })
      return
    }

    if (!confirm("ይህን መርሃ ግብር መሰረዝ ይፈልጋሉ?")) return
    try {
      const res = await fetch(url, { method: "DELETE" })
      if (!res.ok) throw new Error(`DELETE ${url} failed: ${res.status}`)
      toast({ variant: "success", title: "መርሃ ግብር ተሰርዟል", description: courseName || undefined })
      router.refresh()
    } catch (error) {
      console.error(error)
      toast({ variant: "destructive", title: "ስህተት", description: "መሰረዝ አልተቻለም።" })
    }
  }, [optimistic, router, schedule, url])
}
