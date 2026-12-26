// Unit tests for the Wage Line rule engine (site/wage-rules.js).
// Run: node --test "site/tests/*.test.mjs"
import assert from "node:assert/strict";
import test from "node:test";
import {
  checkWage,
  getRulebook,
  getNextSteps,
  normalizeInput,
  MIN_WAGE,
  RULES,
  NEXT_STEPS,
  HELP_LINES,
} from "../wage-rules.js";

const base = {
  payType: "hourly",
  payAmount: 10700,
  daysPerWeek: 5,
  hoursPerDay: 8,
  breakMinutes: 60,
  overtimeHoursPerWeek: 0,
  nightHoursPerWeek: 0,
  holidayHoursPerWeek: 0,
  employees: "fiveOrMore",
  payYear: 2027,
  tenureMonths: 0,
  probation: false,
};

function check(overrides = {}) {
  return checkWage({ ...base, ...overrides });
}

test("the published minimum wage table matches the two Ministry notices", () => {
  assert.equal(MIN_WAGE[2026].hourly, 10320);
  assert.equal(MIN_WAGE[2026].monthly209, 2156880);
  assert.equal(MIN_WAGE[2027].hourly, 10700);
  assert.equal(MIN_WAGE[2027].monthly209, 2236300);
  assert.equal(Math.round(10700 * 209), 2236300);
  // Every rule keeps its Korean text and a source link.
  assert.ok(RULES.length >= 15);
  for (const rule of RULES) {
    assert.ok(rule.ko.length > 20, `${rule.id} has no Korean quote`);
    assert.ok(rule.law.length > 3);
    assert.match(rule.source, /^https:\/\//);
    assert.ok(rule.en.length > 20);
  }
});

test("a 40-hour week is 209 standard hours a month", () => {
  const r = check();
  assert.equal(r.ok, true);
  assert.equal(r.schedule.scheduledWeekly, 40);
  assert.equal(r.weeklyHolidayHours, 8);
  assert.equal(r.weeklyStandardHours, 48);
  assert.equal(r.monthlyStandardHours, 209);
  assert.equal(r.hourlyEquivalent, 10700);
  assert.equal(r.belowMinimum, false);
  assert.equal(r.requiredMonthlyAtMinimum, 2236300);
});

test("hourly wage one won below the 2027 minimum is a shortfall of the right size", () => {
  const r = check({ payAmount: 10699 });
  assert.equal(r.belowMinimum, true);
  assert.equal(r.minimumShortfallPerMonth, 209); // 1 won x 209 hours
  assert.equal(r.requiredMonthlyAtMinimum, 2236300);
});

test("10,320 won an hour in 2027 is 79,420 won short a month", () => {
  const r = check({ payAmount: 10320, payYear: 2027 });
  assert.equal(r.belowMinimum, true);
  assert.equal(r.minimum.hourly, 10700);
  assert.equal(r.minimumShortfallPerMonth, 79420); // 380 x 209
  assert.equal(r.findings[0].code, "min_wage");
  assert.equal(r.findings[0].status, "violation");
});

test("the same 10,320 won an hour meets the 2026 minimum", () => {
  const r = check({ payAmount: 10320, payYear: 2026 });
  assert.equal(r.minimum.hourly, 10320);
  assert.equal(r.belowMinimum, false);
  assert.equal(r.minimumShortfallPerMonth, 0);
});

test("a monthly salary is converted with the statutory standard hours", () => {
  const r = check({ payType: "monthly", payAmount: 2050000, payYear: 2027 });
  assert.equal(r.monthlyStandardHours, 209);
  assert.equal(r.hourlyEquivalent, 9809); // 2,050,000 / 209 = 9,808.61
  assert.equal(r.belowMinimum, true);
  assert.equal(r.minimumShortfallPerMonth, 186300);
});

test("a salary at the official 2027 monthly figure meets the minimum exactly", () => {
  const r = check({ payType: "monthly", payAmount: 2236300, payYear: 2027 });
  assert.equal(r.hourlyEquivalent, 10700);
  assert.equal(r.belowMinimum, false);
});

test("part-time hours scale the paid weekly holiday: 20 hours a week", () => {
  const r = check({ payAmount: 10700, daysPerWeek: 5, hoursPerDay: 4 });
  assert.equal(r.schedule.scheduledWeekly, 20);
  assert.equal(r.weeklyHolidayQualified, true);
  assert.equal(r.weeklyHolidayHours, 4); // 20 / 5
  assert.equal(r.weeklyStandardHours, 24);
  assert.equal(r.monthlyStandardHours, 104); // round(24 x 4.3452)
  assert.equal(r.hourlyEquivalent, 10700);
  assert.equal(r.belowMinimum, false);
});

test("under 15 hours a week: no weekly holiday, no annual leave", () => {
  const r = check({ daysPerWeek: 3, hoursPerDay: 4, tenureMonths: 30 });
  assert.equal(r.schedule.scheduledWeekly, 12);
  assert.equal(r.weeklyHolidayQualified, false);
  assert.equal(r.weeklyHolidayHours, 0);
  assert.equal(r.monthlyStandardHours, 52); // round(12 x 4.3452)
  assert.equal(r.annualLeaveDays, 0);
  assert.equal(r.severance.eligible, false);
  const codes = r.findings.map((f) => f.code);
  assert.ok(codes.includes("weekly_holiday"));
  assert.ok(r.findings.find((f) => f.code === "weekly_holiday").detail.includes("15 hours"));
});

test("overtime adds 50% on the ordinary hourly wage", () => {
  const r = check({ overtimeHoursPerWeek: 10 });
  assert.equal(r.premium.overtime, 232470); // 10 x 10,700 x 0.5 x 4.3452
  assert.equal(r.premium.night, 0);
  assert.equal(r.premium.holiday, 0);
  assert.equal(r.premium.total, 232470);
  const f = r.findings.find((x) => x.code === "overtime_pay");
  assert.equal(f.status, "violation");
  assert.ok(f.detail.includes("50%"));
});

test("night work adds 50% and holiday work adds 50% up to 8 hours, 100% beyond", () => {
  const night = check({ nightHoursPerWeek: 5 });
  assert.equal(night.premium.night, 116235); // 5 x 10,700 x 0.5 x 4.3452
  const holiday = check({ holidayHoursPerWeek: 10 });
  // (8 x 10,700 x 0.5 + 2 x 10,700 x 1.0) x 4.3452 = 64,200 x 4.3452
  assert.equal(holiday.premium.holiday, 278964);
  const eight = check({ holidayHoursPerWeek: 8 });
  assert.equal(eight.premium.holiday, 185976); // 8 x 10,700 x 0.5 x 4.3452
});

test("more than 12 overtime hours a week raises the art. 53(1) warning", () => {
  const r = check({ overtimeHoursPerWeek: 12 });
  assert.equal(r.findings.some((f) => f.code === "overtime_cap"), false);
  const over = check({ overtimeHoursPerWeek: 13 });
  const f = over.findings.find((x) => x.code === "overtime_cap");
  assert.ok(f);
  assert.equal(f.status, "warning");
});

test("a schedule beyond 40 hours a week is flagged as overtime", () => {
  const r = check({ daysPerWeek: 6, hoursPerDay: 8 });
  assert.equal(r.schedule.scheduledWeekly, 48);
  const f = r.findings.find((x) => x.code === "weekly_40h");
  assert.equal(f.status, "warning");
  assert.ok(f.detail.includes("48"));
});

test("rest breaks: 8 hours needs 60 minutes, 4 hours needs 30", () => {
  assert.equal(check({ hoursPerDay: 8, breakMinutes: 60 }).findings.find((f) => f.code === "rest_break").status, "ok");
  assert.equal(check({ hoursPerDay: 8, breakMinutes: 30 }).findings.find((f) => f.code === "rest_break").status, "violation");
  assert.equal(check({ hoursPerDay: 4, breakMinutes: 0 }).findings.find((f) => f.code === "rest_break").status, "violation");
  assert.equal(check({ hoursPerDay: 4, breakMinutes: 30 }).findings.find((f) => f.code === "rest_break").status, "ok");
  assert.equal(check({ hoursPerDay: 3, breakMinutes: 0 }).findings.find((f) => f.code === "rest_break").status, "ok");
});

test("annual leave: one day a month in the first year, 15 after, +1 every two years from year 3, capped at 25", () => {
  assert.equal(check({ tenureMonths: 5 }).annualLeaveDays, 5);
  assert.equal(check({ tenureMonths: 11 }).annualLeaveDays, 11);
  assert.equal(check({ tenureMonths: 12 }).annualLeaveDays, 15);
  assert.equal(check({ tenureMonths: 35 }).annualLeaveDays, 15);
  assert.equal(check({ tenureMonths: 36 }).annualLeaveDays, 16);
  assert.equal(check({ tenureMonths: 100 }).annualLeaveDays, 18); // 8 years: 15 + floor(7/2)
  assert.equal(check({ tenureMonths: 600 }).annualLeaveDays, 25);
});

test("severance starts at one year: 30 days' average wage per year of service", () => {
  const r12 = check({ payType: "monthly", payAmount: 2236300, tenureMonths: 12 });
  assert.equal(r12.severance.eligible, true);
  assert.equal(r12.severance.estimate, 2236300);
  const r24 = check({ payType: "monthly", payAmount: 2236300, tenureMonths: 24 });
  assert.equal(r24.severance.estimate, 4472600);
  const r11 = check({ tenureMonths: 11 });
  assert.equal(r11.severance.eligible, false);
});

test("30 days' notice applies after 3 months", () => {
  assert.equal(check({ tenureMonths: 3 }).notice.eligible, true);
  assert.equal(check({ tenureMonths: 2 }).notice.eligible, false);
});

test("a workplace with fewer than 5 employees keeps the minimum wage but loses the premiums", () => {
  const r = check({
    employees: "underFive",
    overtimeHoursPerWeek: 10,
    holidayHoursPerWeek: 8,
    tenureMonths: 30,
  });
  assert.equal(r.premium.total, 0);
  assert.equal(r.annualLeaveDays, 0);
  assert.ok(r.findings.some((f) => f.code === "small_workplace"));
  // The minimum wage still applies.
  const low = check({ employees: "underFive", payAmount: 9000 });
  assert.equal(low.belowMinimum, true);
  // And severance still applies.
  assert.equal(r.severance.eligible, true);
});

test("the 90% probation rate applies only in the first three months", () => {
  const p = check({ payAmount: 9700, probation: true, tenureMonths: 2 });
  assert.equal(p.minimum.hourly, 9630); // 10,700 x 0.9
  assert.equal(p.minimum.probationApplied, true);
  assert.equal(p.belowMinimum, false); // 9,700 >= 9,630
  const late = check({ payAmount: 9700, probation: true, tenureMonths: 4 });
  assert.equal(late.minimum.hourly, 10700);
  assert.equal(late.belowMinimum, true);
  // Without the flag the reduction never applies.
  assert.equal(check({ payAmount: 9700, tenureMonths: 2 }).minimum.hourly, 10700);
});

test("bad input is refused with a reason and changes nothing", () => {
  assert.equal(check({ payAmount: 0 }).ok, false);
  assert.equal(check({ payAmount: -5 }).ok, false);
  assert.equal(check({ daysPerWeek: 8 }).ok, false);
  assert.equal(check({ hoursPerDay: 0 }).ok, false);
  assert.equal(check({ breakMinutes: -1 }).ok, false);
  assert.equal(check({ overtimeHoursPerWeek: 61 }).ok, false);
  assert.equal(normalizeInput({ payAmount: "abc" }).ok, false);
  assert.match(check({ payAmount: 0 }).reason, /payAmount/);
});

test("missing optional fields take the defaults the tools list", () => {
  const r = checkWage({ payAmount: 10700 });
  assert.equal(r.ok, true);
  assert.equal(r.schedule.daysPerWeek, 5);
  assert.equal(r.schedule.hoursPerDay, 8);
  assert.equal(r.payYear, 2027);
  assert.equal(r.employees, "fiveOrMore");
});

test("the Korean sentence carries the article number and the amount", () => {
  const r = check({ payAmount: 9800 });
  const first = r.sentences[0];
  assert.equal(first.topic, "minimum_wage");
  assert.ok(first.ko.includes("최저임금법 제6조"));
  assert.ok(first.ko.includes("10,700원"));
  assert.ok(first.ko.includes("원"));
  assert.ok(first.en.includes("Minimum Wage Act art. 6"));
  const ot = check({ overtimeHoursPerWeek: 10 }).sentences.find((s) => s.topic === "overtime");
  assert.ok(ot.ko.includes("근로기준법 제56조 제1항"));
  assert.ok(ot.ko.includes("232,470원"));
});

test("nothing is owed: no minimum-wage sentence, and an ok finding", () => {
  const r = check({ payAmount: 12000 });
  assert.equal(r.sentences.some((s) => s.topic === "minimum_wage"), false);
  assert.equal(r.findings.find((f) => f.code === "min_wage").status, "ok");
});

test("the rulebook and next steps expose the same data the page shows", () => {
  const book = getRulebook();
  assert.equal(book.minimumWage[2027].hourly, 10700);
  assert.equal(book.rules.length, RULES.length);
  assert.equal(book.helpLines.length, HELP_LINES.length);
  assert.deepEqual(Object.keys(book.nextSteps), Object.keys(NEXT_STEPS));
  const unpaid = getNextSteps("wages_unpaid");
  assert.equal(unpaid.ok, true);
  assert.ok(unpaid.steps.length >= 5);
  assert.ok(unpaid.steps.join(" ").includes("1350"));
  const all = getNextSteps();
  assert.equal(all.ok, true);
  assert.deepEqual(Object.keys(all.topics).sort(), Object.keys(NEXT_STEPS).sort());
  const bad = getNextSteps("nope");
  assert.equal(bad.ok, false);
  assert.match(bad.reason, /Unknown topic/);
});
