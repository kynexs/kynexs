import "server-only";

import { prisma } from "@/services/prisma";
import { getObjectSignedUrl } from "@/services/s3";
import type { RegistrationRow, RegistrationStats } from "@/types/registration";

export async function getRegistrationStats(
  gamingZoneId?: string,
): Promise<RegistrationStats> {
  const zoneWhere = gamingZoneId ? { gamingZoneId } : {};
  const [
    totalRegistrations,
    withSlip,
    totalPlayers,
    squadCount,
    individualCount,
    pubgCount,
    freeFireCount,
  ] = await Promise.all([
    prisma.registration.count({ where: zoneWhere }),
    prisma.receipt.count({
      where: gamingZoneId
        ? { Registration: { gamingZoneId } }
        : undefined,
    }),
    prisma.player.count({
      where: gamingZoneId
        ? { Registration: { gamingZoneId } }
        : undefined,
    }),
    prisma.registration.count({
      where: { ...zoneWhere, type: "SQUAD" },
    }),
    prisma.registration.count({
      where: { ...zoneWhere, type: "INDIVIDUAL" },
    }),
    prisma.registration.count({
      where: { ...zoneWhere, game: "PUBG" },
    }),
    prisma.registration.count({
      where: { ...zoneWhere, game: "FREE_FIRE" },
    }),
  ]);

  return {
    totalRegistrations,
    totalPlayers,
    squadCount,
    individualCount,
    pubgCount,
    freeFireCount,
    withSlip,
    withoutSlip: Math.max(0, totalRegistrations - withSlip),
  };
}

/** Zone owners get public fields only — no phone, email, slip, or roster. */
export async function listZoneRegistrations(
  gamingZoneId: string,
): Promise<RegistrationRow[]> {
  const rows = await prisma.registration.findMany({
    where: { gamingZoneId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      teamName: true,
      contactName: true,
      status: true,
      type: true,
      game: true,
      createdAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    teamName: row.teamName,
    contactName: row.contactName,
    contactWhatsapp: "",
    contactEmail: "",
    contactAge: 0,
    contactArea: "",
    status: row.status,
    type: row.type,
    game: row.game,
    fee: 0,
    referralCodeEntered: null,
    createdAt: row.createdAt.toISOString(),
    players: [],
    receipt: null,
  }));
}

export async function listRegistrations(
  gamingZoneId?: string,
): Promise<RegistrationRow[]> {
  const rows = await prisma.registration.findMany({
    where: gamingZoneId ? { gamingZoneId } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      Player: { orderBy: { slot: "asc" } },
      Receipt: true,
    },
  });

  return Promise.all(
    rows.map(async (row) => {
      let receipt: RegistrationRow["receipt"] = null;
      if (row.Receipt) {
        const fileUrl = await getObjectSignedUrl(row.Receipt.fileKey).catch(
          () => row.Receipt?.fileUrl ?? "",
        );
        receipt = {
          id: row.Receipt.id,
          fileKey: row.Receipt.fileKey,
          fileUrl,
          fileName: row.Receipt.fileName,
          fileType: row.Receipt.fileType,
          fileSize: row.Receipt.fileSize,
        };
      }

      return {
        id: row.id,
        teamName: row.teamName,
        contactName: row.contactName,
        contactWhatsapp: row.contactWhatsapp,
        contactEmail: row.contactEmail,
        contactAge: row.contactAge,
        contactArea: row.contactArea,
        status: row.status,
        type: row.type,
        game: row.game,
        fee: row.fee,
        referralCodeEntered: row.referralCodeEntered,
        createdAt: row.createdAt.toISOString(),
        players: row.Player.map((player) => ({
          id: player.id,
          slot: player.slot,
          isIgl: player.isIgl,
          fullName: player.fullName,
          age: player.age,
          pubgName: player.pubgName,
          whatsapp: player.whatsapp,
          area: player.area,
        })),
        receipt,
      };
    }),
  );
}

export async function getGamingZoneForDashboard(zoneId: string) {
  return prisma.gamingZone.findUnique({
    where: { id: zoneId },
    select: {
      id: true,
      zoneName: true,
      zoneNumber: true,
      zoneLocation: true,
      referralCode: true,
    },
  });
}
