import DateCell from "@/components/shared/cell/DateCell";
import StatusBadgeCell from "@/components/shared/cell/StatusBadgeCell";
import UserInfoCell from "@/components/shared/cell/UserInfoCell";
import { Badge } from "@/components/ui/badge";
import { fmt } from "@/i18n/define";
import { formatCurrency } from "@/lib/format";
import { IDoctor } from "@/types/doctor.types";
import { ColumnDef } from "@tanstack/react-table";
import { Star } from "lucide-react";

type ColumnTexts = Record<"colDoctor" | "colSpecialties" | "noSpecialties" | "colContact" | "notGiven" | "colExperience" | "years" | "colFee" | "colRating" | "colGender" | "colStatus" | "colJoined" | "male" | "female" | "other", string>;

export const buildDoctorColumns = (tx: ColumnTexts): ColumnDef<IDoctor>[] => [
  //id or accessorKey is same as the key in the data object
  {
    id: "name",
    accessorKey: "name",
    header: tx.colDoctor,
    cell: ({ row }) => ( 
        <UserInfoCell
            name={row.original.name}
            email={row.original.email}
            profilePhoto={row.original.profilePhoto}
        />
    ),
  },
  {
    id: "specialties",
    accessorKey: "specialties",
    enableSorting: false,
    header: tx.colSpecialties,
    meta: { card: "wide" },
    cell: ({ row }) => {
        const specialties = row.original.specialties

        if(!specialties || specialties.length === 0) {
            return (
                <span className="text-xs text-muted-foreground">{tx.noSpecialties}</span>
            )
        }


        return (
            <div>
                {
                specialties.map(({specialty}, id) => {
                    const title = specialty.title || "N/A";
                    return (
                        <Badge variant={"secondary"} key={id}>
                            {title}
                        </Badge>
                    )
                })
                }
            </div>
        )
    },
  },
  {
    id: "contactNumber",
    accessorKey: "contactNumber",
    header: tx.colContact,
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="text-sm">{row.original?.contactNumber || tx.notGiven}</span>
      </div>
    ),
  },
  {
    id: "experience",
    accessorKey: "experience",
    header: tx.colExperience,
    cell: ({ row }) => {
      return (
        <span className="text-sm font-medium">
          {fmt(tx.years, { n: row.original.experience ?? 0 })}
        </span>
      );
    },
  },
  {
    id: "appointmentFee",
    accessorKey: "appointmentFee",
    header: tx.colFee,
    cell: ({ row }) => {
      return (
        <span className="text-sm font-semibold text-green-600">
          {formatCurrency(row.original?.appointmentFee)}
        </span>
      );
    },
  },
  {
    id: "averageRating",
    accessorKey: "averageRating",
    header: tx.colRating,
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-medium">
            {row.original.averageRating?.toFixed(1) || "0.0"}
          </span>
        </div>
      );
    },
  },
  {
    id: "gender",
    accessorKey: "gender",
    header: tx.colGender,
    cell: ({ row }) => {
      return (
        <span className="text-sm">
          {{ MALE: tx.male, FEMALE: tx.female, OTHER: tx.other }[row.original.gender] ?? row.original.gender}
        </span>
      );
    },
  },
  {
    id: "status",
    accessorKey: "user.status",
    header: tx.colStatus,
    cell: ({ row }) => {
      return (
        <StatusBadgeCell status={row.original.user.status} />
      );
    },
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: tx.colJoined,
    cell: ({ row }) => {
      return (
        <DateCell date={row.original.createdAt} formatString="MMM dd, yyyy" />
      );
    },
  },
];
