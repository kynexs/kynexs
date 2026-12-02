import "server-only";

import type { Session } from "@/services/auth";
import { getGamingZoneId, getRole } from "@/services/auth/session";
import type { Permission } from "@/types/auth";

const adminOnly: Permission[] = [
  "registration:delete",
  "contact:delete",
  "gaming-zone:delete",
  "institute:delete",
  "users:manage",
];

const staffOnly: Permission[] = [
  "overview:read",
  "matches:read",
  "contact:read",
  "gaming-zone:read",
  "institute:read",
  "registration:read",
  "registration:update-status",
  ...adminOnly,
];

const zoneAllowed: Permission[] = ["zone:read", "registration:read"];

export type { Permission };

export function can(session: Session, permission: Permission): boolean {
  const role = getRole(session);
  if (role === "admin") return true;
  if (role === "zone") {
    if (!getGamingZoneId(session)) return false;
    return zoneAllowed.includes(permission);
  }
  // staff "user"
  return !adminOnly.includes(permission) && staffOnly.includes(permission);
}

export function assertCan(
  session: Session,
  permission: Permission,
): { ok: true } | { ok: false; error: string } {
  if (can(session, permission)) return { ok: true };
  return { ok: false, error: "Forbidden" };
}

/** Prisma `where` fragment so zone owners only see their registrations. */
export function registrationScope(session: Session): { gamingZoneId?: string } {
  if (getRole(session) === "zone") {
    const gamingZoneId = getGamingZoneId(session);
    if (!gamingZoneId) return { gamingZoneId: "__none__" };
    return { gamingZoneId };
  }
  return {};
}
