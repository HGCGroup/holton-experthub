import { loadEnvConfig } from "@next/env";
import { getDatabase } from "../lib/db";
import { getResumeUrl } from "../lib/resume-storage";

loadEnvConfig(process.cwd());

async function backfill() {
  const database = getDatabase();
  try {
    const applications = await database.consultantApplication.findMany({
      where: { cvUrl: null, resumeKey: { not: null } },
      select: { id: true, resumeKey: true },
    });
    let count = 0;
    for (const application of applications) {
      if (!application.resumeKey) continue;
      const result = await database.consultantApplication.updateMany({
        where: { id: application.id, cvUrl: null, resumeKey: application.resumeKey },
        data: { cvUrl: getResumeUrl(application.resumeKey) },
      });
      count += result.count;
    }
    console.log(`Populated CV URLs for ${count} existing applications.`);
  } finally {
    await database.$disconnect();
  }
}

backfill().catch(() => {
  console.error("Resume URL backfill failed. Check database and storage configuration.");
  process.exitCode = 1;
});
