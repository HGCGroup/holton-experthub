"use client";

import { useState } from "react";
import type { CountryCode } from "libphonenumber-js/max";
import { Button } from "@/components/ui/button";
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput,
  ComboboxItem, ComboboxList, ComboboxTrigger,
} from "@/components/ui/combobox";
import { countries } from "@/lib/countries";

type Country = (typeof countries)[number];

export function CountrySelect({ id, disabled = false, onCountryChange }: {
  id: string;
  disabled?: boolean;
  onCountryChange: (country: CountryCode) => void;
}) {
  const [country, setCountry] = useState<Country | null>(null);

  return (
    <Combobox
      items={countries}
      name="country"
      value={country}
      onValueChange={(item) => {
        setCountry(item);
        if (item) onCountryChange(item.value);
      }}
      itemToStringValue={(item) => item.label}
      required
      disabled={disabled}
    >
      <ComboboxTrigger
        id={id}
        render={<Button type="button" variant="outline" />}
        className="w-full justify-between rounded-lg"
      >
        {country?.label ?? "Select a country"}
      </ComboboxTrigger>
      <ComboboxContent className="w-(--anchor-width)">
        <ComboboxInput aria-label="Search location countries" placeholder="Search countries…" showTrigger={false} />
        <ComboboxEmpty>No countries found.</ComboboxEmpty>
        <ComboboxList>
          {(item: Country) => (
            <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
