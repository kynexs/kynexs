"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  createInstituteAction,
  updateInstituteAction,
} from "@/actions/institute/actions";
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
import {
  INSTITUTE_TYPES,
  instituteTypeLabel,
  isInstituteType,
} from "@/lib/institute-type";
import type { InstituteRow, InstituteType } from "@/types/institute";

export default function InstituteFormDialog({
  open,
  onOpenChange,
  institute,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  institute?: InstituteRow | null;
}) {
  const router = useRouter();
  const isEdit = Boolean(institute);
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState<InstituteType | "">("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;
    if (institute) {
      setName(institute.name);
      setNumber(institute.number);
      setLocation(institute.location);
      setType(institute.type);
    } else {
      setName("");
      setNumber("");
      setLocation("");
      setType("");
    }
  }, [open, institute]);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isInstituteType(type)) {
      toast.error("Select an institute type.");
      return;
    }
    startTransition(async () => {
      const payload = {
        name: name.trim(),
        number: number.trim(),
        location: location.trim(),
        type,
      };

      if (isEdit && institute) {
        const result = await updateInstituteAction({
          id: institute.id,
          ...payload,
        });
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success("Institute updated");
      } else {
        const result = await createInstituteAction(payload);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success(
          `Institute created · referral code ${result.referralCode}`,
        );
      }

      onOpenChange(false);
      router.refresh();
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-extrabold uppercase">
            {isEdit ? "Edit institute" : "Add institute"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update institute details. Referral codes are generated once and cannot be changed."
              : "A unique referral code is generated when you save."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="instituteName">Name</Label>
            <Input
              id="instituteName"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={80}
              className="h-11 bg-surface-200"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="instituteNumber">Number</Label>
            <Input
              id="instituteNumber"
              value={number}
              onChange={(event) => setNumber(event.target.value)}
              required
              maxLength={40}
              className="h-11 bg-surface-200"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="instituteLocation">Location</Label>
            <Input
              id="instituteLocation"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              required
              maxLength={120}
              className="h-11 bg-surface-200"
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="instituteType">Type</Label>
            <Select
              value={type || undefined}
              onValueChange={(next) => {
                if (typeof next === "string" && isInstituteType(next)) {
                  setType(next);
                }
              }}
            >
              <SelectTrigger
                id="instituteType"
                className="h-11 w-full bg-surface-200"
              >
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false} sideOffset={6}>
                {INSTITUTE_TYPES.map((option) => (
                  <SelectItem key={option} value={option}>
                    {instituteTypeLabel(option)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isEdit && institute ? (
            <div className="space-y-1 rounded-lg border border-border bg-muted/40 px-3 py-2">
              <p className="text-xs font-medium text-muted-foreground">
                Referral code
              </p>
              <p className="font-mono text-sm">{institute.referralCode}</p>
            </div>
          ) : null}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending
                ? "Saving…"
                : isEdit
                  ? "Save changes"
                  : "Create institute"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
