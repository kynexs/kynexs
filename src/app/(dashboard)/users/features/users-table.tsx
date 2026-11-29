"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { setDashboardUserRole } from "@/actions/users/actions";
import DateRangeFilter, {
  type DateRangeValue,
  rowInDateRange,
} from "@/components/dashboard/date-range-filter";
import SearchInput from "@/components/dashboard/search-input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatAppDate } from "@/lib/format";
import type { DashboardUserRole, DashboardUserRow } from "@/types/users";
import CreateUserDialog, { type ZoneOption } from "./create-user-dialog";

export default function UsersTable({
  data,
  zones,
}: {
  data: DashboardUserRow[];
  zones: ZoneOption[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeValue>({});
  const [createOpen, setCreateOpen] = useState(false);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((row) => {
      if (!rowInDateRange(row.createdAt, dateRange)) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.role.toLowerCase().includes(q) ||
        (row.gamingZoneName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [data, query, dateRange]);

  async function onRoleChange(
    userId: string,
    role: DashboardUserRole,
    gamingZoneId?: string,
  ) {
    const result = await setDashboardUserRole({
      userId,
      role,
      gamingZoneId,
    });
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Role updated");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search users by name…"
          aria-label="Search users"
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <DateRangeFilter value={dateRange} onChange={setDateRange} />
          <Button type="button" onClick={() => setCreateOpen(true)}>
            Add user
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface-100/60">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Created At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell>
                    <Select
                      value={
                        row.role === "admin" || row.role === "zone"
                          ? row.role
                          : "user"
                      }
                      onValueChange={(value) => {
                        if (value === "admin" || value === "user") {
                          void onRoleChange(row.id, value);
                          return;
                        }
                        if (value === "zone") {
                          const zoneId = row.gamingZoneId ?? zones[0]?.id;
                          if (!zoneId) {
                            toast.error(
                              "Create a gaming zone before assigning zone owner.",
                            );
                            return;
                          }
                          void onRoleChange(row.id, "zone", zoneId);
                        }
                      }}
                    >
                      <SelectTrigger className="h-9 w-36 bg-surface-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="zone">Zone owner</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.role === "zone" ? (
                      <Select
                        value={row.gamingZoneId ?? ""}
                        onValueChange={(value) => {
                          if (value) void onRoleChange(row.id, "zone", value);
                        }}
                      >
                        <SelectTrigger className="h-9 w-44 bg-surface-200">
                          <SelectValue placeholder="Select zone" />
                        </SelectTrigger>
                        <SelectContent>
                          {zones.map((zone) => (
                            <SelectItem key={zone.id} value={zone.id}>
                              {zone.zoneName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatAppDate(row.createdAt)}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-28 text-center text-muted-foreground"
                >
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <CreateUserDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        zones={zones}
      />
    </div>
  );
}
