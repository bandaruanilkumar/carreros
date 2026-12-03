import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, ArrowLeft, Check, Compass } from "lucide-react";
import { trpc } from "@/_core/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const STAGES = [
  { key: "class10", label: "Class 10", hint: "Choosing a stream next" },
  { key: "class12", label: "Class 12", hint: "Entrance exams and degrees" },
  { key: "college", label: "In college", hint: "Skills, projects, internships" },
  { key: "graduate", label: "Graduated", hint: "First job or a change" },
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

const STRENGTHS = [
  "Solving puzzles",
  "Explaining things",
  "Finishing what I start",
  "Coming up with ideas",
  "Staying organised",
  "Working with people",
  "Learning fast",
  "Being patient",
  "Leading a group",
  "Working alone",
];

const HOURS = [3, 6, 10, 15, 20];

export default function Onboarding() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const profile = trpc.profile.get.useQuery();
  const update = trpc.profile.update.useMutation({
    onSuccess: () => utils.profile.get.invalidate(),
  });

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [stage, setStage] = useState<string | null>(null);
  const [interests, setInterests] = useState<string[]>([]);
  const [strengths, setStrengths] = useState<string[]>([]);
  const [hours, setHours] = useState(6);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile.data) {
      setName(profile.data.displayName ?? "");
      setStage(profile.data.stage ?? null);
      setInterests(profile.data.interests ?? []);
      setStrengths(profile.data.strengths ?? []);
      setHours(profile.data.weeklyHours ?? 6);
    }
  }, [profile.data]);

  function toggle(list: string[], setList: (v: string[]) => void, value: string) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  async function finish() {
    setBusy(true);
    try {
      await update.mutateAsync({
        displayName: name.trim() || null,
        stage: stage as "class10" | "class12" | "college" | "graduate" | null,
        interests,
        strengths,
        weeklyHours: hours,
        onboarded: true,
      });
      navigate("/assessment");
    } finally {
      setBusy(false);
    }
  }

  const canNext = step === 0 ? !!stage : step === 1 ? interests.length > 0 : true;

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 max-w-3xl items-center px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Compass className="h-[18px] w-[18px]" />
          </span>
          <span className="font-display text-[15px] font-extrabold tracking-tight">Career Compass</span>
        </div>
        <span className="ml-auto text-[12.5px] font-medium text-muted-foreground">Step {step + 1} of 3</span>
      </header>

      <div className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        {/* progress */}
        <div className="mb-8 flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-accent" : "bg-muted")}
            />
          ))}
        </div>

        {step === 0 && (
          <div>
            <p className="t-eyebrow mb-2">Where are you right now?</p>
            <h1 className="t-page text-[1.9rem]">Let's start with the basics.</h1>
            <p className="t-body mt-2 text-muted-foreground">
              This changes what the advice looks like — a Class 10 student and a final-year student need very
              different next steps.
            </p>

            <div className="mt-7 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">What should we call you?</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 max-w-sm rounded-xl"
                  placeholder="Your first name"
                />
              </div>

              <div>
                <Label className="mb-2.5">Where are you in your studies?</Label>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {STAGES.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setStage(s.key)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                        stage === s.key
                          ? "border-primary bg-indigo-soft"
                          : "border-border bg-card hover:border-primary/40",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2",
                          stage === s.key ? "border-primary bg-primary text-primary-foreground" : "border-border",
                        )}
                      >
                        {stage === s.key && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <span>
                        <span className="block text-[14px] font-semibold">{s.label}</span>
                        <span className="t-caption">{s.hint}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="t-eyebrow mb-2">What pulls you in?</p>
            <h1 className="t-page text-[1.9rem]">Pick anything that sounds like you.</h1>
            <p className="t-body mt-2 text-muted-foreground">
              Choose as many as you like — at least one. There are no wrong answers, and this is not a test.
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {INTERESTS.map((i) => {
                const on = interests.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggle(interests, setInterests, i)}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                      on
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-ink-soft hover:border-primary/40",
                    )}
                  >
                    {i}
                  </button>
                );
              })}
            </div>

            <div className="mt-8">
              <Label className="mb-2.5">And what are you already good at?</Label>
              <div className="flex flex-wrap gap-2">
                {STRENGTHS.map((s) => {
                  const on = strengths.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggle(strengths, setStrengths, s)}
                      className={cn(
                        "rounded-full border px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                        on
                          ? "border-accent bg-amber-soft text-[#8a5a00] dark:text-accent"
                          : "border-border bg-card text-ink-soft hover:border-accent/50",
                      )}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <p className="t-eyebrow mb-2">Be realistic</p>
            <h1 className="t-page text-[1.9rem]">How many hours a week can you give this?</h1>
            <p className="t-body mt-2 text-muted-foreground">
              Not what you wish you had — what you will actually have on a normal week. The plan is sized to this
              number, so an honest small number beats an ambitious one you abandon.
            </p>

            <div className="mt-7 grid gap-2.5 sm:grid-cols-5">
              {HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHours(h)}
                  className={cn(
                    "rounded-xl border p-4 text-center transition-colors",
                    hours === h ? "border-primary bg-indigo-soft" : "border-border bg-card hover:border-primary/40",
                  )}
                >
                  <span className="font-display block text-[22px] font-extrabold">{h}</span>
                  <span className="t-caption">hrs / week</span>
                </button>
              ))}
            </div>

            <div className="cc-card mt-6 p-4">
              <p className="text-[13.5px] leading-relaxed text-ink-soft">
                <span className="font-semibold text-foreground">{hours} hours a week</span> is about{" "}
                {Math.round((hours * 60) / 7)} minutes a day. That is enough to finish a real project in a semester —
                which is more than most students manage.
              </p>
            </div>
          </div>
        )}

        <div className="mt-9 flex items-center gap-3">
          {step > 0 && (
            <Button variant="outline" className="h-11 rounded-xl" onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back
            </Button>
          )}
          {step < 2 ? (
            <Button
              className="h-11 rounded-xl px-6"
              disabled={!canNext}
              onClick={() => setStep((s) => s + 1)}
            >
              Continue
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button className="h-11 rounded-xl px-6" disabled={busy} onClick={finish}>
              {busy ? "Saving…" : "Start the assessment"}
              {!busy && <ArrowRight className="ml-1 h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
