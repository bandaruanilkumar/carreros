import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Sparkles, RefreshCw, Check, TrendingUp } from "lucide-react";
import { trpc } from "@/_core/trpc";
import { AppShell, PageHeader, Pill, Skeleton } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CareerMatch } from "@shared/careers";

const TRAIT_LABEL: Record<string, string> = {
  logic: "Analytical thinking",
  creativity: "Creative instinct",
  people: "Working with people",
  build: "Hands-on building",
  structure: "Discipline & follow-through",
  curiosity: "Curiosity",
  impact: "Wanting visible impact",
  risk: "Appetite for risk",
};

export default function Results() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const latest = trpc.assessment.latest.useQuery();
  const startRoadmap = trpc.roadmap.start.useMutation({
    onSuccess: () => {
      utils.roadmap.active.invalidate();
      utils.agent.dashboard.invalidate();
      utils.profile.get.invalidate();
      navigate("/roadmap");
    },
  });
  const [chosen, setChosen] = useState<string | null>(null);

  if (latest.isLoading) {
    return (
      <AppShell>
        <Skeleton className="h-10 w-64" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-72" />
          ))}
        </div>
      </AppShell>
    );
  }

  if (!latest.data) {
    return (
      <AppShell>
        <PageHeader
          eyebrow="Results"
          title="No assessment yet"
          description="Take the twelve-question assessment and your three career matches will appear here."
        />
        <Button asChild className="h-11 rounded-xl">
          <Link to="/assessment">
            Take the assessment
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </AppShell>
    );
  }

  const matches = (latest.data.topMatches as CareerMatch[]) ?? [];
  const traits = (latest.data.traitScores as Record<string, number>) ?? {};
  const topTraits = Object.entries(traits)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Your results"
        title="Three directions that fit how you think."
        description="These are ranked by how closely each career's demands match the traits you showed. The reasoning under each one is the actual calculation — not a summary of it."
        action={
          <Button asChild variant="outline" className="h-10 rounded-xl">
            <Link to="/assessment">
              <RefreshCw className="mr-1.5 h-4 w-4" />
              Retake
            </Link>
          </Button>
        }
      />

      {/* trait profile */}
      <div className="cc-card mb-6 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h2 className="t-section text-[1.05rem]">What your answers showed</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topTraits.map(([key, value]) => (
            <div key={key}>
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] font-medium">{TRAIT_LABEL[key] ?? key}</span>
                <span className="font-display text-[13px] font-extrabold text-primary">{value}</span>
              </div>
              <div className="cc-bar mt-1.5">
                <span style={{ width: `${value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* matches */}
      <div className="grid gap-4 lg:grid-cols-3">
        {matches.map((m, i) => {
          const isChosen = chosen === m.careerKey;
          return (
            <div
              key={m.careerKey}
              className={cn(
                "cc-card flex flex-col p-5 transition-all",
                i === 0 && "ring-2 ring-accent/60",
                isChosen && "ring-2 ring-primary",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Pill tone={i === 0 ? "amber" : "muted"}>{i === 0 ? "Best fit" : `Match ${i + 1}`}</Pill>
                  <h3 className="t-section mt-2.5 text-[1.15rem] leading-tight">{m.title}</h3>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-display text-[26px] font-extrabold leading-none text-primary">{m.score}</div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">fit</div>
                </div>
              </div>

              <p className="t-caption mt-2">{m.tagline}</p>

              <div className="mt-4 border-t border-border pt-4">
                <p className="t-eyebrow mb-2.5">Why this fits you</p>
                <ul className="space-y-2.5">
                  {m.reasons.map((r) => (
                    <li key={r.trait} className="flex gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                      <span className="text-[12.5px] leading-relaxed text-ink-soft">{r.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto pt-5">
                <Button
                  className="h-10 w-full rounded-xl"
                  variant={i === 0 ? "default" : "outline"}
                  disabled={startRoadmap.isPending}
                  onClick={() => {
                    setChosen(m.careerKey);
                    startRoadmap.mutate({ careerKey: m.careerKey });
                  }}
                >
                  {startRoadmap.isPending && isChosen ? "Building roadmap…" : "Build this roadmap"}
                  {!(startRoadmap.isPending && isChosen) && <ArrowRight className="ml-1 h-4 w-4" />}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="cc-card mt-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
        <Sparkles className="h-5 w-5 shrink-0 text-accent" />
        <p className="t-body text-ink-soft">
          <span className="font-semibold text-foreground">Not sure?</span> Pick the one you would be least bored by in
          two years, not the one with the highest number. You can switch direction at any time from your profile —
          your progress on the old roadmap is kept.
        </p>
      </div>
    </AppShell>
  );
}
