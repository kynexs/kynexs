import "server-only";

import { todayRangeUtc } from "@/lib/timezone";
import { prisma } from "@/services/prisma";
import type {
  OverviewContactItem,
  OverviewData,
  OverviewRegistrationItem,
  OverviewUserItem,
} from "@/types/overview";

function mapRegistration(row: {
  id: string;
  teamName: string;
  contactName: string;
  type: "INDIVIDUAL" | "SQUAD";
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: Date;
  gamingZone: { zoneName: string } | null;
  institute: { name: string } | null;
}): OverviewRegistrationItem {
  return {
    id: row.id,
    teamName: row.teamName,
    contactName: row.contactName,
    type: row.type,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    partnerName: row.gamingZone?.zoneName ?? row.institute?.name ?? null,
  };
}

export async function getOverviewData(): Promise<OverviewData> {
  const today = todayRangeUtc();

  const [
    allUsers,
    totalRegistrations,
    todayRegistrations,
    todayUnrepliedMessages,
    latestRegistrations,
    unrepliedContacts,
    zoneRegistrations,
    recentUsers,
    instituteRegistrations,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.registration.count(),
    prisma.registration.count({
      where: { createdAt: { gte: today.gte, lte: today.lte } },
    }),
    prisma.contact.count({
      where: {
        status: "UNREPLIED",
        createdAt: { gte: today.gte, lte: today.lte },
      },
    }),
    prisma.registration.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        teamName: true,
        contactName: true,
        type: true,
        status: true,
        createdAt: true,
        gamingZone: { select: { zoneName: true } },
        institute: { select: { name: true } },
      },
    }),
    prisma.contact.findMany({
      where: { status: "UNREPLIED" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        message: true,
        createdAt: true,
      },
    }),
    prisma.registration.findMany({
      where: { gamingZoneId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        teamName: true,
        contactName: true,
        type: true,
        status: true,
        createdAt: true,
        gamingZone: { select: { zoneName: true } },
        institute: { select: { name: true } },
      },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    }),
    prisma.registration.findMany({
      where: { instituteId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        teamName: true,
        contactName: true,
        type: true,
        status: true,
        createdAt: true,
        gamingZone: { select: { zoneName: true } },
        institute: { select: { name: true } },
      },
    }),
  ]);

  return {
    stats: {
      allUsers,
      totalRegistrations,
      todayRegistrations,
      todayUnrepliedMessages,
    },
    latestRegistrations: latestRegistrations.map(mapRegistration),
    unrepliedContacts: unrepliedContacts.map(
      (row): OverviewContactItem => ({
        id: row.id,
        name: row.name,
        email: row.email,
        message: row.message,
        createdAt: row.createdAt.toISOString(),
      }),
    ),
    zoneRegistrations: zoneRegistrations.map(mapRegistration),
    recentUsers: recentUsers.map(
      (row): OverviewUserItem => ({
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role ?? "user",
        createdAt: row.createdAt.toISOString(),
      }),
    ),
    instituteRegistrations: instituteRegistrations.map(mapRegistration),
  };
}
