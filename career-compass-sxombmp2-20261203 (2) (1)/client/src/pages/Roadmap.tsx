import { Link } from "wouter";
import { ArrowRight, Check, Circle, Map as MapIcon, Route, Lightbulb, ExternalLink } from "lucide-react";
import { trpc } from "@/_core/trpc";
import { AppShell, PageHeader, ProgressRing, EmptyState, Pill, Skeleton } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Roadmap() {
  const utils = trpc.useUtils();
  const active = trpc.roadmap.active.useQuery();
  const toggle = trpc.roadmap.toggle.useMutation({
    onSuccess: () => {
      utils.roadmap.active.invalidate();
      utils.agent.dashboard.invalidate();
    },
  });

  if (active.isLoading) {
    return (
      <AppShell>
        <Skeleton className="h-10 w-64" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </AppShell>
    );
  }

  if (!active.data) {
    return (
      <AppShell>
        <PageHeader
          eyebrow="Roadmap"
          title="No roadmap yet"
          description="A roadmap is built from a career direction. Take the assessment, then pick one of your three matches."
        />
        <EmptyState
          icon={<MapIcon className="h-5 w-5" />}
          title="Pick a direction first"
          body="Your roadmap is generated from the career you choose — five phases, concrete milestones, and the alternative pathways into that career."
          action={
            <Button asChild className="h-11 rounded-xl">
              <Link to="/results">
                See my results
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          }
        />
      </AppShell>
    );
  }

  const { roadmap, milestones, career } = active.data;
  const done = milestones.filter((m) => m.done).length;
  const pct = milestones.length ? Math.round((done / milestones.length) * 100) : 0;

  // group by phase, preserving order
  const phases: { phase: string; items: typeof milestones }[] = [];
  for (const m of milestones) {
    const last = phases[phases.length - 1];
    if (last && last.phase === m.phase) last.items.push(m);
    else phases.push({ phase: m.phase, items: [m] });
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Your roadmap"
        title={roadmap.title}
        description={roadmap.summary}
        action={
          <div className="flex items-center gap-3">
            <ProgressRing value={pct} size={64} stroke={6} />
            <div>
              <p className="font-display text-[15px] font-extrabold leading-none">
                {done}/{milestones.length}
              </p>
              <p className="t-caption mt-1">milestones done</p>
            </div>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* ── phases ───────────────────────────────────────────────────── */}
        <div className="space-y-4">
          {phases.map((group, gi) => {
            const groupDone = group.items.filter((m) => m.done).length;
            const complete = groupDone === group.items.length;
            return (
              <div key={group.phase} className="cc-card overflow-hidden">
                <div
                  className={cn(
                    "flex items-center gap-3 border-b border-border px-5 py-3.5",
                    complete ? "bg-success-soft" : "bg-muted/40",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-extrabold",
                      complete ? "bg-success text-white" : "bg-primary text-primary-foreground",
                    )}
                  >
                    {complete ? <Check className="h-3.5 w-3.5" /> : gi + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold leading-tight">{group.phase}</p>
                    <p className="t-caption">
                      {groupDone} of {group.items.length} done
                    </p>
                  </div>
                  {complete && <Pill tone="success">Complete</Pill>}
                </div>

                <ul className="divide-y divide-border">
                  {group.items.map((m) => (
                    <li key={m.id} className="flex gap-3 px-5 py-4">
                      <button
                        onClick={() => toggle.mutate({ milestoneId: m.id, done: !m.done })}
                        disabled={toggle.isPending}
                        className="mt-0.5 shrink-0"
                        aria-label={m.done ? "Mark not done" : "Mark done"}
                      >
                        {m.done ? (
                          <span className="grid h-5 w-5 place-items-center rounded-full bg-success text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        ) : (
                          <Circle className="h-5 w-5 text-border transition-colors hover:text-primary/60" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-[14px] font-semibold leading-snug",
                            m.done && "text-muted-foreground line-through",
                          )}
                        >
                          {m.title}
                        </p>
                        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{m.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* ── side: pathways + facts ───────────────────────────────────── */}
        <div className="space-y-4">
          {career && (
            <>
              <div className="cc-card p-5">
                <div className="flex items-center gap-2">
                  <Route className="h-4 w-4 text-primary" />
                  <h2 className="t-section text-[1rem]">Alternative pathways</h2>
                </div>
                <p className="t-caption mt-1.5">
                  There is more than one way in. Read these before assuming the obvious route is the only one.
                </p>
                <div className="mt-3.5 space-y-3">
                  {career.pathways.map((p) => (
                    <div key={p.title} className="rounded-xl border border-border p-3.5">
                      <p className="text-[13px] font-semibold leading-snug">{p.title}</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{p.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cc-card p-5">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-accent" />
                  <h2 className="t-section text-[1rem]">Skills that matter</h2>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {career.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-border bg-background px-2.5 py-1 text-[11.5px] font-medium text-ink-soft"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-4 space-y-2 border-t border-border pt-3.5">
                  <div>
                    <p className="t-eyebrow">Typical start</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug">{career.salary}</p>
                  </div>
                  <div>
                    <p className="t-eyebrow">Demand</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">{career.demand}</p>
                  </div>
                </div>
              </div>

              <div className="cc-card p-5">
                <h2 className="t-section text-[1rem]">Degrees that lead here</h2>
                <ul className="mt-2.5 space-y-1.5">
                  {career.degrees.map((d) => (
                    <li key={d} className="flex gap-2 text-[12.5px] leading-snug text-ink-soft">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                      {d}
                    </li>
                  ))}
                </ul>
                <Button asChild variant="ghost" size="sm" className="mt-3 w-full justify-between rounded-lg text-[12.5px]">
                  <Link to="/explore">
                    Explore all careers
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
