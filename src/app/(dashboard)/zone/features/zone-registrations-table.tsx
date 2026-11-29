"use client";

import {
  type PaginationState,
  type SortingState,
  createColumnHelper,
  useTable,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import RegistrationStatusBadge from "@/app/(dashboard)/registration/features/registration-status-badge";
import DateRangeFilter, {
  type DateRangeValue,
  rowInDateRange,
} from "@/components/dashboard/date-range-filter";
import SearchInput from "@/components/dashboard/search-input";
import DataTable, {
  type DataTableInstance,
} from "@/components/data-table/data-table";
import type { DataTableFeatures } from "@/components/data-table/data-table-features";
import { features } from "@/components/data-table/data-table-features";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  RegistrationRow,
  RegistrationStatus,
  RegistrationType,
} from "@/types/registration";

type TypeFilter = "ALL" | RegistrationType;
type StatusFilter = "ALL" | RegistrationStatus;

const columnHelper = createColumnHelper<DataTableFeatures, RegistrationRow>();

const zoneColumns = columnHelper.columns([
  columnHelper.accessor("id", {
    id: "id",
    header: "Registration ID",
    cell: ({ getValue }) => (
      <span className="font-mono text-xs">{getValue().slice(0, 8)}…</span>
    ),
  }),
  columnHelper.accessor("contactName", {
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
  }),
  columnHelper.accessor("type", {
    id: "type",
    header: "Registration Type",
    cell: ({ getValue }) =>
      getValue() === "INDIVIDUAL" ? "Individual" : "Squad",
  }),
  columnHelper.accessor("status", {
    id: "status",
    header: "Registration Status",
    cell: ({ getValue }) => <RegistrationStatusBadge status={getValue()} />,
  }),
]);

export default function ZoneRegistrationsTable({
  data,
}: {
  data: RegistrationRow[];
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [dateRange, setDateRange] = useState<DateRangeValue>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });

  const rows = useMemo(() => {
    return data.filter((row) => {
      if (typeFilter !== "ALL" && row.type !== typeFilter) return false;
      if (statusFilter !== "ALL" && row.status !== statusFilter) return false;
      if (!rowInDateRange(row.createdAt, dateRange)) return false;
      return true;
    });
  }, [data, typeFilter, statusFilter, dateRange]);

  const table = useTable({
    features,
    data: rows,
    columns: zoneColumns,
    state: { sorting, globalFilter, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue ?? "")
        .trim()
        .toLowerCase();
      if (!query) return true;
      const original = row.original;
      return (
        original.id.toLowerCase().includes(query) ||
        original.contactName.toLowerCase().includes(query) ||
        original.teamName.toLowerCase().includes(query)
      );
    },
  });

  return (
    <DataTable
      table={table as unknown as DataTableInstance}
      columnCount={4}
      emptyMessage={
        data.length === 0
          ? "No registrations for this zone yet."
          : "No registrations match your filters."
      }
      toolbar={
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <SearchInput
            value={globalFilter}
            onChange={(value) => {
              setGlobalFilter(value);
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
            placeholder="Search by name…"
            aria-label="Search zone registrations"
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <Select
              value={typeFilter}
              onValueChange={(value) => {
                if (
                  value === "ALL" ||
                  value === "INDIVIDUAL" ||
                  value === "SQUAD"
                ) {
                  setTypeFilter(value);
                  setPagination((current) => ({ ...current, pageIndex: 0 }));
                }
              }}
            >
              <SelectTrigger
                className="h-10 w-45 bg-surface-200"
                aria-label="Filter by registration type"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All types</SelectItem>
                <SelectItem value="INDIVIDUAL">Individual</SelectItem>
                <SelectItem value="SQUAD">Squad</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                if (
                  value === "ALL" ||
                  value === "PENDING" ||
                  value === "APPROVED" ||
                  value === "REJECTED"
                ) {
                  setStatusFilter(value);
                  setPagination((current) => ({ ...current, pageIndex: 0 }));
                }
              }}
            >
              <SelectTrigger
                className="h-10 w-45 bg-surface-200"
                aria-label="Filter by registration status"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All statuses</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <DateRangeFilter
              value={dateRange}
              onChange={(next) => {
                setDateRange(next);
                setPagination((current) => ({ ...current, pageIndex: 0 }));
              }}
            />
          </div>
        </div>
      }
    />
  );
}
