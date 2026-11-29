"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { createDashboardUser } from "@/actions/users/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DashboardUserRole } from "@/types/users";

export type ZoneOption = {
  id: string;
  zoneName: string;
  referralCode: string;
};

export default function CreateUserDialog({
  open,
  onOpenChange,
  zones,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zones: ZoneOption[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState<DashboardUserRole>("user");
  const [gamingZoneId, setGamingZoneId] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const result = await createDashboardUser({
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      role,
      gamingZoneId: role === "zone" ? gamingZoneId : undefined,
    });
    setBusy(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(
      role === "zone" ? "Zone account created" : "User created",
    );
    onOpenChange(false);
    setRole("user");
    setGamingZoneId("");
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
          <DialogDescription>
            Zone accounts only see registrations for their assigned gaming
            zone.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required className="bg-surface-200" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              className="bg-surface-200"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              className="bg-surface-200"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select
              value={role}
              onValueChange={(value) => {
                if (value === "admin" || value === "user" || value === "zone") {
                  setRole(value);
                  if (value !== "zone") setGamingZoneId("");
                }
              }}
            >
              <SelectTrigger id="role" className="w-full bg-surface-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="zone">Zone owner</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {role === "zone" && (
            <div className="space-y-2">
              <Label htmlFor="gamingZoneId">Gaming zone</Label>
              <Select
                value={gamingZoneId}
                onValueChange={(value) => {
                  if (value) setGamingZoneId(value);
                }}
              >
                <SelectTrigger
                  id="gamingZoneId"
                  className="w-full bg-surface-200"
                >
                  <SelectValue placeholder="Select a zone" />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((zone) => (
                    <SelectItem key={zone.id} value={zone.id}>
                      {zone.zoneName} · {zone.referralCode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {zones.length === 0 && (
                <p className="text-sm text-status-danger">
                  Create a gaming zone first, then assign an account.
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={busy || (role === "zone" && !gamingZoneId)}
            >
              {busy ? "Creating…" : "Create user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
