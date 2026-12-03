import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, GraduationCap, Briefcase, TrendingUp, ChevronDown, Compass } from "lucide-react";
import { trpc } from "@/_core/trpc";
import { AppShell, PageHeader, Pill, Skeleton } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Explore() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const careers = trpc.catalog.careers.useQuery();
  const start = trpc.roadmap.start.useMutation({
    onSuccess: () => {
      utils.roadmap.active.invalidate();
      utils.agent.dashboard.invalidate();
      navigate("/roadmap");
    },
  });
  const [open, setOpen] = useState<string | null>(null);

  if (careers.isLoading) {
    return (
      <AppShell>
        <Skeleton className="h-10 w-64" />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </AppShell>
    );
  }

  const list = careers.data ?? [];

  return (
    <AppShell>
      <PageHeader
        eyebrow="Career explorer"
        title="Eight directions, honestly described."
        description="Not a list of every job that exists — the eight directions that most students in India actually end up choosing between, with the real entry routes, the real pay, and the real trade-offs."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => {
          const isOpen = open === c.key;
          return (
            <div key={c.key} className="cc-card flex flex-col overflow-hidden">
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="t-section text-[1.1rem] leading-tight">{c.title}</h2>
                    <p className="t-caption mt-1">{c.tagline}</p>
                  </div>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-soft text-primary">
                    <Compass className="h-4 w-4" />
                  </span>
                </div>

                <p className="t-body mt-3 text-[13.5px] leading-relaxed text-ink-soft">{c.summary}</p>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {c.phases.map((p) => (
                    <span
                      key={p.phase}
                      className="rounded-md bg-muted px-2 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground"
                    >
                      {p.phase}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setOpen(isOpen ? null : c.key)}
                className="flex items-center justify-between border-t border-border px-5 py-3 text-[12.5px] font-semibold text-primary transition-colors hover:bg-muted/50"
              >
                {isOpen ? "Hide the details" : "Entry routes, pay and degrees"}
                <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-border bg-muted/20 px-5 py-4">
                  <div>
                    <p className="t-eyebrow mb-1.5 flex items-center gap-1.5">
                      <GraduationCap className="h-3 w-3" /> Degrees
                    </p>
                    <ul className="space-y-1">
                      {c.degrees.map((d) => (
                        <li key={d} className="flex gap-2 text-[12.5px] leading-snug text-ink-soft">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="t-eyebrow mb-1.5">Streams that lead here</p>
                    <p className="text-[12.5px] leading-snug text-ink-soft">{c.streams.join(" · ")}</p>
                  </div>

                  <div>
                    <p className="t-eyebrow mb-1.5 flex items-center gap-1.5">
                      <Briefcase className="h-3 w-3" /> Alternative pathways
                    </p>
                    <div className="space-y-2">
                      {c.pathways.map((p) => (
                        <div key={p.title} className="rounded-lg border border-border bg-card p-2.5">
                          <p className="text-[12.5px] font-semibold leading-snug">{p.title}</p>
                          <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{p.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-lg border border-border bg-card p-2.5">
                      <p className="t-eyebrow flex items-center gap-1.5">
                        <TrendingUp className="h-3 w-3" /> Pay
                      </p>
                      <p className="mt-1 text-[12px] leading-snug">{c.salary}</p>
                    </div>
                    <div className="rounded-lg border border-border bg-card p-2.5">
                      <p className="t-eyebrow">Demand</p>
                      <p className="mt-1 text-[12px] leading-snug text-muted-foreground">{c.demand}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-auto border-t border-border p-4">
                <Button
                  className="h-10 w-full rounded-xl"
                  variant="outline"
                  disabled={start.isPending}
                  onClick={() => start.mutate({ careerKey: c.key })}
                >
                  {start.isPending && start.variables?.careerKey === c.key ? "Building roadmap…" : "Build this roadmap"}
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="cc-card mt-6 p-5">
        <div className="flex items-start gap-3">
          <Pill tone="amber">Note</Pill>
          <p className="t-body text-[13.5px] text-ink-soft">
            Pay figures are typical Indian entry-level ranges, not promises — they vary enormously by city, company
            and portfolio. Building a roadmap for a career replaces your current one; your progress on the old
            roadmap is kept, not deleted.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
