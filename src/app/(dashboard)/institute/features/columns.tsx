"use client";

import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import { formatAppDate } from "@/lib/format";
import { instituteTypeLabel } from "@/lib/institute-type";
import type { InstituteRow } from "@/types/institute";
import InstituteRowActions from "./row-actions";

const columnHelper = createColumnHelper<DataTableFeatures, InstituteRow>();

export function instituteColumns(canDelete: boolean) {
  return columnHelper.columns([
    columnHelper.accessor("id", {
      id: "id",
      header: "ID",
      cell: ({ getValue }) => (
        <span className="font-mono text-xs">{getValue().slice(0, 8)}…</span>
      ),
      filterFn: "includesString",
    }),
    columnHelper.accessor("name", {
      id: "name",
      header: "Name",
      cell: ({ getValue }) => (
        <span className="min-w-32 font-medium">{getValue()}</span>
      ),
      filterFn: "includesString",
    }),
    columnHelper.accessor("number", {
      id: "number",
      header: "Number",
      filterFn: "includesString",
    }),
    columnHelper.accessor("location", {
      id: "location",
      header: "Location",
      filterFn: "includesString",
    }),
    columnHelper.accessor("type", {
      id: "type",
      header: "Type",
      cell: ({ getValue }) => instituteTypeLabel(getValue()),
      filterFn: "includesString",
    }),
    columnHelper.accessor("individualCount", {
      id: "individualCount",
      header: "Individual regs",
      cell: ({ getValue }) => (
        <span className="tabular-nums">{getValue()}</span>
      ),
      sortFn: "alphanumeric",
    }),
    columnHelper.accessor("squadCount", {
      id: "squadCount",
      header: "Squad regs",
      cell: ({ getValue }) => (
        <span className="tabular-nums">{getValue()}</span>
      ),
      sortFn: "alphanumeric",
    }),
    columnHelper.accessor("referralCode", {
      id: "referralCode",
      header: "Referral code",
      cell: ({ getValue }) => (
        <span className="font-mono text-xs">{getValue()}</span>
      ),
      filterFn: "includesString",
    }),
    columnHelper.accessor("createdAt", {
      id: "createdAt",
      header: "Created",
      cell: ({ getValue }) => (
        <span className="text-muted-foreground">
          {formatAppDate(getValue())}
        </span>
      ),
      sortFn: "alphanumeric",
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <InstituteRowActions institute={row.original} canDelete={canDelete} />
      ),
    }),
  ]);
}
