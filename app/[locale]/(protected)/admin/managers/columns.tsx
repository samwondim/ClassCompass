"use client"

import { useState } from "react"

import { ColumnDef } from "@tanstack/react-table"
import { Manager } from "@/app/models/models"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { MoreHorizontal } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const ManagerActions = ({ managerId }: { managerId: string }) => {
  const pathname = usePathname();
  const locale = pathname?.split("/")[1] || "am";
  const editHref = `/${locale}/admin/managers/${managerId}/edit`;

  return (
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
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const ManagerRowActions = ({ manager }: { manager: Manager }) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const name = [manager.first_name, manager.last_name].filter(Boolean).join(" ") || "ተጠቃሚ";

  return (
    <div className="flex items-center gap-2">
      <ManagerActions managerId={manager.user_id} />
      <Button variant="ghost" className="h-8 px-2 text-destructive" onClick={() => setConfirmOpen(true)}>
        አጥፋ
      </Button>
      <ConfirmDeleteDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        itemName={name}
        description="ተጠቃሚው እና ከእሱ ጋር የተያያዙ መረጃዎች ይሰረዛሉ። ይህ ድርጊት ወደ ኋላ አይመለስም።"
        url={`/api/user/${manager.user_id}`}
      />
    </div>
  );
};

export const columns: ColumnDef<Manager>[] = [
  {
    id: "name",
    header: "ስም",
    cell: ({ row }) => {
      const { first_name, last_name, photo_url } = row.original;
      return (
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            {photo_url && <AvatarImage src={photo_url} alt={first_name || ""} />}
            <AvatarFallback>{(first_name?.[0] || "")}{(last_name?.[0] || "")}</AvatarFallback>
          </Avatar>
          <span>{[first_name, last_name].filter(Boolean).join(" ")}</span>
        </div>
      );
    }
  },
  {
    accessorKey: "phone_number",
    header: "የስልክ ቁጥር",
  },
  {
    id: "actions",
    header: "ተጨማሪ ተግባራት",
    cell: ({ row }) => <ManagerRowActions manager={row.original} />,
  },
];
