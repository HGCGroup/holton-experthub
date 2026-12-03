import { isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js/max";
import { countries } from "./countries";
import { languages } from "./languages";
import { practices } from "./practices";
import { getResumeExtension, type ResumeExtension } from "./resume";

export type Application = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  yearsExperience: number;
  practiceAreas: string[];
  role: string;
  languages: string;
  coverLetter: string;
};

export function validateApplication(form: FormData):
  | {
      application: Application;
      resume: File;
      resumeExtension: ResumeExtension;
      error?: never;
    }
  | { error: string; application?: never; resume?: never; resumeExtension?: never } {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const firstName = text("firstName");
  const lastName = text("lastName");
  if (!firstName || !lastName || firstName.length > 75 || lastName.length > 75) {
    return { error: "Enter your first and last name, each within 75 characters." };
  }
  const selectedLanguages = [...new Set(form.getAll("languages"))];
  if (!selectedLanguages.length || selectedLanguages.some((value) => !languages.some((language) => language === value))) {
    return { error: "Select at least one of the listed languages." };
  }
  const resume = form.get("resume");
  if (!(resume instanceof File)) {
    return { error: "Upload your resume as a PDF, DOC, or DOCX file." };
  }
  const resumeExtension = getResumeExtension(resume);
  if (!resumeExtension) {
    return {
      error: "Upload a non-empty PDF, DOC, or DOCX resume no larger than 5 MB.",
    };
  }
  const application: Application = {
    fullName: `${firstName} ${lastName}`,
    email: text("email").toLowerCase(),
    phone: text("phone"),
    country: text("country"),
    yearsExperience: Number(text("yearsExperience")),
    practiceAreas: [...new Set(form.getAll("practiceAreas").filter((value): value is string => typeof value === "string"))],
    role: text("role"),
    languages: selectedLanguages.join(", "),
    coverLetter: text("coverLetter"),
  };
  const limits = { fullName: 151, email: 254, phone: 50, country: 100, languages: 300, coverLetter: 5000 } as const;
  for (const [key, max] of Object.entries(limits)) {
    const value = application[key as keyof typeof limits];
    if (!value || value.length > max) return { error: "Please complete all fields within the indicated length limits." };
  }
  if (!countries.some(({ label }) => label === application.country)) {
    return { error: "Select a valid location from the country list." };
  }
  const phoneCountry = text("phoneCountry");
  if (!isSupportedCountry(phoneCountry)) {
    return { error: "Select a valid phone country code." };
  }
  const phone = parsePhoneNumberFromString(application.phone, { defaultCountry: phoneCountry, extract: false });
  if (!phone?.isValid() || phone.ext) {
    return { error: "Enter a valid phone number for the selected country code." };
  }
  application.phone = phone.number;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(application.email)) return { error: "Enter a valid email address." };
  if (!Number.isInteger(application.yearsExperience) || application.yearsExperience < 6 || application.yearsExperience > 80) return { error: "Applicants must have between 6 and 80 years of professional experience." };
  if (application.practiceAreas.length !== 1 || application.practiceAreas.some((area) => !practices.some(({ title }) => title === area))) return { error: "Select one of the listed practice areas." };
  const practice = practices.find(({ title }) => title === application.practiceAreas[0]);
  if (!practice?.roles.includes(application.role)) {
    return { error: "Select an available role for your chosen practice area." };
  }
  if (form.get("consent") !== "yes") return { error: "Please confirm that HGCG may use your details to review your application." };
  return { application, resume, resumeExtension };
}
