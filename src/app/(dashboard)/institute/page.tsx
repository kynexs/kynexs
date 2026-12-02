import { connection } from "next/server";
import { Suspense } from "react";
import {
  getInstituteStats,
  listInstitutes,
} from "@/actions/institute/admin";
import DashboardPageHeader from "@/components/dashboard/page-header";
import DashboardPageShell from "@/components/dashboard/page-shell";
import StatCardsSkeleton from "@/components/dashboard/stat-cards-skeleton";
import DataTableSkeleton from "@/components/data-table/data-table-skeleton";
import { can } from "@/services/auth/permissions";
import { requireStaff } from "@/services/auth/session";
import InstitutesTable from "./features/institutes-table";
import InstituteSummaryCards from "./features/summary-cards";

export default function InstitutePage() {
  return (
    <DashboardPageShell className="space-y-8">
      <DashboardPageHeader
        heading="Institutes"
        description="Create institutes, share referral codes with partners, and track how many individual and squad registrations come through each institute."
      />

      <Suspense
        fallback={<StatCardsSkeleton count={2} className="sm:grid-cols-2" />}
      >
        <SummarySection />
      </Suspense>

      <Suspense fallback={<DataTableSkeleton />}>
        <TableSection />
      </Suspense>
    </DashboardPageShell>
  );
}

async function SummarySection() {
  await connection();
  await requireStaff();
  const stats = await getInstituteStats();
  return <InstituteSummaryCards stats={stats} />;
}

async function TableSection() {
  await connection();
  const session = await requireStaff();
  const institutes = await listInstitutes();
  return (
    <InstitutesTable
      data={institutes}
      canDelete={can(session, "institute:delete")}
    />
  );
}
