// ── The agent: weekly plan generation ────────────────────────────────────────
// Deterministic and explainable. It reads the student's actual state — profile,
// assessment, roadmap progress — and produces this week's concrete actions.
// Every item says WHY it is there.

import { CAREER_BY_KEY, type Career } from "./careers";

export interface PlanItem {
  id: string;
  title: string;
  detail: string;
  why: string;
  minutes: number;
  kind: "milestone" | "learn" | "build" | "apply" | "reflect";
}

export interface WeeklyPlan {
  weekStart: string;
  focus: string;
  headline: string;
  items: PlanItem[];
  totalMinutes: number;
}

export interface PlanInput {
  displayName: string | null;
  stage: string | null;
  weeklyHours: number;
  careerKey: string | null;
  /** Milestones of the active roadmap, in order. */
  milestones: { id: string; title: string; detail: string; phase: string; done: boolean }[];
  /** Titles of opportunities already saved. */
  savedTitles: string[];
  /** ISO date of the most recent assessment, or null. */
  assessedAt: string | null;
}

/** Monday of the week containing `d`, as YYYY-MM-DD. */
export function weekStartOf(d: Date): string {
  const copy = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = copy.getUTCDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day;
  copy.setUTCDate(copy.getUTCDate() + diff);
  return copy.toISOString().slice(0, 10);
}

const PHASE_ACTION: Record<string, { kind: PlanItem["kind"]; verb: string }> = {
  Foundation: { kind: "learn", verb: "Start" },
  Skills: { kind: "learn", verb: "Practise" },
  Projects: { kind: "build", verb: "Build" },
  Proof: { kind: "build", verb: "Publish" },
  Applications: { kind: "apply", verb: "Apply" },
};

export function buildWeeklyPlan(input: PlanInput, now: Date = new Date()): WeeklyPlan {
  const weekStart = weekStartOf(now);
  const career: Career | undefined = input.careerKey ? CAREER_BY_KEY[input.careerKey] : undefined;
  const hours = Math.max(1, Math.min(40, input.weeklyHours || 6));
  const budget = hours * 60;

  const items: PlanItem[] = [];
  const push = (item: Omit<PlanItem, "id">) => {
    items.push({ ...item, id: `i${items.length + 1}` });
  };

  // ── No assessment yet: the whole week is about getting one. ────────────────
  if (!input.assessedAt) {
    push({
      title: "Take the 12-question interest assessment",
      detail:
        "Twelve questions, about four minutes. It is the only way this plan can be about you rather than about careers in general.",
      why: "Nothing here can be personalised until we know what you actually enjoy.",
      minutes: 10,
      kind: "reflect",
    });
    push({
      title: "Write down three jobs you have ever thought 'that looks interesting'",
      detail:
        "No filtering, no research. Just the three that came to mind, and one sentence on why each one appealed.",
      why: "Your instinctive answers are a useful cross-check on the assessment result.",
      minutes: 15,
      kind: "reflect",
    });
    push({
      title: "Finish your profile",
      detail: "Stage, interests, and how many hours a week you can realistically give. Be honest about the hours — an unrealistic plan is a plan you will abandon.",
      why: "The weekly plan is sized to the hours you say you have.",
      minutes: 5,
      kind: "reflect",
    });
    return {
      weekStart,
      focus: "Get a baseline",
      headline: "This week is about finding out where you are starting from.",
      items,
      totalMinutes: items.reduce((s, i) => s + i.minutes, 0),
    };
  }

  // ── No career chosen yet: pick one. ───────────────────────────────────────
  if (!career) {
    push({
      title: "Choose one career direction from your results",
      detail:
        "Open your results and pick the top match — or the second one if the first genuinely does not appeal. You can change it later; you cannot make progress on three at once.",
      why: "A roadmap needs a destination. Choosing is reversible; drifting is not.",
      minutes: 10,
      kind: "reflect",
    });
    push({
      title: "Read the alternative pathways for that career",
      detail: "Every career has at least two honest routes in. Read them before you commit to the obvious one.",
      why: "Most students assume there is one path and rule themselves out unnecessarily.",
      minutes: 15,
      kind: "learn",
    });
    return {
      weekStart,
      focus: "Pick a direction",
      headline: "You have your results — now commit to one direction for a season.",
      items,
      totalMinutes: items.reduce((s, i) => s + i.minutes, 0),
    };
  }

  // ── Normal case: drive the next unfinished milestone. ─────────────────────
  const next = input.milestones.find((m) => !m.done);
  const doneCount = input.milestones.filter((m) => m.done).length;
  const total = input.milestones.length;
  const phaseAction = next ? PHASE_ACTION[next.phase] ?? { kind: "learn" as const, verb: "Work on" } : null;

  if (next && phaseAction) {
    const milestoneMinutes = Math.round(budget * 0.5);
    push({
      title: `${phaseAction.verb}: ${next.title}`,
      detail: next.detail,
      why: `This is the next unfinished step in your ${next.phase.toLowerCase()} phase — ${doneCount} of ${total} milestones done.`,
      minutes: milestoneMinutes,
      kind: phaseAction.kind,
    });
  } else if (total > 0) {
    push({
      title: "Your roadmap is complete — go get the role",
      detail:
        "Every milestone is ticked. The remaining work is applications and interviews, not more learning. Do not start a new roadmap to avoid applying.",
      why: "Finishing the plan is the point. More preparation past this line is procrastination.",
      minutes: Math.round(budget * 0.4),
      kind: "apply",
    });
  }

  // A second, smaller milestone if there is room in the week.
  const second = input.milestones.filter((m) => !m.done)[1];
  if (second && budget >= 240) {
    push({
      title: `Get a head start: ${second.title}`,
      detail: second.detail,
      why: "You have the hours this week, and starting the next step early makes next week lighter.",
      minutes: Math.round(budget * 0.2),
      kind: "learn",
    });
  }

  // ── A concrete build/apply action tied to the career. ─────────────────────
  const skill = career.skills[0];
  push({
    title: `Spend one focused block on ${skill.toLowerCase()}`,
    detail: `One sitting, no tabs open, no video in the background. ${career.title} hiring tests this more than anything else on your list.`,
    why: `${skill} is the first skill listed for ${career.title} — it is the one that unlocks the rest.`,
    minutes: Math.round(budget * 0.2),
    kind: "learn",
  });

  // ── An opportunity to act on, if they have not saved one yet. ─────────────
  if (input.savedTitles.length === 0) {
    push({
      title: "Save one opportunity from the catalog",
      detail:
        "Open Opportunities, filter to your career, and save the one with the nearest deadline you could actually enter. Saving it puts the countdown on your dashboard.",
      why: "A deadline you can see is the difference between intending to apply and applying.",
      minutes: 10,
      kind: "apply",
    });
  } else {
    push({
      title: `Make progress on "${input.savedTitles[0]}"`,
      detail:
        "One concrete step: register, draft the application, or finish the first module. Not 'look at it again'.",
      why: "You already saved this one — the risk now is that it sits there until the deadline passes.",
      minutes: Math.round(budget * 0.1),
      kind: "apply",
    });
  }

  // ── A reflection prompt, always last. ────────────────────────────────────
  push({
    title: "Write three lines on what you actually did",
    detail:
      "What you finished, what blocked you, what you will do first next week. Three lines, in a notes app, on Sunday evening.",
    why: "Students who track their own progress finish roadmaps. Students who do not, restart them.",
    minutes: 10,
    kind: "reflect",
  });

  const focus = next ? `${next.phase}: ${next.title}` : "Applications and interviews";
  const headline = next
    ? `You're ${doneCount} of ${total} milestones into ${career.title}. This week is about one step, done properly.`
    : `Your ${career.title} roadmap is complete. This week is about getting in front of people.`;

  return {
    weekStart,
    focus,
    headline,
    items,
    totalMinutes: items.reduce((s, i) => s + i.minutes, 0),
  };
}
