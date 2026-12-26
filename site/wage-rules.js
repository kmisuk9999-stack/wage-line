// Wage Line — statutory rules and the deterministic pay checker.
//
// Pure data and pure functions: no DOM, no network. The page script (script.js),
// the site actions (site-actions.js) and the action bridge (bridge/bridge-actions.js)
// all import this one module, so the page, the assistant and other agent sites get
// the same numbers from the same code.
//
// Sources (read from law.go.kr on 2026-12-26 KST; see evidence/law-sources.md):
//   Labor Standards Act (근로기준법), Act No. 21784, in force 2026-12-10
//   Enforcement Decree of the Labor Standards Act, Presidential Decree No. 36906
//   Minimum Wage Act (최저임금법), Act No. 21534
//   Enforcement Decree of the Minimum Wage Act, Presidential Decree No. 36905
//   Guarantee of Workers' Retirement Benefits Act (근로자퇴직급여 보장법), Act No. 21475
//   Ministry of Employment and Labor notices 2025-47 (2026 wage) and 2026-60 (2027 wage)
//
// The Korean quotes are verbatim. English lines are plain-language summaries, not
// official translations; the Korean text controls.

export const WEEKS_PER_MONTH = 365 / 7 / 12; // 4.3452 weeks in an average month

export const MIN_WAGE = {
  2026: {
    hourly: 10320,
    monthly209: 2156880,
    notice: "고용노동부고시 제2025-47호 (2025. 8. 5.)",
    noticeEn: "Ministry of Employment and Labor Notice No. 2025-47 (5 Aug 2025)",
    period: "2026-01-01 ~ 2026-12-31",
  },
  2027: {
    hourly: 10700,
    monthly209: 2236300,
    notice: "고용노동부고시 제2026-60호 (2026. 8. 5.)",
    noticeEn: "Ministry of Employment and Labor Notice No. 2026-60 (5 Aug 2026)",
    period: "2027-01-01 ~ 2027-12-31",
  },
};

// The rate for a probation period under Minimum Wage Act art. 5(2) and its
// Enforcement Decree art. 3: 90% of the hourly minimum wage, for the first three
// months of a contract of one year or more, and not for simple labour jobs.
export const PROBATION_RATE = 0.9;
export const PROBATION_MONTHS = 3;

export const RULES = [
  {
    id: "minimum-wage-2027",
    law: "최저임금법 제10조 · 고용노동부고시 제2026-60호",
    title: "Minimum wage from 1 January 2027",
    ko: "2027년 1월 1일부터 2027년 12월 31일까지 적용되는 최저임금액 … 모든 산업 10,700원 ◈ 월 환산액 2,236,300원: 주 소정근로 40시간을 근무할 경우, 월 환산 기준시간 수 209시간(주당 유급주휴 8시간 포함) 기준",
    en: "From 1 January to 31 December 2027 the minimum wage is 10,700 won per hour for every industry; 2,236,300 won a month for a 40-hour week, on 209 hours a month including 8 hours of paid weekly holiday.",
    source: "https://www.law.go.kr/admRulLsInfoP.do?admRulSeq=2100000283564",
  },
  {
    id: "minimum-wage-2026",
    law: "최저임금법 제10조 · 고용노동부고시 제2025-47호",
    title: "Minimum wage for 2026",
    ko: "2026년 1월 1일부터 2026년 12월 31일까지 적용되는 최저임금액 … 모든 산업 10,320원 ◈ 월 환산액 2,156,880원: 주 소정근로 40시간을 근무할 경우, 월 환산 기준시간 수 209시간(주당 유급주휴 8시간 포함) 기준",
    en: "For 2026 the minimum wage is 10,320 won per hour; 2,156,880 won a month for a 40-hour week on 209 hours.",
    source: "https://www.law.go.kr/%ED%96%89%EC%A0%95%EA%B7%9C%EC%B9%99/2026%EB%85%84%EC%A0%81%EC%9A%A9%EC%B5%9C%EC%A0%80%EC%9E%84%EA%B8%88%EA%B3%A0%EC%8B%9C/(2025-47,20250805)",
  },
  {
    id: "min-wage-effect",
    law: "최저임금법 제6조 제1항·제3항",
    title: "A term below the minimum is void",
    ko: "① 사용자는 최저임금의 적용을 받는 근로자에게 최저임금액 이상의 임금을 지급하여야 한다. … ③ 최저임금의 적용을 받는 근로자와 사용자 사이의 근로계약 중 최저임금액에 미치지 못하는 금액을 임금으로 정한 부분은 무효로 하며, 이 경우 무효로 된 부분은 이 법으로 정한 최저임금액과 동일한 임금을 지급하기로 한 것으로 본다.",
    en: "The employer must pay at least the minimum wage. A contract term that sets less than the minimum is void in that part, and the law treats the minimum as the agreed wage.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EC%B5%9C%EC%A0%80%EC%9E%84%EA%B8%88%EB%B2%95&mode=11",
  },
  {
    id: "probation-rate",
    law: "최저임금법 제5조 제2항 · 최저임금법 시행령 제3조",
    title: "First three months on probation may be paid 90%",
    ko: "「최저임금법」 제5조제2항 본문에 따라 1년 이상의 기간을 정하여 근로계약을 체결하고 수습 중에 있는 근로자로서 수습을 시작한 날부터 3개월 이내인 사람에 대해서는 … 시간급 최저임금액에서 100분의 10을 뺀 금액을 그 근로자의 시간급 최저임금액으로 한다.",
    en: "For the first three months of a probation period on a contract of one year or more, the hourly minimum is 10% lower. Simple labour jobs are excluded by art. 5(2) itself.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EC%B5%9C%EC%A0%80%EC%9E%84%EA%B8%88%EB%B2%95%20%EC%8B%9C%ED%96%89%EB%A0%B9&mode=11",
  },
  {
    id: "monthly-conversion",
    law: "최저임금법 시행령 제5조 제1항 제2호·제3호",
    title: "How a monthly salary is turned into an hourly figure",
    ko: "2. 주(週) 단위로 정해진 임금: 그 금액을 1주의 최저임금 적용기준 시간 수(1주 동안의 소정근로시간 수와 「근로기준법」 제55조제1항에 따라 유급으로 처리되는 시간 수를 합산한 시간 수를 말한다)로 나눈 금액 3. 월(月) 단위로 정해진 임금: 그 금액을 1개월의 최저임금 적용기준 시간 수(제2호에 따른 1주의 최저임금 적용기준 시간 수에 1년 동안의 평균의 주의 수를 곱한 시간을 12로 나눈 시간 수를 말한다)로 나눈 금액",
    en: "A monthly salary is divided by the month's standard hours: weekly scheduled hours plus paid weekly holiday hours, multiplied by the average number of weeks in a year and divided by 12. For a 40-hour week that is 209 hours.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EC%B5%9C%EC%A0%80%EC%9E%84%EA%B8%88%EB%B2%95%20%EC%8B%9C%ED%96%89%EB%A0%B9&mode=11",
  },
  {
    id: "working-hours",
    law: "근로기준법 제50조",
    title: "40-hour week, 8-hour day",
    ko: "① 1주 간의 근로시간은 휴게시간을 제외하고 40시간을 초과할 수 없다. ② 1일의 근로시간은 휴게시간을 제외하고 8시간을 초과할 수 없다.",
    en: "Working time, excluding rest breaks, may not exceed 40 hours a week or 8 hours a day.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "overtime-limit",
    law: "근로기준법 제53조 제1항",
    title: "Overtime is limited to 12 hours a week",
    ko: "당사자 간에 합의하면 1주 간에 12시간을 한도로 제50조의 근로시간을 연장할 수 있다.",
    en: "By agreement, the parties may extend the 40/8-hour limits by up to 12 hours a week. A workplace with fewer than 30 employees may add up to 8 more hours by a written agreement with the worker representative (art. 53(3)).",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "rest-break",
    law: "근로기준법 제54조 제1항",
    title: "Rest breaks during work",
    ko: "사용자는 근로시간이 4시간인 경우에는 30분 이상, 8시간인 경우에는 1시간 이상의 휴게시간을 근로시간 도중에 주어야 한다. 다만, 근로시간이 4시간인 경우로서 근로자가 휴게시간을 이용하지 아니할 것을 명시적으로 요청한 때에는 그러하지 아니하다.",
    en: "A shift of 4 hours gets at least 30 minutes of rest and a shift of 8 hours at least 1 hour, given during working time. A 4-hour shift may skip it only when the worker explicitly asks not to take it (amended 9 June 2026).",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "weekly-holiday",
    law: "근로기준법 제55조 제1항 · 제18조 제3항",
    title: "Paid weekly holiday, and the 15-hour line",
    ko: "제55조 ① 사용자는 근로자에게 1주에 평균 1회 이상의 유급휴일을 보장하여야 한다. … 제18조 ③ 4주 동안(4주 미만으로 근로하는 경우에는 그 기간)을 평균하여 1주 동안의 소정근로시간이 15시간 미만인 근로자에 대하여는 제55조와 제60조를 적용하지 아니한다.",
    en: "The employer must give at least one paid holiday a week. A worker whose scheduled hours average under 15 a week over four weeks is outside the weekly holiday and annual leave rules.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "premiums",
    law: "근로기준법 제56조",
    title: "Overtime, night and holiday premiums",
    ko: "① 사용자는 연장근로(제53조ㆍ제59조 및 제69조 단서에 따라 연장된 시간의 근로를 말한다)에 대하여는 통상임금의 100분의 50 이상을 가산하여 근로자에게 지급하여야 한다. ② 제1항에도 불구하고 사용자는 휴일근로에 대하여는 다음 각 호의 기준에 따른 금액 이상을 가산하여 근로자에게 지급하여야 한다. 1. 8시간 이내의 휴일근로: 통상임금의 100분의 50 2. 8시간을 초과한 휴일근로: 통상임금의 100분의 100 ③ 사용자는 야간근로(오후 10시부터 다음 날 오전 6시 사이의 근로를 말한다)에 대하여는 통상임금의 100분의 50 이상을 가산하여 근로자에게 지급하여야 한다.",
    en: "Overtime is paid at ordinary wage plus 50%. Holiday work adds 50% for the first 8 hours and 100% beyond 8 hours. Night work, between 22:00 and 06:00, adds 50%.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "annual-leave",
    law: "근로기준법 제60조",
    title: "Annual paid leave",
    ko: "① 사용자는 1년간 80퍼센트 이상 출근한 근로자에게 15일의 유급휴가를 주어야 한다. ② 사용자는 계속하여 근로한 기간이 1년 미만인 근로자 또는 1년간 80퍼센트 미만 출근한 근로자에게 1개월 개근 시 1일의 유급휴가를 주어야 한다. … ④ 사용자는 3년 이상 계속하여 근로한 근로자에게는 제1항에 따른 휴가에 최초 1년을 초과하는 계속 근로 연수 매 2년에 대하여 1일을 가산한 유급휴가를 주어야 한다. 이 경우 가산휴가를 포함한 총 휴가 일수는 25일을 한도로 한다.",
    en: "15 days after a year with at least 80% attendance; 1 day for each full month worked in the first year; 1 extra day for every two full years beyond the first year from the third year, up to 25 days.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "written-terms",
    law: "근로기준법 제17조 · 제114조",
    title: "Written contract terms",
    ko: "제17조 ① 사용자는 근로계약을 체결할 때에 근로자에게 다음 각 호의 사항을 명시하여야 한다. … 1. 임금 2. 소정근로시간 3. 제55조에 따른 휴일 4. 제60조에 따른 연차 유급휴가 5. 그 밖에 대통령령으로 정하는 근로조건 ② 사용자는 제1항제1호와 관련한 임금의 구성항목ㆍ계산방법ㆍ지급방법 및 제2호부터 제4호까지의 사항이 명시된 서면(「전자문서 및 전자거래 기본법」 제2조제1호에 따른 전자문서를 포함한다)을 근로자에게 교부하여야 한다.",
    en: "The employer must state the wage, working hours, holidays and annual leave, and hand over a written document with the wage items, how they are calculated and paid. Breaking art. 17 is a fine of up to 5 million won (art. 114).",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "wage-payment",
    law: "근로기준법 제43조 · 제36조",
    title: "How and when wages are paid",
    ko: "제43조 ① 임금은 통화(通貨)로 직접 근로자에게 그 전액을 지급하여야 한다. … ② 임금은 매월 1회 이상 일정한 날짜를 정하여 지급하여야 한다. … 제36조 사용자는 근로자가 사망 또는 퇴직한 경우에는 그 지급 사유가 발생한 때부터 14일 이내에 임금, 보상금, 그 밖의 모든 금품을 지급하여야 한다.",
    en: "Wages are paid in full, directly to the worker, at least once a month on a fixed date. After someone leaves, all pay is due within 14 days unless the parties agree to extend it.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "late-interest",
    law: "근로기준법 제37조 제1항 · 시행령 제17조",
    title: "Interest on late wages: 20% a year",
    ko: "① 사용자는 다음 각 호의 어느 하나에 해당하는 임금의 전부 또는 일부를 각 호에 따른 날까지 지급하지 아니한 경우 그 다음 날부터 지급하는 날까지의 지연 일수에 대하여 연 100분의 40 이내의 범위에서 … 대통령령으로 정하는 이율에 따른 지연이자를 지급하여야 한다. … 시행령 제17조 법 제37조제1항 각 호 외의 부분에서 \"대통령령으로 정하는 이율\"이란 연 100분의 20을 말한다.",
    en: "Unpaid wages earn late interest from the day after the due date, at 20% a year under the Enforcement Decree.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95%20%EC%8B%9C%ED%96%89%EB%A0%B9&mode=11",
  },
  {
    id: "limitation",
    law: "근로기준법 제49조",
    title: "Three years to claim",
    ko: "이 법에 따른 임금채권은 3년간 행사하지 아니하면 시효로 소멸한다.",
    en: "A wage claim under this Act is lost if it is not pursued for three years.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "dismissal",
    law: "근로기준법 제26조 · 제28조",
    title: "30 days' notice and a remedy for unfair dismissal",
    ko: "제26조 사용자는 근로자를 해고(경영상 이유에 의한 해고를 포함한다)하려면 적어도 30일 전에 예고를 하여야 하고, 30일 전에 예고를 하지 아니하였을 때에는 30일분 이상의 통상임금을 지급하여야 한다. … 제28조 ② 제1항에 따른 구제신청은 부당해고등이 있었던 날부터 3개월 이내에 하여야 한다.",
    en: "Dismissal needs 30 days' notice or 30 days' ordinary wage; a worker can ask the Labor Relations Commission for a remedy within 3 months. A worker employed under 3 months is outside the notice rule.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95&mode=11",
  },
  {
    id: "severance",
    law: "근로자퇴직급여 보장법 제4조 · 제8조",
    title: "Severance pay after one year",
    ko: "제4조 ① 사용자는 퇴직하는 근로자에게 급여를 지급하기 위하여 퇴직급여제도 중 하나 이상의 제도를 설정하여야 한다. 다만, 계속근로기간이 1년 미만인 근로자, 4주간을 평균하여 1주간의 소정근로시간이 15시간 미만인 근로자에 대하여는 그러하지 아니하다. … 제8조 ① 퇴직금제도를 설정하려는 사용자는 계속근로기간 1년에 대하여 30일분 이상의 평균임금을 퇴직금으로 퇴직 근로자에게 지급할 수 있는 제도를 설정하여야 한다.",
    en: "A worker employed one year or more, averaging 15 hours a week or more, earns 30 days' average wage for every year of service.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EC%9E%90%ED%87%B4%EC%A7%81%EA%B8%89%EC%97%AC%20%EB%B3%B4%EC%9E%A5%EB%B2%95&mode=11",
  },
  {
    id: "small-workplace",
    law: "근로기준법 제11조 · 시행령 별표 1",
    title: "Workplaces with fewer than 5 employees",
    ko: "제11조 ① 이 법은 상시 5명 이상의 근로자를 사용하는 모든 사업 또는 사업장에 적용한다. … 시행령 별표 1 (상시 4명 이하의 근로자를 사용하는 사업 또는 사업장에 적용하는 법 규정) 제4장 근로시간과 휴식: 제54조, 제55조, 제63조",
    en: "In a workplace with fewer than 5 employees the rules on the 40-hour week, the overtime limit, overtime and night premiums and annual leave do not apply. Rest breaks (art. 54), the weekly paid holiday (art. 55), the written contract (art. 17), wage payment (art. 43), the 14-day final pay (art. 36), notice (art. 26), the minimum wage and severance pay still do.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95%20%EC%8B%9C%ED%96%89%EB%A0%B9&mode=11",
  },
  {
    id: "penalties",
    law: "최저임금법 제28조 · 근로기준법 제107조",
    title: "What the employer faces",
    ko: "최저임금법 제28조 ① 제6조제1항 또는 제2항을 위반하여 최저임금액보다 적은 임금을 지급하거나 최저임금을 이유로 종전의 임금을 낮춘 자는 3년 이하의 징역 또는 2천만원 이하의 벌금에 처한다. … 근로기준법 제107조 ① … 제36조, 제40조, 제43조, … 제56조를 위반한 자는 5년 이하의 징역 또는 5천만원 이하의 벌금에 처한다.",
    en: "Paying below the minimum wage carries up to 3 years in prison or a 20 million won fine; breaking the overtime-premium or wage-payment rules carries up to 5 years or a 50 million won fine.",
    source: "https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EC%B5%9C%EC%A0%80%EC%9E%84%EA%B8%88%EB%B2%95&mode=11",
  },
];

export const HELP_LINES = [
  {
    name: "Ministry of Employment and Labor counseling center",
    number: "1350 (no area code)",
    detail: "Wage arrears, dismissal and working hours. Weekdays 09:00-18:00. Call charges apply.",
    url: "https://1350.moel.go.kr/home/hp/main/main.do",
  },
  {
    name: "Foreigner Comprehensive Information Center",
    number: "1345",
    detail: "Immigration, stay and labour counseling for foreign workers, with interpretation.",
    url: "https://www.1345.go.kr",
  },
  {
    name: "Korea Legal Aid Corporation",
    number: "132 (add your area code)",
    detail: "Free legal counsel and free court representation on unpaid wages when the average monthly wage of the last three months is under 4,000,000 won. Foreign residents qualify.",
    url: "https://www.klac.or.kr",
  },
  {
    name: "Youth Labor Rights Center (ages 15 to 34)",
    number: "1350",
    detail: "A certified labour consultant counsels and can represent a young worker in a complaint.",
    url: "https://labor.moel.go.kr",
  },
  {
    name: "Online complaint (Labor Portal)",
    number: "labor.moel.go.kr",
    detail: "File a wage-arrears complaint (진정). The labour office where the workplace is located handles it, usually in 25 working days.",
    url: "https://labor.moel.go.kr",
  },
];

export const NEXT_STEPS = {
  wages_unpaid: {
    title: "Wages have not been paid",
    steps: [
      "Collect what proves the job and the hours: the contract, payslips, bank statements, a screenshot of the schedule, messages about work and any time record. Keep copies somewhere you control.",
      "Send the employer a written message that names the amount and the date it was due, and keep a copy. The sentence this site writes for you can be pasted into KakaoTalk or a text.",
      "File a complaint (진정) at your local Employment and Labor Office, in person or online at labor.moel.go.kr. It is free. Call 1350 if you are not sure which office covers your workplace; interpretation is available through 1345.",
      "Final pay is due within 14 days of leaving (Labor Standards Act art. 36). From the day after it is due, late interest runs at 20% a year (art. 37; Enforcement Decree art. 17).",
      "You can claim up to three years of unpaid wages (art. 49). Do not wait: the clock runs from each payday.",
      "If the average monthly wage of your last three months was under 4,000,000 won, the Korea Legal Aid Corporation (132) gives free legal help for a claim, including to foreign residents.",
      "If you were dismissed shortly after asking for pay, that may be unfair dismissal. A remedy can be requested from the Labor Relations Commission within 3 months (art. 28).",
    ],
  },
  no_written_contract: {
    title: "No written contract or missing terms",
    steps: [
      "The employer must state the wage, working hours, holidays and annual leave and hand over a written document that shows the wage items and how they are calculated (Labor Standards Act art. 17).",
      "Breaking art. 17 is a fine of up to 5 million won (art. 114). You can report it to the Employment and Labor Office together with any unpaid wages, or on its own.",
      "A missing written contract does not weaken your rights. Pay records, messages about your schedule and the bank statements showing what was paid can show the agreed terms.",
      "Ask for the written contract in a message, and keep the reply. Use the sentence this site writes as a starting point.",
    ],
  },
  dismissal: {
    title: "You were dismissed",
    steps: [
      "Dismissal needs 30 days' notice; without it the employer owes 30 days' ordinary wage (Labor Standards Act art. 26). This does not apply to a worker employed under 3 months.",
      "The employer must give the reason and date of dismissal in writing for the dismissal to take effect (art. 27).",
      "Ask the Labor Relations Commission for a remedy within 3 months of the dismissal date (art. 28). In a small workplace with fewer than 5 employees this remedy does not apply, but the pay rules still do.",
      "All pay and severance due must be paid within 14 days (art. 36; Retirement Benefits Act art. 9).",
      "Call 1350 or 1345 for help with the papers; the Korea Legal Aid Corporation (132) gives free legal help to workers below its wage limit.",
    ],
  },
  underpaid: {
    title: "You are paid below the minimum or without premiums",
    steps: [
      "Write down your scheduled hours and everything you were paid, month by month. Take the sentence this site writes and send it to the employer with a copy of the rule it quotes.",
      "If the shortfall continues, file a complaint at your local Employment and Labor Office (labor.moel.go.kr, or call 1350). It is free.",
      "Pay below the minimum is a crime: up to 3 years in prison or a 20 million won fine (Minimum Wage Act art. 28). Missing overtime premiums carry up to 5 years or 50 million won (Labor Standards Act art. 107).",
      "Unpaid wages can be claimed for three years (Labor Standards Act art. 49), with late interest of 20% a year (art. 37).",
    ],
  },
};

function round(n) {
  return Math.round(n + Number.EPSILON);
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function won(n) {
  return `${round(n).toLocaleString("en-US")} won`;
}

/**
 * Validate the raw arguments a visitor or an agent passed in.
 *
 * Every field is optional except payType, payAmount, daysPerWeek and hoursPerDay.
 * Throws nothing: returns {ok: false, reason} so a refusal changes nothing.
 */
export function normalizeInput(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  const payType = input.payType === "monthly" ? "monthly" : "hourly";
  const payAmount = Number(input.payAmount);
  if (!Number.isFinite(payAmount) || payAmount <= 0 || payAmount > 100000000) {
    return { ok: false, reason: "payAmount must be a number of won between 1 and 100,000,000." };
  }
  const daysPerWeek = Number(input.daysPerWeek ?? 5);
  if (!Number.isFinite(daysPerWeek) || daysPerWeek < 1 || daysPerWeek > 7) {
    return { ok: false, reason: "daysPerWeek must be from 1 to 7." };
  }
  const hoursPerDay = Number(input.hoursPerDay ?? 8);
  if (!Number.isFinite(hoursPerDay) || hoursPerDay < 0.5 || hoursPerDay > 16) {
    return { ok: false, reason: "hoursPerDay must be from 0.5 to 16 (scheduled hours, excluding breaks)." };
  }
  const breakMinutes = Number(input.breakMinutes ?? 60);
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0 || breakMinutes > 480) {
    return { ok: false, reason: "breakMinutes must be from 0 to 480." };
  }
  const overtimeHoursPerWeek = Number(input.overtimeHoursPerWeek ?? 0);
  if (!Number.isFinite(overtimeHoursPerWeek) || overtimeHoursPerWeek < 0 || overtimeHoursPerWeek > 60) {
    return { ok: false, reason: "overtimeHoursPerWeek must be from 0 to 60." };
  }
  const nightHoursPerWeek = Number(input.nightHoursPerWeek ?? 0);
  if (!Number.isFinite(nightHoursPerWeek) || nightHoursPerWeek < 0 || nightHoursPerWeek > 40) {
    return { ok: false, reason: "nightHoursPerWeek must be from 0 to 40." };
  }
  const holidayHoursPerWeek = Number(input.holidayHoursPerWeek ?? 0);
  if (!Number.isFinite(holidayHoursPerWeek) || holidayHoursPerWeek < 0 || holidayHoursPerWeek > 40) {
    return { ok: false, reason: "holidayHoursPerWeek must be from 0 to 40." };
  }
  const tenureMonths = Number(input.tenureMonths ?? 0);
  if (!Number.isFinite(tenureMonths) || tenureMonths < 0 || tenureMonths > 600) {
    return { ok: false, reason: "tenureMonths must be from 0 to 600." };
  }
  const payYear = Number(input.payYear ?? 2027) === 2026 ? 2026 : 2027;
  const employees = input.employees === "underFive" ? "underFive" : "fiveOrMore";
  const probation = input.probation === true;

  return {
    ok: true,
    value: {
      payType,
      payAmount,
      daysPerWeek,
      hoursPerDay,
      breakMinutes,
      overtimeHoursPerWeek,
      nightHoursPerWeek,
      holidayHoursPerWeek,
      tenureMonths,
      payYear,
      employees,
      probation,
    },
  };
}

/**
 * Check a pay arrangement against the Labor Standards Act and the Minimum Wage Act.
 *
 * Returns plain JSON. Every figure comes from the rules above; nothing here is read
 * from a model or the network.
 */
export function checkWage(raw) {
  const normalized = normalizeInput(raw);
  if (!normalized.ok) {
    return normalized;
  }
  const v = normalized.value;
  const fiveOrMore = v.employees === "fiveOrMore";

  const scheduledWeekly = round2(v.daysPerWeek * v.hoursPerDay);
  const qualifiedWeekly = scheduledWeekly >= 15;
  // LSA art. 55(1): one paid holiday a week. Its hours follow the ratio to a 40-hour
  // week, capped at 8 hours: weekly holiday hours = weekly scheduled hours / 5.
  const weeklyHolidayHours = qualifiedWeekly ? Math.min(8, round2(scheduledWeekly / 5)) : 0;
  const weeklyStandardHours = round2(scheduledWeekly + weeklyHolidayHours);
  const monthlyStandardHours = Math.round(weeklyStandardHours * WEEKS_PER_MONTH);

  const base = MIN_WAGE[v.payYear];
  const probationApplies = v.probation && v.tenureMonths <= PROBATION_MONTHS;
  const minHourlyRaw = probationApplies ? base.hourly * PROBATION_RATE : base.hourly;
  const minHourly = round(minHourlyRaw);

  const hourlyEquivalent =
    v.payType === "hourly"
      ? v.payAmount
      : monthlyStandardHours > 0
        ? v.payAmount / monthlyStandardHours
        : 0;

  const belowMinimum = hourlyEquivalent < minHourly - 0.5;
  const minimumShortfallPerMonth = belowMinimum
    ? round((minHourly - hourlyEquivalent) * monthlyStandardHours)
    : 0;
  const requiredMonthlyAtMinimum = round(minHourly * monthlyStandardHours);

  // Ordinary hourly wage used for premiums (art. 56).
  const ordinaryHourly = v.payType === "hourly" ? v.payAmount : hourlyEquivalent;

  const premium = { overtime: 0, night: 0, holiday: 0, total: 0 };
  let holidayOvertimeHours = 0;
  if (fiveOrMore) {
    const ot = v.overtimeHoursPerWeek * ordinaryHourly * 0.5 * WEEKS_PER_MONTH;
    const night = v.nightHoursPerWeek * ordinaryHourly * 0.5 * WEEKS_PER_MONTH;
    // Holiday work: 50% added up to 8 hours, 100% added beyond 8 hours, per day.
    const h = v.holidayHoursPerWeek;
    const within8 = Math.min(8, h);
    const beyond8 = Math.max(0, h - 8);
    holidayOvertimeHours = beyond8;
    const holiday = (within8 * ordinaryHourly * 0.5 + beyond8 * ordinaryHourly * 1.0) * WEEKS_PER_MONTH;
    premium.overtime = round(ot);
    premium.night = round(night);
    premium.holiday = round(holiday);
    premium.total = round(ot + night + holiday);
  }

  // Required rest break (art. 54(1)).
  let requiredBreak = 0;
  if (v.hoursPerDay >= 8) requiredBreak = 60;
  else if (v.hoursPerDay >= 4) requiredBreak = 30;
  const breakShort = v.breakMinutes < requiredBreak;

  // Annual leave (art. 60), 5 or more employees and 15 hours a week or more.
  let annualLeaveDays = 0;
  if (fiveOrMore && qualifiedWeekly) {
    const months = Math.min(v.tenureMonths, 600);
    if (months < 12) {
      annualLeaveDays = Math.min(11, Math.floor(months));
    } else {
      const years = Math.floor(months / 12);
      annualLeaveDays = Math.min(25, 15 + (years >= 3 ? Math.floor((years - 1) / 2) : 0));
    }
  }

  // Severance (Retirement Benefits Act art. 4, 8): 1 year or more, 15 hours a week or more.
  const severanceEligible = v.tenureMonths >= 12 && qualifiedWeekly;
  const severanceEstimate = severanceEligible
    ? round((v.payType === "monthly" ? v.payAmount : ordinaryHourly * monthlyStandardHours) * (v.tenureMonths / 12))
    : 0;

  // 30 days' notice (art. 26): applies to all workplaces covered by the Act, including
  // those with fewer than 5 employees, after 3 months of service.
  const noticeEligible = v.tenureMonths >= 3;
  const noticePay = noticeEligible
    ? round((v.payType === "monthly" ? v.payAmount : ordinaryHourly * monthlyStandardHours))
    : 0;

  const findings = [];
  const add = (code, status, title, detail) => findings.push({ code, status, title, detail });

  if (belowMinimum) {
    add(
      "min_wage",
      "violation",
      `Below the ${v.payYear} minimum wage`,
      `Your wage works out to about ${won(hourlyEquivalent)} an hour (${monthlyStandardHours} hours a month). The minimum is ${won(minHourly)} an hour, which is ${won(requiredMonthlyAtMinimum)} a month at your hours. The gap is about ${won(minimumShortfallPerMonth)} a month. Under Minimum Wage Act art. 6(3) the part below the minimum is void and the minimum is treated as your agreed wage.`,
    );
  } else {
    add(
      "min_wage",
      "ok",
      `At or above the ${v.payYear} minimum wage`,
      `Your wage works out to about ${won(hourlyEquivalent)} an hour, against a minimum of ${won(minHourly)} for ${v.payYear}.`,
    );
  }

  if (probationApplies) {
    add(
      "probation",
      "info",
      "Probation rate applied",
      `The first three months of a probation period on a contract of one year or more may be paid 90% of the minimum (${won(minHourly)} an hour). Simple labour jobs cannot use this rate.`,
    );
  }

  if (!qualifiedWeekly) {
    add(
      "weekly_holiday",
      "info",
      "Under 15 hours a week",
      `At ${scheduledWeekly} hours a week, which is under 15 hours, the weekly paid holiday (art. 55) and annual leave (art. 60) rules do not apply (art. 18(3)).`,
    );
  } else if (v.payType === "hourly") {
    add(
      "weekly_holiday",
      "info",
      "Weekly holiday pay is on top",
      `At ${scheduledWeekly} hours a week you qualify for one paid weekly holiday. That adds ${weeklyHolidayHours} hours a week, about ${won(weeklyHolidayHours * ordinaryHourly * WEEKS_PER_MONTH)} a month on top of your hourly pay.`,
    );
  }

  if (breakShort) {
    add(
      "rest_break",
      "violation",
      "Rest break is shorter than the law allows",
      `A shift of ${v.hoursPerDay} hours needs at least ${requiredBreak} minutes of rest during working time (art. 54(1)). The form says ${v.breakMinutes} minutes.` +
        (v.hoursPerDay >= 4 && v.hoursPerDay < 8 ? " For a shift of 4 to under 8 hours the 30 minutes may be skipped only if the worker explicitly asks not to take it." : ""),
    );
  } else {
    add("rest_break", "ok", "Rest break meets art. 54", `${v.breakMinutes} minutes for a ${v.hoursPerDay}-hour shift.`);
  }

  if (fiveOrMore && scheduledWeekly > 40) {
    add(
      "weekly_40h",
      "warning",
      "The schedule itself exceeds 40 hours a week",
      `Scheduled hours are ${scheduledWeekly} a week. Above 40 is overtime (art. 50), and overtime is capped at 12 hours a week by art. 53(1).`,
    );
  }

  if (fiveOrMore && v.overtimeHoursPerWeek > 12) {
    add(
      "overtime_cap",
      "warning",
      "More than 12 overtime hours a week",
      `Art. 53(1) caps overtime at 12 hours a week. A workplace with under 30 employees can add up to 8 hours by a written agreement with the worker representative (art. 53(3)).`,
    );
  }

  if (!fiveOrMore) {
    add(
      "small_workplace",
      "info",
      "Fewer than 5 employees",
      "Overtime and night premiums (art. 56), the 40-hour week (art. 50), the overtime cap (art. 53) and annual leave (art. 60) do not apply here. The minimum wage, rest breaks, the weekly paid holiday, the written contract, payment of wages, notice and severance pay still do.",
    );
  } else if (premium.total > 0) {
    if (premium.overtime > 0) {
      add("overtime_pay", "violation", "Overtime premium owed", `${v.overtimeHoursPerWeek} overtime hours a week add 50% (art. 56(1)): about ${won(premium.overtime)} a month on top of ordinary pay.`);
    }
    if (premium.night > 0) {
      add("night_pay", "violation", "Night premium owed", `${v.nightHoursPerWeek} hours a week between 22:00 and 06:00 add 50% (art. 56(3)): about ${won(premium.night)} a month.`);
    }
    if (premium.holiday > 0) {
      add(
        "holiday_pay",
        "violation",
        "Holiday-work premium owed",
        `${v.holidayHoursPerWeek} hours a week on your paid weekly holiday add 50% up to 8 hours and 100% beyond 8 hours${holidayOvertimeHours > 0 ? ` (${holidayOvertimeHours} hours beyond 8)` : ""} (art. 56(2)): about ${won(premium.holiday)} a month.`,
      );
    }
  } else if (fiveOrMore) {
    add("premiums", "ok", "No overtime, night or holiday hours entered", "Add them if you worked any, and the premium is worked out for you.");
  }

  add(
    "annual_leave",
    "info",
    fiveOrMore && qualifiedWeekly ? `Annual leave: ${annualLeaveDays} days` : "Annual leave does not apply on these facts",
    fiveOrMore && qualifiedWeekly
      ? (v.tenureMonths < 12
          ? `One day for each month worked in the first year (art. 60(2)): ${annualLeaveDays} days at ${v.tenureMonths} months.`
          : `${annualLeaveDays} days a year at ${Math.floor(v.tenureMonths / 12)} years of service (art. 60(1), (4)). Unused days must be paid.`)
      : (fiveOrMore ? "Scheduled hours are under 15 a week (art. 18(3))." : "Workplaces with fewer than 5 employees are outside art. 60."),
  );

  if (severanceEligible) {
    add(
      "severance",
      "info",
      "Severance pay is due",
      `After ${Math.floor(v.tenureMonths / 12)} year(s) of service the law gives 30 days' average wage per year (Retirement Benefits Act art. 8(1)): roughly ${won(severanceEstimate)}. The exact figure uses your average wage over the last three months, bonuses included.`,
    );
  } else if (v.tenureMonths >= 12 && !qualifiedWeekly) {
    add("severance", "info", "No severance under 15 hours a week", "Retirement Benefits Act art. 4(1) excludes a worker whose weekly hours average under 15.");
  } else {
    add("severance", "info", "Severance starts after one year", "Nothing is due under one year of service (Retirement Benefits Act art. 4(1)).");
  }

  if (noticeEligible) {
    add(
      "notice",
      "info",
      "If you are dismissed: 30 days' notice or pay",
      `After 3 months of service the employer must give 30 days' notice or 30 days' ordinary wage (art. 26), about ${won(noticePay)} here. A remedy for unfair dismissal can be requested within 3 months (art. 28).`,
    );
  }

  const result = {
    ok: true,
    payYear: v.payYear,
    minimum: {
      hourly: minHourly,
      standardHourly: base.hourly,
      monthly209: base.monthly209,
      notice: base.notice,
      noticeEn: base.noticeEn,
      period: base.period,
      probationApplied: probationApplies,
    },
    payType: v.payType,
    payAmount: v.payAmount,
    schedule: {
      daysPerWeek: v.daysPerWeek,
      hoursPerDay: v.hoursPerDay,
      breakMinutes: v.breakMinutes,
      scheduledWeekly,
      overtimeHoursPerWeek: v.overtimeHoursPerWeek,
      nightHoursPerWeek: v.nightHoursPerWeek,
      holidayHoursPerWeek: v.holidayHoursPerWeek,
    },
    employees: v.employees,
    tenureMonths: v.tenureMonths,
    weeklyHolidayQualified: qualifiedWeekly,
    weeklyHolidayHours,
    weeklyStandardHours,
    monthlyStandardHours,
    hourlyEquivalent: round(hourlyEquivalent),
    belowMinimum,
    minimumShortfallPerMonth,
    requiredMonthlyAtMinimum,
    premium,
    requiredBreakMinutes: requiredBreak,
    annualLeaveDays,
    severance: { eligible: severanceEligible, estimate: severanceEstimate },
    notice: { eligible: noticeEligible, ordinaryMonth: noticePay },
    findings,
    sentences: buildSentences({ v, fiveOrMore, hourlyEquivalent, minHourly, monthlyStandardHours, minimumShortfallPerMonth, requiredMonthlyAtMinimum, premium, weeklyHolidayHours, ordinaryHourly, annualLeaveDays, severanceEligible, severanceEstimate, requiredBreak, breakShort, base, probationApplies, scheduledWeekly }),
  };
  return result;
}

/**
 * Write the short Korean message a worker can send the employer, with the article
 * number the figure comes from. The numbers come from the result only.
 */
function buildSentences(ctx) {
  const { v, fiveOrMore, hourlyEquivalent, minHourly, monthlyStandardHours, minimumShortfallPerMonth, requiredMonthlyAtMinimum, premium, weeklyHolidayHours, ordinaryHourly, annualLeaveDays, severanceEligible, severanceEstimate, requiredBreak, breakShort, base, probationApplies, scheduledWeekly } = ctx;
  const out = [];
  const comma = (n) => round(n).toLocaleString("en-US");

  if (hourlyEquivalent < minHourly - 0.5) {
    const payLine =
      v.payType === "monthly"
        ? `제 급여는 월 ${comma(v.payAmount)}원(시간급 환산 ${comma(hourlyEquivalent)}원)입니다.`
        : `제 시급은 ${comma(v.payAmount)}원입니다.`;
    out.push({
      topic: "minimum_wage",
      ko: `사장님, ${v.payYear}년 최저임금은 시간급 ${comma(minHourly)}원(월 환산 기준 ${monthlyStandardHours}시간, 월 ${comma(requiredMonthlyAtMinimum)}원)입니다. ${payLine} 최저임금법 제6조 제1항과 제3항에 따라 최저임금에 미치지 못하는 부분은 무효이고 최저임금액을 지급하기로 한 것으로 봅니다. 부족한 월 ${comma(minimumShortfallPerMonth)}원을 지급해 주셔야 합니다.`,
      en: `Under the ${v.payYear} minimum wage of ${comma(base.hourly)} won an hour, my hourly wage of ${comma(hourlyEquivalent)} won is short. Under Minimum Wage Act art. 6(1) and (3) the part below the minimum is void and the minimum is the agreed wage: about ${comma(minimumShortfallPerMonth)} won a month is owed.`,
    });
  }

  if (fiveOrMore && premium.overtime > 0) {
    out.push({
      topic: "overtime",
      ko: `사장님, 근로기준법 제56조 제1항에 따라 연장근로에는 통상임금의 100분의 50 이상을 가산하여 지급해야 합니다. 주 ${v.overtimeHoursPerWeek}시간 연장근로에 대한 가산수당은 월 ${comma(premium.overtime)}원입니다.`,
      en: `Labor Standards Act art. 56(1) requires at least 50% extra on overtime: ${v.overtimeHoursPerWeek} hours a week is about ${comma(premium.overtime)} won a month.`,
    });
  }
  if (fiveOrMore && premium.night > 0) {
    out.push({
      topic: "night",
      ko: `사장님, 근로기준법 제56조 제3항에 따라 오후 10시부터 오전 6시 사이의 야간근로에는 통상임금의 100분의 50 이상을 가산하여 지급해야 합니다. 주 ${v.nightHoursPerWeek}시간 야간근로에 대한 가산수당은 월 ${comma(premium.night)}원입니다.`,
      en: `Labor Standards Act art. 56(3) requires at least 50% extra on night work between 22:00 and 06:00: ${v.nightHoursPerWeek} hours a week is about ${comma(premium.night)} won a month.`,
    });
  }
  if (fiveOrMore && premium.holiday > 0) {
    out.push({
      topic: "holiday",
      ko: `사장님, 근로기준법 제56조 제2항에 따라 휴일근로에는 8시간 이내는 통상임금의 100분의 50, 8시간을 초과하는 부분은 100분의 100을 가산하여 지급해야 합니다. 주 ${v.holidayHoursPerWeek}시간 휴일근로에 대한 가산수당은 월 ${comma(premium.holiday)}원입니다.`,
      en: `Labor Standards Act art. 56(2) adds 50% on holiday work up to 8 hours and 100% beyond 8: ${v.holidayHoursPerWeek} hours a week is about ${comma(premium.holiday)} won a month.`,
    });
  }
  if (v.payType === "hourly" && weeklyHolidayHours > 0) {
    out.push({
      topic: "weekly_holiday",
      ko: `사장님, 근로기준법 제55조 제1항에 따라 1주에 평균 1회 이상의 유급휴일을 주어야 합니다. 주 ${scheduledWeekly}시간 근무이므로 주휴시간 ${weeklyHolidayHours}시간이 더해져 주휴수당은 월 약 ${comma(weeklyHolidayHours * ordinaryHourly * WEEKS_PER_MONTH)}원입니다.`,
      en: `Labor Standards Act art. 55(1) gives one paid holiday a week: at ${scheduledWeekly} scheduled hours that is ${weeklyHolidayHours} holiday hours a week, about ${comma(weeklyHolidayHours * ordinaryHourly * WEEKS_PER_MONTH)} won a month.`,
    });
  }
  if (breakShort) {
    out.push({
      topic: "rest_break",
      ko: `사장님, 근로기준법 제54조 제1항에 따라 근로시간이 8시간인 경우에는 1시간 이상, 4시간인 경우에는 30분 이상의 휴게시간을 근로시간 도중에 주어야 합니다. 제 근무시간은 ${v.hoursPerDay}시간이고 휴게시간은 ${requiredBreak}분 이상이어야 합니다.`,
      en: `Labor Standards Act art. 54(1) requires at least ${requiredBreak} minutes of rest during a ${v.hoursPerDay}-hour shift.`,
    });
  }
  if (fiveOrMore && !annualLeaveDays) {
    // nothing to add
  }
  if (fiveOrMore && annualLeaveDays > 0 && v.tenureMonths >= 12) {
    out.push({
      topic: "annual_leave",
      ko: `사장님, 근로기준법 제60조에 따라 연차 유급휴가는 ${annualLeaveDays}일이고, 사용하지 않은 연차는 수당으로 정산해야 합니다.`,
      en: `Labor Standards Act art. 60 gives ${annualLeaveDays} days of paid annual leave a year; unused days must be paid out.`,
    });
  }
  if (severanceEligible) {
    out.push({
      topic: "severance",
      ko: `사장님, 근로자퇴직급여 보장법 제8조에 따라 1년 이상 근무하면 계속근로기간 1년에 대하여 30일분 이상의 평균임금을 퇴직금으로 지급해야 합니다. 제 근속기간 ${v.tenureMonths}개월이면 약 ${comma(severanceEstimate)}원입니다.`,
      en: `Guarantee of Workers' Retirement Benefits Act art. 8: 30 days' average wage for each year of service. At ${v.tenureMonths} months that is roughly ${comma(severanceEstimate)} won.`,
    });
  }
  if (probationApplies) {
    out.push({
      topic: "probation",
      ko: `참고: 1년 이상 계약의 수습기간 첫 3개월에 한해 최저임금의 90%(${comma(minHourly)}원)를 적용할 수 있습니다(최저임금법 제5조 제2항, 시행령 제3조). 단순노무업무는 제외입니다.`,
      en: `Note: the 90% probation rate (${comma(minHourly)} won) is allowed only for the first three months of a probation period on a contract of one year or more, and not for simple labour jobs.`,
    });
  }
  return out;
}

/**
 * Return the rulebook: minimum wage table, the rules with their sources, help lines.
 */
export function getRulebook() {
  return {
    updated: "2026-12-26",
    minimumWage: {
      2026: MIN_WAGE[2026],
      2027: MIN_WAGE[2027],
    },
    probation: { rate: PROBATION_RATE, months: PROBATION_MONTHS },
    rules: RULES,
    helpLines: HELP_LINES,
    nextSteps: NEXT_STEPS,
  };
}

/**
 * Return the next steps for one situation, or all of them when none is given.
 */
export function getNextSteps(topic) {
  if (topic && Object.hasOwn(NEXT_STEPS, topic)) {
    return { ok: true, topic, ...NEXT_STEPS[topic] };
  }
  if (topic) {
    return { ok: false, reason: `Unknown topic. Use one of: ${Object.keys(NEXT_STEPS).join(", ")}.` };
  }
  return { ok: true, topics: NEXT_STEPS };
}
