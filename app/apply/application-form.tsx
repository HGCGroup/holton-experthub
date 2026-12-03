"use client";

import { startTransition, useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { CountryCode } from "libphonenumber-js/max";
import { MailIcon, UploadIcon, XIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput,
  ComboboxItem, ComboboxList, ComboboxTrigger,
} from "@/components/ui/combobox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { CountrySelect } from "@/components/country-select";
import { PhoneInput } from "@/components/phone-input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { languages } from "@/lib/languages";
import { practices } from "@/lib/practices";
import { isValidPhoneInput } from "@/lib/phone-input";
import { submitApplication, type ApplicationState } from "./actions";

const initialState: ApplicationState = { status: "idle", message: "" };
const fields = [
  {
    name: "firstName",
    label: "First name",
    type: "text",
    autoComplete: "given-name",
    maxLength: 75,
  },
  {
    name: "lastName",
    label: "Last name",
    type: "text",
    autoComplete: "family-name",
    maxLength: 75,
  },
  {
    name: "email",
    label: "Email address",
    type: "email",
    autoComplete: "email",
    maxLength: 254,
  },
  {
    name: "country",
    label: "Location",
    type: "text",
    autoComplete: "country-name",
    maxLength: 100,
  },
  {
    name: "phone",
    label: "Phone number",
    type: "tel",
    autoComplete: "tel",
    maxLength: 50,
  },
] as const;

export default function ApplicationForm() {
  const [formVersion, setFormVersion] = useState(0);

  useLayoutEffect(() => {
    // Activity preserves this route; remount the form after navigating away.
    return () => setFormVersion((version) => version + 1);
  }, []);

  return <ApplicationFormFields key={formVersion} />;
}

function ApplicationFormFields() {
  const [state, action, pending] = useActionState(
    submitApplication,
    initialState,
  );
  const [phoneCountry, setPhoneCountry] = useState<CountryCode>("US");
  const [phone, setPhone] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const [practiceArea, setPracticeArea] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const selectedPractice = practices.find(({ title }) => title === practiceArea);
  const [filledFields, setFilledFields] = useState<Record<string, boolean>>({});
  const isComplete = [
    ...fields.map(({ name }) => name),
    "yearsExperience",
    "coverLetter",
    "practiceAreas",
    "consent",
  ].every((name) => filledFields[name]) &&
    languages.some((language) => filledFields[`language-${language}`]) &&
    Boolean(resumeFileName) && Boolean(role) && isValidPhoneInput(phone, phoneCountry);

  function setFieldFilled(name: string, hasValue: boolean) {
    setFilledFields((previous) => ({ ...previous, [name]: hasValue }));
  }

  const resumeInputRef = useRef<HTMLInputElement>(null);
  const errorAlertRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (state.status !== "error" || pending) return;

    errorAlertRef.current?.focus({ preventScroll: true });
    errorAlertRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? "instant" : "smooth",
      block: "start",
    });
  }, [state, pending, shouldReduceMotion]);

  if (state.status === "success") {
    return (
      <Alert variant="success" role="status">
        <AlertTitle>Application received</AlertTitle>
        <AlertDescription>{state.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <form
      action={action}
      onChange={(event) => {
        const input = event.target;
        if (
          (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) &&
          input.name && input.type !== "checkbox" && input.type !== "radio"
        ) {
          setFieldFilled(input.name, input.value.trim().length > 0);
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (!isComplete || pending) return;
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
    >
      {state.status === "error" && !pending && (
        <Alert
          variant="destructive"
          ref={errorAlertRef}
          tabIndex={-1}
          aria-labelledby="application-error-title"
          className="mb-6 scroll-mt-24"
        >
          <AlertTitle id="application-error-title">
            Application not submitted
          </AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      <FieldSet disabled={pending}>
        <FieldDescription>All fields are required.</FieldDescription>
        <FieldGroup className="*:data-[slot=field-group]:gap-2">
          <FieldSet disabled={pending}>
            <FieldLegend id="practice-areas-label" variant="label">
              Practice areas
            </FieldLegend>
            <FieldDescription>
              Select your area to see available roles we are actively looking for.
            </FieldDescription>
            <RadioGroup
              name="practiceAreas"
              value={practiceArea}
              onValueChange={(value) => {
                setPracticeArea(value ?? "");
                setRole(null);
                setFieldFilled("practiceAreas", Boolean(value));
              }}
              required
              disabled={pending}
              aria-labelledby="practice-areas-label"
            >
              {practices.map(({ title }, index) => (
                <Field
                  key={title}
                  orientation="horizontal"
                  data-disabled={pending}
                >
                  <RadioGroupItem id={`practice-${index}`} value={title} />
                  <FieldLabel
                    htmlFor={`practice-${index}`}
                    className="font-normal"
                  >
                    {title}
                  </FieldLabel>
                </Field>
              ))}
            </RadioGroup>
          </FieldSet>
          {selectedPractice && (
            <Field data-disabled={pending}>
              <FieldLabel htmlFor="role">Available roles</FieldLabel>
              <Combobox
                key={practiceArea}
                name="role"
                items={selectedPractice.roles}
                value={role}
                onValueChange={setRole}
                required
                disabled={pending}
              >
                <ComboboxTrigger
                  id="role"
                  render={<Button type="button" variant="outline" />}
                  className="w-full justify-between rounded-lg"
                >
                  <span className="min-w-0 truncate">{role ?? "Select a role"}</span>
                </ComboboxTrigger>
                <ComboboxContent className="w-(--anchor-width)">
                  <ComboboxInput aria-label="Search available roles" placeholder="Search roles…" showTrigger={false} />
                  <ComboboxEmpty>No roles found.</ComboboxEmpty>
                  <ComboboxList>
                    {(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </Field>
          )}
          <FieldGroup className="grid grid-cols-2 gap-2">
            {fields.slice(0, 2).map(({ label, ...field }) => (
              <Field key={field.name} data-disabled={pending}>
                <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
                <Input {...field} id={field.name} required disabled={pending} />
              </Field>
            ))}
          </FieldGroup>
          {fields.slice(2).map(({ label, ...field }) => (
            <Field key={field.name} data-disabled={pending}>
              <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
              {field.name === "phone" ? (
                <PhoneInput
                  id={field.name}
                  disabled={pending}
                  country={phoneCountry}
                  value={phone}
                  onValueChange={setPhone}
                  onCountryChange={setPhoneCountry}
                />
              ) : field.name === "country" ? (
                <CountrySelect
                  id={field.name}
                  disabled={pending}
                  onCountryChange={(country) => {
                    setPhoneCountry(country);
                    setFieldFilled("country", true);
                  }}
                />
              ) : field.name === "email" ? (
                <InputGroup>
                  <InputGroupInput
                    {...field}
                    id={field.name}
                    required
                    disabled={pending}
                  />
                  <InputGroupAddon align="inline-end">
                    <MailIcon aria-hidden="true" />
                  </InputGroupAddon>
                </InputGroup>
              ) : (
                <Input {...field} id={field.name} required disabled={pending} />
              )}
            </Field>
          ))}
          <FieldSet disabled={pending}>
            <FieldLegend variant="label">Languages spoken</FieldLegend>
            <FieldDescription>Select all that apply.</FieldDescription>
            <FieldGroup data-slot="checkbox-group">
              {languages.map((language) => (
                <Field
                  key={language}
                  orientation="horizontal"
                  data-disabled={pending}
                >
                  <Checkbox
                    id={`language-${language}`}
                    name="languages"
                    value={language}
                    onCheckedChange={(checked) =>
                      setFieldFilled(`language-${language}`, checked)
                    }
                    disabled={pending}
                  />
                  <FieldLabel
                    htmlFor={`language-${language}`}
                    className="font-normal"
                  >
                    {language}
                  </FieldLabel>
                </Field>
              ))}
            </FieldGroup>
          </FieldSet>
          <Field data-disabled={pending}>
            <FieldLabel htmlFor="yearsExperience">
              Years of professional experience
            </FieldLabel>
            <Input
              id="yearsExperience"
              name="yearsExperience"
              type="number"
              min={6}
              max={80}
              step={1}
              required
              disabled={pending}
              aria-describedby="experience-help"
            />
            <FieldDescription id="experience-help">
              A minimum of 6 years is required.
            </FieldDescription>
          </Field>
          <Field data-disabled={pending}>
            <FieldLabel htmlFor="coverLetter">Cover letter</FieldLabel>
            <Textarea
              id="coverLetter"
              name="coverLetter"
              rows={20}
              className="min-h-48"
              maxLength={5000}
              required
              disabled={pending}
              aria-describedby="coverLetter-help"
            />
            <FieldDescription id="coverLetter-help">
              Briefly introduce yourself, highlight your relevant expertise, and
              explain why you would like to join HGCG’s Pan-African Pool of
              Experts. Please keep it short.
            </FieldDescription>
          </Field>
          <Field data-disabled={pending} className="*:data-[slot=button]:w-fit">
            <FieldLabel htmlFor="resume">Resume</FieldLabel>
            <Button
              type="button"
              variant="muted"
              size="md"
              className="w-fit"
              disabled={pending}
              aria-controls="resume"
              aria-describedby="resume-help"
              onClick={() => resumeInputRef.current?.click()}
            >
              <UploadIcon data-icon="inline-start" aria-hidden="true" />
              {resumeFileName ? "Replace resume" : "Upload resume"}
            </Button>
            {resumeFileName ? (
              <div className="flex min-h-11 items-center gap-2 rounded-lg border border-input px-3">
                <span
                  className="min-w-0 flex-1 truncate text-sm"
                  title={resumeFileName}
                >
                  {resumeFileName}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0"
                  disabled={pending}
                  onClick={() => {
                    if (resumeInputRef.current) {
                      resumeInputRef.current.value = "";
                    }
                    setResumeFileName("");
                  }}
                  aria-label="Remove resume"
                >
                  <XIcon aria-hidden="true" />
                  Remove
                </Button>
              </div>
            ) : null}
            <Input
              ref={resumeInputRef}
              id="resume"
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              required
              disabled={pending}
              aria-describedby="resume-help"
              className="sr-only"
              tabIndex={-1}
              onChange={(event) =>
                setResumeFileName(event.currentTarget.files?.[0]?.name ?? "")
              }
            />
            <FieldDescription id="resume-help">
              Upload a PDF, DOC, or DOCX file, up to 5 MB.
            </FieldDescription>
          </Field>
          <Field orientation="horizontal" data-disabled={pending}>
            <Checkbox
              id="consent"
              name="consent"
              value="yes"
              onCheckedChange={(checked) => setFieldFilled("consent", checked)}
              required
              disabled={pending}
            />
            <FieldLabel htmlFor="consent" className="font-normal">
              I confirm that my details are accurate and agree that HGCG may
              store and use them to review my application and consider me for
              consulting assignments.
            </FieldLabel>
          </Field>
          <Button
            variant="secondary"
            size="lg"
            className="w-fit"
            type="submit"
            disabled={pending || !isComplete}
          >
            {pending && <Spinner data-icon="inline-start" />}
            {pending ? "Submitting…" : "Submit application"}
          </Button>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
