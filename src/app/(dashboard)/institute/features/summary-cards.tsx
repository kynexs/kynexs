import StatCard from "@/components/dashboard/stat-card";
import type { InstituteStats } from "@/types/institute";

export default function InstituteSummaryCards({
  stats,
}: {
  stats: InstituteStats;
}) {
  const top = stats.topInstitute;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <StatCard
        title="Total referred registrations"
        value={stats.referredRegistrations}
        description={
          <p className="text-sm text-muted-foreground">
            Registrations that signed up with an institute referral code
          </p>
        }
      />

      <StatCard
        title="Top institute"
        value={top ? top.name : "—"}
        valueClassName={
          top
            ? "text-2xl sm:text-3xl"
            : "text-2xl text-muted-foreground sm:text-3xl"
        }
        description={
          top ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-mono text-foreground">
                {top.referralCode}
              </span>
              {" · "}
              {top.count} referral{top.count === 1 ? "" : "s"}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              No referred registrations yet. Share referral codes from the table
              below.
            </p>
          )
        }
      />
    </div>
  );
}
