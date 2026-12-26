# Wage Line — statutory sources and how they were read (2026-12-26 KST)

Every number and quote in `site/wage-rules.js` comes from one of the sources below. The
Korean text is the law. The English lines in the site are plain-language summaries by the
entrant, not official translations.

## Files saved in this folder

| File | What it is |
|---|---|
| `lsa_raw.html`, `lsa_text.txt` | Labor Standards Act (근로기준법), Act No. 21784, 9 June 2026, in force 10 December 2026 — text served by law.go.kr (`lsLinkProc.do`, mode=11) on 2026-12-26 |
| `enforcement_decree_raw.html`, `enforcement_decree_text.txt` | Enforcement Decree of the Labor Standards Act, Presidential Decree No. 36906, 7 December 2026, in force 8 December 2026 |
| `minwage_act_raw.html`, `minwage_act_text.txt` | Minimum Wage Act (최저임금법), Act No. 21534, in force 8 December 2026 |
| `minwage_decree_raw.html`, `minwage_decree_text.txt` | Enforcement Decree of the Minimum Wage Act, Presidential Decree No. 36905 |
| `retire_act_raw.html`, `retire_act_text.txt` | Guarantee of Workers' Retirement Benefits Act (근로자퇴직급여 보장법), Act No. 21475, in force 1 July 2026 |

## Minimum wage notices

- **2027**: 고용노동부고시 제2026-60호 (2026-08-05). Time wage 10,700 won for all industries; monthly equivalent 2,236,300 won on 209 hours a month for a 40-hour week including 8 paid weekly holiday hours. Period 2027-01-01 ~ 2027-12-31.
  - https://www.minimumwage.go.kr/customer/notice/view.do?bultnId=4774
  - https://www.law.go.kr/admRulLsInfoP.do?admRulSeq=2100000283564
- **2026**: 고용노동부고시 제2025-47호 (2025-08-05). Time wage 10,320 won; monthly equivalent 2,156,880 won on 209 hours. Period 2026-01-01 ~ 2026-12-31.
  - https://www.law.go.kr/%ED%96%89%EC%A0%95%EA%B7%9C%EC%B9%99/2026%EB%85%84%EC%A0%81%EC%9A%A9%EC%B5%9C%EC%A0%80%EC%9E%84%EA%B8%88%EA%B3%A0%EC%8B%9C/(2025-47,20250805)
- Both were read through `web_search` highlights and law.go.kr on 2026-12-26.

## Articles quoted in the rulebook (verbatim from the saved texts)

| Rule id | Article | Where in the saved text |
|---|---|---|
| minimum-wage-2027 / 2026 | 최저임금법 제10조 + the two notices | notices above |
| min-wage-effect | 최저임금법 제6조 제1항·제3항 | `minwage_act_text.txt` |
| probation-rate | 최저임금법 제5조 제2항; 시행령 제3조 ("100분의 10을 뺀 금액") | `minwage_act_text.txt`, `minwage_decree_text.txt` |
| monthly-conversion | 최저임금법 시행령 제5조 제1항 제2호·제3호 | `minwage_decree_text.txt` |
| working-hours | 근로기준법 제50조 | `lsa_text.txt` |
| overtime-limit | 근로기준법 제53조 제1항 (12 hours) and 제3항 (under 30 employees, +8 hours) | `lsa_text.txt` |
| rest-break | 근로기준법 제54조 제1항 (incl. 2026-06-09 amendment for 4-hour shifts) | `lsa_text.txt` |
| weekly-holiday | 근로기준법 제55조 제1항, 제18조 제3항 (under 15 hours) | `lsa_text.txt` |
| premiums | 근로기준법 제56조 제1항·제2항·제3항 | `lsa_text.txt` |
| annual-leave | 근로기준법 제60조 제1항·제2항·제4항 | `lsa_text.txt` |
| written-terms | 근로기준법 제17조; penalty 제114조 (500만원 이하) | `lsa_text.txt` |
| wage-payment | 근로기준법 제43조, 제36조 (14 days) | `lsa_text.txt` |
| late-interest | 근로기준법 제37조 제1항; 시행령 제17조 (연 20%) | `lsa_text.txt`, `enforcement_decree_text.txt` |
| limitation | 근로기준법 제49조 (3 years) | `lsa_text.txt` |
| dismissal | 근로기준법 제26조 (30 days), 제28조 제2항 (3 months) | `lsa_text.txt` |
| severance | 근로자퇴직급여 보장법 제4조 제1항, 제8조 제1항 | `retire_act_text.txt` |
| small-workplace | 근로기준법 제11조 제1항; 시행령 별표 1 (제4장: 제54조, 제55조, 제63조) | `lsa_text.txt`, 시행령 별표 1 (web_search highlight) |
| penalties | 최저임금법 제28조 제1항; 근로기준법 제107조 제1항 | `minwage_act_text.txt`, `lsa_text.txt` |

## Help lines (read 2026-12-26)

- 고용노동부 고객상담센터 1350 — https://1350.moel.go.kr/home/hp/main/main.do — "국번없이 1350(유료) (이용시간 : 평일 09:00 ~ 18:00)".
- 외국인종합안내센터 1345 — https://www.1345.go.kr — foreign-worker labour counselling and interpretation (Seoul city labour-rights page, global.seoul.go.kr, and labor.moel.go.kr).
- 대한법률구조공단 132 — https://www.klac.or.kr — free legal aid for unpaid-wage workers (foreign residents included) whose average monthly wage over the last three months is under 4,000,000 won (gov.kr service page PTR000051328, updated 2026-11-13).
- 고용노동부 노동포털 — https://labor.moel.go.kr — online wage-arrears complaint (진정); the labour office usually handles it in 25 working days (holidays excluded); an employer who does not pay faces up to 5 years or 50 million won.
- 청소년 근로권익센터 — ages 15 to 34, certified labour consultants counsel and can represent the worker in a complaint (labor.moel.go.kr wage solution page).

## What the calculator does NOT model (stated on the page)

- The minimum-wage exclusions of Minimum Wage Act art. 6(4): bonuses (25% of the monthly
  equivalent), and part of meal, lodging and transport allowances (7%), are not counted
  toward the minimum wage. The calculator compares base pay only.
- Average wage for severance (bonuses and allowances included) and for 30 days' notice;
  severance and notice figures are estimates from the entered base pay.
- Comprehensive wage agreements (포괄임금제), shift patterns over a month, fixed overtime,
  the 30-employee small-firm overtime exception, and industry-specific rules.
- Whether a probation clause is valid (only the 3-month/1-year rule and the simple-labour
  exclusion are stated).
- Whether a business is genuinely a workplace with fewer than 5 employees (art. 11 and
  Enforcement Decree art. 7-2 set out how to count).
