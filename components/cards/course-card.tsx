"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { BookOpen, MoreHorizontal, Quote, Target } from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Course } from "@/app/models/models"

export function CourseCard({ item: course }: { item: Course }) {
  const pathname = usePathname()
  const locale = pathname?.split("/")[1] || "am"
  const role = pathname?.includes("/admin") ? "admin" : "manager"
  const editHref = `/${locale}/${role}/courses/${course.course_id}/edit`

  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <Card className="mb-3">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-start flex-1">
            <BookOpen className="h-5 w-5 mr-2 mt-0.5 text-primary flex-shrink-0" />
            <div className="font-semibold text-base">
              {course.course_name || <span className="text-muted-foreground italic">ርዕስ አልባ</span>}
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" aria-label="ተጨማሪ ተግባራት">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={editHref}>መረጃ አስተካክል</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setConfirmOpen(true)} className="text-destructive focus:text-destructive">
                አጥፋ
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="space-y-2">
          {course.verse && (
            <div className="flex items-start text-sm">
              <Quote className="h-4 w-4 mr-2 mt-0.5 text-muted-foreground flex-shrink-0" />
              <span className="italic text-muted-foreground">{course.verse}</span>
            </div>
          )}
          {course.course_description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{course.course_description}</p>
          )}
          {course.objectives && course.objectives.length > 0 && (
            <div className="flex items-center text-xs text-muted-foreground">
              <Target className="h-3.5 w-3.5 mr-1" />
              {course.objectives.length} ዓላማ{course.objectives.length !== 1 ? "ዎች" : ""}
            </div>
          )}
        </div>
      </CardContent>
      <ConfirmDeleteDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        itemName={course.course_name || "ርዕስ አልባ ትምህርት"}
        description="ትምህርቱ እና የትምህርት እቅዱ ይሰረዛሉ። ይህ ድርጊት ወደ ኋላ አይመለስም።"
        url={`/api/courses/${course.course_id}`}
      />
    </Card>
  )
}
