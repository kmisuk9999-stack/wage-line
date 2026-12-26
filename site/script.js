// Wage Line — page script.
//
// Exports App.page, the one page object the form, the agent actions
// (site-actions.js) and the action bridge (bridge/bridge-actions.js) all call.
// Everything numeric lives in wage-rules.js; this file only reads the form,
// keeps a little page state and draws the results.
import {
  checkWage,
  getRulebook,
  getNextSteps,
  MIN_WAGE,
  RULES,
  HELP_LINES,
  NEXT_STEPS,
  won,
} from "./wage-rules.js";

const STORAGE_KEY = "wageline.saved.v1";
const MAX_SAVED = 12;

const DEFAULTS = Object.freeze({
  payType: "hourly",
  payAmount: 10320,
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
});

const FORM_FIELDS = Object.freeze({
  payAmount: "pay-amount",
  daysPerWeek: "days-per-week",
  hoursPerDay: "hours-per-day",
  breakMinutes: "break-minutes",
  overtimeHoursPerWeek: "overtime-hours",
  nightHoursPerWeek: "night-hours",
  holidayHoursPerWeek: "holiday-hours",
  tenureMonths: "tenure-months",
});

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function inBrowser() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function storage() {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    // Storage can be blocked; the page still works without it.
  }
  return null;
}

/**
 * The page object. Its methods are pure enough for the agent actions to wrap:
 * they validate, return {ok:false, reason} on bad input and never throw on
 * ordinary visitor mistakes.
 */
class WageLinePage {
  static state = {
    version: 0,
    input: { ...DEFAULTS },
    result: null,
    saved: null,
    nextTopic: "wages_unpaid",
  };

  static savedChecks() {
    if (WageLinePage.state.saved !== null) return WageLinePage.state.saved;
    const store = storage();
    let list = [];
    if (store) {
      try {
        const raw = store.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) list = parsed;
        }
      } catch {
        list = [];
      }
    }
    WageLinePage.state.saved = list;
    return list;
  }

  static persistSaved() {
    const store = storage();
    if (!store) return;
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(WageLinePage.state.saved || []));
    } catch {
      // Quota or privacy mode: keep the list in memory for this tab.
    }
  }

  /** Read the form into a plain input object. */
  static readForm() {
    const input = { ...DEFAULTS };
    if (typeof document === "undefined") return input;
    const payType = document.getElementById("pay-type");
    if (payType) input.payType = payType.value === "monthly" ? "monthly" : "hourly";
    for (const [key, id] of Object.entries(FORM_FIELDS)) {
      const field = document.getElementById(id);
      if (field && field.value !== "" && field.value !== undefined) {
        const n = Number(field.value);
        if (Number.isFinite(n)) input[key] = n;
      }
    }
    const employees = document.getElementById("employees");
    if (employees) input.employees = employees.value === "underFive" ? "underFive" : "fiveOrMore";
    const payYear = document.getElementById("pay-year");
    if (payYear) input.payYear = Number(payYear.value) === 2026 ? 2026 : 2027;
    const probation = document.getElementById("probation");
    if (probation) input.probation = Boolean(probation.checked);
    return input;
  }

  /** Put an input object back into the form. */
  static writeForm(input) {
    if (typeof document === "undefined") return;
    const payType = document.getElementById("pay-type");
    if (payType) payType.value = input.payType === "monthly" ? "monthly" : "hourly";
    for (const [key, id] of Object.entries(FORM_FIELDS)) {
      const field = document.getElementById(id);
      if (field) field.value = String(input[key] ?? DEFAULTS[key]);
    }
    const employees = document.getElementById("employees");
    if (employees) employees.value = input.employees === "underFive" ? "underFive" : "fiveOrMore";
    const payYear = document.getElementById("pay-year");
    if (payYear) payYear.value = String(input.payYear === 2026 ? 2026 : 2027);
    const probation = document.getElementById("probation");
    if (probation) probation.checked = Boolean(input.probation);
  }

  /**
   * Page state for the assistant: what the form says, the last result in short
   * form, and the checks the visitor saved in this browser.
   */
  static getState() {
    const result = WageLinePage.state.result;
    const saved = WageLinePage.savedChecks();
    return {
      version: WageLinePage.state.version,
      form: WageLinePage.state.input,
      lastResult: result
        ? {
            ok: result.ok,
            payYear: result.payYear,
            minimumHourly: result.minimum.hourly,
            hourlyEquivalent: result.hourlyEquivalent,
            monthlyStandardHours: result.monthlyStandardHours,
            belowMinimum: result.belowMinimum,
            minimumShortfallPerMonth: result.minimumShortfallPerMonth,
            premiumTotal: result.premium.total,
            findings: result.findings.map((f) => ({ code: f.code, status: f.status, title: f.title })),
          }
        : null,
      saved: saved.map((s) => ({ id: s.id, label: s.label, savedAt: s.savedAt, summary: s.summary })),
      nextTopic: WageLinePage.state.nextTopic,
      minimumWage: { 2026: MIN_WAGE[2026].hourly, 2027: MIN_WAGE[2027].hourly },
    };
  }

  /** The rulebook (minimum wage table, rules with Korean quotes, help lines). */
  static rulebook() {
    return getRulebook();
  }

  /**
   * Run the check. Updates the page state and draws the result.
   *
   * :param args: raw input fields; missing fields take their defaults.
   * :return: the check result, or {ok:false, reason}.
   */
  static checkPay(args) {
    const raw = args && typeof args === "object" ? args : {};
    const merged = { ...DEFAULTS, ...raw };
    const result = checkWage(merged);
    if (!result.ok) {
      WageLinePage.drawError(result.reason);
      return result;
    }
    WageLinePage.state.input = {
      payType: merged.payType === "monthly" ? "monthly" : "hourly",
      payAmount: Number(merged.payAmount),
      daysPerWeek: Number(merged.daysPerWeek),
      hoursPerDay: Number(merged.hoursPerDay),
      breakMinutes: Number(merged.breakMinutes),
      overtimeHoursPerWeek: Number(merged.overtimeHoursPerWeek),
      nightHoursPerWeek: Number(merged.nightHoursPerWeek),
      holidayHoursPerWeek: Number(merged.holidayHoursPerWeek),
      employees: merged.employees === "underFive" ? "underFive" : "fiveOrMore",
      payYear: Number(merged.payYear) === 2026 ? 2026 : 2027,
      tenureMonths: Number(merged.tenureMonths),
      probation: merged.probation === true,
    };
    WageLinePage.state.result = result;
    WageLinePage.afterChange();
    return result;
  }

  /** Next steps for a situation topic. */
  static nextSteps(topic) {
    const answer = getNextSteps(topic);
    if (answer.ok) {
      if (topic && Object.hasOwn(NEXT_STEPS, topic)) {
        WageLinePage.state.nextTopic = topic;
        WageLinePage.drawNextSteps();
        WageLinePage.afterChange();
      }
    }
    return answer;
  }

  /**
   * Save the check in this browser, so the visitor can compare offers or keep it
   * after closing the tab. A write action: it changes the page's saved list.
   */
  static saveCheck(args) {
    const raw = args && typeof args === "object" ? args : {};
    const label = String(raw.label ?? "").trim().slice(0, 60) || "Saved check";
    const inputKeys = ["payType", "payAmount", "daysPerWeek", "hoursPerDay", "breakMinutes", "overtimeHoursPerWeek", "nightHoursPerWeek", "holidayHoursPerWeek", "employees", "payYear", "tenureMonths", "probation"];
    const base = { ...WageLinePage.state.input };
    for (const key of inputKeys) {
      if (raw[key] !== undefined) base[key] = raw[key];
    }
    const result = checkWage(base);
    if (!result.ok) return result;

    const list = WageLinePage.savedChecks();
    const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const entry = {
      id,
      label,
      savedAt: new Date().toISOString(),
      input: { ...base },
      summary: {
        hourlyEquivalent: result.hourlyEquivalent,
        minimumHourly: result.minimum.hourly,
        belowMinimum: result.belowMinimum,
        minimumShortfallPerMonth: result.minimumShortfallPerMonth,
        premiumTotal: result.premium.total,
        payYear: result.payYear,
      },
    };
    list.unshift(entry);
    if (list.length > MAX_SAVED) list.length = MAX_SAVED;
    WageLinePage.state.saved = list;
    WageLinePage.persistSaved();
    WageLinePage.state.version += 1;
    WageLinePage.state.result = result;
    WageLinePage.state.input = { ...base };
    WageLinePage.afterChange();
    return { ok: true, saved: entry, count: list.length, version: WageLinePage.state.version };
  }

  /** Remove one saved check by id. */
  static removeSavedCheck(args) {
    const id = String(args?.id ?? "");
    const list = WageLinePage.savedChecks();
    const at = list.findIndex((entry) => entry.id === id);
    if (at < 0) return { ok: false, reason: "No saved check has that id." };
    const [removed] = list.splice(at, 1);
    WageLinePage.persistSaved();
    WageLinePage.state.version += 1;
    WageLinePage.afterChange();
    return { ok: true, removed: { id: removed.id, label: removed.label }, count: list.length, version: WageLinePage.state.version };
  }

  // ---------------------------------------------------------------- drawing

  static afterChange() {
    WageLinePage.drawResult();
    WageLinePage.drawSaved();
  }

  static drawError(reason) {
    if (!inBrowser()) return;
    const box = document.getElementById("check-error");
    if (!box) return;
    box.textContent = reason || "";
    box.hidden = !reason;
  }

  static drawResult() {
    if (!inBrowser()) return;
    const empty = document.getElementById("check-empty");
    const box = document.getElementById("check-result");
    if (!empty || !box) return;
    const r = WageLinePage.state.result;
    if (!r || !r.ok) {
      empty.hidden = false;
      box.hidden = true;
      box.replaceChildren();
      return;
    }
    empty.hidden = true;
    box.hidden = false;
    box.replaceChildren();

    const verdict = el("div", `verdict ${r.belowMinimum ? "bad" : "good"}`);
    verdict.append(el("p", "verdict-label", r.belowMinimum ? "Below the minimum wage" : "At or above the minimum wage"));
    verdict.append(
      el(
        "p",
        "verdict-number",
        r.belowMinimum
          ? `${won(r.minimumShortfallPerMonth)} short each month`
          : `${won(r.hourlyEquivalent)} an hour · minimum ${won(r.minimum.hourly)}`,
      ),
    );
    verdict.append(
      el(
        "p",
        "verdict-detail",
        `Minimum for ${r.payYear}: ${won(r.minimum.hourly)} an hour (${r.minimum.noticeEn}). ` +
          `Your ${r.monthlyStandardHours} standard hours a month require ${won(r.requiredMonthlyAtMinimum)}.`,
      ),
    );
    box.append(verdict);

    const facts = el("dl", "facts");
    const fact = (label, value) => {
      facts.append(el("dt", null, label));
      facts.append(el("dd", null, value));
    };
    fact("Scheduled hours a week", `${r.schedule.scheduledWeekly} h`);
    fact("Paid weekly holiday hours", r.weeklyHolidayQualified ? `${r.weeklyHolidayHours} h` : "not qualified (under 15 h)");
    fact("Standard hours a month", `${r.monthlyStandardHours} h`);
    fact("Your hourly rate works out to", `${won(r.hourlyEquivalent)}`);
    if (r.premium.total > 0) fact("Premiums owed a month", `${won(r.premium.total)} (overtime ${won(r.premium.overtime)}, night ${won(r.premium.night)}, holiday ${won(r.premium.holiday)})`);
    box.append(facts);

    const list = el("ul", "findings");
    for (const f of r.findings) {
      const item = el("li", `finding ${f.status}`);
      item.append(el("span", "pill", f.status === "violation" ? "Problem" : f.status === "warning" ? "Check" : f.status === "ok" ? "OK" : "Note"));
      item.append(el("strong", null, f.title));
      item.append(el("p", null, f.detail));
      list.append(item);
    }
    box.append(list);

    if (r.sentences && r.sentences.length) {
      const sec = el("div", "sentences");
      sec.append(el("h3", null, "Send this to your employer (Korean)"));
      r.sentences.forEach((s, i) => {
        const card = el("article", "sentence");
        const ko = el("p", "ko", s.ko);
        ko.lang = "ko";
        card.append(ko);
        card.append(el("p", "en", s.en));
        const copy = el("button", "button small ghost", "Copy Korean text");
        copy.type = "button";
        copy.addEventListener("click", () => {
          if (navigator?.clipboard?.writeText) {
            navigator.clipboard.writeText(s.ko).then(() => {
              copy.textContent = "Copied";
              setTimeout(() => (copy.textContent = "Copy Korean text"), 1600);
            }).catch(() => {});
          }
        });
        card.append(copy);
        sec.append(card);
        if (i === 0 && r.sentences.length > 1) sec.append(el("hr", "thin"));
      });
      box.append(sec);
    } else {
      box.append(el("p", "hint", "Nothing is owed on these numbers. If your contract or payslip differs, change the figures and check again."));
    }

    const save = el("button", "button small", "Save this check in this browser");
    save.type = "button";
    save.addEventListener("click", () => {
      WageLinePage.saveCheck({ label: `${r.payYear} · ${won(r.hourlyEquivalent)}/h · ${r.schedule.daysPerWeek}d ${r.schedule.hoursPerDay}h` });
    });
    box.append(save);
  }

  static drawRulebook() {
    if (!inBrowser()) return;
    const host = document.getElementById("rulebook");
    if (!host) return;
    host.replaceChildren();
    const table = el("div", "wage-table");
    for (const year of [2027, 2026]) {
      const w = MIN_WAGE[year];
      const row = el("div", `wage-row${year === 2027 ? " current" : ""}`);
      row.append(el("span", "wage-year", `${year}`));
      row.append(el("strong", "wage-hour", `${w.hourly.toLocaleString("en-US")} won / hour`));
      row.append(el("span", "wage-month", `${w.monthly209.toLocaleString("en-US")} won / month (209 h)`));
      row.append(el("span", "wage-note", `${w.noticeEn} · ${w.period}`));
      table.append(row);
    }
    host.append(table);

    RULES.forEach((rule) => {
      const details = el("details", "rule");
      const summary = el("summary");
      summary.append(el("span", "rule-title", rule.title));
      summary.append(el("span", "rule-law", rule.law));
      details.append(summary);
      const body = el("div", "rule-body");
      const ko = el("p", "rule-ko", rule.ko);
      ko.lang = "ko";
      body.append(ko);
      body.append(el("p", "rule-en", rule.en));
      const link = el("a", "rule-source", "Open the source on law.go.kr");
      link.href = rule.source;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      body.append(link);
      details.append(body);
      host.append(details);
    });
  }

  static drawNextSteps() {
    if (!inBrowser()) return;
    const host = document.getElementById("next-steps");
    const helpHost = document.getElementById("help-lines");
    if (!host) return;
    host.replaceChildren();
    const tabs = el("div", "tabs");
    tabs.setAttribute("role", "tablist");
    for (const [key, topic] of Object.entries(NEXT_STEPS)) {
      const tab = el("button", `tab${key === WageLinePage.state.nextTopic ? " on" : ""}`, topic.title);
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", key === WageLinePage.state.nextTopic ? "true" : "false");
      tab.addEventListener("click", () => {
        WageLinePage.state.nextTopic = key;
        WageLinePage.drawNextSteps();
      });
      tabs.append(tab);
    }
    host.append(tabs);
    const topic = NEXT_STEPS[WageLinePage.state.nextTopic] || NEXT_STEPS.wages_unpaid;
    const ol = el("ol", "step-list");
    for (const step of topic.steps) ol.append(el("li", null, step));
    host.append(ol);

    if (helpHost) {
      helpHost.replaceChildren();
      for (const line of HELP_LINES) {
        const card = el("div", "help-card");
        card.append(el("strong", null, line.name));
        card.append(el("span", "help-number", line.number));
        card.append(el("p", null, line.detail));
        const a = el("a", null, "Open site");
        a.href = line.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        card.append(a);
        helpHost.append(card);
      }
    }
  }

  static drawSaved() {
    if (!inBrowser()) return;
    const host = document.getElementById("saved-list");
    const section = document.getElementById("saved");
    if (!host || !section) return;
    const list = WageLinePage.savedChecks();
    host.replaceChildren();
    section.hidden = list.length === 0;
    list.forEach((entry) => {
      const row = el("div", "saved-row");
      row.append(el("strong", null, entry.label));
      row.append(
        el(
          "span",
          "saved-sum",
          entry.summary.belowMinimum
            ? `${won(entry.summary.hourlyEquivalent)}/h · ${won(entry.summary.minimumShortfallPerMonth)} short a month`
            : `${won(entry.summary.hourlyEquivalent)}/h · at or above the minimum`,
        ),
      );
      const del = el("button", "button small ghost", "Remove");
      del.type = "button";
      del.addEventListener("click", () => WageLinePage.removeSavedCheck({ id: entry.id }));
      row.append(del);
      host.append(row);
    });
  }

  /** Wire the page's own form. Only runs in a browser. */
  static init() {
    if (!inBrowser()) return;
    WageLinePage.writeForm(WageLinePage.state.input);
    WageLinePage.drawRulebook();
    WageLinePage.drawNextSteps();
    WageLinePage.drawSaved();

    const form = document.getElementById("check-form");
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = WageLinePage.readForm();
        const result = WageLinePage.checkPay(input);
        WageLinePage.drawError(result.ok ? "" : result.reason);
        const box = document.getElementById("check-result");
        if (box && result.ok) box.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
    }
    const reset = document.getElementById("check-reset");
    if (reset) {
      reset.addEventListener("click", () => {
        WageLinePage.state.input = { ...DEFAULTS };
        WageLinePage.state.result = null;
        WageLinePage.writeForm(WageLinePage.state.input);
        WageLinePage.drawError("");
        WageLinePage.drawResult();
      });
    }
    // A first result on load, so the page never looks empty.
    WageLinePage.checkPay(WageLinePage.state.input);
  }
}

export const App = { page: WageLinePage, DEFAULTS };

if (inBrowser()) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => WageLinePage.init());
  } else {
    WageLinePage.init();
  }
}
