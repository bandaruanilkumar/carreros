// ── AGENT-OWNED: business data-access ────────────────────────────────────────
// Every query that touches a student's own data is filtered by ownerId. The
// only shared table is `opportunities` (seeded reference data).
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "./_core/db";
import {
  activity,
  assessments,
  milestones,
  opportunities,
  profiles,
  roadmaps,
  savedOpportunities,
  weeklyPlans,
} from "../drizzle/schema";
import { CAREER_BY_KEY, scoreAssessment, type CareerMatch } from "../shared/careers";

// ── profile ─────────────────────────────────────────────────────────────────

export async function getProfile(userId: string) {
  const [row] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return row ?? null;
}

export async function upsertProfile(
  userId: string,
  input: {
    displayName?: string | null;
    stage?: string | null;
    interests?: string[];
    strengths?: string[];
    weeklyHours?: number;
    targetCareerKey?: string | null;
    onboarded?: boolean;
  },
) {
  const existing = await getProfile(userId);
  const patch: Record<string, unknown> = { updatedAt: new Date() };
  if (input.displayName !== undefined) patch.displayName = input.displayName;
  if (input.stage !== undefined) patch.stage = input.stage;
  if (input.interests !== undefined) patch.interests = input.interests;
  if (input.strengths !== undefined) patch.strengths = input.strengths;
  if (input.weeklyHours !== undefined) patch.weeklyHours = input.weeklyHours;
  if (input.targetCareerKey !== undefined) patch.targetCareerKey = input.targetCareerKey;
  if (input.onboarded) patch.onboardedAt = new Date();

  if (!existing) {
    const [row] = await db
      .insert(profiles)
      .values({
        userId,
        displayName: input.displayName ?? null,
        stage: input.stage ?? null,
        interests: input.interests ?? [],
        strengths: input.strengths ?? [],
        weeklyHours: input.weeklyHours ?? 6,
        targetCareerKey: input.targetCareerKey ?? null,
        onboardedAt: input.onboarded ? new Date() : null,
      })
      .returning();
    return row;
  }

  const [row] = await db.update(profiles).set(patch).where(eq(profiles.userId, userId)).returning();
  return row;
}

// ── assessment ──────────────────────────────────────────────────────────────

export async function latestAssessment(userId: string) {
  const [row] = await db
    .select()
    .from(assessments)
    .where(eq(assessments.userId, userId))
    .orderBy(desc(assessments.completedAt))
    .limit(1);
  return row ?? null;
}

export async function saveAssessment(userId: string, answers: number[]) {
  const result = scoreAssessment(answers);
  const [row] = await db
    .insert(assessments)
    .values({
      userId,
      answers,
      traitScores: result.traitScores as unknown as Record<string, number>,
      // Only the three we actually show. The column is `topMatches` and the
      // results page renders every row it gets — storing all eight ranked
      // careers would put eight cards in a three-column grid.
      topMatches: result.matches.slice(0, 3) as unknown as CareerMatch[],
    })
    .returning();
  await logActivity(userId, "assessment", "Completed the interest assessment");
  return row;
}

// ── roadmap ─────────────────────────────────────────────────────────────────

export async function activeRoadmap(userId: string) {
  const [row] = await db
    .select()
    .from(roadmaps)
    .where(and(eq(roadmaps.userId, userId), eq(roadmaps.active, true)))
    .orderBy(desc(roadmaps.createdAt))
    .limit(1);
  return row ?? null;
}

export async function listMilestones(userId: string, roadmapId: string) {
  return db
    .select()
    .from(milestones)
    .where(and(eq(milestones.userId, userId), eq(milestones.roadmapId, roadmapId)))
    .orderBy(asc(milestones.orderIndex));
}

/**
 * Create (or replace) the student's active roadmap for a career. Deactivates any
 * previous roadmap rather than deleting it, so progress is never silently lost.
 */
export async function createRoadmap(userId: string, careerKey: string) {
  const career = CAREER_BY_KEY[careerKey];
  if (!career) throw new Error("Unknown career");

  await db.update(roadmaps).set({ active: false }).where(and(eq(roadmaps.userId, userId), eq(roadmaps.active, true)));

  const [roadmap] = await db
    .insert(roadmaps)
    .values({
      userId,
      careerKey,
      title: `${career.title} roadmap`,
      summary: career.summary,
      active: true,
    })
    .returning();

  const rows: (typeof milestones.$inferInsert)[] = [];
  let order = 0;
  for (const phase of career.roadmap) {
    for (const m of phase.milestones) {
      rows.push({
        roadmapId: roadmap.id,
        userId,
        phase: phase.phase,
        title: m.title,
        detail: m.detail,
        orderIndex: order++,
      });
    }
  }
  if (rows.length) await db.insert(milestones).values(rows);

  await db
    .update(profiles)
    .set({ targetCareerKey: careerKey, updatedAt: new Date() })
    .where(eq(profiles.userId, userId));

  await logActivity(userId, "roadmap", `Started the ${career.title} roadmap`);
  return roadmap;
}

export async function toggleMilestone(userId: string, milestoneId: string, done: boolean) {
  const [row] = await db
    .update(milestones)
    .set({ done, doneAt: done ? new Date() : null })
    .where(and(eq(milestones.id, milestoneId), eq(milestones.userId, userId)))
    .returning();
  if (row && done) await logActivity(userId, "milestone", `Completed: ${row.title}`);
  return row ?? null;
}

// ── opportunities ───────────────────────────────────────────────────────────

export async function listOpportunities() {
  return db.select().from(opportunities).orderBy(asc(opportunities.deadline), asc(opportunities.title));
}

export async function listSavedOpportunityIds(userId: string) {
  const rows = await db
    .select({ opportunityId: savedOpportunities.opportunityId })
    .from(savedOpportunities)
    .where(eq(savedOpportunities.userId, userId));
  return rows.map((r) => r.opportunityId);
}

export async function listSavedOpportunities(userId: string) {
  return db
    .select({
      id: opportunities.id,
      slug: opportunities.slug,
      kind: opportunities.kind,
      title: opportunities.title,
      org: opportunities.org,
      deadline: opportunities.deadline,
      url: opportunities.url,
      savedAt: savedOpportunities.savedAt,
    })
    .from(savedOpportunities)
    .innerJoin(opportunities, eq(opportunities.id, savedOpportunities.opportunityId))
    .where(eq(savedOpportunities.userId, userId))
    .orderBy(asc(opportunities.deadline));
}

export async function saveOpportunity(userId: string, opportunityId: string) {
  const [row] = await db
    .insert(savedOpportunities)
    .values({ userId, opportunityId })
    .onConflictDoNothing()
    .returning();
  return row ?? null;
}

export async function unsaveOpportunity(userId: string, opportunityId: string) {
  await db
    .delete(savedOpportunities)
    .where(and(eq(savedOpportunities.userId, userId), eq(savedOpportunities.opportunityId, opportunityId)));
  return { ok: true };
}

/** Opportunities matching a career, nearest deadline first. */
export async function opportunitiesForCareer(careerKey: string, limit = 6) {
  const rows = await db
    .select()
    .from(opportunities)
    .where(sql`${opportunities.careerKeys} @> ${JSON.stringify([careerKey])}::jsonb`)
    .orderBy(asc(opportunities.deadline))
    .limit(limit);
  return rows;
}

// ── weekly plan ─────────────────────────────────────────────────────────────

export async function getWeeklyPlan(userId: string, weekStart: string) {
  const [row] = await db
    .select()
    .from(weeklyPlans)
    .where(and(eq(weeklyPlans.userId, userId), eq(weeklyPlans.weekStart, weekStart)))
    .limit(1);
  return row ?? null;
}

export async function putWeeklyPlan(
  userId: string,
  weekStart: string,
  focus: string,
  items: unknown,
) {
  const [row] = await db
    .insert(weeklyPlans)
    .values({ userId, weekStart, focus, items })
    .onConflictDoUpdate({
      target: [weeklyPlans.userId, weeklyPlans.weekStart],
      set: { focus, items, generatedAt: new Date() },
    })
    .returning();
  return row;
}

// ── activity ────────────────────────────────────────────────────────────────

export async function logActivity(userId: string, kind: string, label: string) {
  await db.insert(activity).values({ userId, kind, label });
}

export async function recentActivity(userId: string, limit = 8) {
  return db
    .select()
    .from(activity)
    .where(eq(activity.userId, userId))
    .orderBy(desc(activity.createdAt))
    .limit(limit);
}

// ── dashboard aggregate ─────────────────────────────────────────────────────

export async function dashboardState(userId: string) {
  const [profile, assessment, roadmap] = await Promise.all([
    getProfile(userId),
    latestAssessment(userId),
    activeRoadmap(userId),
  ]);

  const ms = roadmap ? await listMilestones(userId, roadmap.id) : [];
  const saved = await listSavedOpportunities(userId);
  const recent = await recentActivity(userId);

  return { profile, assessment, roadmap, milestones: ms, saved, recent };
}

export async function savedTitlesFor(userId: string) {
  const rows = await db
    .select({ title: opportunities.title })
    .from(savedOpportunities)
    .innerJoin(opportunities, eq(opportunities.id, savedOpportunities.opportunityId))
    .where(eq(savedOpportunities.userId, userId))
    .limit(5);
  return rows.map((r) => r.title);
}

export async function opportunitiesByIds(ids: string[]) {
  if (!ids.length) return [];
  return db.select().from(opportunities).where(inArray(opportunities.id, ids));
}
