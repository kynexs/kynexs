"use client";

import {
  type ColumnFiltersState,
  type PaginationState,
  type SortingState,
  useTable,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import DateRangeFilter, {
  type DateRangeValue,
  rowInDateRange,
} from "@/components/dashboard/date-range-filter";
import SearchInput from "@/components/dashboard/search-input";
import DataTable, {
  type DataTableInstance,
} from "@/components/data-table/data-table";
import { features } from "@/components/data-table/data-table-features";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  INSTITUTE_TYPES,
  instituteTypeLabel,
  isInstituteType,
} from "@/lib/institute-type";
import type { InstituteRow } from "@/types/institute";
import { instituteColumns } from "./columns";
import InstituteFormDialog from "./institute-form-dialog";

export default function InstitutesTable({
  data,
  canDelete,
}: {
  data: InstituteRow[];
  canDelete: boolean;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeValue>({});
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const columns = useMemo(() => instituteColumns(canDelete), [canDelete]);

  const rows = useMemo(() => {
    return data.filter((row) => {
      if (!rowInDateRange(row.createdAt, dateRange)) return false;
      if (typeFilter !== "all" && row.type !== typeFilter) return false;
      return true;
    });
  }, [data, dateRange, typeFilter]);

  const table = useTable({
    features,
    data: rows,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      pagination,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue ?? "")
        .trim()
        .toLowerCase();
      if (!query) return true;
      const original = row.original;
      return (
        original.name.toLowerCase().includes(query) ||
        original.referralCode.toLowerCase().includes(query) ||
        original.location.toLowerCase().includes(query)
      );
    },
  });

  return (
    <>
      <DataTable
        table={table as unknown as DataTableInstance}
        columnCount={columns.length}
        emptyMessage={
          data.length === 0
            ? "No institutes yet."
            : "No institutes match your filters."
        }
        toolbar={
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <SearchInput
              value={globalFilter}
              onChange={(value) => {
                setGlobalFilter(value);
                setPagination((current) => ({ ...current, pageIndex: 0 }));
              }}
              placeholder="Search institutes by name…"
              aria-label="Search institutes"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <DateRangeFilter
                value={dateRange}
                onChange={(next) => {
                  setDateRange(next);
                  setPagination((current) => ({ ...current, pageIndex: 0 }));
                }}
              />
              <Select
                value={typeFilter}
                onValueChange={(next) => {
                  const value = String(next ?? "all");
                  if (value === "all" || isInstituteType(value)) {
                    setTypeFilter(value);
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }
                }}
              >
                <SelectTrigger
                  className="h-10 w-full bg-surface-200 sm:w-44"
                  aria-label="Filter by type"
                >
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} sideOffset={6}>
                  <SelectItem value="all">All types</SelectItem>
                  {INSTITUTE_TYPES.map((option) => (
                    <SelectItem key={option} value={option}>
                      {instituteTypeLabel(option)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                className="h-10 shrink-0"
                onClick={() => setCreateOpen(true)}
              >
                Add Institute
              </Button>
            </div>
          </div>
        }
      />

      <InstituteFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}
