import WorkInProgress from "@/components/dashboard/work-in-progress";
import { requireStaff } from "@/services/auth/session";

export default async function TotalMatchesPage() {
  await requireStaff();
  return <WorkInProgress />;
}
