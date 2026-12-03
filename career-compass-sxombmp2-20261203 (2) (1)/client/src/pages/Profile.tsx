import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Save, RefreshCw, ArrowRight } from "lucide-react";
import { trpc } from "@/_core/trpc";
import { useAuth } from "@/_core/useAuth";
import { AppShell, PageHeader, Pill, Skeleton } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const STAGES = [
  { key: "class10", label: "Class 10" },
  { key: "class12", label: "Class 12" },
  { key: "college", label: "In college" },
  { key: "graduate", label: "Graduated" },
];

const INTERESTS = [
  "Building things",
  "Computers & code",
  "Numbers & data",
  "Design & visuals",
  "People & talking",
  "Science & research",
  "Business & money",
  "Writing",
  "Health & medicine",
  "Law & policy",
  "Teaching",
  "Making videos",
];

const HOURS = [3, 6, 10, 15, 20];

export default function Profile() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const profile = trpc.profile.get.useQuery();
  const active = trpc.roadmap.active.useQuery();
  const careers = trpc.catalog.careers.useQuery();
  const update = trpc.profile.update.useMutation({
    onSuccess: () => {
      utils.profile.get.invalidate();
      utils.agent.dashboard.invalidate();
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);
    },
  });

  const [name, setName] = useState("");
  const [stage, setStage] = useState<string | null>(null);
  const [interests, setInterests] = useState<string[]>([]);
  const [hours, setHours] = useState(6);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile.data) {
      setName(profile.data.displayName ?? "");
      setStage(profile.data.stage ?? null);
      setInterests(profile.data.interests ?? []);
      setHours(profile.data.weeklyHours ?? 6);
    }
  }, [profile.data]);

  if (profile.isLoading) {
    return (
      <AppShell>
        <Skeleton className="h-10 w-52" />
        <Skeleton className="mt-6 h-72" />
      </AppShell>
    );
  }

  const currentCareer = active.data?.career;

  return (
    <AppShell>
      <PageHeader
        eyebrow="Profile"
        title="What the plan knows about you."
        description="Everything here feeds directly into your roadmap and weekly plan. Change any of it and the plan changes with it."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="cc-card p-5 sm:p-6">
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 rounded-xl"
                  placeholder="Your first name"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user?.email ?? ""} disabled className="h-11 rounded-xl bg-muted" />
              </div>
            </div>

            <div>
              <Label className="mb-2.5">Where you are</Label>
              <div className="flex flex-wrap gap-1.5">
                {STAGES.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setStage(s.key)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
                      stage === s.key
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-ink-soft hover:border-primary/40",
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-2.5">Interests</Label>
              <div className="flex flex-wrap gap-1.5">
                {INTERESTS.map((i) => {
                  const on = interests.includes(i);
                  return (
                    <button
                      key={i}
                      onClick={() =>
                        setInterests(on ? interests.filter((v) => v !== i) : [...interests, i])
                      }
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                        on
                          ? "border-accent bg-amber-soft text-[#8a5a00] dark:text-accent"
                          : "border-border bg-card text-ink-soft hover:border-accent/50",
                      )}
                    >
                      {i}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label className="mb-2.5">Hours available per week</Label>
              <div className="flex flex-wrap gap-1.5">
                {HOURS.map((h) => (
                  <button
                    key={h}
                    onClick={() => setHours(h)}
                    className={cn(
                      "rounded-xl border px-4 py-2 text-[13px] font-semibold transition-colors",
                      hours === h
                        ? "border-primary bg-indigo-soft text-primary"
                        : "border-border bg-card text-ink-soft hover:border-primary/40",
                    )}
                  >
                    {h}h
                  </button>
                ))}
              </div>
              <p className="t-caption mt-2">Your weekly plan is sized to this. Change it and regenerate the plan.</p>
            </div>

            <div className="flex items-center gap-3 border-t border-border pt-5">
              <Button
                className="h-11 rounded-xl"
                disabled={update.isPending}
                onClick={() =>
                  update.mutate({
                    displayName: name.trim() || null,
                    stage: stage as "class10" | "class12" | "college" | "graduate" | null,
                    interests,
                    weeklyHours: hours,
                  })
                }
              >
                <Save className="mr-1.5 h-4 w-4" />
                {update.isPending ? "Saving…" : "Save changes"}
              </Button>
              {saved && <span className="text-[13px] font-semibold text-success">Saved</span>}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="cc-card p-5">
            <p className="t-eyebrow">Current direction</p>
            <p className="font-display mt-1 text-[15px] font-extrabold leading-tight">
              {currentCareer?.title ?? "None chosen yet"}
            </p>
            {currentCareer ? (
              <>
                <p className="t-caption mt-1">{currentCareer.tagline}</p>
                <Button asChild variant="outline" size="sm" className="mt-3 h-9 w-full rounded-lg text-[12.5px]">
                  <Link to="/roadmap">
                    Open roadmap
                    <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </>
            ) : (
              <Button asChild size="sm" className="mt-3 h-9 w-full rounded-lg text-[12.5px]">
                <Link to="/results">See my results</Link>
              </Button>
            )}
          </div>

          <div className="cc-card p-5">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-primary" />
              <h2 className="t-section text-[1rem]">Change direction</h2>
            </div>
            <p className="t-caption mt-1.5">
              Building a new roadmap replaces the active one. Your old roadmap and its progress are kept, not deleted.
            </p>
            <div className="mt-3 space-y-1.5">
              {(careers.data ?? []).map((c) => (
                <Link
                  key={c.key}
                  to="/explore"
                  className={cn(
                    "flex items-center justify-between rounded-lg px-2.5 py-2 text-[12.5px] transition-colors hover:bg-muted",
                    currentCareer?.key === c.key && "bg-indigo-soft font-semibold text-primary",
                  )}
                >
                  {c.title}
                  {currentCareer?.key === c.key && <Pill tone="indigo">current</Pill>}
                </Link>
              ))}
            </div>
            <Button asChild variant="ghost" size="sm" className="mt-2 w-full justify-between rounded-lg text-[12.5px]">
              <Link to="/explore">
                Explore all careers
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="cc-card p-5">
            <h2 className="t-section text-[1rem]">Assessment</h2>
            <p className="t-caption mt-1.5">
              Retaking replaces your result and can change your matches. Your roadmap stays as it is until you build
              a new one.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-3 h-9 w-full rounded-lg text-[12.5px]">
              <Link to="/assessment">
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Retake the assessment
              </Link>
            </Button>
          </div>

          <div className="cc-card p-5">
            <h2 className="t-section text-[1rem]">Account</h2>
            <p className="t-caption mt-1.5">
              Logging out ends your session on this device. Your data stays in your account.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 h-9 w-full rounded-lg text-[12.5px]"
              onClick={async () => {
                await logout();
                navigate("/");
              }}
            >
              Log out
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
