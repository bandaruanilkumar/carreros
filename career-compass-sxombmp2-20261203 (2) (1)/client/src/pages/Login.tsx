import { useState, type FormEvent } from "react";
import { Link, Redirect } from "wouter";
import { Compass, ArrowRight } from "lucide-react";
import { useAuth } from "@/_core/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Login() {
  const { login, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  if (user) return <Redirect to="/dashboard" />;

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

          <h1 className="t-page text-[1.9rem]">Welcome back.</h1>
          <p className="t-body mt-2 text-muted-foreground">
            Your roadmap and this week's plan are exactly where you left them.
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 rounded-xl"
                placeholder="••••••••"
              />
            </div>
            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-[13px] font-medium text-destructive">{error}</p>
            )}
            <Button type="submit" className="h-11 w-full rounded-xl" disabled={busy}>
              {busy ? "Logging in…" : "Log in"}
              {!busy && <ArrowRight className="ml-1 h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-5 text-center text-[13.5px] text-muted-foreground">
            No account?{" "}
            <Link to="/signup" className="font-semibold text-primary underline-offset-4 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <div className="cc-grain absolute inset-0 opacity-20" />
        <div className="relative flex h-full flex-col justify-center px-12">
          <p className="t-eyebrow text-primary-foreground/60">Remember why you started</p>
          <blockquote className="font-display mt-4 max-w-md text-[1.6rem] font-extrabold leading-snug text-primary-foreground">
            "I don't know what career to choose" is not a character flaw. It is a missing sequence.
          </blockquote>
          <p className="mt-5 max-w-sm text-[14px] text-primary-foreground/70">
            Career Compass gives you the sequence: one direction, one roadmap, one week at a time.
          </p>
        </div>
      </div>
    </div>
  );
}
