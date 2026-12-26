---
title: "🏆 Cognizant Open Agentic Web Challenge ($10,000, 2027-01-12 01:00 KST 마감) 규정 재검증 · 1등 설계 · MVP"
date: 2026-12-26
---

# 고상금 파이프라인 4호 — Cognizant Open Agentic Web Challenge

위치: `work/cognizant-10k-1226/` · 사이트: `site/` · 검증 기록: `evidence/`

## 0. 한눈에

| 항목 | 결과 |
|---|---|
| 공식 대회명 | **Open Agentic Web Challenge** (Cognizant, Devpost) — brief의 "Cognizant Vibe Coding / AI Hackathon"은 공식명이 아님 |
| 마감 | **2027-01-12 01:00 KST** (2027-01-11 08:00 PST) — 16일 남음 |
| 자격 | **충족** — 한국 거주자 참가 가능(제외국 목록에 한국 없음), 무료, 성년(26세), 개인 자격 |
| AI 활용 | 허용·사실상 필수 (에이전트 네트워크가 LLM으로 돈다. 방문자 BYOK) |
| 발표·면접 | **없음** — 제출물(사이트 URL·설명·2분 미만 영상·스크린샷)만으로 심사. 단 영상에 **응모자 본인 육성 설명** 필수 |
| 상금 | 1위 $5,000 + Otari $1,500 · 2위 $3,000 + $750 · 3위 $2,000 + $500 · 직원상 별도 |
| 지급 | 발표(2027-01-20 01:00 KST 무렵) 후 필수 서류 접수 시점부터 60일 이내 |
| 중복 | 없음 (앞선 파이프라인에서 제출한 작품 없음) → **brief 4번 대체 대회 발동 안 함** |
| 이번 런 산출물 | 3-에이전트 오픈 에이전틱 웹사이트 **`Wage Line`** — 코드·네트워크·매니페스트·브리지·테스트 34/34 통과 · 공식 Stage 1 검사기 **PASS** · README · 제출 폼 초안 · 최상위 모델 검수 프롬프트 |

## 1. 규정 원문 재검증 (2026-12-26 19:40~20:00 KST)

`web_fetch`로 공식 규정 페이지와 스타터 저장소를 직접 읽었고, 스타터 저장소를 clone해 스펙 원문(518줄, MVP Profile 0.3 · 2026-11-18)과 적합성 검사기(`conformance/`)·에이전틱 스킬 문서까지 내려받아 확인했다. 상세 원문 인용은 `evidence/rules-reverified-2026-12-26.md`.

- **일정**: 제출 2026-11-11 20:00 PT ~ 2027-01-11 08:00 PT → KST로 **2027-01-12 01:00 마감**. 심사 01-12~01-19, 발표 01-19 08:00 PT ≈ 01-20 01:00 KST.
- **자격**: 거주지 성년. 제외국 "Brazil, Quebec, Russia, Crimea, Cuba, Iran, and North Korea and any other country … OFAC" — 한국 없음. 무료("NO PURCHASE OR PAYMENT NECESSARY").
- **요구 기술**: `https://github.com/cognizant-ai-labs/agentic-web`의 **Open Agentic Web MVP 스펙 0.3** 준수. 공개 `.json`(에이전트 네트워크·역량 서술), 브라우저에서 도는 `runtime`, 사용자/에이전트 인터페이스, (선택) LLM·키 설정 UI, 사이트·다른 에이전트 사이트와 상호작용 및/또는 다른 사이트가 호출 가능.
- **제출물**: 공개 사이트 URL · 영문 텍스트 설명 · **2분 미만 YouTube 공개 영상**(브라우저 실행 화면 + 응모자 본인 설명) · 스크린샷 1장 이상 · (권장) 커뮤니티에 공유한 도구·서비스.
- **심사**: Stage 1은 적합성 통과/불통과 — **저장소의 `conformance/check_site.mjs`를 전 제출작에 배치 실행**(`judging.md`). Stage 2는 동등 가중 4기준: Technological Implementation / Design / Potential Impact / Quality of the Idea.
- **언어**: 모든 제출 자료는 영문. **영상에 응모자 본인이 설명하는 부분**이 필수(집계 사이트는 "not AI-generated"로 안내).
- **지급**: 발표 후 필수 서류 접수 뒤 60일 이내 → 2027년 3월 중순~4월 초. 1월 25일 입금 목표와는 무관한 장기 트랙.

**판정**: 자격 충족 · 중복 아님. brief 4번(1월 마감 대체 대회)은 발동 조건이 성립하지 않아 실행하지 않았다. (참고 풀: Cloud9 x JetBrains $25,000 01-12, AWS Partnerships $40,000 01-20, HackTheFashion $5,000 01-21 등 — 자격 미검증.)

## 2. Stage 1 검사기가 실제로 보는 것 (설계의 출발점)

`conformance/README.md`·`how_it_works.md`에서 확인한 내용:

- **파일 검사** S1–S2(https·매니페스트 위치), M1–M5(매니페스트·CORS·라우터·피어 정책), L1(`links.json`), N1–N12(네트워크 파일 응답·CORS·파싱·데이터 전용·에이전트·front agent·모델·참조·피어·**그라운딩**·sly_data·coded tool), F1(키 노출), R1(참조 런타임 동작).
- **페이지 검사** P1–P6: 헤드리스 Chrome으로 페이지를 열고 **스크립트가 모델 역할**을 한다. 첫 메시지로 사이트 액션 하나를 호출하게 하고(읽기 → 쓰기 → 되돌릴 수 없는 액션 순), 그 결과로 최종 답을 받는다. `page.runs`는 모델에 보낸 요청이 공개 네트워크 에이전트의 instructions를 담고 검사기가 시킨 툴을 실제로 실행했는지, `page.grounded`는 페이지가 제공한 기능이 거부 없이 돌았는지, `page.asks`는 `irreversible`로 표시된 액션만 질문하는지, `page.key`는 키가 라우터 외로 안 나가는지를 본다.
- 검사기는 **참조 런타임**(`skills/agentify-website/runtime/`, nsDeploy 런타임 수정본)의 레이아웃(`#ns-key`, `#ns-input`, `#ns-send` 등)을 기준으로 페이지를 구동한다.

→ 그래서 이 사이트는 참조 스킬(`agentify-website`)의 절차를 그대로 따랐다: 사이트 → 런타임 무수정 복사 → `site-actions.js` → `<network>.hocon` + `agent-manifest.json` → `build_network.mjs` → 단위·통합 테스트 → 공식 검사기 실행.

## 3. 콘셉트: `Wage Line`

### 3.1 한 줄

**"한국의 근로기준법과 최저임금에 비추어 내 급여를 계산하고, 조항 번호와 금액을 넣은 한국어 한 문장으로 사장에게 보낼 수 있게 한다."**
(영문: *Your pay, read against Korea's Labor Standards Act. Say it in Korean, with the article number.*)

### 3.2 왜 이것인가 (4개 기준에 대한 매핑)

| 심사 기준 | Wage Line의 답 |
|---|---|
| **Technological Implementation** | 판정은 전부 코드다. `wage-rules.js`가 법령 조문 데이터와 결정적 계산(최저임금 환산, 주휴수당, 연장·야간·휴일 가산, 휴게, 연차, 퇴직금, 해고예고, 5인 미만 배제)을 담고, LLM은 라우팅·설명만 한다. 3-에이전트 네트워크가 사이트 액션 6개를 도구로 쓰고, 3개 읽기는 **액션 브리지로 모든 오리진에 공개**(다른 에이전트 사이트가 자기 방문자 브라우저에서 호출 가능). 공식 스펙 0.3의 매니페스트·네트워크 JSON·런타임·BYOK·피어 정책·CORS를 그대로 구현. |
| **Design** | 한 화면에서 끝나는 완결된 경험: 입력 폼 → 결과 카드(최저임금 대비 위반·부족액·가산수당·조문별 발견) → 복사 버튼이 붙은 한국어 문장 → 규칙 19개(한국어 원문 인용 + law.go.kr 링크) → 상황별 다음 단계 4종 → 전화번호 → 어시스턴트. 모바일 390px까지 대응, 서드파티 스크립트·폰트 0. |
| **Potential Impact** | 실제 피해자는 법을 읽기 어려운 사람들이다: 단시간·청년 근로자와 한국의 외국인 근로자. 계산은 무료·익명·브라우저 안에서 끝나고, 결과물이 "한 문장"이라 실제로 사장에게 보낼 수 있다. 커뮤니티 기여: `check_pay`·`get_rulebook`·`get_next_steps`를 **브리지로 누구나 호출**하게 공개 — 구인 사이트·커뮤니티 에이전트가 공고를 띄우기 전에 합법 여부를 물을 수 있는 무료 "임금 오라클". |
| **Quality of the Idea** | 오픈 에이전틱 웹 목록 335개 사이트에 한국 노동법·임금 계산 데스크가 없다. 이 사이트는 "법령을 챗봇이 요약"하지 않고 **법령을 코드로 읽어 결정적 계산을 하고, LLM은 숫자를 만들지 못하게** 한다. 결과는 또 다른 웹이 아니라 **한국어 한 문장**으로 사람에게 도달한다. |

### 3.3 목록 335개와 겹침 점검

`docs/agentic_websites.md` 335개 제목을 전부 확인. 인접 주제는 `Lease Law Desk`·`Jeonse Guard`(한국 주택임대차보호법), `Wage Floor`(미국 H-1B prevailing wage), `Soi`(베트남→일본 근로계약)뿐이고, **한국 근로기준법·최저임금 데스크는 없음**.

## 4. 구현 요약

### 4.1 에이전트 네트워크 (`site/wage_line.hocon` → `wage_line.network.json`)

- `wage_line_assistant` (front): 질문을 받아 `pay_checker`(계산)와 `next_steps_guide`(다음 단계)로 넘기고, 규칙 조회·페이지 상태·저장을 직접 호출.
- `pay_checker`: `website_check_pay` + `website_get_rulebook`. **숫자 계산은 모델이 하지 않는다**는 지침을 공통 그라운딩 규칙에 명시.
- `next_steps_guide`: `website_get_next_steps` + `website_get_rulebook`.
- 지침에 없는 도구는 언급할 수 없도록 빌드 검사가 이름을 대조(남의 도구 이름을 언급한 지침 3건을 빌드가 잡아 수정).
- CRUSE 사용(선택지·표 제시용), `max_steps` 10.

### 4.2 사이트 액션 (`site/site-actions.js`, 6개)

| 이름 | effect | 하는 일 |
|---|---|---|
| `get_rulebook` | read | 최저임금표·규칙 19개(한국어 원문·조문·출처)·상담 번호·다음 단계 토픽 |
| `check_pay` | read | 결정적 임금 검사(아래 4.3) → 발견·금액·한국어 문장 |
| `get_next_steps` | read | 체불·계약서 없음·해고·최저임금 미달 4개 토픽의 단계 |
| `get_page_state` | read | 폼 값·마지막 결과 요약·저장한 검사·버전 |
| `save_check` | write | 이 브라우저에 검사 저장(localStorage, 최대 12개) |
| `unsave_check` | write | 저장한 검사 삭제 |

`irreversible` 표시 액션은 없다(저장·삭제는 다시 할 수 있는 동작). 검사기 P4는 INFO로 통과. 처음에는 `remove_saved_check`였으나 이름에 `remove`가 있어 검사기가 WARN을 냈으므로 **`unsave_check`로 개명**.

### 4.3 결정적 엔진 (`site/wage-rules.js`)

- 최저임금: 2026 해당분기 10,320원(고시 제2025-47호), 2027 10,700원·월 2,236,300원/209시간(고시 제2026-60호).
- 표준시간: 주 소정 + 주휴(주 15시간 이상, 소정/5, 최대 8시간) → 월 환산 = 반올림(주 기준시간 × 365/7/12) (주 40시간 → 209).
- 월급 → 시간급 환산(최저임금법 시행령 §5①3).
- 위반 판정과 부족액 = (최저시급 − 환산시급) × 월 기준시간.
- 가산수당: 연장 50%(§56①), 야간 50%(§56③), 휴일 8시간 이내 50%·초과 100%(§56②).
- 휴게(§54①: 8시간 60분, 4시간 30분; 2026-06-09 개정 4시간 예외 반영), 40시간 초과(§50), 연장 12시간 한도(§53①·③), 연차(§60①②④), 퇴직금(퇴직급여법 §4①·§8①), 해고예고 30일(§26), 5인 미만 배제(§11①·시행령 별표1), 수습 90%(최저임금법 §5②·시행령 §3).
- 지연이자 연 20%(§37①·시행령 §17), 3년 시효(§49), 벌칙(최저임금법 §28①, 근로기준법 §107①).

### 4.4 액션 브리지 (`site/bridge/bridge-actions.js`)

`get_rulebook`, `check_pay`, `get_next_steps` 3개 읽기를 `callerOrigins: ["*"]`로 공유(공개 규칙 + 호출자가 보낸 숫자의 산술만 반환, 방문자 페이지·개인정보 접근 없음). 다른 사이트의 방문자가 동의 카드를 거쳐 이 네트워크를 자기 브라우저에서 실행할 수 있다.

### 4.5 검증 결과

- `node --test "site/tests/*.test.mjs"` → **34 pass / 0 fail** (`evidence/test-output.txt`)
  - 규칙 엔진 테스트 24개 + 런타임·액션·스크립트 턴 통합 테스트 10개
  - 포함: 40시간 주 209시간, 10,320원→2027년 79,420원 부족, 월급 2,050,000원→186,300원 부족, 연장·야간·휴일 가산액, 연차·퇴직금·해고예고, 5인 미만, 수습 90%, 잘못된 입력 거부, 에이전트 위임 턴(`wage_line_assistant`→`pay_checker`→`website_check_pay`→답변), 브리지 3개 읽기.
- 공식 `conformance/check_site.mjs` (로컬 `http://127.0.0.1:8088/`, Chrome for Testing 159, `--scripted-only`) → **PASS** (`evidence/conformance-report.txt`): 파일 S1–F1·R1 전부 PASS(S2는 로컬 http라 WARN), 페이지 P1–P6 전부 PASS·INFO.
  - 이 컨테이너에서 Chrome 샌드박스(비특권 userns)가 꺼져 있어 로컬 검증용으로만 `evidence/chrome-wrapper.sh`가 `--no-sandbox`와 라이브러리 경로를 붙였다. **실제 심사는 공식 검사기가 샌드박스 켠 채 원격 URL(https)로 돌린다.**
  - `--scripted-only`라 P2의 실제 모델 요청 1회는 생략됐다. `CONFORMANCE_OTARI_API_KEY`를 넣으면 실제 모델 수락까지 확인한다. (이번 런에는 Otari 키가 없음.)

## 5. 설계 결정 기록

1. **콘셉트 후보 비교**: ① 한국 임금·근로계약 데스크(채택) ② 사후 절차 데스크(사망 후 행정) ③ 청약 가점 계산기 ④ 한국 임대차 — ④는 `Lease Law Desk`·`Jeonse Guard`와 겹치고, ③은 한국 공공데이터 의존, ②는 국가별 법령 데이터가 너무 큼. ①은 (a) 결정적 계산 비중이 높고, (b) 조문 인용으로 정확도를 검증할 수 있고, (c) 외국인 근로자라는 명확히 소외된 실제 수요가 있으며, (d) 목록 335개에 겹치는 사이트가 없다.
2. **한국어 문장("The Sentence")**: 법률 답변에서 끝나지 않고, 사용자가 실제로 사장에게 보낼 수 있는 문장을 코드가 숫자와 함께 생성한다. 과장·협박 없이 "조항 + 금액 + 요청"만 넣는다.
3. **AI에게 계산을 맡기지 않음**: 지침에 "Do not do the arithmetic yourself: every figure comes from a tool result."를 못 박았다. 모든 숫자는 `website_check_pay`의 반환값에서만 나온다.
4. **렌더링 안전성**: `innerHTML` 대신 `createElement` + `textContent`만 사용(Trusted Types·CSP 친화).
5. **CORS·프라이버시**: 서드파티 스크립트·폰트·분석 0. LLM 라우터는 방문자가 설정 패널에서 고른 곳(기본 hosted Otari)으로만 요청.
6. **정직한 한계 고지**: 페이지 하단에 "이 사이트가 하는 것과 하지 않는 것"을 명시 — 법률 자문 아님, 최저임금법 §6④의 상여·식대·교통비 산입 제외 미반영(기본급만 비교), 퇴직금·해고예고는 기본급 기반 추정, 포괄임금제·월별 교대 패턴 미반영.
7. **이름**: `Wage Line` — "임금 하한선"과 "급여 명세의 한 줄"의 이중 의미. 네트워크 이름 `wage_line`(ASCII만 사용, 스펙 §3.2).

## 6. 남은 제출 단계 (브라우저 필요, 이번 런 미실행)

| # | 단계 | 핵심 |
|---|---|---|
| B1 | 공개 HTTPS 호스팅 | `site/`를 Cloudflare Pages·Netlify·GitHub Pages 중 하나에 배포. `site/_headers`에 CORS·CSP 헤더 기재. **https 필수**(S2). |
| B2 | GitHub 공개 저장소(권장) | `site/`·README·LICENSE(MIT) 게시. `_ref_agentic-web/` 클론은 올리지 않음. |
| B3 | 배포 후 공식 검사기 재실행 | `node conformance/check_site.mjs https://<host>/ --chrome <chrome>` (+ `CONFORMANCE_OTARI_API_KEY` 가능하면) → PASS 확인 |
| B4 | Devpost "Join Hackathon" | Devpost 로그인 필요. 대회 페이지에서 등록. |
| B5 | 제출 폼 | `SUBMISSION.md`의 영문 텍스트 붙여넣기. 제목·태그·"Built with" 기입. |
| B6 | 데모 영상 | **2분 미만**, YouTube 공개. 브라우저 실행 화면 + **응모자 본인 육성 설명**(AI 내레이션 불가). 타사 상표·저작권 음악 금지. 대본 초안은 `SUBMISSION.md` §4. |
| B7 | 스크린샷 | `evidence/screenshot-desktop.png`·`evidence/screenshot-mobile.png` (필요하면 배포 후 화면으로 교체). |
| B8 | (선택) Otari | 계정·피드백 1~2문장. |
| B9 | 최종 제출 | **마감 2027-01-12 01:00 KST**, 목표 2027-01-11 18:00 KST 이전. 제출 후 수정 불가. |

## 7. 미검증·위험

1. **실제 LLM 키로의 대화** — 이번 런에서 API 키가 없어 실모델 대화는 테스트하지 못했다(스크립트 모델로 런타임·액션·턴 흐름만 검증). 배포 후 Otari/OpenAI 키로 샘플 질의 6개를 시험할 것.
2. **실호스팅에서의 Stage 1 검사** — 로컬 http로는 PASS. https 호스팅 후 재실행 필요.
3. **영상의 본인 육성 설명** — 이 대회의 유일한 유저 참여 지점. 응모자가 직접 녹화·녹음해야 함.
4. **법령 해석의 한계** — 계산기는 기본급 기준의 요약 도구다. 포괄임금제·상여·식대 산입 제외·교대 패턴은 모델링하지 않았고 페이지에 그렇게 적었다.
5. **사이트 유지** — 심사 기간(2027-01-12~01-19)까지 URL이 살아 있어야 한다.

## 8. 이번 런에서 하지 않은 것

- 외부 게시·배포·Devpost 등록·제출·영상 업로드 없음(브라우저·계정 행위는 이번 런 범위 밖).
- 다른 handoff 폴더·기존 작업물 수정 없음.
