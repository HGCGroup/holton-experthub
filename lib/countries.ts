import { getCountries, getCountryCallingCode } from "libphonenumber-js/max";

const names = new Intl.DisplayNames(["en"], { type: "region" });

export const countries = getCountries().map((value) => ({
  value,
  label: names.of(value) ?? value,
})).sort((a, b) => a.label.localeCompare(b.label, "en"));

export const phoneCountries = countries.map(({ value, label }) => ({
  value,
  label: `${label} (+${getCountryCallingCode(value)})`,
}));
