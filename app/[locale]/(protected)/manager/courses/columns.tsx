'use client';

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, BookOpen as BookIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Course } from "@/app/models/models";
import { usePathname } from "next/navigation";
import Link from "next/link";

const ActionCell = ({ course }: { course: Course }) => {
  const pathname = usePathname();
  const locale = pathname?.split("/")[1] || "am";
  const editHref = `/${locale}/manager/courses/${course.course_id}/edit`;

  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0" aria-label="ተጨማሪ ተግባራት">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>ተጨማሪ ተግባራት</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => navigator.clipboard.writeText(course.course_id)}>
          መለያ ቅዳ
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={editHref}>ትምህርት አስተካክል</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setConfirmOpen(true)} className="text-destructive focus:text-destructive">
          አጥፋ
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <ConfirmDeleteDialog
      open={confirmOpen}
      onOpenChange={setConfirmOpen}
      itemName={course.course_name || "ርዕስ አልባ ትምህርት"}
      description="ትምህርቱ እና የትምህርት እቅዱ ይሰረዛሉ። ይህ ድርጊት ወደ ኋላ አይመለስም።"
      url={`/api/courses/${course.course_id}`}
    />
    </>
  );
};

export const columns: ColumnDef<Course>[] = [
  {
    accessorKey: "course_name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      >
        የትምህርት ዓርዕሥ
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="font-medium flex items-center">
        <BookIcon className="inline h-4 w-4 mr-1 text-primary" />
        {row.getValue("course_name") || <span className="text-muted-foreground italic">ርዕስ አልባ</span>}
      </div>
    ),
  },
  {
    accessorKey: "verse",
    header: "መሪ ጥቅሥ",
    cell: ({ row }) => (
      <div className="italic text-muted-foreground">
        {row.getValue("verse") || "-"}
      </div>
    ),
  },
  {
    accessorKey: "course_description",
    header: "ስለ ትምህርቱ አጭርር ማብራርያ",
    cell: ({ row }) => (
      <div className="max-w-xs truncate" title={row.getValue("course_description")}>
        {row.getValue("course_description")}
      </div>
    ),
  },
  {
    accessorKey: "objectives",
    header: "የትምህርቱ አላማዎች / ተማሪዎች እንዲገነዘቡ ሚፈለጉ ነገሮች ",
    cell: ({ row }) => {
      const objectives = row.original.objectives || [];
      return (
        <div className="flex flex-col gap-1">
          {objectives.length === 0 ? (
            <Badge variant="outline">ምንም አላማ የለም</Badge>
          ) : (
            objectives.map((obj) => (
              <Badge key={obj.id} variant="outline">
                {obj.objective}
              </Badge>
            ))
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "section",
    header: "ክፍል",
    cell: ({ row }) => {
      const section = row.original.section;
      return <div>{section?.section_name || "-"}</div>;
    },
  },
  {
    accessorKey: "created_by_user",
    header: "ትምህርቱን የመዘገበው አካል",
    cell: ({ row }) => {
      const creator = row.original.created_by_user;
      if (!creator) return <div>ያልታወቀ</div>;
      return <div>{`${creator.first_name} ${creator.last_name}`}</div>;
    },
  },
  {
    id: "actions",
    header: "ተጨማሪ ተግባራት",
    cell: ({ row }) => <ActionCell course={row.original} />,
  },
];
