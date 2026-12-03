import assert from "node:assert/strict";
import test from "node:test";
import { formatPhoneInput, getPhoneInputChange, isValidPhoneInput } from "./phone-input";

for (const [value, country, valid] of [
  ["", "US", false],
  ["123", "UG", false],
  ["1234567890", "US", false],
  ["2025550123", "US", true],
  ["0772 123456", "UG", true],
  ["0772 123456", "US", false],
  ["+256772123456", "US", true],
  ["call +256772123456", "UG", false],
  ["+12025550123 ext. 123", "US", false],
] as const) {
  test(`validates ${JSON.stringify(value)} for ${country}`, () => {
    assert.equal(isValidPhoneInput(value, country), valid);
  });
}

for (const [value, country, expected] of [
  ["2025550123", "US", "202 555 0123"],
  ["0772123456", "UG", "0772 123456"],
  ["772123456", "UG", "772 123456"],
  ["2079460018", "GB", "20 7946 0018"],
  ["", "US", ""],
  ["+12025550123", "US", "+1 202 555 0123"],
] as const) {
  test(`formats ${value} for ${country}`, () => assert.equal(formatPhoneInput(value, country), expected));
}

test("rejects extra digits for the selected country", () => {
  assert.equal(getPhoneInputChange("772123456", "7721234567", 10, "UG", "insertText").value, "772123456");
});

test("accepts a formatted paste", () => {
  assert.equal(getPhoneInputChange("", "(202) 555-0123", 14, "US", "insertFromPaste").value, "2025550123");
});

test("preserves the caret when inserting in the middle", () => {
  assert.deepEqual(getPhoneInputChange("202550123", "202 555 0123", 7, "US", "insertText"), { value: "2025550123", caret: 7 });
});

test("backspaces through a formatting separator", () => {
  assert.deepEqual(getPhoneInputChange("2025550123", "202555 0123", 3, "US", "deleteContentBackward"), { value: "205550123", caret: 2 });
});

test("allows clearing the number", () => {
  assert.deepEqual(getPhoneInputChange("2025550123", "", 0, "US", "deleteContentBackward"), { value: "", caret: 0 });
});
