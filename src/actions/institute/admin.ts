import "server-only";

import { instituteTypeLabel } from "@/lib/institute-type";
import { prisma } from "@/services/prisma";
import type {
  InstituteRow,
  InstituteStats,
  InstituteType,
  ReferralPartner,
} from "@/types/institute";

function generateReferralCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let code = "KI";
  for (const byte of bytes) {
    code += alphabet[byte % alphabet.length];
  }
  return code;
}

function countByType(registrations: { type: "INDIVIDUAL" | "SQUAD" }[]) {
  let individualCount = 0;
  let squadCount = 0;
  for (const registration of registrations) {
    if (registration.type === "INDIVIDUAL") individualCount += 1;
    else squadCount += 1;
  }
  return { individualCount, squadCount };
}

export async function getInstituteStats(): Promise<InstituteStats> {
  const [referredRegistrations, institutes] = await Promise.all([
    prisma.registration.count({ where: { instituteId: { not: null } } }),
    prisma.institute.findMany({
      include: { _count: { select: { registrations: true } } },
    }),
  ]);

  const top = institutes
    .slice()
    .sort((a, b) => b._count.registrations - a._count.registrations)[0];

  return {
    referredRegistrations,
    topInstitute:
      top && top._count.registrations > 0
        ? {
            name: top.name,
            referralCode: top.referralCode,
            count: top._count.registrations,
          }
        : null,
  };
}

export async function listInstitutes(): Promise<InstituteRow[]> {
  const rows = await prisma.institute.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      registrations: { select: { type: true } },
    },
  });

  return rows.map((row) => {
    const { individualCount, squadCount } = countByType(row.registrations);
    return {
      id: row.id,
      name: row.name,
      number: row.number,
      location: row.location,
      type: row.type,
      referralCode: row.referralCode,
      individualCount,
      squadCount,
      createdAt: row.createdAt.toISOString(),
    };
  });
}

export async function createInstitute(input: {
  name: string;
  number: string;
  location: string;
  type: InstituteType;
}) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const referralCode = generateReferralCode();
    try {
      return await prisma.institute.create({
        data: {
          id: crypto.randomUUID(),
          name: input.name,
          number: input.number,
          location: input.location,
          type: input.type,
          referralCode,
          updatedAt: new Date(),
        },
      });
    } catch {
      // unique collision — retry
    }
  }
  throw new Error("Could not generate a unique referral code.");
}

export async function updateInstitute(
  id: string,
  input: {
    name: string;
    number: string;
    location: string;
    type: InstituteType;
  },
) {
  return prisma.institute.update({
    where: { id },
    data: {
      name: input.name,
      number: input.number,
      location: input.location,
      type: input.type,
      updatedAt: new Date(),
    },
  });
}

export async function deleteInstitute(id: string) {
  return prisma.institute.delete({ where: { id } });
}

export async function listReferralPartners(): Promise<ReferralPartner[]> {
  const [zones, institutes] = await Promise.all([
    prisma.gamingZone.findMany({
      orderBy: { zoneName: "asc" },
      select: { zoneName: true, referralCode: true },
    }),
    prisma.institute.findMany({
      orderBy: { name: "asc" },
      select: { name: true, type: true, referralCode: true },
    }),
  ]);

  return [
    ...zones.map((zone) => ({
      kind: "zone" as const,
      name: zone.zoneName,
      label: `${zone.zoneName} · Gaming zone`,
      referralCode: zone.referralCode,
    })),
    ...institutes.map((institute) => ({
      kind: "institute" as const,
      name: institute.name,
      label: `${institute.name} · ${instituteTypeLabel(institute.type)}`,
      referralCode: institute.referralCode,
    })),
  ];
}
