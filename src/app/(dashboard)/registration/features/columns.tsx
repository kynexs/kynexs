"use client";

import { createColumnHelper } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import { formatAppDate } from "@/lib/format";
import type { RegistrationRow } from "@/types/registration";
import RegistrationStatusBadge from "./registration-status-badge";
import RegistrationRowActions from "./row-actions";
import SlipThumbnail from "./slip-thumbnail";

const columnHelper = createColumnHelper<DataTableFeatures, RegistrationRow>();

export function createRegistrationColumns(
  canDelete: boolean,
  variant: "full" | "zone" = "full",
) {
  const idColumn = columnHelper.accessor("id", {
    id: "id",
    header: "Registration ID",
    cell: ({ getValue }) => (
      <span className="font-mono text-xs">{getValue().slice(0, 8)}…</span>
    ),
    filterFn: "includesString",
  });

  const nameColumn = columnHelper.accessor("contactName", {
    id: "contactName",
    header: "Registration Name",
    cell: ({ row, getValue }) => {
      const isIndividual = row.original.type === "INDIVIDUAL";
      const teamName = row.original.teamName.trim();
      const showTeam =
        !isIndividual && teamName && teamName !== getValue().trim();
      return (
        <div className="min-w-40">
          <p className="font-medium">{getValue()}</p>
          {showTeam && (
            <p className="text-xs text-muted-foreground">{teamName}</p>
          )}
        </div>
      );
    },
    filterFn: "includesString",
  });

  const typeColumn = columnHelper.accessor("type", {
    id: "type",
    header: "Registration Type",
    cell: ({ getValue }) =>
      getValue() === "INDIVIDUAL" ? "Individual" : "Squad",
  });

  const gameColumn = columnHelper.accessor("game", {
    id: "game",
    header: "Game",
    cell: ({ getValue }) =>
      getValue() === "FREE_FIRE" ? "Free Fire" : "PUBG",
  });

  const statusColumn = columnHelper.accessor("status", {
    id: "status",
    header: "Registration Status",
    cell: ({ getValue }) => <RegistrationStatusBadge status={getValue()} />,
  });

  if (variant === "zone") {
    return columnHelper.columns([
      idColumn,
      nameColumn,
      typeColumn,
      statusColumn,
    ]);
  }

  return columnHelper.columns([
    idColumn,
    nameColumn,
    columnHelper.accessor("contactWhatsapp", {
      id: "contactWhatsapp",
      header: "Phone Number",
    }),
    typeColumn,
    gameColumn,
    statusColumn,
    columnHelper.display({
      id: "slip",
      header: "Payment Slip",
      cell: ({ row }) => <SlipThumbnail receipt={row.original.receipt} />,
    }),
    columnHelper.accessor("createdAt", {
      id: "createdAt",
      header: "Created At",
      cell: ({ getValue }) => (
        <span className="text-sm text-muted-foreground">
          {formatAppDate(getValue())}
        </span>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <RegistrationRowActions
          registration={row.original}
          canDelete={canDelete}
        />
      ),
    }),
  ]);
}
