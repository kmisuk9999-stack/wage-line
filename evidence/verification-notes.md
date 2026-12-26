# How the checks were run (2026-12-26, local Linux sandbox)

Environment: Node v24.11.0; Chrome for Testing 159.0.8154.6 (Chromium). No LLM provider key was
set or used.

## Tests

```shell
node --test "site/tests/*.test.mjs"          # -> 34 pass / 0 fail  (evidence/test-output.txt)
node --test site/tests/wage-rules.test.mjs   # -> 24 pass
node --test site/tests/wage_line.test.mjs    # -> 10 pass
```

The integration tests import the site's own copy of the runtime (`site/runtime`) and the page
object (`site/script.js`) under Node. `script.js` touches the DOM only when `window` exists, so
it imports cleanly in Node; `site-actions.js` and the bridge are exercised through
`ActionRegistry`, `buildToolTable`, `dispatchToolCall` and `runAgent` with `ScriptedModel`.

## Official Stage 1 conformance check

Run `npm run setup:ref` once to clone the official starter repository into `_ref_agentic-web/`.
Then, with the local server running (`npm run serve`):

```shell
node _ref_agentic-web/conformance/check_site.mjs http://127.0.0.1:8088/ --local-site \
  --chrome <chrome> --scripted-only
# -> Result: PASS  (evidence/conformance-report.txt)
```

Two local-only adaptations, neither used by judges:

1. **Shared libraries.** The checker gives Chrome a trimmed environment (PATH, HOME, TMPDIR,
   XDG_RUNTIME_DIR, CHROME_DEVEL_SANDBOX), so on the build machine a small launcher script,
   kept outside this repository and passed with `--chrome`, added the `LD_LIBRARY_PATH` that
   holds libnspr4, libnss3, libatk, libcairo, libpango, libcups and the rest.
2. **Sandbox.** The build machine had `kernel.unprivileged_userns_clone = 0` and no root, so
   Chrome's sandbox could not start ("No usable sandbox!"). The same local launcher added
   `--no-sandbox` so the page check could run there. The official checker itself never passes
   that flag; on a normal machine or on the judging batch it runs with the sandbox on.

`--scripted-only` runs the scripted-model page check and skips the one real model request (`P2`
gives an INFO). Setting `CONFORMANCE_OTARI_API_KEY` (or another `CONFORMANCE_*` key for the
provider the manifest names) would make that request; no key was available in this run.

## What the PASS covered

- File checks: S1, M1–M5, L1, N1–N12, F1, R1 PASS. S2 WARN only because the local URL is http.
- Page checks: P1 page.runs PASS (7 model requests carrying `wage_line_assistant`'s instructions;
  the tool the check asked for ran), P3 page.grounded PASS (`website_get_page_state` offered,
  called, result came back), P4 INFO (no irreversible action), P5 PASS (no partner),
  P6 PASS (the check's key went only to the api.otari.ai router; no provider key in the page).
- P3 INFO: the scripted turns never reached `pay_checker` or `next_steps_guide`, so the checker
  could not say whether the page offers their tools. The unit/integration tests cover those
  paths (`wage_line.test.mjs` builds their tool tables and runs a scripted turn through
  `pay_checker`).

## Screenshots

Chrome headless (`--headless=new --screenshot=... --window-size=1280,4200` for the desktop
page and 390×3000 for the mobile page) while `npm run serve` was running.
