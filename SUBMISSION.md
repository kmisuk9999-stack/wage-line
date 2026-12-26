# Devpost submission draft — Wage Line

Ready to paste into the Open Agentic Web Challenge submission form. The site is live at
https://wage-line.pages.dev/ (Cloudflare Pages, free plan, $0). The only `<...>` left is the
YouTube video link. Everything here is in English, as the rules require.

## 1. Form fields

| Field | Value |
|---|---|
| Project title | **Wage Line** |
| Tagline (one line) | Your pay, read against Korea's Labor Standards Act. Say it in Korean, with the article number. |
| "Try it out" URL | `https://wage-line.pages.dev/` |
| Network URL (for the description) | `https://wage-line.pages.dev/wage_line` |
| Demo video (YouTube) | `https://youtu.be/<id>` — still to record (under 2 minutes, entrant speaking) |
| Repo (optional) | not published — the site is the deployed `site/` folder |
| Built with | HTML, CSS, JavaScript modules, JSON, Neuro SAN HOCON, Open Agentic Web MVP Profile 0.3, nsDeploy browser runtime (via the agentify-website skill), Web Crypto-free plain JS, Node.js `node:test` |
| Tags | agentic-web, open-web, labor-law, korea, byok, multi-agent, site-actions |

## 2. Text description (paste as the project description)

**Wage Line checks a job's pay and hours in Korea against the Labor Standards Act and the
minimum wage, then writes the Korean sentence the worker can send their employer, with the
article number and the amount.**

Korea sets hard floors in law: a minimum wage (10,320 won an hour in 2026, 10,700 won from
1 January 2027), a 40-hour week and an 8-hour day, paid rest breaks, a paid weekly holiday
for anyone working 15 hours a week or more, 50% extra for overtime, night and holiday work,
15 days of annual leave, 30 days' notice of dismissal and severance pay after a year. Whether
one particular job meets those floors is decided by arithmetic, but the arithmetic is
scattered across the statute, its enforcement decree, Ministry notices and the contract
itself. The people who lose the most are the ones who can least easily read any of it:
part-time and young workers, and the foreign workers who fill small factories and farms.

A chatbot is the wrong tool for this. A legal answer should not be sampled. Wage Line puts
the statute in data and the arithmetic in code, and lets the language model only route and
explain. No figure is written by a model. Every figure comes from one function, and every
finding names the article it comes from.

**What a visitor does.** On one page, the visitor enters how the pay is stated (hourly or
monthly), days and hours a week, rest-break minutes, overtime, night and holiday hours,
workplace size, the pay year, months of service and probation. The page returns the least
the law requires for those hours, whether the pay is below it and by how much a month, the
premiums owed for overtime, night and holiday work, the rest-break, annual-leave, severance
and notice positions, and the exclusions for a workplace with fewer than five employees. For
each finding it writes a short Korean message that quotes the article and the amount (for
example, "사장님, 2027년 최저임금은 시간급 10,700원(월 환산 기준 209시간, 월 2,236,300원)입니다
… 최저임금법 제6조 제1항과 제3항에 따라 최저임금에 미치지 못하는 부분은 무효이고 … 부족한 월
79,420원을 지급해 주셔야 합니다."). One button copies it. A rulebook of 19 rules quotes the
Korean text, gives a plain English summary, the article number and a link to law.go.kr. Four
situation guides (wages unpaid, no written contract, dismissal, below the minimum) give the
practical next steps and the free phone numbers (1350 Ministry of Employment and Labor, 1345
foreign-worker centre, 132 Korea Legal Aid Corporation).

**How it uses the open agentic web.** Wage Line is an ordinary static site plus a published
agent network. `agent-manifest.json` points to `wage_line.network.json`, a three-agent Neuro
SAN network: a front agent, `pay_checker` and `next_steps_guide`. In the visitor's browser
the reference runtime runs the network on the visitor's own LLM key (hosted Otari by default,
or any OpenAI-compatible provider the visitor sets in the settings panel). The agents call
six registered site actions as tools: four reads (`get_rulebook`, `check_pay`,
`get_next_steps`, `get_page_state`) and two writes (`save_check`, `unsave_check`) that keep a
check in this browser only. No action is irreversible, and the site has no server, no account
and no analytics. The three reads are also shared through the site's action bridge with
every origin, so any other agentic website can call `check_pay` in its own visitor's browser
(after the runtime's consent card) to test an offer before showing it. A check costs that
other site nothing and reveals no name: the input is the numbers and the output is the
arithmetic. Other sites can reach the network at `https://wage-line.pages.dev/wage_line`.

**Where the numbers come from.** The Labor Standards Act (Act No. 21784, in force 10 December
2026), its Enforcement Decree (No. 36906), the Minimum Wage Act (No. 21534) and its decree
(No. 36905), the Guarantee of Workers' Retirement Benefits Act (No. 21475), and Ministry of
Employment and Labor notices 2025-47 (2026 wage) and 2026-60 (2027 wage), all read from
law.go.kr on 26 December 2026. The Korean quotations in the rulebook are verbatim. The
English lines are summaries, and the page says the Korean text controls.

**Limits, stated on the page.** Wage Line is an information tool, not legal advice. It
compares base pay only and does not model the bonus and allowance exclusions of Minimum Wage
Act article 6(4), comprehensive wage agreements or monthly shift patterns; severance and
notice figures are estimates from base pay. It says so in a section a visitor reads before
trusting a number.

## 3. Devpost story fields

**Inspiration.** A minimum wage is only real if the worker can check it against their own
payslip. In Korea the check needs the statute, an enforcement decree, two annual notices and
some careful conversion between hourly and monthly pay. We wanted a tool that a part-time
worker or a foreign worker could use on a phone in a minute, with no sign-in, and that ends
with something they can actually send to their employer. We also wanted the numbers to be
auditable: a statute quote per line, not a model's guess.

**What it does.** A deterministic pay check, the Korean sentence to send, a rulebook quoted
from law.go.kr, situation-by-situation next steps with the free helplines, and a
three-agent assistant that runs in the browser on the visitor's key and can call the same
check and rulebook as tools. The three read actions are shared over the site's action
bridge for any other agentic site to call.

**How we built it.** We started from the official `cognizant-ai-labs/agentic-web` starter
and its `agentify-website` skill: the reference browser runtime copied unchanged, site
actions registered as `website_*` tools, a Neuro SAN HOCON network built to the published
JSON with `build_network.mjs`, an action bridge for other sites, and the skill's own test
pattern. The statute data and engine live in one pure module (`wage-rules.js`); the page,
the actions and the bridge all import it, so the form, the assistant and any calling site
get the same answer. The page draws results with `createElement` and `textContent` only, and
loads no third-party script, font or analytics.

**Challenges we ran into.** Keeping the law exact: the 2026-06-09 amendment to the rest-break
article, the 15-hour line for the weekly holiday and annual leave, the under-five-employee
exclusions from the Enforcement Decree's attached table, and the 209-hour monthly conversion
for a 40-hour week. Keeping the model out of the arithmetic: the grounding rules forbid it
and the build checks that an agent only names tools it actually lists. And keeping the
Stage 1 conformance checker happy: we renamed one action (`remove_saved_check` to
`unsave_check`) after the checker warned that "remove" in a name can mean something cannot
be undone.

**Accomplishments that we're proud of.** The official Stage 1 conformance checker
(`conformance/check_site.mjs`) passes on the site: all file checks and all page checks,
including a scripted turn in Chrome that runs `website_get_page_state` and a turn where the
front agent hands the numbers to `pay_checker`, which calls `website_check_pay`. 34 tests
pass, with the real runtime driving a scripted model, and the engine's figures can be
checked by hand against the quoted articles.

**What we learned.** An agentic website is a better fit for rules with numbers than a
chatbot is: the model is good at understanding a messy description of a job and bad at
being reliably right about article 56. Put the law in data, the arithmetic in code and the
model at the edges. Also, an action that is a pure function of public rules is the easiest
thing in the world to share with other sites safely.

**What's next for Wage Line.** Publish the rulebook as a versioned JSON file other sites can
cite and pin (the profile's versioning and attribution work), add monthly shift patterns and
the article 6(4) wage exclusions, and add Korean and the main migrant-worker languages to
the interface. The sentence already exists in Korean; the page around it should too.

## 4. Demo video script (under 2 minutes, entrant speaking)

The rules require the entrant to explain the project on the video. Record the screen and
your own voice, in English. No music, no other company's logos.

| Time | On screen | What the entrant says |
|---|---|---|
| 0:00–0:15 | Open `https://wage-line.pages.dev/` | "In Korea the minimum wage is 10,700 won an hour from January 2027. I built Wage Line so a worker can check their own pay against the law in about a minute, without signing in." |
| 0:15–0:40 | Type 10,320 won an hour, 5 days, 8 hours, 60 minute break, 2027; press Check my pay | "Here is a real example: 10,320 won an hour, five days a week, eight hours a day. That is last year's minimum wage. The page works out 209 hours a month, compares it with the 2027 minimum, and shows the shortfall: 79,420 won a month." |
| 0:40–1:00 | Scroll to findings and the Korean sentence, press Copy | "Each finding quotes the article. And this is the part that makes it usable: a short Korean message that names the article and the amount, ready to send to the employer. Code wrote every number here, not a language model." |
| 1:00–1:20 | Open The rules; expand one rule; scroll to If pay is late | "The rulebook quotes the Korean statute and links to law.go.kr. If the pay is late, the page gives the steps and the free numbers: 1350 for the Labor Ministry, 1345 for foreign workers, 132 for free legal aid." |
| 1:20–1:45 | Open ⚙ AI model settings, paste a key, ask the assistant "I work 5 days a week, 9 hours a day with a 30 minute break, and I am paid 9,800 won an hour. Is that legal?" | "Wage Line is also an open agentic website. My three-agent network runs in your browser on your own key. The assistant hands the numbers to a pay checker agent that calls the site's own check tool, so the model explains but never does the arithmetic." |
| 1:45–2:00 | Show `agent-manifest.json` / network in a second tab | "The manifest, network and three read actions are public files. Any other agentic website can call the same check through the action bridge." |

## 5. Screenshots to upload (at least one)

1. `evidence/screenshot-desktop.png`: the check with the default example (10,320 won an hour
   in 2027), verdict, findings, Korean sentence, rulebook. Caption: "The pay check, findings
   and the Korean message."
2. `evidence/screenshot-mobile.png`: the same page at 390 px. Caption: "Phone layout."
3. After deploying, add one screenshot of the assistant reply with a real key (optional).

## 6. For judges testing the site

- **Without a key:** the form, the rulebook and the next steps work immediately; nothing is
  sent anywhere. Try: hourly 10,320 won, 5 days, 8 hours, 2027 → 79,420 won short a month;
  monthly 2,050,000 won, 5 days, 8 hours → 186,300 won short; hourly 10,700 won with 10
  overtime hours → 232,470 won premium; 4 hours a day, 30-minute break → rest-break
  problem.
- **With a key:** open ⚙ AI model settings, choose a provider (hosted Otari is the default;
  any OpenAI-compatible endpoint also works), paste a key with a low limit, select Save and
  start. Sample questions are listed in the chat's first message and in
  `agent-manifest.json` `sample_queries`.
- **Other sites:** `https://wage-line.pages.dev/agent-manifest.json`,
  `https://wage-line.pages.dev/wage_line.network.json`,
  `https://wage-line.pages.dev/links.json`, `https://wage-line.pages.dev/bridge/action-bridge.html`
  are public and CORS-enabled. The network URL is `https://wage-line.pages.dev/wage_line`.

## 7. Pre-submit checklist

- [x] `site/` deployed over https with the CORS headers and the sandbox-worker CSP — Cloudflare Pages, https://wage-line.pages.dev/ (2026-12-26; `Access-Control-Allow-Origin: *` on agent-manifest.json, wage_line.network.json, links.json, agent-mcp.json, .well-known/nsdeploy*.json; CSP on runtime/sandbox-worker.js)
- [x] Official checker run against the live URL: PASS (2026-12-26; `evidence/conformance-report-live.txt` — S1, S2 https, M1–M5, L1, N1–N12, F1, R1, P1, P3, P5, P6 PASS. P2 real-model request was skipped with `--scripted-only` because no provider key was available; it is INFO, not a failure)
- [ ] Devpost "Join Hackathon" done
- [ ] Text description pasted (section 2)
- [ ] YouTube video uploaded, public, under 2 minutes, entrant speaking
- [ ] Screenshots uploaded
- [ ] Submitted before 2027-01-12 01:00 KST (aim for 2027-01-11 18:00 KST)
