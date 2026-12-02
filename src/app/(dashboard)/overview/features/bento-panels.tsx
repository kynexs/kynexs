import Link from "next/link";
import { formatAppDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { OverviewData } from "@/types/overview";

function Panel({
  title,
  href,
  hrefLabel,
  children,
  className,
}: {
  title: string;
  href: string;
  hrefLabel: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-xl border border-border bg-surface-100/80",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h2 className="font-heading text-xs font-semibold tracking-[0.2em] text-lime uppercase">
          {title}
        </h2>
        <Link
          href={href}
          className="text-xs font-medium text-muted-foreground transition-colors hover:text-lime"
        >
          {hrefLabel}
        </Link>
      </header>
      <div className="min-h-0 flex-1 p-2">{children}</div>
    </section>
  );
}

function EmptyRow({ label }: { label: string }) {
  return (
    <p className="px-3 py-6 text-center text-sm text-muted-foreground">
      {label}
    </p>
  );
}

function Row({
  primary,
  secondary,
  meta,
}: {
  primary: string;
  secondary: string;
  meta: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-muted/40">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {primary}
        </p>
        <p className="truncate text-xs text-muted-foreground">{secondary}</p>
      </div>
      <p className="shrink-0 text-xs text-muted-foreground">{meta}</p>
    </div>
  );
}

export default function OverviewBentoPanels({ data }: { data: OverviewData }) {
  return (
    <div className="grid gap-4 lg:grid-cols-6 lg:grid-rows-2">
      <Panel
        title="Latest registrations"
        href="/registration"
        hrefLabel="View all"
        className="lg:col-span-3"
      >
        {data.latestRegistrations.length === 0 ? (
          <EmptyRow label="No registrations yet." />
        ) : (
          data.latestRegistrations.map((row) => (
            <Row
              key={row.id}
              primary={
                row.type === "INDIVIDUAL" ? row.contactName : row.teamName
              }
              secondary={`${row.type === "INDIVIDUAL" ? "Individual" : "Squad"} · ${row.status}`}
              meta={formatAppDate(row.createdAt)}
            />
          ))
        )}
      </Panel>

      <Panel
        title="Messages awaiting reply"
        href="/contacts"
        hrefLabel="Open inbox"
        className="lg:col-span-3"
      >
        {data.unrepliedContacts.length === 0 ? (
          <EmptyRow label="No unreplied messages." />
        ) : (
          data.unrepliedContacts.map((row) => (
            <Row
              key={row.id}
              primary={row.name}
              secondary={`${row.email} · ${row.message.slice(0, 72)}${row.message.length > 72 ? "…" : ""}`}
              meta={formatAppDate(row.createdAt)}
            />
          ))
        )}
      </Panel>

      <Panel
        title="Gaming zone registrations"
        href="/gaming-zones"
        hrefLabel="Zones"
        className="lg:col-span-2"
      >
        {data.zoneRegistrations.length === 0 ? (
          <EmptyRow label="No zone referrals yet." />
        ) : (
          data.zoneRegistrations.map((row) => (
            <Row
              key={row.id}
              primary={
                row.type === "INDIVIDUAL" ? row.contactName : row.teamName
              }
              secondary={row.partnerName ?? "Gaming zone"}
              meta={formatAppDate(row.createdAt)}
            />
          ))
        )}
      </Panel>

      <Panel
        title="Recent users"
        href="/users"
        hrefLabel="Manage"
        className="lg:col-span-2"
      >
        {data.recentUsers.length === 0 ? (
          <EmptyRow label="No users yet." />
        ) : (
          data.recentUsers.map((row) => (
            <Row
              key={row.id}
              primary={row.name}
              secondary={`${row.email} · ${row.role}`}
              meta={formatAppDate(row.createdAt)}
            />
          ))
        )}
      </Panel>

      <Panel
        title="Institute registrations"
        href="/institute"
        hrefLabel="Institutes"
        className="lg:col-span-2"
      >
        {data.instituteRegistrations.length === 0 ? (
          <EmptyRow label="No institute referrals yet." />
        ) : (
          data.instituteRegistrations.map((row) => (
            <Row
              key={row.id}
              primary={
                row.type === "INDIVIDUAL" ? row.contactName : row.teamName
              }
              secondary={row.partnerName ?? "Institute"}
              meta={formatAppDate(row.createdAt)}
            />
          ))
        )}
      </Panel>
    </div>
  );
}
