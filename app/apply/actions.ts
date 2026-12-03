"use server";

import { Prisma } from "@/generated/prisma/client";
import { validateApplication } from "@/lib/application";
import { getDatabase } from "@/lib/db";
import { hasValidResumeSignature } from "@/lib/resume";
import { deleteResume, getResumeUrl, uploadResume } from "@/lib/resume-storage";

export type ApplicationState = { status: "idle" | "error" | "success"; message: string };

const duplicatePhoneMessage = "An application with this phone number has already been submitted.";

async function cleanupResume(resumeKey: string) {
  try {
    await deleteResume(resumeKey);
  } catch {
    console.error("Resume cleanup failed after application persistence failed.");
  }
}

export async function submitApplication(_previous: ApplicationState, form: FormData): Promise<ApplicationState> {
  const validation = validateApplication(form);
  if (!validation.application) {
    return { status: "error", message: validation.error };
  }
  const { application, resume, resumeExtension } = validation;

  try {
    const existingApplication = await getDatabase().consultantApplication.findFirst({
      where: { phone: application.phone },
      select: { id: true },
    });
    if (existingApplication) {
      return { status: "error", message: duplicatePhoneMessage };
    }
  } catch {
    console.error("Application duplicate check failed: database operation unsuccessful.");
    return { status: "error", message: "We couldn’t check your application. Please try again." };
  }

  try {
    if (!(await hasValidResumeSignature(resume, resumeExtension))) {
      return {
        status: "error",
        message: "The uploaded file does not appear to be a valid resume document.",
      };
    }
  } catch {
    return {
      status: "error",
      message: "We couldn’t read the uploaded resume. Please choose the file again.",
    };
  }

  let resumeKey: string;
  try {
    resumeKey = await uploadResume(resume, resumeExtension);
  } catch {
    console.error("Resume upload failed: S3 operation unsuccessful.");
    return {
      status: "error",
      message: "We couldn’t upload your resume. Please select it again and retry.",
    };
  }

  try {
    const saved = await getDatabase().$transaction(async (transaction) => {
      // Serialize submissions for the same phone, preserving existing duplicate records.
      await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${application.phone}, 0))`;
      const existing = await transaction.consultantApplication.findFirst({
        where: { phone: application.phone },
        select: { id: true },
      });
      if (existing) return false;

      await transaction.consultantApplication.create({
        data: { ...application, resumeKey, cvUrl: getResumeUrl(resumeKey) },
      });
      return true;
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
    });
    if (!saved) {
      await cleanupResume(resumeKey);
      return { status: "error", message: duplicatePhoneMessage };
    }
    return { status: "success", message: "Your application has been submitted to HGCG. Thank you for your interest in joining our Pan-African Pool of Experts." };
  } catch (error) {
    await cleanupResume(resumeKey);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { status: "error", message: "An application with this email address has already been submitted." };
    }
    console.error("Application submission failed: database operation unsuccessful.", {
      code: error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined,
      type: error instanceof Error ? error.name : "UnknownError",
    });
    return { status: "error", message: "We couldn’t save your application. Please try again and reselect your resume if needed." };
  }
}
