# Wage Line

**Your pay, read against Korea's Labor Standards Act. Say it in Korean, with the article number.**

Wage Line is an open agentic website. A worker in Korea types a wage and a schedule; the page
works out, with its own code, whether that pay meets the minimum wage, what is owed for
overtime, night work and holiday work, and whether the rest break and annual leave add up.
Then it writes a short Korean sentence, with the article number and the amount, to send the
employer. No sign-in, no name, no storage.

Entered in the **Cognizant Open Agentic Web Challenge** (Devpost, $10,000, closes
2027-01-11 08:00 PST = 2027-01-12 01:00 KST).

- Live site: **https://wage-line.pages.dev/** (Cloudflare Pages, free plan, $0 — see "Hosting" below)
- Network URL: `https://wage-line.pages.dev/wage_line`
- Screenshots: `evidence/screenshot-desktop.png`, `evidence/screenshot-mobile.png`, `evidence/screenshot-live.png`

---

## 1. The problem

Korea's Labour Standards Act and Minimum Wage Act set hard floors: the minimum wage, a
40-hour week, paid rest, a paid weekly holiday, 50% premiums on overtime, night and holiday
work, annual leave, 30 days' notice and severance pay. The arithmetic that decides whether a
particular job meets those floors is simple, but it is scattered across the statute, its
enforcement decree, two Ministry notices and the employer's own contract. The people who
lose most are the ones who cannot easily read any of it: part-time and young workers, and
the foreign workers who make up a large share of small-factory and farm labour.

A chatbot is the wrong tool for this. The legal answer should not be sampled. It should be
computed from the quoted article, the same way every time, and the visitor should be able to
see which article it came from.

## 2. What a visitor can do

1. **Check my pay.** Enter how the pay is stated (hourly or monthly), the days and hours a
   week, rest break minutes, overtime, night and holiday hours, whether the workplace has
   5 or more employees, the pay year (2026 or 2027), months of service and probation.
   The page shows:
   - the least the law requires for those hours (`hourly equivalent` vs the minimum),
   - the monthly shortfall when pay is below it,
   - what is owed for overtime (50%), night (50%) and holiday work (50% up to 8 hours, 100%
     beyond),
   - rest-break, annual-leave, severance and notice positions, and the <5-employee
     exclusions,
   - a list of findings, each tied to an article.
2. **Tell the employer.** For each finding the page writes a Korean message quoting the
   article and the amount ("사장님, 2027년 최저임금은 시간급 10,700원… 최저임금법 제6조 제1항과
   제3항에 따라…"). One button copies it.
3. **Read the rules.** A rulebook of 19 rules: the Korean quotation, a plain English
   summary, the article number and a link to the source on law.go.kr.
4. **If pay is late.** Four situations (wages unpaid, no written contract, dismissal, paid
   below the minimum) with the practical steps, the phone numbers (1350, 1345, 132) and the
   online complaint address.
5. **Ask the assistant.** A three-agent network (below) runs in the visitor's browser on the
   visitor's own LLM key. It can call the same check, the same rulebook and the same steps.

## 3. How it uses the Open Agentic Web specification (MVP Profile 0.3)

| Spec requirement | Where it is in Wage Line |
|---|---|
| §2 portable network, Neuro SAN HOCON | `wage_line.hocon` → built to `wage_line.network.json` (the published, fully resolved JSON). 3 agents, no includes or substitutions. |
| §2.1 agents with instructions and tools | `wage_line_assistant` (front), `pay_checker` (calls `website_check_pay`), `next_steps_guide` (calls `website_get_next_steps`). Each lists only the site actions it may use. |
| §3 browser execution | The unmodified reference runtime copied at `runtime/` (nsDeploy runtime with the agentify edits, Apache-2.0). The graph runs in the browser; there is no server. |
| §3.1 local site actions, effect labels | `site-actions.js` registers 6 actions: 4 reads (`get_rulebook`, `check_pay`, `get_next_steps`, `get_page_state`) and 2 writes (`save_check`, `unsave_check`). No action is irreversible, so none opens a confirmation dialog; the two writes only touch this browser's saved list. |
| §3.2 peer protocol, being callable | `agent-manifest.json`, `links.json`, `agent-mcp.json`, `.well-known/nsdeploy*.json`; `bridge/action-bridge.html` (written by the build) and `bridge/bridge-actions.js` share **`get_rulebook`, `check_pay`, `get_next_steps`** with every origin (`callerOrigins: ["*"]`). They return only public statute facts and arithmetic on the caller's numbers. |
| §3.3 minimum public files, CORS | Manifest, network JSON, `links.json`, discovery files served with `Access-Control-Allow-Origin: *` by the reference `serve_site.mjs` (and the `_headers` example below). |
| §4 pluggable inference, BYOK | `agent-manifest.json` `llm_router` = hosted Otari (`https://api.otari.ai/api/v1`) with `byok_router` the same, `mock: false`. The visitor's key stays in the browser and goes only to the chosen router. The ⚙ AI model settings panel is the runtime's. |
| §5 private context, fail closed | No `sly_data` is passed between agents (deny by default, as the check reports). The network names no partners and `peer_policy` is `closed`. |
| §6 interoperability checks | Two-agent minimum is met by three agents; a site action is called through the runtime (`P1`, `P3` PASS below); the site is callable through its action bridge. |

### The network

```
wage_line_assistant  (front)
├─ pay_checker        → website_check_pay, website_get_rulebook
├─ next_steps_guide   → website_get_next_steps, website_get_rulebook
├─ website_get_rulebook
├─ website_get_page_state
├─ website_save_check
└─ website_unsave_check
```

The front agent never does arithmetic: it hands the numbers to `pay_checker`, which calls
`website_check_pay`. The grounding rules in `commondefs.replacement_strings` forbid inventing
amounts, rates, article numbers or dates, and forbid doing the arithmetic in the model.

### Why this use of the agentic web is different

- **Deterministic core, model at the edge.** The judgment is code (`wage-rules.js`, 100%
  testable, no network). The model only explains and routes. "Code, not the model, does the
  maths" is the point, not a slogan: the AI cannot change a single figure.
- **Callable by other sites.** Because `check_pay` is a pure function of public rules and
  the numbers sent, it is shared with every origin over the action bridge. A job board, a
  community site or a student adviser agent can ask Wage Line whether an offer is legal
  before showing it, from its own visitor's browser, without sending that visitor's name.
- **One sentence to reach a person.** Legal tools stop at an answer; the thing that travels
  from the browser to the workplace is the Korean sentence with the article number.

## 4. Files

```
site/                          the published site (this folder is the submission)
  index.html                   page + assistant mount
  styles.css, assistant.css    page styles; assistant layout (runtime colours in styles.css)
  script.js                    page object App.page: reads the form, draws results, state
  wage-rules.js                statute data + deterministic check + Korean sentences (pure)
  site.js                      mounts the runtime; GREETING; no irreversible dialogs
  site-actions.js              the 6 actions the runtime offers as website_* tools
  wage_line.hocon              network source of truth (built)
  wage_line.network.json       published network JSON (generated, do not edit)
  agent-manifest.json          public manifest (network, router, peer policy, actions)
  links.json, agent-mcp.json, .well-known/nsdeploy*.json   published metadata (generated)
  bridge/action-bridge.html, bridge/agent-manifest.json    written by the build
  bridge/bridge-actions.js     the 3 shared reads (any origin)
  runtime/                     unmodified reference browser runtime (Apache 2.0)
  tests/wage-rules.test.mjs    engine unit tests
  tests/wage_line.test.mjs     runtime + actions + scripted-turn integration tests
  tests/scripted_model.mjs, stub_*.mjs   test doubles from the reference skill
evidence/                      verification record (see section 7)
SUBMISSION.md                  Devpost submission draft (English)
scripts/serve.mjs              static server with the host headers (npm run serve, no dependencies)
```

## 5. Run it locally

Requires Node.js 22 or newer (tested on 24.11).

```shell
# from this folder
npm run serve          # node scripts/serve.mjs site --port 8088 --host 127.0.0.1
# then open http://127.0.0.1:8088/
```

`scripts/serve.mjs` sends `Access-Control-Allow-Origin: *` on the public files and the CSP for
`runtime/sandbox-worker.js`, as the spec asks. It reads the public file list from
`agent-manifest.json`, has no dependencies, and runs on Node 22 or newer.

The starter repository's own scripts (the reference server, `build_network.mjs` and the
conformance checker) are not vendored in this repository. Fetch them once:

```shell
npm run setup:ref      # git clone --depth 1 https://github.com/cognizant-ai-labs/agentic-web _ref_agentic-web
```

The rebuild and conformance commands below run from that clone.

The form and the rulebook work with no key. For the assistant, open **⚙ AI model settings**,
paste an API key for the default provider (hosted Otari, model `alibaba/qwen3.8-flash`), or
choose another OpenAI-compatible provider in the panel and select **Save and start**. On
`localhost` the runtime also mirrors the key into a cookie so settings follow local ports;
after trying it select **Delete setup** and close the tab. Never paste a key into the chat.

### Rebuild the published files after editing the HOCON

Run `npm run setup:ref` once first (see above). Then, from this folder:

```shell
node _ref_agentic-web/skills/agentify-website/scripts/build_network.mjs site/wage_line.hocon \
  --manifest site/agent-manifest.json --runtime site/runtime
node _ref_agentic-web/skills/agentify-website/scripts/build_network.mjs site/wage_line.hocon \
  --manifest site/agent-manifest.json --runtime site/runtime --check   # nothing stale
```

### Tests

```shell
node --test "site/tests/*.test.mjs"
```

**34 tests, 34 pass** (`evidence/test-output.txt`) — engine rules and refusals, and an
integration run through the real runtime: `website_check_pay` through the tool table, a
scripted turn where the front agent hands off to `pay_checker`, saves and unsaves a check,
and the bridge actions.

### Stage 1 conformance check (the official checker)

Run `npm run setup:ref` once first. With `npm run serve` running in another terminal:

```shell
node _ref_agentic-web/conformance/check_site.mjs http://127.0.0.1:8088/ --local-site \
  --chrome <chrome> --scripted-only
```

**Result: PASS** (`evidence/conformance-report.txt`, run 2026-12-26 locally on Chrome for
Testing 159.0.8154.6): every file check S1–S2, M1–M5, L1, N1–N12, F1, R1 PASS (S2 WARN only
because the local test uses http), and every page check P1–P6 PASS
(P1 page.runs: 7 model requests carrying `wage_line_assistant`'s instructions and the tool
the check asked for ran; P3 page.grounded: `website_get_page_state` called and returned;
P4: no irreversible action; P5 no partner; P6 key only to the router).
`--scripted-only` skips P2's one real model request: setting
`CONFORMANCE_OTARI_API_KEY` runs it. On the judging batch the site will be checked over
https with a real key.

Two notes on this local run: the build machine had no usable Chrome sandbox (unprivileged
user namespaces are off) and a trimmed set of shared libraries, so the local runs passed
`--chrome` a small launcher script kept outside this repository that adds `--no-sandbox` and
the library path; the official checker and the judges never use that wrapper. And the test
ran without a real provider key.

### Live HTTPS run (deployed site)

```shell
node _ref_agentic-web/conformance/check_site.mjs https://wage-line.pages.dev/ --scripted-only
```

(On the build machine the command also passed `--chrome` the local launcher described above;
the checker itself is the one in the starter repository.)

**Result: PASS** (`evidence/conformance-report-live.txt`, run 2026-12-26 against the deployed
site on Chrome for Testing 159.0.8154.6): S1–S2 PASS (S2 is now https), M1–M5, L1, N1–N12,
F1 and R1 PASS, and the page checks P1, P3, P5, P6 PASS (P1 page.runs: 7 model requests
carrying `wage_line_assistant`'s instructions and the tool the check asked for ran; P3
page.grounded: `website_get_page_state` called and returned; P5 no partner; P6 key only to
the router). P2 (real model request) is INFO because the run used `--scripted-only` — no
provider key was available — and is not a failure.

The deployed headers were also checked with curl: `Access-Control-Allow-Origin: *` on
`agent-manifest.json`, `wage_line.network.json`, `links.json`, `agent-mcp.json` and both
`.well-known/nsdeploy*.json` files, and the sandbox-worker CSP
(`default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`) on
`runtime/sandbox-worker.js`.

## 6. Sources and accuracy

- Labor Standards Act, Act No. 21784 (in force 10 December 2026), Enforcement Decree No.
  36906, Minimum Wage Act No. 21534 and Enforcement Decree No. 36905, Guarantee of Workers'
  Retirement Benefits Act No. 21475 — read from law.go.kr on 2026-12-26; texts saved in
  `evidence/`.
- Minimum wage notices: 2026 = 10,320 won (Notice 2025-47), 2027 = 10,700 won and 2,236,300
  won a month on 209 hours (Notice 2026-60).
- Every quote in `RULES` is verbatim Korean; English lines are the entrant's summaries. The
  page says the Korean text controls.
- Honest limits are printed on the page ("What this site is, and is not") and listed in
  `evidence/law-sources.md`: base pay only (the art. 6(4) bonus and allowance exclusions are
  not modelled), severance and notice are estimates from base pay, comprehensive wage
  agreements (포괄임금제) and monthly shift patterns are not modelled, and the <5-employee
  count follows the statute but is the visitor's input.

## 7. Verification record (`evidence/`)

| File | Content |
|---|---|
| `law-sources.md` | Statute sources, article list, help-line sources, limits |
| `lsa_text.txt`, `enforcement_decree_text.txt`, `minwage_act_text.txt`, `minwage_decree_text.txt`, `retire_act_text.txt` (+ `_raw.html`) | Texts fetched from law.go.kr on 2026-12-26 |
| `conformance-report.txt` | Official `check_site.mjs` output on the local server (files + page), result PASS |
| `conformance-report-live.txt` | Official `check_site.mjs` output against https://wage-line.pages.dev/ (files + page), result PASS |
| `test-output.txt` | `node --test "site/tests/*.test.mjs"` — 34 pass |
| `screenshot-desktop.png`, `screenshot-mobile.png` | 1280 px and 390 px captures of the local page |
| `screenshot-live.png` | Capture of the live https://wage-line.pages.dev/ page (2026-12-26) |
| `verification-notes.md` | How the checks were run on the build machine |

## 8. Hosting

### Live deployment (2026-12-26)

- Host: **Cloudflare Pages**, project `wage-line` (Free plan, no card on file, $0).
- URL: **https://wage-line.pages.dev/** — the site is at the root of the domain, so the network
  URL is `https://wage-line.pages.dev/wage_line` and the manifest is
  `https://wage-line.pages.dev/agent-manifest.json`.
- Deploy method: direct upload of `site/` (no build step). `wrangler` uploads `site/_headers`
  and Cloudflare applies it; verified live with curl (CORS `*` on the six public agent files,
  CSP on `runtime/sandbox-worker.js`).
- To redeploy after editing `site/`:

  ```shell
  wrangler pages deploy site --project-name wage-line --branch main --commit-dirty=true
  ```

  with Cloudflare credentials in the environment. `wrangler pages project create wage-line
  --production-branch main` was run once to create the project.
- Note: Cloudflare Pages answers `/bridge/action-bridge.html` with a 308 to
  `/bridge/action-bridge`, which serves the same file; fetches follow the redirect.

### Other static hosts

Any static host over https. On Netlify-style hosts put this at the site root as `_headers`:

```text
/agent-manifest.json
  Access-Control-Allow-Origin: *
/wage_line.network.json
  Access-Control-Allow-Origin: *
/links.json
  Access-Control-Allow-Origin: *
/agent-mcp.json
  Access-Control-Allow-Origin: *
/.well-known/nsdeploy.json
  Access-Control-Allow-Origin: *
/.well-known/nsdeploy-agent.json
  Access-Control-Allow-Origin: *
/runtime/sandbox-worker.js
  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

GitHub Pages does not read `_headers`; there `agent-manifest.json` and the network JSON need
CORS another way (for example a small Cloudflare Worker or a host with header rules). The
network URL after hosting is `https://<host>/wage_line`.

## 9. Licence and third-party material

- Site code: MIT (see `LICENSE`).
- `site/runtime/`: the reference browser runtime from `cognizant-ai-labs/agentic-web`
  (`skills/agentify-website/runtime/`), copied unchanged, Apache-2.0 (`runtime/LICENSE.txt`).
- `site/assistant.css` and the test doubles in `site/tests/` come from the same repository's
  agentify-website skill templates.
- No third-party fonts, images, scripts, analytics or music. The site loads nothing from
  another origin except the LLM router the visitor chooses.
