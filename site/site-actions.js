// Registers Wage Line's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Each action wraps a method on App.page, the page object script.js exports, so the
// assistant and the page's own form share one set of rules and one copy of the code.
import { App } from "./script.js";
import { NEXT_STEPS } from "./wage-rules.js";

const CHECK_FIELDS = {
  payType: {
    type: "string",
    enum: ["hourly", "monthly"],
    default: "hourly",
    description: "Whether the amount is an hourly wage or a monthly base salary.",
  },
  payAmount: {
    type: "number",
    minimum: 1,
    maximum: 100000000,
    default: 10320,
    description: "Base pay in won: the hourly wage, or the monthly base salary before overtime and premium pay.",
  },
  daysPerWeek: {
    type: "integer",
    minimum: 1,
    maximum: 7,
    default: 5,
    description: "Scheduled working days in a normal week.",
  },
  hoursPerDay: {
    type: "number",
    minimum: 0.5,
    maximum: 16,
    default: 8,
    description: "Scheduled hours in a normal working day, before rest breaks.",
  },
  breakMinutes: {
    type: "number",
    minimum: 0,
    maximum: 480,
    default: 60,
    description: "Minutes of rest break in a day.",
  },
  overtimeHoursPerWeek: {
    type: "number",
    minimum: 0,
    maximum: 60,
    default: 0,
    description: "Overtime hours worked in a normal week.",
  },
  nightHoursPerWeek: {
    type: "number",
    minimum: 0,
    maximum: 40,
    default: 0,
    description: "Hours worked between 22:00 and 06:00 in a normal week.",
  },
  holidayHoursPerWeek: {
    type: "number",
    minimum: 0,
    maximum: 40,
    default: 0,
    description: "Hours worked on the paid weekly holiday in a normal week.",
  },
  employees: {
    type: "string",
    enum: ["fiveOrMore", "underFive"],
    default: "fiveOrMore",
    description: "Whether the workplace employs 5 or more people.",
  },
  payYear: {
    type: "integer",
    enum: [2026, 2027],
    default: 2027,
    description: "The year the pay was for: 2026 uses 10,320 won, 2027 uses 10,700 won.",
  },
  tenureMonths: {
    type: "number",
    minimum: 0,
    maximum: 600,
    default: 0,
    description: "Months worked in this job so far.",
  },
  probation: {
    type: "boolean",
    default: false,
    description: "True only in the first three months of a probation period on a contract of one year or more.",
  },
};

const TOPICS = Object.keys(NEXT_STEPS);

class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.rulebookAction());
    actions.register(SiteActions.checkPayAction());
    actions.register(SiteActions.nextStepsAction());
    actions.register(SiteActions.pageStateAction());
    actions.register(SiteActions.saveCheckAction());
    actions.register(SiteActions.removeSavedCheckAction());
  }

  /** Read the statutory rulebook: minimum wage table, rules with Korean quotes, help lines. */
  static rulebookAction() {
    return {
      name: "get_rulebook",
      description:
        "Read the statutory rules this site runs on, with the Korean text and source link of each: the 2026 and 2027 minimum wage, the 40-hour week, rest breaks, the weekly paid holiday, overtime, night and holiday premiums, annual leave, written contract terms, wage payment, late interest, the 3-year claim limit, notice, severance, the small-workplace exclusions, penalties, the help lines, and the next-step topics. Call it before quoting any rule or number.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.rulebook,
    };
  }

  static rulebook() {
    return App.page.rulebook();
  }

  /** Run the deterministic wage check. */
  static checkPayAction() {
    return {
      name: "check_pay",
      description:
        "Check a job's pay and hours against Korea's Labor Standards Act and minimum wage. All figures are computed by the site's own code from the visitor's numbers. Returns the minimum hourly wage for the year, the visitor's hourly equivalent, whether pay is below the minimum, the monthly shortfall, the overtime, night and holiday premiums owed, the rest-break and annual-leave positions, severance and notice estimates, a list of findings, and Korean sentences the visitor can send the employer. Missing optional fields take listed defaults. Changes nothing on the page except showing the result.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["payAmount"],
        properties: CHECK_FIELDS,
      },
      execute: SiteActions.checkPay,
    };
  }

  static checkPay(args) {
    return App.page.checkPay(args);
  }

  /** Next steps for one situation. */
  static nextStepsAction() {
    return {
      name: "get_next_steps",
      description:
        "Return the practical steps for a situation: wages_unpaid (wages not paid), no_written_contract (no written contract or missing terms), dismissal (dismissed), underpaid (paid below the minimum or without premiums). Leave topic out to get all four. Each step names the article and the office or phone number to use. Nothing here files a complaint.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          topic: {
            type: "string",
            enum: TOPICS,
            description: "One of the four situations. Leave out for all of them.",
          },
        },
      },
      execute: SiteActions.nextSteps,
    };
  }

  static nextSteps(args) {
    return App.page.nextSteps(args?.topic);
  }

  /** The page's current state. */
  static pageStateAction() {
    return {
      name: "get_page_state",
      description:
        "Read what the page currently shows: the form values, the last check's summary, the checks the visitor saved in this browser and the page's version. Call it before answering about what is on the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.pageState,
    };
  }

  static pageState() {
    return App.page.getState();
  }

  /** Save a check in this browser. */
  static saveCheckAction() {
    return {
      name: "save_check",
      description:
        "Save the current check in this browser, so the visitor can compare two offers or keep the result after closing the tab. Give a short label the visitor asked for, such as the employer or the hourly wage. Any check field given replaces the form value for this saved copy; missing ones use the form. Nothing is sent anywhere. Returns the saved entry and its id.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["label"],
        properties: {
          label: { type: "string", minLength: 1, maxLength: 60, description: "A short label for this saved check." },
          ...CHECK_FIELDS,
        },
      },
      execute: SiteActions.saveCheck,
    };
  }

  static saveCheck(args) {
    return App.page.saveCheck(args);
  }

  /** Remove a saved check. */
  static removeSavedCheckAction() {
    return {
      name: "unsave_check",
      description:
        "Drop one saved check from this browser by its id, as website_get_page_state lists it. Use it only when the visitor asks to drop a saved check.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", minLength: 1, maxLength: 40, description: "The id of a saved check, from website_get_page_state." },
        },
      },
      execute: SiteActions.removeSavedCheck,
    };
  }

  static removeSavedCheck(args) {
    return App.page.removeSavedCheck(args);
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
