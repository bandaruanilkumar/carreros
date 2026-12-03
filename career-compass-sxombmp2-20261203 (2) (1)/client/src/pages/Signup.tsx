import { useState, type FormEvent } from "react";
import { Link, Redirect } from "wouter";
import { Compass, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/_core/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Signup() {
  const { signup, user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    setBusy(true);
    try {
      await signup(email, password, name || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  }

  if (user) return <Redirect to="/onboarding" />;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center px-5 py-12 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Compass className="h-[18px] w-[18px]" />
            </span>
            <span className="font-display text-[15px] font-extrabold tracking-tight">Career Compass</span>
          </Link>

          <h1 className="t-page text-[1.9rem]">Start where you are.</h1>
          <p className="t-body mt-2 text-muted-foreground">
            No marks, no resume, no experience needed. Just an honest four minutes.
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Your name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 rounded-xl"
                placeholder="Anil"
                autoComplete="name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 rounded-xl"
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="h-11 rounded-xl"
                placeholder="At least 8 characters"
              />
            </div>
            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-[13px] font-medium text-destructive">{error}</p>
            )}
            <Button type="submit" className="h-11 w-full rounded-xl" disabled={busy}>
              {busy ? "Creating your account…" : "Create account"}
              {!busy && <ArrowRight className="ml-1 h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-5 text-center text-[13.5px] text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <div className="cc-grain absolute inset-0 opacity-20" />
        <div className="relative flex h-full flex-col justify-center px-12">
          <p className="t-eyebrow text-primary-foreground/60">What you get in four minutes</p>
          <ul className="mt-5 space-y-4">
            {[
              "Three career directions, ranked, with the reasoning shown",
              "A five-phase roadmap with concrete milestones",
              "This week's plan, sized to the hours you actually have",
              "Courses, hackathons and internships with deadline countdowns",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span className="text-[14px] leading-snug text-primary-foreground/85">{t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-sm text-[12.5px] text-primary-foreground/55">
            Your answers and progress are visible only to you. No email is sent by this app.
          </p>
        </div>
      </div>
    </div>
  );
}
