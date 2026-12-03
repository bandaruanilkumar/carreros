import { describe, expect, it, vi } from "vitest";
import { TRPCError } from "@trpc/server";
import { makeCaller } from "./_core/test-caller";

// Mock the _core leaves routers.ts touches (see ./_core/test-caller.ts).
vi.mock("./_core/auth", () => {
  class AuthError extends Error {}
  return {
    authProvider: () => ({ login: vi.fn(), logout: vi.fn(), getSession: vi.fn() }),
    registerLocalUser: vi.fn(),
    AuthError,
    EmailTakenError: class EmailTakenError extends AuthError {},
  };
});

// The business data layer is mocked: these tests are about the router's
// behaviour (owner scoping, validation, error mapping), not about Postgres.
vi.mock("./db", () => ({
  getProfile: vi.fn(),
  upsertProfile: vi.fn(),
  latestAssessment: vi.fn(),
  saveAssessment: vi.fn(),
  activeRoadmap: vi.fn(),
  listMilestones: vi.fn(),
  createRoadmap: vi.fn(),
  toggleMilestone: vi.fn(),
  listOpportunities: vi.fn(),
  listSavedOpportunityIds: vi.fn(),
  listSavedOpportunities: vi.fn(),
  saveOpportunity: vi.fn(),
  unsaveOpportunity: vi.fn(),
  opportunitiesForCareer: vi.fn(),
  getWeeklyPlan: vi.fn(),
  putWeeklyPlan: vi.fn(),
  logActivity: vi.fn(),
  recentActivity: vi.fn(),
  dashboardState: vi.fn(),
  savedTitlesFor: vi.fn(),
}));

const q = await import("./db");
const { QUESTIONS, scoreAssessment, CAREERS } = await import("../shared/careers");
const { buildWeeklyPlan, weekStartOf } = await import("../shared/plan");

const user = { id: "user-1", email: "a@b.c", name: null, role: "user" } as never;
const ctx = { c: {} as never, db: {} as never, user };

// ── the scoring engine ──────────────────────────────────────────────────────

describe("scoreAssessment", () => {
  const allZeros = QUESTIONS.map(() => 0);

  it("puts the same traits at the top for two students who answered the same way", () => {
    const a = scoreAssessment(allZeros);
    const b = scoreAssessment(allZeros);
    expect(a.traitScores).toEqual(b.traitScores);
    expect(a.matches.map((m) => m.careerKey)).toEqual(b.matches.map((m) => m.careerKey));
  });

  it("returns every career ranked, in descending score order", () => {
    const result = scoreAssessment(allZeros);
    expect(result.matches).toHaveLength(CAREERS.length);
    const scores = result.matches.map((m) => m.score);
    expect([...scores].sort((x, y) => y - x)).toEqual(scores);
  });

  it("keeps every trait score inside 0–100", () => {
    for (const answers of [
      allZeros,
      QUESTIONS.map(() => 3),
      [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3],
    ]) {
      for (const value of Object.values(scoreAssessment(answers).traitScores)) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(100);
      }
    }
  });

  // The "why this fits you" panel is the product's whole claim: the reasoning
  // must be the actual calculation, so each of the three reasons has to point
  // at a trait the career genuinely weights.
  it("gives each match three reasons drawn from its own trait weights", () => {
    const result = scoreAssessment([2, 2, 1, 0, 1, 2, 0, 1, 0, 2, 1, 0]);
    for (const match of result.matches) {
      const career = CAREERS.find((c) => c.key === match.careerKey)!;
      expect(match.reasons).toHaveLength(3);
      for (const reason of match.reasons) {
        expect(career.traits[reason.trait]).toBeGreaterThan(0);
        // the trait's own score is interpolated into the sentence, not a constant
        expect(reason.text).toContain(String(result.traitScores[reason.trait]));
      }
    }
  });

  it("puts different students on different top matches", () => {
    // Build three answer sheets by picking, per question, the option that
    // scores highest on a different trait blend. If the engine discriminates,
    // each blend lands on a different best match.
    const pickBy = (weights: Partial<Record<string, number>>) =>
      QUESTIONS.map((q2) => {
        let best = 0;
        let bestScore = -1;
        q2.options.forEach((o, i) => {
          let s = 0;
          for (const [trait, w] of Object.entries(weights)) s += (o.traits[trait as never] ?? 0) * (w as number);
          if (s > bestScore) {
            bestScore = s;
            best = i;
          }
        });
        return best;
      });

    const founderTop = scoreAssessment(pickBy({ risk: 1, impact: 1, people: 0.6, creativity: 0.6 })).matches[0];
    const analystTop = scoreAssessment(pickBy({ logic: 1, structure: 0.7, curiosity: 0.4 })).matches[0];
    const healerTop = scoreAssessment(pickBy({ people: 1, impact: 0.9 })).matches[0];

    expect(founderTop.careerKey).toBe("founder");
    expect(analystTop.careerKey).toBe("data-analyst");
    expect(healerTop.careerKey).toBe("healthcare");

    // and they are three genuinely different answers, not one ranking reused
    expect(new Set([founderTop.careerKey, analystTop.careerKey, healerTop.careerKey]).size).toBe(3);
  });
});

// ── the weekly plan ─────────────────────────────────────────────────────────

describe("buildWeeklyPlan", () => {
  const now = new Date("2026-12-03T10:00:00Z");
  const base = {
    displayName: "Anil",
    stage: "college",
    weeklyHours: 6,
    careerKey: "software-engineer",
    milestones: [],
    savedTitles: [],
    assessedAt: "2026-12-01T00:00:00.000Z",
  };

  it("makes the assessment itself the whole plan when there is no result yet", () => {
    const plan = buildWeeklyPlan({ ...base, careerKey: null, assessedAt: null }, now);
    expect(plan.focus).toBe("Get a baseline");
    expect(plan.items[0].title).toMatch(/assessment/i);
    // Nothing here may reference a career, a roadmap or a milestone: the
    // student has not told us any of that yet.
    const text = plan.items.map((i) => `${i.title} ${i.detail} ${i.why}`).join(" ").toLowerCase();
    expect(text).not.toMatch(/milestone|roadmap progress|your .* roadmap/);
    expect(plan.items).toHaveLength(3);
  });

  it("asks for a direction, not a weekly grind, when no career is chosen", () => {
    const plan = buildWeeklyPlan({ ...base, careerKey: null }, now);
    expect(plan.focus).toBe("Pick a direction");
    expect(plan.items[0].title).toMatch(/choose one career/i);
  });

  it("targets the first unfinished milestone and says how far along the student is", () => {
    const plan = buildWeeklyPlan(
      {
        ...base,
        milestones: [
          { id: "m1", title: "Pick a language", detail: "d1", phase: "Foundation", done: true },
          { id: "m2", title: "Learn Git", detail: "d2", phase: "Skills", done: false },
          { id: "m3", title: "Build a tool", detail: "d3", phase: "Projects", done: false },
        ],
      },
      now,
    );
    const first = plan.items[0];
    expect(first.title).toContain("Learn Git");
    expect(first.why).toContain("1 of 3 milestones");
    expect(first.kind).toBe("learn"); // Skills phase is a learning action
  });

  it("never asks for more time than the stated weekly hours", () => {
    for (const hours of [3, 6, 10, 20]) {
      const plan = buildWeeklyPlan(
        {
          ...base,
          weeklyHours: hours,
          milestones: [
            { id: "m1", title: "a", detail: "a", phase: "Foundation", done: false },
            { id: "m2", title: "b", detail: "b", phase: "Skills", done: false },
          ],
        },
        now,
      );
      expect(plan.totalMinutes).toBeLessThanOrEqual(hours * 60);
    }
  });

  it("switches to applying once every milestone is done", () => {
    const plan = buildWeeklyPlan(
      {
        ...base,
        milestones: [{ id: "m1", title: "Done thing", detail: "d", phase: "Foundation", done: true }],
      },
      now,
    );
    expect(plan.focus).toBe("Applications and interviews");
    expect(plan.items[0].title).toMatch(/go get the role/i);
  });

  it("gives every item a reason, and a stable id", () => {
    const plan = buildWeeklyPlan(
      { ...base, milestones: [{ id: "m1", title: "a", detail: "d", phase: "Foundation", done: false }] },
      now,
    );
    const ids = plan.items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of plan.items) {
      expect(item.why.length).toBeGreaterThan(10);
      expect(item.minutes).toBeGreaterThan(0);
    }
  });

  it("uses the Monday of the current week as the week key", () => {
    // 2026-12-03 is a Thursday → the Monday of that week is 2026-11-30.
    expect(weekStartOf(now)).toBe("2026-11-30");
    // a Sunday belongs to the week that started six days earlier
    expect(weekStartOf(new Date("2026-12-06T23:00:00Z"))).toBe("2026-11-30");
    expect(weekStartOf(new Date("2026-12-07T00:05:00Z"))).toBe("2026-12-07");
  });
});

// ── owner scoping through the real router ───────────────────────────────────

describe("roadmap.toggle", () => {
  it("answers NOT_FOUND when the milestone belongs to someone else", async () => {
    // toggleMilestone is owner-scoped in SQL; zero rows back means the row is
    // not this user's. The router must turn that into a 404, not a silent ok.
    vi.mocked(q.toggleMilestone).mockResolvedValueOnce(null as never);
    const caller = makeCaller(ctx);

    const err = await caller.roadmap
      .toggle({ milestoneId: "11111111-1111-4111-8111-111111111111", done: true })
      .catch((e) => e);

    expect(err).toBeInstanceOf(TRPCError);
    expect((err as TRPCError).code).toBe("NOT_FOUND");
    expect(q.toggleMilestone).toHaveBeenCalledWith(
      "user-1",
      "11111111-1111-4111-8111-111111111111",
      true,
    );
  });

  it("returns the row when it is the caller's own", async () => {
    vi.mocked(q.toggleMilestone).mockResolvedValueOnce({
      id: "11111111-1111-4111-8111-111111111111",
      done: true,
    } as never);
    const caller = makeCaller(ctx);

    const row = await caller.roadmap.toggle({
      milestoneId: "11111111-1111-4111-8111-111111111111",
      done: true,
    });
    expect(row.done).toBe(true);
  });
});

describe("roadmap.start", () => {
  it("rejects a career key that is not in the catalog before touching the database", async () => {
    const caller = makeCaller(ctx);
    const err = await caller.roadmap.start({ careerKey: "astronaut" }).catch((e) => e);

    expect(err).toBeInstanceOf(TRPCError);
    expect((err as TRPCError).code).toBe("BAD_REQUEST");
    expect(q.createRoadmap).not.toHaveBeenCalled();
  });
});

describe("assessment.submit", () => {
  it("refuses an answer sheet that is not the full questionnaire", async () => {
    const caller = makeCaller(ctx);
    const err = await caller.assessment.submit({ answers: [0, 1, 2] }).catch((e) => e);
    expect(err).toBeInstanceOf(TRPCError);
    expect((err as TRPCError).code).toBe("BAD_REQUEST");
  });

  it("scores the submission against the caller, never another user", async () => {
    vi.mocked(q.saveAssessment).mockResolvedValueOnce({ id: "a1" } as never);
    const caller = makeCaller(ctx);
    const answers = QUESTIONS.map(() => 1);

    const res = await caller.assessment.submit({ answers });

    expect(q.saveAssessment).toHaveBeenCalledWith("user-1", answers);
    // Exactly the three the results page renders — not the full ranked list.
    expect(res.result.matches).toHaveLength(3);
  });
});

describe("opportunities.save", () => {
  it("saves through the caller's own id", async () => {
    vi.mocked(q.saveOpportunity).mockResolvedValueOnce({ id: "s1" } as never);
    const caller = makeCaller(ctx);
    await caller.opportunities.save({ opportunityId: "22222222-2222-4222-8222-222222222222" });
    expect(q.saveOpportunity).toHaveBeenCalledWith("user-1", "22222222-2222-4222-8222-222222222222");
  });
});
