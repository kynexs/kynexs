import { connection } from "next/server";
import { Suspense } from "react";
import { getOverviewData } from "@/actions/overview/admin";
import DashboardPageHeader from "@/components/dashboard/page-header";
import DashboardPageShell from "@/components/dashboard/page-shell";
import StatCardsSkeleton from "@/components/dashboard/stat-cards-skeleton";
import { requireStaff } from "@/services/auth/session";
import OverviewBentoPanels from "./features/bento-panels";
import OverviewSummaryCards from "./features/summary-cards";

export default function OverviewPage() {
  return (
    <DashboardPageShell className="space-y-8">
      <DashboardPageHeader
        heading="Overview"
        description="Ops snapshot for registrations, contacts, users, and partner-sourced signups."
      />

      <Suspense
        fallback={<StatCardsSkeleton count={4} className="xl:grid-cols-4" />}
      >
        <OverviewBody />
      </Suspense>
    </DashboardPageShell>
  );
}

async function OverviewBody() {
  await connection();
  await requireStaff();
  const data = await getOverviewData();

  return (
    <>
      <OverviewSummaryCards stats={data.stats} />
      <OverviewBentoPanels data={data} />
    </>
  );
}
