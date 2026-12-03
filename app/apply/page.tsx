import type { Metadata } from "next";
import Link from "next/link";
import ApplicationForm from "./application-form";

export const metadata: Metadata = {
  title: "Apply | Holton Global Consulting Group",
  description: "Apply to join HGCG’s Pan-African Pool of Experts.",
};

export default function ApplyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-0 pb-8 sm:px-10 sm:pt-2 sm:pb-12">
      <Link
        href="/"
        className="text-sm text-primary hover:underline underline-offset-4"
      >
        ← Back to the call for consultants
      </Link>
      <header className="mb-6 mt-6 flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Join our Pool of Experts
        </h1>
        <p className="leading-6 text-muted-foreground">
          Submit your cover letter and credentials to Holton Global Consulting
          Group’s Pan-African Pool of Experts.
        </p>
      </header>
      <ApplicationForm />
    </main>
  );
}
