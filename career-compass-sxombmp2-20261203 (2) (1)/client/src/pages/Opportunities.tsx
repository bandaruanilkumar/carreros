import { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, ExternalLink, CalendarClock, Search, Filter } from "lucide-react";
import { trpc } from "@/_core/trpc";
import { AppShell, PageHeader, EmptyState, Pill, Skeleton } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const KINDS = [
  { key: "all", label: "Everything" },
  { key: "course", label: "Courses" },
  { key: "hackathon", label: "Hackathons" },
  { key: "internship", label: "Internships" },
  { key: "scholarship", label: "Scholarships" },
  { key: "project", label: "Projects" },
];

function daysUntil(iso: string | Date | null): number | null {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}

export default function Opportunities() {
  const utils = trpc.useUtils();
  const list = trpc.opportunities.list.useQuery();
  const save = trpc.opportunities.save.useMutation({
    onSuccess: () => {
      utils.opportunities.list.invalidate();
      utils.opportunities.saved.invalidate();
      utils.agent.dashboard.invalidate();
    },
  });
  const unsave = trpc.opportunities.unsave.useMutation({
    onSuccess: () => {
      utils.opportunities.list.invalidate();
      utils.opportunities.saved.invalidate();
      utils.agent.dashboard.invalidate();
    },
  });

  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);

  const savedIds = useMemo(() => new Set(list.data?.savedIds ?? []), [list.data]);

  const filtered = useMemo(() => {
    const all = list.data?.opportunities ?? [];
    const q = query.trim().toLowerCase();
    return all.filter((o) => {
      if (kind !== "all" && o.kind !== kind) return false;
      if (onlySaved && !savedIds.has(o.id)) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.org.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        (o.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [list.data, kind, query, onlySaved, savedIds]);

  if (list.isLoading) {
    return (
      <AppShell>
        <Skeleton className="h-10 w-64" />
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Opportunities"
        title="Real programmes, with real deadlines."
        description="A curated catalog of well-known courses, hackathons, internships and scholarships — not a live feed. Deadlines are indicative, so always confirm on the organiser's site before you rely on one."
      />

      {/* filters */}
      <div className="mb-5 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {KINDS.map((k) => (
            <button
              key={k.key}
              onClick={() => setKind(k.key)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
                kind === k.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-ink-soft hover:border-primary/40",
              )}
            >
              {k.label}
            </button>
          ))}
          <button
            onClick={() => setOnlySaved((v) => !v)}
            className={cn(
              "ml-auto flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
              onlySaved
                ? "border-accent bg-amber-soft text-[#8a5a00] dark:text-accent"
                : "border-border bg-card text-ink-soft hover:border-accent/50",
            )}
          >
            <BookmarkCheck className="h-3.5 w-3.5" />
            Saved only
          </button>
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, organisation or tag…"
            className="h-10 rounded-xl pl-9"
          />
        </div>
      </div>

      <p className="t-caption mb-3">
        {filtered.length} {filtered.length === 1 ? "opportunity" : "opportunities"}
        {kind !== "all" && ` in ${KINDS.find((k) => k.key === kind)?.label.toLowerCase()}`}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Filter className="h-5 w-5" />}
          title="Nothing matches that filter"
          body={
            onlySaved
              ? "You have not saved anything in this category yet. Turn off 'Saved only' to see the full catalog."
              : "Try a different category, or clear the search box."
          }
          action={
            <Button
              variant="outline"
              className="h-10 rounded-xl"
              onClick={() => {
                setKind("all");
                setQuery("");
                setOnlySaved(false);
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((o) => {
            const isSaved = savedIds.has(o.id);
            const d = daysUntil(o.deadline);
            const urgent = d !== null && d >= 0 && d <= 14;
            return (
              <div key={o.id} className="cc-card cc-card-hover flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Pill tone="indigo">{o.kind}</Pill>
                    {(o.tags ?? []).slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      isSaved ? unsave.mutate({ opportunityId: o.id }) : save.mutate({ opportunityId: o.id })
                    }
                    disabled={save.isPending || unsave.isPending}
                    aria-label={isSaved ? "Remove from saved" : "Save"}
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-colors",
                      isSaved
                        ? "border-accent bg-amber-soft text-[#8a5a00] dark:text-accent"
                        : "border-border text-muted-foreground hover:border-accent/60 hover:text-accent",
                    )}
                  >
                    {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>

                <h2 className="mt-2.5 text-[15px] font-bold leading-snug">{o.title}</h2>
                <p className="t-caption mt-0.5">{o.org}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{o.description}</p>

                <div className="mt-3 rounded-lg bg-muted/50 px-3 py-2">
                  <p className="text-[11.5px] leading-snug text-muted-foreground">
                    <span className="font-semibold text-foreground">Eligibility: </span>
                    {o.eligibility}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <span
                    className={cn(
                      "flex items-center gap-1.5 text-[12px] font-semibold",
                      urgent ? "text-destructive" : "text-muted-foreground",
                    )}
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    {d === null
                      ? "Rolling / self-paced"
                      : d < 0
                        ? "Deadline passed"
                        : d === 0
                          ? "Closes today"
                          : `${d} days left`}
                  </span>
                  <a
                    href={o.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-primary transition-colors hover:bg-indigo-soft"
                  >
                    Visit
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="cc-card mt-6 p-5">
        <p className="t-caption">
          <span className="font-semibold text-foreground">About this catalog: </span>
          these are real, well-known programmes with links to their official pages. Deadlines are indicative and are
          not synced from the organisers — a date shown here may have moved. Nothing in this app sends email, so
          reminders appear only as in-app countdowns.
        </p>
      </div>
    </AppShell>
  );
}
