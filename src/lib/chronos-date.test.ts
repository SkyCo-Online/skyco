import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { chronosDateInputValue } from "./chronos-date";

test("Chronos date input uses the viewer's local day across a UTC boundary", () => {
  const instant = new Date("2026-12-26T14:30:00.000Z");

  assert.equal(chronosDateInputValue(instant, "Australia/Brisbane"), "2026-12-27");
  assert.equal(chronosDateInputValue(instant, "UTC"), "2026-12-26");
});

test("Chronos local date formatting handles year rollover and zero-padded fields", () => {
  const instant = new Date("2026-12-31T14:30:00.000Z");

  assert.equal(chronosDateInputValue(instant, "Australia/Brisbane"), "2027-01-01");
  assert.equal(chronosDateInputValue(new Date("2026-01-02T00:00:00.000Z"), "UTC"), "2026-01-02");
});
const chronosComponent = readFileSync(
  new URL("../components/experiences/ChronosCalendars.tsx", import.meta.url),
  "utf8",
);

test("Chronos follows route date changes after browser navigation", () => {
  const routeDateEffect = chronosComponent.match(
    /useEffect\(\(\) => \{([\s\S]*?)\}, \[initialDate\]\);/,
  );
  assert.ok(routeDateEffect, "the route-date effect must rerun when the URL date changes");
  assert.ok(
    (routeDateEffect[1] ?? "").includes("setValue(initialDate ?? chronosDateInputValue())"),
  );
  assert.match(routeDateEffect[1] ?? "", /setHydrated\(true\)/);
});

test("Chronos Copy link falls back to a selectable prompt when clipboard is unavailable", () => {
  const labelIndex = chronosComponent.indexOf("Copy link");
  assert.notEqual(labelIndex, -1, "the Copy link action must exist");
  const buttonStart = chronosComponent.lastIndexOf("<Button", labelIndex);
  const buttonEnd = chronosComponent.indexOf("</Button>", labelIndex);
  assert.ok(buttonStart >= 0 && buttonEnd > buttonStart, "the Copy link button must be complete");

  const button = chronosComponent.slice(buttonStart, buttonEnd + "</Button>".length);
  assert.ok(button.includes("navigator.clipboard.writeText(url)"));
  assert.ok(button.includes('window.prompt("Copy this link", url)'));
  assert.ok(button.includes('setCopyStatus("Copy the link from the prompt.")'));
  assert.ok(button.includes('setCopyStatus("Copy unavailable in this browser.")'));
});
