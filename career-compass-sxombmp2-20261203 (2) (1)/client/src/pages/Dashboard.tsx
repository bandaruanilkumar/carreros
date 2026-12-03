import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Sparkles,
  Clock,
  Target,
  Map as MapIcon,
  CalendarClock,
  RefreshCw,
  CheckCircle2,
  Circle,
  Compass,
  BookOpen,
  Hammer,
  Send,
  PenLine,
  ExternalLink,
} from "lucide-react";
import { trpc } from "@/_core/trpc";
import { AppShell, PageHeader, ProgressRing, EmptyState, Pill, Skeleton } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WeeklyPlan, PlanItem } from "@shared/plan";

const KIND_ICON: Record<PlanItem["kind"], typeof BookOpen> = {
  milestone: Target,
  learn: BookOpen,
  build: Hammer,
  apply: Send,
  reflect: PenLine,
};

const KIND_LABEL: Record<PlanItem["kind"], string> = {
  milestone: "Milestone",
  learn: "Learn",
  build: "Build",
  apply: "Apply",
  reflect: "Reflect",
};

function daysUntil(iso: string | Date | null): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  const now = new Date();
  const ms = d.getTime() - now.getTime();
  return Math.ceil(ms / 86_400_000);
}

export default function Dashboard() {
  const utils = trpc.useUtils();
  const dash = trpc.agent.dashboard.useQuery();
  const planM = trpc.agent.weeklyPlan.useMutation();
  const toggle = trpc.roadmap.toggle.useMutation({
    onSuccess: () => {
      utils.agent.dashboard.invalidate();
      utils.roadmap.active.invalidate();
    },
  });

  const [plan, setPlan] = useState<WeeklyPlan | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  // Generate (or fetch the cached) plan once the dashboard state is in.
  useEffect(() => {
    if (dash.data && !plan && !planM.isPending) {
      planM.mutate({}, { onSuccess: (res) => setPlan(res.plan as WeeklyPlan) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dash.data]);

  const data = dash.data;
  const milestones = data?.milestones ?? [];
  const doneCount = milestones.filter((m) => m.done).length;
  const pct = milestones.length ? Math.round((doneCount / milestones.length) * 100) : 0;
  const nextMilestone = milestones.find((m) => !m.done);

  const planDone = useMemo(
    () => (plan ? plan.items.filter((i) => checked[i.id]).length : 0),
    [plan, checked],
  );

  if (dash.isLoading) {
    return (
      <AppShell>
        <Skeleton className="h-10 w-72" />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </AppShell>
    );
  }

  // ── no assessment yet ────────────────────────────────────────────────────
  if (!data?.assessment) {
    return (
      <AppShell>
        <PageHeader
          eyebrow="Your dashboard"
          title={`Let's find your direction${data?.profile?.displayName ? `, ${data.profile.displayName}` : ""}.`}
          description="Nothing here can be personalised until we know what you actually enjoy. The assessment takes about four minutes."
        />
        <EmptyState
          icon={<Compass className="h-5 w-5" />}
          title="Start with the assessment"
          body="Twelve questions about what you enjoy and how you think. You will get three career directions, each with the reasoning shown — then a roadmap and a weekly plan built from that."
          action={
            <Button asChild className="h-11 rounded-xl">
              <Link to="/assessment">
                Take the assessment
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          }
        />
      </AppShell>
    );
  }

  // ── assessed but no roadmap ──────────────────────────────────────────────
  if (!data.roadmap) {
    return (
      <AppShell>
        <PageHeader
          eyebrow="Your dashboard"
          title="You have your results — now pick a direction."
          description="A roadmap needs a destination. Choose one of your three matches and the weekly plan can start."
        />
        <EmptyState
          icon={<MapIcon className="h-5 w-5" />}
          title="No roadmap yet"
          body="Open your results and build a roadmap for the direction that fits best. You can switch later without losing progress."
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

  const career = data.career;
  const saved = data.saved ?? [];
  const matched = data.matched ?? [];

  return (
    <AppShell>
      <PageHeader
        eyebrow={`Week of ${plan?.weekStart ?? "—"}`}
        title={`${data.profile?.displayName ? data.profile.displayName + ", " : ""}here's your week.`}
        description={plan?.headline ?? "Building this week's plan from your progress…"}
        action={
          <Button
            variant="outline"
            className="h-10 rounded-xl"
            disabled={planM.isPending}
            onClick={() => planM.mutate({ regenerate: true }, { onSuccess: (r) => setPlan(r.plan as WeeklyPlan) })}
          >
            <RefreshCw className={cn("mr-1.5 h-4 w-4", planM.isPending && "animate-spin")} />
            Regenerate
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* ── this week's plan ─────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="cc-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-amber-soft/60 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-accent-foreground">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="t-eyebrow">This week's focus</p>
                  <p className="text-[14px] font-semibold leading-tight">{plan?.focus ?? "…"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft">
                  <Clock className="h-3.5 w-3.5" />
                  {plan ? `${Math.round(plan.totalMinutes / 60)}h ${plan.totalMinutes % 60}m planned` : "…"}
                </span>
                <Pill tone="amber">
                  {planDone}/{plan?.items.length ?? 0} done
                </Pill>
              </div>
            </div>

            <div className="divide-y divide-border">
              {planM.isPending && !plan && (
                <div className="space-y-3 p-5">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              )}

              {plan?.items.map((item) => {
                const Icon = KIND_ICON[item.kind];
                const isDone = !!checked[item.id];
                return (
                  <div key={item.id} className="group flex gap-3.5 px-5 py-4">
                    <button
                      onClick={() => setChecked((c) => ({ ...c, [item.id]: !c[item.id] }))}
                      className="mt-0.5 shrink-0"
                      aria-label={isDone ? "Mark not done" : "Mark done"}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5 text-success" />
                      ) : (
                        <Circle className="h-5 w-5 text-border transition-colors group-hover:text-primary/50" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
                          <Icon className="h-3 w-3" />
                          {KIND_LABEL[item.kind]}
                        </span>
                        <span className="flex items-center gap-1 text-[11.5px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {item.minutes} min
                        </span>
                      </div>
                      <p
                        className={cn(
                          "mt-1.5 text-[14.5px] font-semibold leading-snug",
                          isDone && "text-muted-foreground line-through",
                        )}
                      >
                        {item.title}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{item.detail}</p>
                      <p className="mt-2 flex gap-1.5 text-[12px] leading-relaxed text-muted-foreground">
                        <span className="font-semibold text-primary">Why:</span>
                        {item.why}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-border bg-muted/40 px-5 py-3">
              <p className="t-caption">
                Generated from your profile, assessment and roadmap progress. Same state, same plan — this is a
                deterministic guidance engine, not a language model.
              </p>
            </div>
          </div>
        </div>

        {/* ── right rail ───────────────────────────────────────────────── */}
        <div className="space-y-4">
          {/* progress */}
          <div className="cc-card p-5">
            <div className="flex items-center gap-4">
              <ProgressRing value={pct} label="done" />
              <div className="min-w-0">
                <p className="t-eyebrow">Roadmap progress</p>
                <p className="font-display mt-1 text-[15px] font-extrabold leading-tight">{career?.title}</p>
                <p className="t-caption mt-0.5">
                  {doneCount} of {milestones.length} milestones
                </p>
              </div>
            </div>

            {nextMilestone && (
              <div className="mt-4 rounded-xl border border-border bg-background/60 p-3.5">
                <p className="t-eyebrow">Next up</p>
                <p className="mt-1 text-[13.5px] font-semibold leading-snug">{nextMilestone.title}</p>
                <p className="t-caption mt-1">{nextMilestone.phase} phase</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2.5 h-8 rounded-lg text-[12px]"
                  disabled={toggle.isPending}
                  onClick={() => toggle.mutate({ milestoneId: nextMilestone.id, done: true })}
                >
                  <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                  Mark complete
                </Button>
              </div>
            )}

            <Button asChild variant="ghost" size="sm" className="mt-3 w-full justify-between rounded-lg text-[12.5px]">
              <Link to="/roadmap">
                Open full roadmap
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          {/* deadlines */}
          <div className="cc-card p-5">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-primary" />
              <h2 className="t-section text-[1rem]">Deadlines</h2>
            </div>

            {saved.length === 0 && matched.length === 0 ? (
              <p className="t-caption mt-3">
                Nothing saved yet. Save an opportunity and its countdown appears here.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {(saved.length ? saved : matched).slice(0, 4).map((o) => {
                  const d = daysUntil(o.deadline);
                  return (
                    <li key={o.id} className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                          d !== null && d <= 14 ? "bg-destructive" : "bg-accent",
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold leading-snug">{o.title}</p>
                        <p className="t-caption">
                          {o.org}
                          {d !== null && (
                            <>
                              {" · "}
                              <span className={d <= 14 ? "font-semibold text-destructive" : ""}>
                                {d < 0 ? "deadline passed" : d === 0 ? "closes today" : `${d} days left`}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <Button asChild variant="ghost" size="sm" className="mt-3 w-full justify-between rounded-lg text-[12.5px]">
              <Link to="/opportunities">
                Browse opportunities
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          {/* recent activity */}
          {data.recent.length > 0 && (
            <div className="cc-card p-5">
              <h2 className="t-section text-[1rem]">Recent</h2>
              <ul className="mt-3 space-y-2">
                {data.recent.slice(0, 5).map((a) => (
                  <li key={a.id} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/50" />
                    <span className="text-[12.5px] leading-snug text-ink-soft">{a.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* matched opportunities */}
      {matched.length > 0 && (
        <div className="mt-8">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="t-eyebrow">Matched to {career?.title}</p>
              <h2 className="t-section mt-1">Worth your attention</h2>
            </div>
            <Link to="/opportunities" className="text-[13px] font-semibold text-primary hover:underline">
              See all
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {matched.map((o) => {
              const d = daysUntil(o.deadline);
              return (
                <a
                  key={o.id}
                  href={o.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="cc-card cc-card-hover flex flex-col p-4"
                >
                  <div className="flex items-center justify-between">
                    <Pill tone="indigo">{o.kind}</Pill>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <p className="mt-2.5 text-[13.5px] font-semibold leading-snug">{o.title}</p>
                  <p className="t-caption mt-0.5">{o.org}</p>
                  <p className="mt-auto pt-3 text-[11.5px] font-medium text-muted-foreground">
                    {d === null ? "Rolling" : d < 0 ? "Deadline passed" : `${d} days left`}
                  </p>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </AppShell>
  );
}
