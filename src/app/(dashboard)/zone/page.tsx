import { connection } from "next/server";
import { Suspense } from "react";
import {
  getGamingZoneForDashboard,
  getRegistrationStats,
  listZoneRegistrations,
} from "@/actions/registration/admin";
import RegistrationSummaryCards from "@/app/(dashboard)/registration/features/summary-cards";
import DashboardPageHeader from "@/components/dashboard/page-header";
import DashboardPageShell from "@/components/dashboard/page-shell";
import StatCardsSkeleton from "@/components/dashboard/stat-cards-skeleton";
import DataTableSkeleton from "@/components/data-table/data-table-skeleton";
import {
  getGamingZoneId,
  requireZone,
} from "@/services/auth/session";
import ZoneRegistrationsTable from "./features/zone-registrations-table";

export default function ZoneDashboardPage() {
  return (
    <DashboardPageShell className="space-y-8">
      <Suspense
        fallback={
          <div className="space-y-8">
            <div className="h-16 animate-pulse rounded-xl bg-muted/40" />
            <StatCardsSkeleton
              count={6}
              className="sm:grid-cols-2 xl:grid-cols-3"
            />
            <DataTableSkeleton />
          </div>
        }
      >
        <ZoneSection />
      </Suspense>
    </DashboardPageShell>
  );
}

async function ZoneSection() {
  await connection();
  const session = await requireZone();
  const zoneId = getGamingZoneId(session);
  if (!zoneId) return null;

  const [zone, stats, registrations] = await Promise.all([
    getGamingZoneForDashboard(zoneId),
    getRegistrationStats(zoneId),
    listZoneRegistrations(zoneId),
  ]);

  if (!zone) {
    return (
      <DashboardPageHeader
        heading="Zone not found"
        description="Your account is not linked to a valid gaming zone. Ask an admin to reassign it."
      />
    );
  }

  return (
    <>
      <DashboardPageHeader
        heading={zone.zoneName}
        description={`Zone ${zone.zoneNumber} · ${zone.zoneLocation}. Referral code ${zone.referralCode}. Only registrations that used this code are listed.`}
      />

      <RegistrationSummaryCards stats={stats} variant="zone" />

      <ZoneRegistrationsTable data={registrations} />
    </>
  );
}
