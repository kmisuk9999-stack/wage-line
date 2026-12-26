# Cognizant Open Agentic Web Challenge — 공식 규정 재검증 (2026-12-26 19:40~20:00 KST)

- 대회 페이지: https://cognizant-agenticweb.devpost.com/
- 공식 규정: https://cognizant-agenticweb.devpost.com/rules (`web_fetch`, 2026-12-26 19:40 KST)
- 스타터 저장소: https://github.com/cognizant-ai-labs/agentic-web (clone, main `3655714f0182f834c561b78ba012a9c604b569c1`, 2026-12-25 16:33 -0800)
- 스펙: `docs/worldwide_agentic_web_mvp_spec.md` — MVP Profile 0.3 | 18 November 2026 | Cognizant AI Lab
- 적합성 검사기: `conformance/check_site.mjs` + `conformance/README.md`, `how_it_works.md`, `judging.md`

이전 검증(`work/hackathon-pipeline-2/evidence/rules-cognizant-open-agentic-web.md`, 2026-12-26 17:40 KST)과 같은 값이 다시 나왔고, 이번에는 스펙 원문·검사기·워크플로 문서까지 내려받아 확인했습니다.

## 1. 일정 (원문)

> Submission Period: Wednesday, November 11, 2026 (8:00 pm Pacific Time) – Monday, January 11, 2027 (8:00 am Pacific Time)
> Judging Period: Monday, January 11, 2027 (10:00 am Pacific Time) – Monday, January 18, 2027 (5:00 pm Pacific Time)
> Winners Announced: On or around Tuesday, January 19, 2027 (8:00 am Pacific Time).

- 마감: **2027-01-11 08:00 PST = 2027-01-12 01:00 KST**. 지금부터 16일 남음.
- 심사: 2027-01-12 03:00 ~ 2027-01-19 10:00 KST.
- 발표: 2027-01-19 08:00 PST ≈ **2027-01-20 01:00 KST**.

## 2. 자격 (원문)

> The Hackathon IS open to: Individuals who are at least the age of majority where they reside as of the time of entry ("Eligible Individuals"); Teams ...; Organizations ...
> The Hackathon IS NOT open to: Individuals who are residents of, or Organizations domiciled in, a country, state, province or territory where the laws of the United States or local law prohibits participating or receiving a prize in the Hackathon (including, but not limited to, Brazil, Quebec, Russia, Crimea, Cuba, Iran, and North Korea and any other country which is comprehensively sanctioned by the U.S. Treasury's Office of Foreign Assets Control) ...

- 한국은 제외 목록에 없음. 이용자(2000-10-26생, 2026-12-26 기준 26세)는 거주지 성년 요건 충족.
- 무료: "NO PURCHASE OR PAYMENT NECESSARY TO ENTER OR WIN."
- 참가 방법: Devpost "Join Hackathon" 등록(무료 Devpost 계정) → 스타터 저장소 → (선택) Otari 계정·피드백 → 제출 폼 작성. Otari 크레딧은 등록 후 안내.
- **제출은 1인 개인 자격으로 가능**하고, 발표·면접 없음.

## 3. 프로젝트 요건 (원문)

> What to Create: Entrants must create a working open agentic website built with standard open web technologies that conforms to the open agentic web specification published at https://github.com/cognizant-ai-labs/agentic-web as of the start of the Submission Period
> Functionality: The Project must be publicly accessible, run consistently in a current web browser, and function as depicted in the video and/or expressed in the text description.
> New & Existing: Projects must be either newly created by the Entrant or ... significantly updated after the start of the Hackathon Submission Period.

## 4. 제출물 (원문)

> Provide the URL to your (public) open agentic web site. It must contain the following:
> - a publicly accessible conforming `.json` file that describes an agent network and its capabilities
> - a `runtime` file that can run the agent network in the browser
> - an interface that allows users or agents to interact with the agent network
> - an optional interface that allows users to configure LLMs and keys to be used by the agents
> - the agent network should be able to interact with the website, optionally with other agentic websites, and/or be called by other agentic websites
> Include a text description ...
> Include a demonstration video ... less than two (2) minutes ... footage that shows the Project running in a web browser ... **should include the Entrant explaining the Project** ... uploaded to and made publicly visible on YouTube ... must not include third party trademarks, or copyrighted music ...
> Provide one or more screenshots of your website.
> Optional but encouraged: Entrants who build additional tools or services ... may describe and link them in their Submission. These may be considered under the Potential Impact criterion.
> Language Requirements: All Submission materials must be in English ...

- 2분 미만 영상에 **응모자 본인이 직접 설명**하는 부분이 들어가야 함(AI 생성 내레이션 불가로 안내하는 집계 요약도 있음). 이 대회의 유일한 유저 참여 지점.
- 제출물은 영문.
- 테스트 접근: "Access must be provided to an Entrant's working Project ... free of charge and without any restriction ... until the Judging Period ends."

## 5. 심사 (원문)

> Stage One) The first stage will determine via pass/fail whether the Project is a conforming open agentic website as described in Submission Requirements
> Stage Two) ... equally weighted criteria:
> - Technological Implementation: How well is the project built, and how effectively does it use the open agentic web specification?
> - Design: Does the project deliver a complete, coherent product experience not just a technical proof of concept?
> - Potential Impact: Does the project make a credible, specific case for solving a real problem for a real audience and does the solution actually address it based on what's demonstrated? Does the project include any tools or services the Entrant built and shared with the community while creating the Project?
> - Quality of the Idea: Is this a creative, non-obvious use of an open agentic website and does the team show genuine understanding of the problem space?

- **Stage One은 저장소의 `conformance/check_site.mjs`로 전 제출작을 자동 실행**(`judging.md`: "Judges check every submission with `--batch`"). 검사 항목은 S1–S2, M1–M5, L1, N1–N12, F1, R1(파일), P1–P6(페이지, 헤드리스 Chrome). 우리 사이트는 이 검사기를 로컬에서 실제로 통과시켰음(`evidence/conformance-report.txt`).

## 6. 상금·지급 (원문)

| Winner | Prize | Qty |
|---|---|---|
| First Prize | $5,000 USD + $1,500 Otari credits + Swag + Social Promotion | 1 |
| Second Prize | $3,000 USD + $750 Otari credits + Swag + Social Promotion | 1 |
| Third Prize | $2,000 USD + $500 Otari credits + Swag + Social Promotion | 1 |
| Employee Prize | $250 USD Otari credits + Swag + Social Promotion | 1 |

> Prizes will be delivered within 60 days of the Sponsor or Devpost's receipt of the completed Required Forms.

- 지급 시점: 발표(2027-01-20 무렵) + 필수 서류 접수 후 **60일 이내** → 2027년 3월 중순~4월 초. 1월 25일 입금 목표와는 무관한 장기 트랙.

## 7. 이름·중복 확인

- brief의 "Cognizant Vibe Coding / AI Hackathon"은 공식명이 아님. Devpost에서 $10,000·1/12 KST 마감인 Cognizant 행사는 **Open Agentic Web Challenge** 하나.
- 이 대회에 앞서 제출한 작품 없음(파이프라인 2에서는 Twilio를 1순위로 빌드만 하고 제출하지 않음). 중복 아님.
- 자격 충족·중복 아님 → **brief 4번(대체 대회)은 발동하지 않음**. 참고로 이전 검증의 1월 마감 고상금 풀: Cloud9 x JetBrains $25,000(01-12) · AWS Partnerships $40,000(01-20) · HackTheFashion $5,000(01-21) · Nebius $50,000(03-11) · PICO $66,000(02-01). 모두 자격 미검증 상태.

## 8. 스펙·검사 관련 확인 사항 (스타터 저장소에서)

- 스펙 §3.3 최소 공개 파일: `agent-manifest.json`(CORS), 네트워크 정의(JSON, CORS), `links.json`(선택), 선택적 coded-tool 번들.
- 스펙 §3.2: 피어 네트워크 URL은 `<base>/<network_name>`, 런타임은 `<base>/agent-manifest.json`을 읽어 `hocon` 값을 가져옴.
- §4: BYOK — 방문자 키는 방문자 브라우저에만 머물고 선택한 라우터로만 전송, URL·매니페스트·프롬프트·액션 인자·추적·피어 요청에 넣지 않음.
- §5: 비공개 컨텍스트(sly_data)는 기본 거부, 이름 명시한 필드만 허용.
- 검사기는 `skills/agentify-website/`의 참조 런타임(권한 있는 사이트 액션을 `website_*` 툴로 노출하는 nsDeploy 런타임 수정본)을 기준으로 페이지를 구동함. 이 사이트는 그 런타임을 수정 없이 복사해 사용.
- 검사기의 `page.runs`는 모델 요청이 공개 네트워크의 에이전트 instructions를 담고, 검사기가 보낸 툴 콜을 페이지가 실제로 실행하는지 봄. `page.grounded`는 에이전트가 페이지가 제공한 기능(사이트 액션)을 호출해 거부가 아닌 결과를 받는지 봄. `page.asks`는 effect: "irreversible"로 표시된 액션만 봄.

## 9. 남은 제출 단계 (브라우저 필요, 이번 런 미실행)

1. 공개 HTTPS 호스팅(Cloudflare Pages / GitHub Pages 중 택1)에 `site/` 배포. CORS 헤더·`sandbox-worker.js` CSP는 `_headers` 참고.
2. (권장) GitHub 공개 저장소 공개 + README·LICENSE(MIT) 게시.
3. 대회 페이지 "Join Hackathon" (Devpost 로그인 필요).
4. 영문 텍스트 설명 붙여넣기 (`SUBMISSION.md`).
5. 2분 미만 YouTube 영상(브라우저 실행 화면 + 응모자 본인 육성 설명) 업로드.
6. 스크린샷 1장 이상 업로드(`evidence/screenshot-desktop.png` 등).
7. Devpost 제출 폼 작성·제출 — 마감 **2027-01-12 01:00 KST**, 목표 2027-01-11 저녁 이전.
8. (선택) Otari 계정·피드백 1~2문장.
