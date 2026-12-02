import StatCard from "@/components/dashboard/stat-card";
import type { OverviewStats } from "@/types/overview";

const cards: {
  key: keyof OverviewStats;
  title: string;
  hint: string;
}[] = [
  {
    key: "allUsers",
    title: "All users",
    hint: "Accounts in the dashboard",
  },
  {
    key: "totalRegistrations",
    title: "Total registrations",
    hint: "All individual and squad signups",
  },
  {
    key: "todayRegistrations",
    title: "Today's registrations",
    hint: "Created today (Karachi time)",
  },
  {
    key: "todayUnrepliedMessages",
    title: "Today's unreplied messages",
    hint: "New contact messages still awaiting reply",
  },
];

export default function OverviewSummaryCards({
  stats,
}: {
  stats: OverviewStats;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <StatCard
          key={card.key}
          title={card.title}
          value={stats[card.key]}
          description={
            <p className="text-sm text-muted-foreground">{card.hint}</p>
          }
        />
      ))}
    </div>
  );
}
