import { loadEnvConfig } from "@next/env";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { submitApplication } from "../app/apply/actions";
import { getDatabase } from "../lib/db";
import { practices } from "../lib/practices";
import { deleteResume } from "../lib/resume-storage";

loadEnvConfig(process.cwd());
const email = `integration-${randomUUID()}@example.invalid`;
const form = new FormData();
for (const [key, value] of Object.entries({
  firstName: "Integration", lastName: "Test", email, phone: "+256772123456", phoneCountry: "UG", country: "Uganda",
  yearsExperience: "6", practiceAreas: practices[0].title, languages: "English",
  coverLetter: "Automated integration test, removed after verification.",
  consent: "yes",
})) form.set(key, value);
form.set("resume", new File(["%PDF-1.7\n"], "integration-resume.pdf", { type: "application/pdf" }));

async function verify() {
  const database = getDatabase();
  let resumeKey: string | null = null;
  try {
    const state = { status: "idle" as const, message: "" };
    assert.equal((await submitApplication(state, form)).status, "success");
    const saved = await database.consultantApplication.findUnique({ where: { email } });
    assert.equal(saved?.fullName, "Integration Test");
    assert.deepEqual(saved?.practiceAreas, [practices[0].title]);
    assert.ok(saved?.resumeKey?.startsWith("expert-resumes/"));
    resumeKey = saved?.resumeKey ?? null;
    assert.ok(saved?.cvUrl);
    assert.ok(new URL(saved.cvUrl).pathname.endsWith(saved.resumeKey!));
    assert.equal((await submitApplication(state, form)).status, "error");
    assert.equal(await database.consultantApplication.count({ where: { email } }), 1);
    console.log("Verified application submission, persistence, and duplicate prevention.");
  } finally {
    try {
      if (resumeKey) await deleteResume(resumeKey);
    } finally {
      await database.consultantApplication.deleteMany({ where: { email } });
      await database.$disconnect();
    }
  }
}

verify().catch(() => {
  console.error("Application integration verification failed.");
  process.exitCode = 1;
});
