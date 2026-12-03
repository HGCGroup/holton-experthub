import {
	formatIncompletePhoneNumber,
	getCountryCallingCode,
	parseIncompletePhoneNumber,
	parsePhoneNumberFromString,
	validatePhoneNumberLength,
	type CountryCode,
} from "libphonenumber-js/max";

export function isValidPhoneInput(value: string, country: CountryCode) {
	const phone = parsePhoneNumberFromString(value, { defaultCountry: country, extract: false });
	return Boolean(phone?.isValid() && !phone.ext);
}

export function formatPhoneInput(value: string, country: CountryCode) {
	if (!value || value.startsWith("+")) return formatIncompletePhoneNumber(value, country);
	const prefix = `+${getCountryCallingCode(country)}`;
	return formatIncompletePhoneNumber(`${prefix}${value}`).slice(prefix.length).trimStart();
}

export function getPhoneInputChange(
	previousValue: string,
	input: string,
	cursor: number,
	country: CountryCode,
	inputType: string,
) {
	let value = parseIncompletePhoneNumber(input);
	let position = parseIncompletePhoneNumber(input.slice(0, cursor)).length;
	// Deleting an inserted separator should also remove the adjacent digit.
	if (value === parseIncompletePhoneNumber(previousValue)) {
		if (inputType === "deleteContentBackward" && position > 0) {
			value = value.slice(0, position - 1) + value.slice(position);
			position--;
		} else if (inputType === "deleteContentForward") {
			value = value.slice(0, position) + value.slice(position + 1);
		}
	}
	const previous = parseIncompletePhoneNumber(previousValue);
	if (value.length >= previous.length && validatePhoneNumberLength(value, country) === "TOO_LONG") {
		return {
			value: previousValue,
			caret: Math.max(
				0,
				Math.min(
					cursor - (value.length - previous.length),
					formatPhoneInput(previousValue, country).length,
				),
			),
		};
	}
	const formatted = formatPhoneInput(value, country);
	let caret = 0;
	while (
		caret < formatted.length &&
		parseIncompletePhoneNumber(formatted.slice(0, caret)).length < position
	) {
		caret++;
	}
	return { value, caret };
}
