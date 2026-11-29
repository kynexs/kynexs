"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/services/auth";
import { assertCan } from "@/services/auth/permissions";
import { getSession } from "@/services/auth/session";
import { prisma } from "@/services/prisma";
import type { DashboardUserRole } from "@/types/users";
import { validateEmail, validateText } from "@/validations/fields";

function isDashboardRole(value: string): value is DashboardUserRole {
  return value === "admin" || value === "user" || value === "zone";
}

export async function createDashboardUser(input: {
  name: string;
  email: string;
  password: string;
  role: DashboardUserRole;
  gamingZoneId?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  const allowed = assertCan(session, "users:manage");
  if (!allowed.ok) return allowed;

  const nameError = validateText(input.name, "Name", 2, 80);
  const emailError = validateEmail(input.email);
  if (nameError) return { ok: false, error: nameError };
  if (emailError) return { ok: false, error: emailError };
  if (!input.password || input.password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  if (!isDashboardRole(input.role)) {
    return { ok: false, error: "Invalid role." };
  }

  let gamingZoneId: string | null = null;
  if (input.role === "zone") {
    const zoneId = input.gamingZoneId?.trim();
    if (!zoneId) {
      return { ok: false, error: "Select a gaming zone for this account." };
    }
    const zone = await prisma.gamingZone.findUnique({
      where: { id: zoneId },
      select: { id: true },
    });
    if (!zone) return { ok: false, error: "Gaming zone not found." };
    gamingZoneId = zone.id;
  }

  try {
    // Better Auth admin API only types admin|user; zone is stored via Prisma.
    const created = await auth.api.createUser({
      body: {
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
        role: input.role === "admin" ? "admin" : "user",
      },
      headers: await headers(),
    });

    await prisma.user.update({
      where: { id: created.user.id },
      data: { role: input.role, gamingZoneId },
    });

    revalidatePath("/users");
    return { ok: true };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not create user.",
    };
  }
}

export async function setDashboardUserRole(input: {
  userId: string;
  role: DashboardUserRole;
  gamingZoneId?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Unauthorized" };
  const allowed = assertCan(session, "users:manage");
  if (!allowed.ok) return allowed;

  if (!input.userId?.trim()) return { ok: false, error: "Invalid user id." };
  if (!isDashboardRole(input.role)) {
    return { ok: false, error: "Invalid role." };
  }

  let gamingZoneId: string | null = null;
  if (input.role === "zone") {
    const zoneId = input.gamingZoneId?.trim();
    if (!zoneId) {
      return { ok: false, error: "Select a gaming zone for this account." };
    }
    const zone = await prisma.gamingZone.findUnique({
      where: { id: zoneId },
      select: { id: true },
    });
    if (!zone) return { ok: false, error: "Gaming zone not found." };
    gamingZoneId = zone.id;
  }

  try {
    if (input.role === "admin" || input.role === "user") {
      await auth.api.setRole({
        body: {
          userId: input.userId,
          role: input.role,
        },
        headers: await headers(),
      });
      await prisma.user.update({
        where: { id: input.userId },
        data: { gamingZoneId: null },
      });
    } else {
      await prisma.user.update({
        where: { id: input.userId },
        data: { role: "zone", gamingZoneId },
      });
    }
    revalidatePath("/users");
    return { ok: true };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not update role.",
    };
  }
}
