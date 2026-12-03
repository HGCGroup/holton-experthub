"use client";

import { useState } from "react";
import { getCountryCallingCode, type CountryCode } from "libphonenumber-js/max";
import { Button } from "@/components/ui/button";
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput,
  ComboboxItem, ComboboxList, ComboboxTrigger,
} from "@/components/ui/combobox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { FieldError } from "@/components/ui/field";
import { formatPhoneInput, getPhoneInputChange, isValidPhoneInput } from "@/lib/phone-input";

import { phoneCountries as countries } from "@/lib/countries";

export function PhoneInput({ id, disabled = false, country, onCountryChange, value: phone, onValueChange }: {
  id: string;
  disabled?: boolean;
  country: CountryCode;
  onCountryChange: (country: CountryCode) => void;
  value: string;
  onValueChange: (value: string) => void;
}) {
  const [touched, setTouched] = useState(false);
  const showError = touched && Boolean(phone) && !isValidPhoneInput(phone, country);
  const selectedCountry = countries.find((item) => item.value === country)!;
  const flag = String.fromCodePoint(...country.split("").map((letter) => letter.charCodeAt(0) + 127397));

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
      <input type="hidden" name="phoneCountry" value={country} disabled={disabled} />
      <Combobox
        items={countries}
        value={selectedCountry}
        onValueChange={(item) => { if (item) onCountryChange(item.value); }}
        disabled={disabled}
      >
        <ComboboxTrigger
          render={<Button type="button" variant="outline" size="icon" />}
          className="w-10 rounded-lg [&>svg]:hidden"
          aria-label={`Phone country: ${selectedCountry.label}`}
        >
          <span aria-hidden="true">{flag}</span>
        </ComboboxTrigger>
        <ComboboxContent className="w-72">
          <ComboboxInput aria-label="Search phone countries" placeholder="Search countries…" showTrigger={false} />
          <ComboboxEmpty>No countries found.</ComboboxEmpty>
          <ComboboxList>
            {(item: (typeof countries)[number]) => (
              <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <InputGroup>
        {!phone.startsWith("+") && (
          <InputGroupAddon>+{getCountryCallingCode(country)}</InputGroupAddon>
        )}
        <InputGroupInput
          id={id}
          name="phone"
          type="tel"
          autoComplete="tel-national"
          required
          aria-invalid={showError || undefined}
          aria-describedby={showError ? `${id}-error` : undefined}
          onBlur={() => setTouched(true)}
          disabled={disabled}
          maxLength={50}
          value={formatPhoneInput(phone, country)}
          onChange={(event) => {
            const input = event.currentTarget;
            const { value, caret } = getPhoneInputChange(
              phone, input.value, input.selectionStart ?? input.value.length,
              country, (event.nativeEvent as InputEvent).inputType,
            );
            onValueChange(value);
            requestAnimationFrame(() => {
              if (document.activeElement === input) input.setSelectionRange(caret, caret);
            });
          }}
        />
      </InputGroup>
      {showError && (
        <FieldError id={`${id}-error`} className="col-span-2">
          Enter a valid phone number for the selected country code.
        </FieldError>
      )}
    </div>
  );
}
