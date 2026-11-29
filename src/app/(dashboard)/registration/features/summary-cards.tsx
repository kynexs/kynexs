import StatCard from "@/components/dashboard/stat-card";
import type { RegistrationStats } from "@/types/registration";

const allCards = [
  {
    key: "totalRegistrations" as const,
    title: "Total Registrations",
    hint: "All registrations in the system",
  },
  {
    key: "totalPlayers" as const,
    title: "Total Players",
    hint: "Players across all registrations",
  },
  {
    key: "squadCount" as const,
    title: "Squad Registrations",
    hint: "Full squad sign-ups",
  },
  {
    key: "individualCount" as const,
    title: "Individual Registrations",
    hint: "Solo player sign-ups",
  },
  {
    key: "pubgCount" as const,
    title: "PUBG Registrations",
    hint: "Registrations for PUBG",
  },
  {
    key: "freeFireCount" as const,
    title: "Free Fire Registrations",
    hint: "Registrations for Free Fire",
  },
  {
    key: "withSlip" as const,
    title: "Payment Slips",
    hint: "Registrations with a slip",
  },
  {
    key: "withoutSlip" as const,
    title: "Without Payment Slip",
    hint: "Still missing a slip",
  },
];

const zoneCardKeys = new Set([
  "totalRegistrations",
  "totalPlayers",
  "squadCount",
  "individualCount",
  "pubgCount",
  "freeFireCount",
]);

export default function RegistrationSummaryCards({
  stats,
  variant = "full",
}: {
  stats: RegistrationStats;
  variant?: "full" | "zone";
}) {
  const cards =
    variant === "zone"
      ? allCards.filter((card) => zoneCardKeys.has(card.key))
      : allCards;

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
