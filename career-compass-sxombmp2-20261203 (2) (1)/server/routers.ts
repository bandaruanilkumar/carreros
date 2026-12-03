// ── AGENT-OWNED: tRPC API surface ────────────────────────────────────────────
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { authProvider, registerLocalUser, AuthError, EmailTakenError } from "./_core/auth";
import * as q from "./db";
import { CAREERS, CAREER_BY_KEY, QUESTIONS, scoreAssessment } from "../shared/careers";
import { buildWeeklyPlan, weekStartOf } from "../shared/plan";

const authRouter = router({
  me: publicProcedure.query(({ ctx }) => ctx.user),

  signup: publicProcedure
    .input(z.object({ email: z.email(), password: z.string().min(8), name: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const user = await registerLocalUser(input.email, input.password, input.name);
        await authProvider().login(ctx.c, input.email, input.password);
        return user;
      } catch (e: unknown) {
        if (e instanceof EmailTakenError) throw new TRPCError({ code: "CONFLICT", message: e.message });
        throw e;
      }
    }),

  login: publicProcedure
    .input(z.object({ email: z.email(), password: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        return await authProvider().login(ctx.c, input.email, input.password);
      } catch (e) {
        if (e instanceof AuthError) throw new TRPCError({ code: "UNAUTHORIZED", message: e.message });
        throw e;
      }
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    await authProvider().logout(ctx.c);
    return { ok: true };
  }),
});

// ── static reference data (careers + questions) ─────────────────────────────
const catalogRouter = router({
  careers: publicProcedure.query(() =>
    CAREERS.map((c) => ({
      key: c.key,
      title: c.title,
      tagline: c.tagline,
      summary: c.summary,
      skills: c.skills,
      streams: c.streams,
      degrees: c.degrees,
      demand: c.demand,
      salary: c.salary,
      pathways: c.pathways,
      phases: c.roadmap.map((p) => ({ phase: p.phase, title: p.title, count: p.milestones.length })),
    })),
  ),

  questions: publicProcedure.query(() =>
    QUESTIONS.map((q2) => ({ id: q2.id, prompt: q2.prompt, options: q2.options.map((o) => o.label) })),
  ),
});

// ── profile ─────────────────────────────────────────────────────────────────
const profileRouter = router({
  get: protectedProcedure.query(({ ctx }) => q.getProfile(ctx.user.id)),

  update: protectedProcedure
    .input(
      z.object({
        displayName: z.string().max(80).nullable().optional(),
        stage: z.enum(["class10", "class12", "college", "graduate"]).nullable().optional(),
        interests: z.array(z.string().max(60)).max(12).optional(),
        strengths: z.array(z.string().max(60)).max(12).optional(),
        weeklyHours: z.number().int().min(1).max(40).optional(),
        targetCareerKey: z.string().nullable().optional(),
        onboarded: z.boolean().optional(),
      }),
    )
    .mutation(({ ctx, input }) => q.upsertProfile(ctx.user.id, input)),
});

// ── assessment ──────────────────────────────────────────────────────────────
const assessmentRouter = router({
  latest: protectedProcedure.query(({ ctx }) => q.latestAssessment(ctx.user.id)),

  submit: protectedProcedure
    .input(z.object({ answers: z.array(z.number().int().min(0).max(3)).length(QUESTIONS.length) }))
    .mutation(async ({ ctx, input }) => {
      const row = await q.saveAssessment(ctx.user.id, input.answers);
      const result = scoreAssessment(input.answers);
      // The client shows three cards; hand it three.
      return { id: row.id, result: { ...result, matches: result.matches.slice(0, 3) } };
    }),

  /** Preview a result without saving — used by the results screen before commit. */
  preview: protectedProcedure
    .input(z.object({ answers: z.array(z.number().int().min(0).max(3)).length(QUESTIONS.length) }))
    .query(({ input }) => scoreAssessment(input.answers)),
});

// ── roadmap ─────────────────────────────────────────────────────────────────
const roadmapRouter = router({
  active: protectedProcedure.query(async ({ ctx }) => {
    const roadmap = await q.activeRoadmap(ctx.user.id);
    if (!roadmap) return null;
    const ms = await q.listMilestones(ctx.user.id, roadmap.id);
    return { roadmap, milestones: ms, career: CAREER_BY_KEY[roadmap.careerKey] ?? null };
  }),

  start: protectedProcedure
    .input(z.object({ careerKey: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      if (!CAREER_BY_KEY[input.careerKey]) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "That career is not in the catalog." });
      }
      const roadmap = await q.createRoadmap(ctx.user.id, input.careerKey);
      const ms = await q.listMilestones(ctx.user.id, roadmap.id);
      return { roadmap, milestones: ms };
    }),

  toggle: protectedProcedure
    .input(z.object({ milestoneId: z.uuid(), done: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const row = await q.toggleMilestone(ctx.user.id, input.milestoneId, input.done);
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "That milestone is not yours." });
      return row;
    }),
});

// ── opportunities ───────────────────────────────────────────────────────────
const opportunitiesRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const [all, savedIds] = await Promise.all([q.listOpportunities(), q.listSavedOpportunityIds(ctx.user.id)]);
    return { opportunities: all, savedIds };
  }),

  saved: protectedProcedure.query(({ ctx }) => q.listSavedOpportunities(ctx.user.id)),

  save: protectedProcedure
    .input(z.object({ opportunityId: z.uuid() }))
    .mutation(({ ctx, input }) => q.saveOpportunity(ctx.user.id, input.opportunityId)),

  unsave: protectedProcedure
    .input(z.object({ opportunityId: z.uuid() }))
    .mutation(({ ctx, input }) => q.unsaveOpportunity(ctx.user.id, input.opportunityId)),
});

// ── the agent: dashboard + weekly plan ──────────────────────────────────────
const agentRouter = router({
  dashboard: protectedProcedure.query(async ({ ctx }) => {
    const state = await q.dashboardState(ctx.user.id);
    const career = state.roadmap ? CAREER_BY_KEY[state.roadmap.careerKey] ?? null : null;
    const matched = career ? await q.opportunitiesForCareer(career.key, 4) : [];
    return { ...state, career, matched };
  }),

  /** Generate (or return) this week's plan. Deterministic — same state, same plan. */
  weeklyPlan: protectedProcedure
    .input(z.object({ regenerate: z.boolean().optional() }).optional())
    .mutation(async ({ ctx, input }) => {
      const state = await q.dashboardState(ctx.user.id);
      const weekStart = weekStartOf(new Date());

      if (!input?.regenerate) {
        const existing = await q.getWeeklyPlan(ctx.user.id, weekStart);
        if (existing) return { plan: existing.items, weekStart, cached: true };
      }

      const savedTitles = await q.savedTitlesFor(ctx.user.id);
      const plan = buildWeeklyPlan({
        displayName: state.profile?.displayName ?? null,
        stage: state.profile?.stage ?? null,
        weeklyHours: state.profile?.weeklyHours ?? 6,
        careerKey: state.roadmap?.careerKey ?? null,
        milestones: state.milestones.map((m) => ({
          id: m.id,
          title: m.title,
          detail: m.detail,
          phase: m.phase,
          done: m.done,
        })),
        savedTitles,
        assessedAt: state.assessment?.completedAt?.toISOString() ?? null,
      });

      await q.putWeeklyPlan(ctx.user.id, weekStart, plan.focus, plan as unknown);
      return { plan, weekStart, cached: false };
    }),
});

export const appRouter = router({
  auth: authRouter,
  catalog: catalogRouter,
  profile: profileRouter,
  assessment: assessmentRouter,
  roadmap: roadmapRouter,
  opportunities: opportunitiesRouter,
  agent: agentRouter,
});

export type AppRouter = typeof appRouter;
