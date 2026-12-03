import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Compass, Check } from "lucide-react";
import { trpc } from "@/_core/trpc";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Assessment() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const questions = trpc.catalog.questions.useQuery();
  const submit = trpc.assessment.submit.useMutation({
    onSuccess: () => {
      utils.assessment.latest.invalidate();
      utils.agent.dashboard.invalidate();
    },
  });

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  const qs = questions.data ?? [];
  const q = qs[index];
  const total = qs.length || 12;
  const answered = answers[index] !== undefined;

  function choose(optionIndex: number) {
    const next = [...answers];
    next[index] = optionIndex;
    setAnswers(next);
    // small delay so the selection is visible before advancing
    if (index < total - 1) {
      window.setTimeout(() => setIndex((i) => Math.min(i + 1, total - 1)), 180);
    }
  }

  async function finish() {
    setBusy(true);
    try {
      await submit.mutateAsync({ answers: answers.slice(0, total) });
      navigate("/results");
    } finally {
      setBusy(false);
    }
  }

  if (questions.isLoading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <p className="text-muted-foreground">Loading questions…</p>
      </div>
    );
  }

  if (!q) {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="cc-card max-w-md p-8 text-center">
          <h1 className="t-section">Questions could not load</h1>
          <p className="t-body mt-2 text-muted-foreground">Please refresh the page and try again.</p>
        </div>
      </div>
    );
  }

  const allAnswered = answers.filter((a) => a !== undefined).length === total;

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 max-w-3xl items-center px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Compass className="h-[18px] w-[18px]" />
          </span>
          <span className="font-display text-[15px] font-extrabold tracking-tight">Career Compass</span>
        </div>
        <span className="ml-auto text-[12.5px] font-medium text-muted-foreground">
          {index + 1} / {total}
        </span>
      </header>

      <div className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
        <div className="mb-8 flex gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Question ${i + 1}`}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                i === index ? "bg-accent" : answers[i] !== undefined ? "bg-primary/50" : "bg-muted",
              )}
            />
          ))}
        </div>

        <p className="t-eyebrow mb-2">Question {index + 1}</p>
        <h1 className="t-page text-[clamp(1.5rem,1.1rem+1.2vw,2rem)]">{q.prompt}</h1>

        <div className="mt-7 space-y-2.5">
          {q.options.map((opt, i) => {
            const on = answers[index] === i;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => choose(i)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all",
                  on
                    ? "border-primary bg-indigo-soft shadow-[0_4px_16px_-8px_rgba(59,46,126,0.4)]"
                    : "border-border bg-card hover:border-primary/40 hover:bg-card",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 text-[10px] font-bold",
                    on ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground",
                  )}
                >
                  {on ? <Check className="h-3 w-3" /> : String.fromCharCode(65 + i)}
                </span>
                <span className="text-[14.5px] leading-snug">{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex items-center gap-3">
          <Button
            variant="outline"
            className="h-11 rounded-xl"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>

          {index < total - 1 ? (
            <Button
              className="h-11 rounded-xl px-6"
              disabled={!answered}
              onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
            >
              Next
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button className="h-11 rounded-xl px-6" disabled={!allAnswered || busy} onClick={finish}>
              {busy ? "Scoring…" : "See my results"}
              {!busy && <ArrowRight className="ml-1 h-4 w-4" />}
            </Button>
          )}

          <span className="ml-auto text-[12.5px] text-muted-foreground">
            {answers.filter((a) => a !== undefined).length} of {total} answered
          </span>
        </div>

        {index === total - 1 && !allAnswered && (
          <p className="mt-4 rounded-lg bg-amber-soft px-3.5 py-2.5 text-[13px] font-medium text-[#8a5a00] dark:text-accent">
            A few questions are still unanswered — tap the progress bar above to jump back to them.
          </p>
        )}
      </div>
    </div>
  );
}
