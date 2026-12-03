import { Link } from "wouter";
import { ArrowRight, Compass, Sparkles, Map, Target, CheckCircle2, Clock, Layers } from "lucide-react";
import { useAuth } from "@/_core/useAuth";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    n: "01",
    icon: Target,
    title: "Find your direction",
    body: "Twelve questions about what you actually enjoy and how you think. You get three career matches, each with the reasoning shown — not a black-box score.",
  },
  {
    n: "02",
    icon: Map,
    title: "Get a real roadmap",
    body: "Pick one direction and get a phase-by-phase plan: foundation, skills, projects, proof, applications. Every milestone is concrete and tickable.",
  },
  {
    n: "03",
    icon: Sparkles,
    title: "Do this week's work",
    body: "Your dashboard turns the next milestone into a handful of actions sized to the hours you actually have — plus courses, hackathons and internships with deadlines.",
  },
];

const PROBLEMS = [
  "Which stream after Class 10?",
  "Which skills are worth learning?",
  "What project would actually impress?",
  "Where do I even find an internship?",
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* ── nav ─────────────────────────────────────────────────────────── */}
      <header className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Compass className="h-[18px] w-[18px]" />
          </span>
          <span className="font-display text-[15px] font-extrabold tracking-tight">Career Compass</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <Button asChild size="sm">
              <Link to="/dashboard">Open dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </header>

      {/* ── hero ────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="cc-grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="text-[12px] font-semibold text-ink-soft">
                  For students who don't know where to start
                </span>
              </div>

              <h1 className="t-page max-w-xl text-[clamp(2.1rem,1.2rem+3vw,3.4rem)]">
                You don't need a plan for the next ten years.
                <span className="text-primary"> You need this week's next step.</span>
              </h1>

              <p className="t-body mt-5 max-w-lg text-ink-soft">
                Courses, hackathons, internships and jobs are scattered across dozens of websites. Career Compass
                asks you a few honest questions, picks a direction with you, and then keeps handing you the next
                concrete thing to do — sized to the hours you actually have.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="h-11 rounded-xl px-6">
                  <Link to={user ? "/dashboard" : "/signup"}>
                    {user ? "Open dashboard" : "Start free — 4 minutes"}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-11 rounded-xl px-6">
                  <Link to="/login">I already have an account</Link>
                </Button>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                {["No cost", "No email spam", "Your data stays yours"].map((t) => (
                  <span key={t} className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* mock dashboard card */}
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-indigo-soft/60 blur-2xl" />
              <div className="cc-card relative overflow-hidden p-5 shadow-[0_24px_60px_-30px_rgba(59,46,126,0.45)]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="t-eyebrow">This week</p>
                    <p className="font-display mt-1 text-[17px] font-extrabold">Skills: Git and GitHub, properly</p>
                  </div>
                  <div className="grid h-11 w-11 place-items-center rounded-full border-[3px] border-accent text-[11px] font-extrabold">
                    38%
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {[
                    { t: "Create your first repo and push a project", m: 45, done: true },
                    { t: "Learn branches, commits and pull requests", m: 60, done: true },
                    { t: "Open one pull request on someone else's repo", m: 90, done: false },
                    { t: "Write a README that explains the problem", m: 30, done: false },
                  ].map((item) => (
                    <div
                      key={item.t}
                      className="flex items-start gap-2.5 rounded-xl border border-border bg-background/60 px-3 py-2.5"
                    >
                      <span
                        className={
                          item.done
                            ? "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-success text-white"
                            : "mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-border"
                        }
                      >
                        {item.done && <CheckCircle2 className="h-3 w-3" />}
                      </span>
                      <span className={item.done ? "text-[13px] text-muted-foreground line-through" : "text-[13px]"}>
                        {item.t}
                      </span>
                      <span className="ml-auto flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {item.m}m
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl bg-amber-soft px-3.5 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8a5a00] dark:text-accent">
                    Nearest deadline
                  </p>
                  <p className="mt-1 text-[13px] font-semibold">Hacktoberfest — 12 days left</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── the problem ─────────────────────────────────────────────────── */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="t-eyebrow mb-3">The actual problem</p>
              <h2 className="t-page text-[clamp(1.6rem,1.1rem+1.6vw,2.2rem)]">
                Nobody tells you what to do on Monday morning.
              </h2>
              <p className="t-body mt-4 text-ink-soft">
                There is no shortage of information. There is a shortage of sequence. A student can find a thousand
                courses and still not know which one to open first — so they open none of them.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {PROBLEMS.map((p) => (
                <div key={p} className="cc-card flex items-start gap-3 p-4">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <p className="text-[14px] font-medium leading-snug">{p}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── three steps ─────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <p className="t-eyebrow mb-3">How it works</p>
          <h2 className="t-page text-[clamp(1.6rem,1.1rem+1.6vw,2.2rem)]">Three steps, then one step a week.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.n} className="cc-card cc-card-hover p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-[26px] font-extrabold text-border">{s.n}</span>
                </div>
                <h3 className="t-section mt-5">{s.title}</h3>
                <p className="t-body mt-2 text-muted-foreground">{s.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── honesty ─────────────────────────────────────────────────────── */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
            <div>
              <p className="t-eyebrow mb-3">What this is, honestly</p>
              <h2 className="t-section text-[1.4rem]">A guidance engine, not a chatbot.</h2>
              <p className="t-body mt-3 text-ink-soft">
                Every recommendation here is computed from your own answers and your own progress, using a scoring
                model you can inspect. There is no language model guessing at your future, and nothing is scraped
                from other sites. That means it is consistent, explainable, and free — and it also means it will
                never invent an opportunity that does not exist.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: Layers, t: "Explainable scoring", d: "See exactly which of your traits drove each match." },
                { icon: Map, t: "Real roadmaps", d: "Five phases, concrete milestones, alternative pathways." },
                { icon: Clock, t: "Deadline countdowns", d: "In-app only — no email, no notifications." },
                { icon: Target, t: "Sized to your week", d: "Plans built around the hours you actually have." },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.t} className="rounded-xl border border-border p-4">
                    <Icon className="h-4 w-4 text-primary" />
                    <p className="mt-2.5 text-[13.5px] font-semibold">{f.t}</p>
                    <p className="t-caption mt-1">{f.d}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-primary px-6 py-12 text-center sm:px-12">
          <div className="cc-grain pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative">
            <h2 className="font-display mx-auto max-w-xl text-[clamp(1.5rem,1.1rem+1.4vw,2.1rem)] font-extrabold leading-tight text-primary-foreground">
              Four minutes now. One clear next step every week after that.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[14.5px] text-primary-foreground/75">
              Free, no card, and you can delete everything by asking. Start with the assessment — it is the only
              part that needs you to be honest.
            </p>
            <Button asChild size="lg" className="mt-7 h-11 rounded-xl bg-accent px-7 text-accent-foreground hover:bg-accent/90">
              <Link to={user ? "/dashboard" : "/signup"}>
                {user ? "Open dashboard" : "Create your account"}
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <p className="t-caption">
            Career Compass · A guidance engine for students in India. Opportunity deadlines are indicative — always
            confirm on the organiser's site. No email is sent by this app.
          </p>
        </div>
      </footer>
    </div>
  );
}
