// Dev-only demo seed. Uses the app's own data layer so it can never drift from
// the schema. Reaches the DEV database only — the published app has its own.
import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./server/_core/db";
import { users } from "./drizzle/schema";
import {
  createRoadmap,
  listMilestones,
  saveAssessment,
  saveOpportunity,
  upsertProfile,
  logActivity,
} from "./server/db";
import { listOpportunities } from "./server/db";

const EMAIL = "demo.student@careercompass.dev";
const PASSWORD = "DemoPass123!";
const CAREER = "software-engineer";

async function main() {
  const [existing] = await db.select().from(users).where(eq(users.email, EMAIL)).limit(1);
  let userId = existing?.id;

  if (!userId) {
    userId = randomUUID();
    await db.insert(users).values({
      id: userId,
      email: EMAIL,
      passwordHash: await hash(PASSWORD, 10),
      name: "Anil",
      role: "user",
    });
    console.log("created user", userId);
  } else {
    console.log("reusing user", userId);
  }

  await upsertProfile(userId, {
    displayName: "Anil",
    stage: "college",
    interests: ["Computers & code", "Design & visuals", "Building things"],
    strengths: ["Problem solving", "Making things", "Visual thinking"],
    weeklyHours: 10,
    onboarded: true,
  });

  // A builder-leaning answer sheet: option index 0 on the builder questions.
  await saveAssessment(userId, [0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1]);

  const roadmap = await createRoadmap(userId, CAREER);
  const ms = await listMilestones(userId, roadmap.id);

  // Tick the whole foundation phase plus the first two skill milestones, so the
  // dashboard shows a real progress ring rather than 0%.
  const { db: _db } = await import("./server/_core/db");
  const { milestones } = await import("./drizzle/schema");
  const { and } = await import("drizzle-orm");
  for (const m of ms.slice(0, 6)) {
    await _db
      .update(milestones)
      .set({ done: true, doneAt: new Date() })
      .where(and(eq(milestones.id, m.id), eq(milestones.userId, userId)));
  }

  const opps = await listOpportunities();
  for (const slug of ["gsoc", "smart-india-hackathon", "nptel"]) {
    const o = opps.find((x) => x.slug === slug);
    if (o) await saveOpportunity(userId, o.id);
  }

  await logActivity(userId, "note", "Set a weekly goal of 10 hours");

  console.log(`seed ok — ${ms.length} milestones, ${ms.slice(0, 6).length} done`);
  console.log("login:", EMAIL, "/", PASSWORD);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
