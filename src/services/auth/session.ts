import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type Session } from "@/services/auth";
import type { AppRole } from "@/types/auth";

export async function getSession(): Promise<Session | null> {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

export function getRole(session: Session): AppRole {
  const role = session.user.role;
  if (role === "admin") return "admin";
  if (role === "zone") return "zone";
  return "user";
}

export function getGamingZoneId(session: Session): string | null {
  const id = session.user.gamingZoneId;
  return typeof id === "string" && id.length > 0 ? id : null;
}

export function homePathFor(session: Session): string {
  return getRole(session) === "zone" ? "/zone" : "/overview";
}

export async function requireAdmin(): Promise<Session> {
  const session = await requireSession();
  if (getRole(session) !== "admin") redirect(homePathFor(session));
  return session;
}

/** Admin or staff user — not zone owners. */
export async function requireStaff(): Promise<Session> {
  const session = await requireSession();
  if (getRole(session) === "zone") redirect("/zone");
  return session;
}

/** Zone owner with an assigned gaming zone. */
export async function requireZone(): Promise<Session> {
  const session = await requireSession();
  if (getRole(session) !== "zone" || !getGamingZoneId(session)) {
    redirect(homePathFor(session));
  }
  return session;
}

export async function adminExists(): Promise<boolean> {
  const { prisma } = await import("@/services/prisma");
  const count = await prisma.user.count({ where: { role: "admin" } });
  return count > 0;
}
