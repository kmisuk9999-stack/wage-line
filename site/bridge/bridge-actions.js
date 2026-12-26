// The reads Wage Line shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls this site, the bridge loads it in a hidden frame on this site's origin, which has
// no page. Only the names in the manifest's "actions.agentTools" reach a partner's agents.
//
// Everything here is computed from the public statute data in ../wage-rules.js and from
// the numbers the caller sends. Nothing is read from, or written to, any visitor's page.
import { checkWage, getRulebook, getNextSteps } from "../wage-rules.js";

/**
 * Shares the three reads any site may call: the rulebook, the pay check and the
 * next-step topics. They return only facts already on the public page, plus arithmetic
 * on the caller's own numbers, so every origin is allowed.
 */
class BridgeActions {
  /**
   * Every site on the web. Each shared read returns only what the public page shows.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.rulebookAction());
    actions.register(BridgeActions.checkPayAction());
    actions.register(BridgeActions.nextStepsAction());
  }

  static rulebookAction() {
    return {
      name: "get_rulebook",
      description:
        "Read Wage Line's statutory rules for Korea: the 2026 and 2027 minimum wage, the 40-hour week, rest breaks, the weekly paid holiday, overtime, night and holiday premiums, annual leave, written contract terms, wage payment, late interest, the 3-year claim limit, notice, severance, small-workplace exclusions, penalties, help lines and next-step topics. Each rule quotes the Korean text with its article number. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.rulebook,
    };
  }

  static rulebook() {
    return getRulebook();
  }

  static checkPayAction() {
    return {
      name: "check_pay",
      description:
        "Check a pay arrangement in Korea against the Labor Standards Act and the minimum wage. Send the numbers you have; missing optional fields take their listed defaults. Returns the hourly equivalent, the minimum for the year, whether pay is below it, the monthly shortfall, premiums owed for overtime, night and holiday work, rest-break and annual-leave positions, severance and notice estimates, findings, and Korean sentences quoting the article. Pure arithmetic on the numbers sent: it reads no visitor's page and stores nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["payAmount"],
        properties: {
          payType: { type: "string", enum: ["hourly", "monthly"], default: "hourly", description: "Hourly wage or monthly base salary." },
          payAmount: { type: "number", minimum: 1, maximum: 100000000, default: 10320, description: "Base pay in won, before overtime and premium pay." },
          daysPerWeek: { type: "integer", minimum: 1, maximum: 7, default: 5, description: "Scheduled days a week." },
          hoursPerDay: { type: "number", minimum: 0.5, maximum: 16, default: 8, description: "Scheduled hours a day, before breaks." },
          breakMinutes: { type: "number", minimum: 0, maximum: 480, default: 60, description: "Rest break minutes a day." },
          overtimeHoursPerWeek: { type: "number", minimum: 0, maximum: 60, default: 0, description: "Overtime hours a week." },
          nightHoursPerWeek: { type: "number", minimum: 0, maximum: 40, default: 0, description: "Hours a week between 22:00 and 06:00." },
          holidayHoursPerWeek: { type: "number", minimum: 0, maximum: 40, default: 0, description: "Hours a week worked on the paid weekly holiday." },
          employees: { type: "string", enum: ["fiveOrMore", "underFive"], default: "fiveOrMore", description: "Whether the workplace employs 5 or more people." },
          payYear: { type: "integer", enum: [2026, 2027], default: 2027, description: "2026 uses 10,320 won, 2027 uses 10,700 won." },
          tenureMonths: { type: "number", minimum: 0, maximum: 600, default: 0, description: "Months worked in the job." },
          probation: { type: "boolean", default: false, description: "True only for the first three months of a probation period on a contract of one year or more." },
        },
      },
      execute: BridgeActions.checkPay,
    };
  }

  static checkPay(args) {
    return checkWage(args);
  }

  static nextStepsAction() {
    return {
      name: "get_next_steps",
      description:
        "Return Wage Line's practical steps for one situation in Korea: wages_unpaid, no_written_contract, dismissal or underpaid. Leave topic out for all four. Each step names the article and the office or phone number (1350, 1345, 132). Changes nothing and files nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          topic: {
            type: "string",
            enum: ["wages_unpaid", "no_written_contract", "dismissal", "underpaid"],
            description: "One situation. Leave out for all of them.",
          },
        },
      },
      execute: BridgeActions.nextSteps,
    };
  }

  static nextSteps(args) {
    return getNextSteps(args?.topic);
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
