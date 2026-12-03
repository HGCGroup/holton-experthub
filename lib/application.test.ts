import assert from "node:assert/strict";
import test from "node:test";
import { validateApplication } from "./application";
import { practices } from "./practices";
import { getResumeExtension, hasValidResumeSignature } from "./resume";

function validForm() {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    firstName: " Test ", lastName: " Consultant ", email: "TEST@example.com", phone: "+256772123456", phoneCountry: "UG",
    country: "Uganda", yearsExperience: "8", practiceAreas: practices[0].title,
    role: practices[0].roles[0],
    languages: "English", coverLetter: "Experienced consultant.",
    consent: "yes",
  })) form.set(key, value);
  form.set("resume", new File(["%PDF-1.7\n"], "resume.pdf", { type: "application/pdf" }));
  return form;
}

test("accepts and normalizes a complete application", () => {
  const result = validateApplication(validForm());
  assert.equal(result.application?.email, "test@example.com");
  assert.equal(result.application?.fullName, "Test Consultant");
  assert.equal(result.application?.role, practices[0].roles[0]);
});

test("requires a role from the selected practice area", () => {
  for (const role of ["", "Unknown role", practices[1].roles[0]]) {
    const form = validForm();
    form.set("role", role);
    assert.equal(validateApplication(form).error, "Select an available role for your chosen practice area.");
  }
});

test("accepts each available role within its practice area", () => {
  for (const practice of practices) {
    assert.ok(practice.roles.length > 0);
    for (const role of practice.roles) {
      const form = validForm();
      form.set("practiceAreas", practice.title);
      form.set("role", role);
      assert.equal(validateApplication(form).application?.role, role);
    }
  }
});

for (const [field, value] of [
  ["firstName", ""], ["lastName", ""], ["firstName", " "],
  ["firstName", "x".repeat(76)], ["lastName", "x".repeat(76)], ["email", "invalid"], ["languages", ""], ["languages", "Unknown"], ["country", "Unknown"], ["country", ""], ["phoneCountry", "XX"], ["phone", "123"], ["phone", "call +256772123456"], ["yearsExperience", "5"],
  ["yearsExperience", "6.5"], ["yearsExperience", "81"],
  ["practiceAreas", "Unknown"], ["resume", ""], ["consent", ""], ["coverLetter", "x".repeat(5001)],
]) {
  test(`rejects invalid ${field}: ${value.slice(0, 30)}`, () => {
    const form = validForm(); form.set(field, value);
    assert.ok(validateApplication(form).error);
  });
}

test("rejects unsupported resume types", () => {
  const form = validForm();
  form.set("resume", new File(["not a resume"], "resume.txt", { type: "text/plain" }));
  assert.ok(validateApplication(form).error);
});

test("rejects resumes larger than 5 MB", () => {
  const form = validForm();
  form.set(
    "resume",
    new File([new Uint8Array(5 * 1024 * 1024 + 1)], "resume.pdf", {
      type: "application/pdf",
    }),
  );
  assert.ok(validateApplication(form).error);
});

test("validates resume extensions and file signatures", async () => {
  const result = validateApplication(validForm());
  assert.ok(result.application);
  if (!result.application) return;
  assert.equal(result.resumeExtension, "pdf");
  assert.equal(await hasValidResumeSignature(result.resume, "pdf"), true);

  const fakePdf = new File(["not a PDF"], "resume.pdf", {
    type: "application/pdf",
  });
  assert.equal(getResumeExtension(fakePdf), "pdf");
  assert.equal(await hasValidResumeSignature(fakePdf, "pdf"), false);
});

test("requires a practice area", () => {
  const form = validForm(); form.delete("practiceAreas");
  assert.ok(validateApplication(form).error);
});

test("deduplicates practice areas", () => {
  const form = validForm(); form.append("practiceAreas", practices[0].title);
  assert.equal(validateApplication(form).application?.practiceAreas.length, 1);
});

test("normalizes national phone numbers using the selected country", () => {
  const form = validForm();
  form.set("phone", "0772 123456");
  assert.equal(validateApplication(form).application?.phone, "+256772123456");
});

test("accepts pasted international numbers independently of the selected country", () => {
  const form = validForm();
  form.set("phoneCountry", "US");
  assert.equal(validateApplication(form).application?.phone, "+256772123456");
});

test("rejects multiple practice areas", () => {
  const form = validForm();
  form.append("practiceAreas", practices[1].title);
  assert.ok(validateApplication(form).error);
});

test("saves all selected languages", () => {
  const form = validForm();
  form.append("languages", "French");
  form.append("languages", "Swahili");
  assert.equal(validateApplication(form).application?.languages, "English, French, Swahili");
});

test("requires at least one language", () => {
  const form = validForm();
  form.delete("languages");
  assert.ok(validateApplication(form).error);
});

test("rejects unlisted languages alongside valid selections", () => {
  const form = validForm();
  form.append("languages", "Unknown");
  assert.ok(validateApplication(form).error);
});
