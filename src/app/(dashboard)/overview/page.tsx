import WorkInProgress from "@/components/dashboard/work-in-progress";
import { requireStaff } from "@/services/auth/session";

export default async function OverviewPage() {
  await requireStaff();
  return <WorkInProgress />;
}
