# About and CV maintenance

## Canonical content

`src/data/profile.json` is the shared content source for `/about/` and the two
English PDFs. Update facts there; do not hand-edit generated PDFs or duplicate
career facts into templates. The `about` and `documents` arrays select, group,
and order records for each audience. An intentionally omitted CV item is still
available in the shared source and About.

PDF sections may use `includeDetailsFor` alongside `omitDetails` to retain a
specific record's brief `pdfDetails` without repeating every institution line.

The public domain is `https://ohtae.in/`. Keep `website` in the profile data,
Astro's `site`, and `public/CNAME` consistent. Verify CV downloads on this domain.

- About: full relevant profile, with Leadership & Service and Arts & Activities.
- Academic CV: a concise mathematics/theoretical-CS profile: education, research
  interests, supervised individual study, selected mathematics/theory coursework,
  teaching, schools/workshops, and a small selection of honors. Currently one page
  at the existing 11pt moderncv size. Broad club/service detail stays in About and
  General CV; do not treat the profiles of ML/engineering peers as its content plan.
- General CV: education, contest results, qualifications, teaching, leadership,
  service, and selected arts activities. Two pages; no invented skills inventory.

The profile site's home, teaching, and activities pages predate this data source.
When an education, teaching, or academic-activity fact changes, check those pages
too. They are not silently rewritten by the CV generator.

About keeps section labels beside the content on wide screens and above it on
narrow ones. Record titles have the same weight regardless of optional fields.
Keep dates on the right; team results use a full-width second line, while
participation and award notes in compact lists stay inline.
About-only layout edits do not change the profile data, PDF selection, or CV date.

## Editorial decisions confirmed by the author

- Use factual roles and short descriptions, not promotional summaries.
- Online Profiles: show only the solved-problem count for Baekjoon, not authored
  or reviewed counts. Show only tier and rating for solved.ac, not its solved
  total. The author removed those extra counters on 2026-11-24; do not restore
  them in About or General CV just because a later API response includes them.
- For prose audits, inspect every shared record, profile description, section
  heading, and separately maintained Home/Activities/Teaching/blog introduction.
  A fact being supported does not justify a long role narrative. Do not fill
  short entries with guessed accomplishments to make their lengths uniform.
- G-inK currently uses membership and period only; omit the expanded outreach
  narrative. Proctor, Lunatic, and Ghutto's use brief, concrete activity lines.
  Avoid evaluative modifiers such as "active" for membership.
- Label the individual-study course as Supervised Study in the PDFs and Study
  & Coursework in About, rather than suggesting a separate research position.
- Use established LaTeX templates, not a custom AI-designed PDF layout.
- The author completed Individual Study (CS.91100) with Prof. Sebastian Wiederrecht
  from Spring 2025 through Spring 2026. Keep period and supervisor only unless the
  author supplies a concrete topic/result. Do not claim extensive paper reading,
  formal presentations, publications, a paid RA position, or a named theorem.
- Selected Coursework should represent completed mathematical/theoretical training,
  not a list of the best grades. Withdrawn courses (including Advanced Graph Theory,
  Advanced Discrete Geometry, Machine Learning, and Quantum Algorithms) are not
  completed coursework. NP-Hard algorithms was later completed after a withdrawal.
- Do not copy GPA, core-GPA definitions, qualifications, or research metrics from
  reference CVs. The 2026-09-21 calculation from the author's complete pasted list
  remains a private reconstruction under ignored `output/pdf/gpa-audit.*`, with
  AP/exchange-credit scenarios and explicit subject scopes. Official cumulative
  and major GPA are unconfirmed, so GPA is currently omitted from the public profile
  and submission PDFs. Do not publish the grade inventory or calculations by accident.
- Keep Seoul Science High School as a single school-name entry after the KAIST
  degrees in the General CV. Academic CV education stays focused on KAIST;
  About keeps its existing school entry. Do not infer graduation dates or add
  promotional labels. `pdfDetails` may shorten an entry for PDFs while retaining
  its full `details` in About.
- Keep ordinary ICPC preliminary participation/rank history in the linked ICPC
  profile. The 2026 Korea National First Round national runner-up is selected as
  a representative team result in About and the General CV for the 2026-10-28
  refresh. Keep 2024-2025 Seoul onsite attendance grouped and the 2026 onsite
  result separate; qualification alone does not establish attendance.
- Keep the 2022 KOI silver medal in About and the General CV only. The author
  excluded it from the Academic CV on 2026-10-08.
- Competition names/results in About are plain text. Keep the ICPC link in
  Online Profiles, and retain the existing problem link in RUN service.
- Favely: president in 2025 only, not Spring 2026. Keep title and dates only. Do not add a revival narrative,
  numerical growth claim, or an inferred personal interest in fashion.
- Proctor: actually led class sessions and mentored freshmen. Program planning
  belonged to the Freshman Program Designers. Do not relabel this as an
  instructor appointment or claim curriculum design.
- Omit low-involvement memberships (mathematics club, Moonshine, MindFreak).
  Do not publish reasons for leaving clubs.
- Do not duplicate a role in two sections of the same document.
- Do not list SW-IT 2025 as a standalone reviewing credit. The author removed
  it on 2026-10-08 because it selectively represents a much broader reviewing
  history. Do not re-add isolated reviewing credits from contest prose.
- Do not add age, birthday, home town, private contact details, or a photo from
  administrative profile screenshots. The email used in the CVs is already
  public on the personal site's home page.

## Evidence and qualifications (2026-09-20)

The individual-study and coursework entries were confirmed/added on 2026-09-21.
Their deferred release is included in the author's 2026-10-08 profile refresh.

| Records | Basis / limitation |
| --- | --- |
| Education, GRASP Lab, advisor, email | Current `src/pages/index.astro`; M.S. from Sep. 2026, B.S. Mar. 2023-Aug. 2026 |
| Individual Study | Author confirmed Spring 2025-Spring 2026 with Prof. Sebastian Wiederrecht, mostly discussions in meetings. CS.91100 appears four times with final grade S in the supplied course list. No specific research contribution or output is claimed. |
| Selected Coursework | Completed final grades in the author-supplied list: Analysis I/II, Modern Algebra I/II, Topology; Algorithmic Graph Theory; Graph Classes, Algorithms, Logic; Algorithms Design and Analysis for NP-Hard Problems. Grades are not listed in the CV. |
| Teaching and academic events | Existing `src/pages/teaching.astro`, `activities.astro`, and About; event participation does not imply a talk |
| Soong-Ko-Han Div. 1 | Author supplied the 2026 scoreboard and explicitly confirmed it is final: kokiri is cute, external team, 1st place, 10 solves. The Korean name is preserved in About. The PDF name is an English rendering, not a claim of official English branding. Do not invent a medal or an internal-team award. |
| ICPC | Author's official ICPCID excerpt; APAC 47th separately confirmed by the final standings |
| KOI | Author confirmed 2022 Round 2, Silver Medal, 21st place |
| Favely | Author explicitly clarified that the presidency was in 2025 and did not include Spring 2026. The SPARCS Clubs display must not be used to extend the actual term. Use 2025 in About and the General CV; the role is not selected for the Academic CV. |
| RUN | Existing vice-president, study-leader, contest operation, and problem-setting facts; author confirmed continued active participation; membership history begins in 2023 |
| Lunatic | Author confirmed Fall 2024 locking practice team lead; supplied club membership history spans 2023-2025. This does not claim to have led the whole club or choreographed performances. |
| Ghutto's | Author confirmed SoundCloud uploads and performances at STadium, Saeteo, and the Student Cultural Festival. The festival performance year was recalled as probably 2024: do not print that year as certain. Membership history spans 2023-2025. Do not claim composition, production, or a particular track without confirmation. |
| G-inK | Author confirmed Fall 2024-Spring 2025, communications/exchange department: contact with campus offices, campus clubs, and clubs at other universities. The English duty description is descriptive, not an official department title. Public Instagram cards show the organization's work but do not prove the author's contribution to specific projects. |
| Ratings | Latest values confirmed in this conversation: CF 2368, AtCoder 1948; DOJ peak Expert (1756), verified on the public DOJ profile on 2026-09-20. solved.ac statistics retain the prior About snapshot; they are not live counters. Refresh from the profile when the author requests a rating update. |

Useful sources:

- https://icpc.global/ICPCID/DSTKB8C1U659
- https://storage.googleapis.com/files.icpc.jp/championship2026/standings.html
- https://freshman.kaist.ac.kr/en/page/sub/en_sub_0401.do
- https://freshman.kaist.ac.kr/ko/page/sub/sub_0201.do
- https://www.kaist.ac.kr/kr/html/campus/053401.html (G-inK)
- https://www.instagram.com/green_in_kaist/ (public cards only reviewed)
- https://kaistvision.kaist.ac.kr/article/11/7 (Saeteo)
- https://gistnews.co.kr/?p=6389 (STadium)
- https://herald.kaist.ac.kr/news/articleView.html?idxno=20126 (Ghutto's spelling)

## Refresh audit (2026-10-08)

The author requested a full review of About and related profile surfaces after
publishing the SW-IT review. Preserve the earlier audience/selection decisions.

| Surface / records | Evidence checked and decision |
| --- | --- |
| Home, blog introduction, education, advisor | Checked `/`, `/blog/`, shared education records, and the live [GRASP member page](https://grasp-kaist.github.io/members). Current M.S. status remains correct. No new degree or advisor change established. |
| About and both CVs | Release the previously confirmed individual study/coursework and the one-page Academic / two-page General selections, then regenerate both PDFs with `updated = 2026-10-08`. |
| SW-IT 2026 | Author's published account plus the [official scoreboard](https://aoj.anacnu.kr/contests/19/scoreboard): Kokiri is cute, 1st, 14 solves, 364 displayed penalty. The [official event site](https://2026-swit-contest.anacnu.kr/) lists 대상 for one team and the issuing award as 충남대학교데이터보안활용 혁신융합대학사업단장상. About uses 대상 (1st place); `pdfResult` provides the descriptive English rendering Grand Prize, 1st place. Add to About / General CV only. |
| Contest service | [DOJ Contest 7](https://doj.kr/ko/contests/doj-contest-7) and [DOJ Beginner Contest 11](https://doj.kr/ko/contests/bcd11) publicly list octane as a setter. Checked all 20 contests linked from the current DOJ contest index; these are the two matching staff listings. BCD 11 is ongoing; this is a setter credit, not a contest result. Keep this record to those 2026 setter credits. The author requested removal of the selectively added reviewing credit. |
| Online profiles | Rechecked [Codeforces](https://codeforces.com/profile/octane), [AtCoder](https://atcoder.jp/users/octanec8h18), [DOJ](https://doj.kr/ko/user/octane), and [solved.ac](https://solved.ac/profile/octane). Existing peak values 2368 / 1948 / 1756 and solved.ac Ruby V 2745, 1,336 solved remain accurate. Preserve peak versus current distinctions. |
| ICPC and other contest records | Read the live official ICPCID. The new 2026 first-round entry has no result; Huawei Online Challenge participation is not a finalist/award record. Preserve the selected results and do not add preliminary ranks. Reviewed the site's contest posts for later results; SW-IT is the new selected result. |
| Research, academic activities, historical awards, leadership, arts | Reviewed the complete shared record inventory, Activities page, existing evidence table, GRASP pages, and focused name/handle searches. No additional attributable completed research output, talk, academic event, or role change established. Retain author-confirmed historical facts; do not join unrelated namesakes or turn scheduled participation into attendance. |
| Teaching roles and materials | Existing Fall 2026 roles remain current. On 2026-12-01 the author requested removal of lecture materials from the site. Remove the materials section and all three public slide PDFs; keep teaching roles and course source files intact. Public copies are preserved locally at `C:\octane\Area\Personal website\archive\2026-12-01-unpublished-lecture-materials`, with original paths and SHA-256 hashes in `manifest.json`. Do not republish without a new request. |
| Supplementary PDFs | Inspected the v1.1 release, but the author explicitly excluded these from publication. Do not copy or link the PS tips, mint, or OJ guide PDFs. |

The lecture source is under
`C:/octane/Project/2026Aug CS.20002/current/2026/course-materials/02-hw1-solutions/`.
Before replacing the public copy, inspect the source for student-specific pages
again; never blindly copy the entire PDF. Do not reproduce student IDs in this
repository's documentation or release records.

## Full copy review (2026-10-08)

Reviewed all 37 shared records, all five online-profile descriptions, About
section headings, both CV selections/templates, and the separately maintained
Home, Activities, Teaching, and blog introduction. This was a prose and claim
scope review against the recorded evidence above, not a new independent
verification of every historical credential.

| Records / surface | Decision |
| --- | --- |
| masters, bachelors, high-school | Retain school, degree, dates, advisor and existing school-class detail; no added achievements. |
| individual-study, math-coursework, theory-coursework | Retain course names, period and supervisor. Use study headings instead of Research Experience for the single individual-study course. |
| ps-head-ta, automata-ta, ps-ta, run-study | Retain confirmed roles, courses, institution and periods. |
| contest-service | Retain the two named DOJ setter credits; do not restore the removed reviewing credit. |
| favely | Retain president and 2025 only. Do not invent duties to match the length of other entries. |
| proctor | Shorten to the two named class sessions and freshman mentoring; remove the explanatory course/program narrative. |
| gink | Keep membership and period; remove the entire expanded outreach description. No claim that the author has approved deleting membership itself. |
| run-vp | Retain the named events, operations and linked problem. Replace evaluative Active member with Member since 2023. |
| sw-it, soong-ko-han, apac, hcmc | Retain contest, result, team and year; no superlatives or inferred award upgrades. |
| scpc, acpc, ucpc, ucpc-qualification, seoul, mobis, nypc | Retain the existing participation/qualification records and explicit 2026 UCPC nonattendance. |
| university-math, koi, re-math, graduation-math, fkmo, kmo-high, kmo-middle | Retain factual award records; preserve each document's selection, including KOI's exclusion from Academic CV. |
| summer-school, kscw | Retain participant, event, date and location; do not suggest invited talks. |
| lunatic | Replace the repeated led/team leader sentence with Locking practice team leader, Fall 2024. |
| ghuttos | Keep SoundCloud uploads and named performances as a brief list; do not infer composition or production. |
| Online Profiles | Retain five factual descriptions, peak/current distinction and exact official rank colors. |
| Home and blog introduction | Retain the supplied affiliation and education copy; no promotional summary added. |
| Activities and Teaching | Retain event/role/material facts and the functional note about omitted private slides; no promotional copy found. |
| CV templates and remaining headings | Keep the established templates, factual contact/affiliation lines and section labels. No layout redesign or unrelated selection changes. |

## DOJ profile refresh (2026-10-27)

Rechecked the [official octane profile](https://doj.kr/ko/user/octane).
Current and peak rating are both 1808, Candidate Master; the official rank color
is `#8b5cf6`. Replace the older `Peak: Expert (1756)` Online Profiles entry in
the shared data and regenerate both CVs while preserving their existing selections.

The newest rating record is DOJ Contest 8 (2026 GSHS CS Seminar), 23rd place,
1780 to 1808 (+28). The profile dates that record to 2026-10-18 10:00 KST;
2026-10-27 is the verification date, not the contest date. The profile also shows
95 solved problems. Keep the existing peak-rating description format rather
than adding a new contest-result or problem-count entry.

## Full profile refresh (2026-10-28)

The author requested a complete About/CV update and a review of changes made in
other tasks. Reviewed the entire shared record inventory, all five profile
descriptions, both document selections/templates, Home, Activities, Teaching,
the blog introduction, and the staged/unstaged profile diff. No post prose or
unrelated Lens edits are part of this release.

| Area | Evidence / editorial decision |
| --- | --- |
| New ICPC result | [Official final scoreboard](https://static.icpckorea.net/2026/preliminary/scoreboard/) embeds `publish-data`: team 91, Kokiri is cute, KAIST, `icpcRank = domesticRank = 2`, 11 solved, 1209 penalty. This matches the author's published 2026 first-round account. Add one representative result to About / General CV, without a medal claim or per-problem details. |
| Qualification versus attendance | [2026-10-22 official promotion announcement](https://icpckorea.org/archives/3515/) lists KAIST / Kokiri is cute for the November 13-14 Seoul Regional. Include qualification in the same result line; do not extend the past onsite attendance period to 2026. The scoreboard's `mode: preliminary` names the first-round/promotions view; it is not evidence that the displayed rank is still provisional. |
| DOJ | Public octane profile verified current and peak 1808, Candidate Master. Release the pending 2026-10-27 correction and purple rank color `#8b5cf6`. The profile now shows 97 solved; do not add a moving counter, Power tier, or ordinary contest ranks to the CV. |
| Other online profiles | Codeforces public API confirms maxRating 2368 / maxRank International Master (current 1922 is not the peak). AtCoder confirms highest 1948 / 1 Kyu (current 1911). Keep those peaks. solved.ac profile and API returned HTTP 403, including a normal browser request; preserve the last confirmed 2026-10-08 Ruby V 2745 / 1,336-solved snapshot, without claiming a fresh verification. |
| Contest service | Enumerated all three pages of the current DOJ contest index and inspected all 55 distinct contest pages; no fetch failures. The only staff listings matching octane remain DOJ Contest 7 and BCD 11. Both contests are finished. Keep the two setter credits, and do not restore the excluded selective reviewing credit or add an unaccepted proposal. |
| Education and study | Reviewed masters, bachelors, high-school, individual-study, math-coursework, theory-coursework and the corresponding Home text. Live GRASP members page still lists Taein Oh as M.S. student. Preserve established dates, advisor, completed coursework, supervised-study scope, and omission of unconfirmed GPA. No new paper, theorem, talk, or research appointment established. |
| Teaching | Reviewed all four shared teaching/study-leader records and the separately maintained Teaching page. Fall 2026 roles remain current. Retain the existing three public lecture PDFs and their privacy note. This profile refresh does not publish additional course material or the previously excluded supplementary PDFs. |
| Existing team results and qualifications | Reviewed sw-it, soong-ko-han, apac, hcmc, scpc, acpc, ucpc, ucpc-qualification, seoul, mobis, nypc against the recorded evidence and current contest-post inventory. Preserve results and explicit UCPC nonattendance. Do not turn low preliminary ranks into extra entries. |
| Historical awards | Reviewed university-math, koi, re-math, graduation-math, fkmo, kmo-high, kmo-middle. Preserve recorded facts and the author's KOI exclusion from the Academic CV. These historical credentials were not independently re-verified in this refresh. |
| Leadership and arts | Reviewed favely, proctor, gink, run-vp, lunatic, ghuttos and their previous/full-copy audit diffs. Keep concise role/period descriptions. Favely remains 2025 only; no club-revival claim. G-inK remains membership/period. No inflated outreach, research or production narrative is restored. |
| Academic events | Reviewed summer-school, kscw, and the Activities page. Keep confirmed participant events; no new attendance inferred from a future schedule. |
| Document layout | Academic stays the one-page mathematics/theoretical-CS selection, without adding this preliminary result. General keeps all existing selected facts on two pages: move its two honors to page 2 to accommodate the new representative result at the top of page 1. |

Verification sources:

- https://doj.kr/ko/user/octane
- https://codeforces.com/api/user.info?handles=octane
- https://atcoder.jp/users/octanec8h18?lang=en
- https://grasp-kaist.github.io/members

## Coursework selection (2026-10-30)

The author requested a revised Selected Coursework selection after reviewing the
completed-course inventory. Keep the mathematical foundation (Analysis I & II,
Modern Algebra I & II, Topology) and the three previously selected graph/algorithm
courses. Add Design and Analysis of Algorithm (CS.50000) and Formal Languages
and Automata (CS.30202). Both additions have completed final grades in the
supplied transcript; retain its English course titles without publishing grades.
Seminar in Theoretical Computer Science (CS.49902) was completed but is
intentionally omitted at the author's subsequent request. Do not re-add it
automatically from the transcript.

Use Mathematics and Theoretical computer science as the two About categories;
the latter remains shortened to Theory in the Academic CV. This broadens the
selection beyond the three specialized graph/algorithm courses without adding
introductory programming courses or a full transcript. Keep the Academic CV at
one page in its existing template/font. The General CV continues to omit
coursework; regenerate it only to keep the shared-source artifacts current.
Supervised Study stays separate. No other profile selections or facts change.

## RUN ICPC mock result (2026-11-02)

The author reported second place and supplied the official
[onsite scoreboard](https://scoreboard.kaist.run/main/). Its public
[contest feed](https://scoreboard.kaist.run/main/feed/contest.json) identifies
team 2, Kokiri is cute, with azberjibiou, octane, and onjo0127, in the internal
category. The event title is 2026 KAIST 16th ICPC Mock Competition; the
[official notice](https://kaist.run/ko/notices/2026-fall-contest/) dates the onsite
event to October 31, 2026. Do not confuse it with the November 1 Open Contest.

The final [run feed](https://scoreboard.kaist.run/main/feed/runs.json) has
`noMoreUpdate = true`, 34 teams, and 552 runs. Applying the scoreboard's published
scoring (accepted time plus 20 minutes per prior failed attempt, solved count
descending, penalty then last solve ascending) gives Kokiri is cute 9 solves and
1499 penalty: second overall, behind Reboot SeveranSsal (9 solves, 1252 penalty),
and first among internal teams. All 34 team IDs are displayed; the configuration's
example excluded IDs 1000-1002 do not occur in this feed.

Add one 2026 result, Citadel Prize, 2nd place overall, to About and the General
CV's selected team/programming-contest results. The author confirmed the named
award Citadel Prize on 2026-11-02; the scoreboard independently establishes the
rank, not the award name. Keep the team name's exact capitalization. Do not
infer a medal, award tier, or other title from the placing or sponsor name.
Do not add a separate internal-first-place entry or the solve/penalty breakdown
to the CV. Keep the Academic CV selection and the author's seminar omission.

## ICPC Seoul Regional result (2026-11-16)

The [organizer's results announcement](https://icpckorea.org/archives/3520/)
links the [final scoreboard](https://static.icpckorea.net/2026/regional/scoreboard/).
Its embedded final standings show team 54, Kokiri is cute (KAIST), with 7 solves,
807 penalty, 12th overall, 8th domestically, and 3rd at KAIST. Use the final
snapshot, not indexed freeze-time standings. The author confirmed the team's
bronze award was in the three-team category, which the
[contest organizers' notice](https://hknu.ac.kr/bbs/hkcommath/268/98637/artclView.do)
identifies as the NIA President's Award (한국지능정보사회진흥원장상), separate
from the single KIISE bronze award. List the award and 12th place overall in
About and General CV; retain the 2026 preliminary runner-up and the 2024-2025
onsite participation record. Do not infer an APAC invitation from the rank or
invitation simulator.

## Online-profile refresh (2026-11-24)

Checked all five linked profiles, the complete current DOJ contest inventory,
and the author's published-problem page. Only the DOJ peak changes in this
release; preserve the existing document selections and About layout.

- [DOJ](https://doj.kr/ko/user/octane): current and peak 1823, Candidate Master.
  The latest rated entry is BCD 14, 1808 to 1823 (+15), dated October 25; November
  24 is the verification date. Do not add the 172-solved/Power counters or routine
  participation ranks. The existing purple Candidate Master styling still applies.
- [Codeforces API](https://codeforces.com/api/user.info?handles=octane): maximum
  2368 / International Master unchanged; current 1885 is not the peak.
- [AtCoder](https://atcoder.jp/users/octanec8h18?lang=en): highest 1948 / 1 Kyu
  unchanged; current 1911, last competed September 6.
- [solved.ac](https://solved.ac/profile/octane): public profile, ranking page,
  and documented v4 user endpoint returned a Cloudflare 403 challenge. The
  [official API notice](https://solved.ac/en/notices/261117-api) says v3 is being
  retired. Do not bypass the challenge or claim a current tier/count verification;
  retain the existing Ruby V 2745 / 1,336 snapshot. The November 20 DOJ integration
  notice does not prove that this account's rating or solved count has changed.
- [ICPC public profile API](https://icpc.global/api/person/icpcid/public/DSTKB8C1U659):
  all report entries reviewed. Seoul 2026 now explicitly records 12th place,
  matching the existing profile record. No new result or APAC invitation found.
- DOJ service: all four index pages and all 67 distinct contest pages fetched
  successfully. The only staff lists matching octane remain DOJ Contest 7 and
  BCD 11. The author's problem page lists only the two corresponding problems,
  Déjà vu and 너희는 두더지 함부로 만지지 마라. No new setter credit is added.

## Baekjoon profile excerpt (2026-11-24)

The author supplied a complete current Baekjoon profile excerpt: handle octane,
1,338 solved problems, 1 problem authored, and 36 problems reviewed. The pasted
solved list contains exactly 1,338 distinct IDs, matching the displayed counter.
Use this author-supplied source; do not scrape the BOJ profile or submissions.

Add [Baekjoon](https://www.acmicpc.net/user/octane) to Online Profiles in About
and General CV, with those three counts. Do not copy the problem lists, attempt
statistics, submission count, or moving leaderboard rank into the profile. The
unnamed contest-runner-up counter does not establish another competition award.
Keep the existing academic selection and individual contest-service records.

Remove the old 1,336-solved suffix from solved.ac, leaving Ruby V (2745) as the
previously confirmed tier snapshot. The new BOJ count is not a fresh solved.ac
count or rating verification, especially after DOJ integration. Never replace
solved.ac rating or solve totals by inferring them from BOJ statistics.

## Authenticated solved.ac reader

The owner-created octane-codex app uses local app credentials in the ignored
`work/solved-ac-api/.env`. Never copy credentials into this document, profile
data, frontend code, command arguments, logs, or deployment artifacts.

- `npm.cmd run profile:solved` makes exactly one authenticated GET to the official
  v4 public profile endpoint for octane. There is no OAuth flow, automatic retry,
  background scheduling, or account mutation. The complete API response is never
  persisted; only handle, tier, rating, solved count, and check time are printed.
- The app privacy policy is `/apps/octane-codex/privacy/`. Publish it before the
  first authenticated data request. The Backstage privacy-policy URL field still
  needs to be set by the owner; a successful site deployment does not update the
  developer console.
- `npm.cmd run check:solved-api` tests credential handling, the fixed request,
  minimal output, validation, safe errors, blocks, and rate-limit behavior without
  using real credentials or contacting solved.ac. It is also part of prebuild.
- Recheck the official OpenAPI specification when changing the request contract.
  A successful local lookup does not itself authorize automatic profile edits:
  review the selected values and preserve the established CV selections.
- The credential directory and file have protected Windows permissions allowing
  the current account, SYSTEM, and Administrators only. Preserve these permissions
  when rotating the local secret, and verify Git still ignores the file.

## Authenticated solved.ac verification (2026-11-24)

After the privacy policy was live, the owner-provided app credentials succeeded
against `GET https://solved.ac/api/v4/users/octane?lang=en`. The checked response
at 2026-11-24T06:29:23.824Z reported handle octane, tier 26 (Ruby V), rating 2766,
and solvedCount 1580. Only these selected statistics and the check time were
returned by the local tool; the complete profile response was not persisted.

Update the solved.ac description in About and General CV from the old tier-only
snapshot to Ruby V (2766); 1,580 problems solved. Keep the separate author-provided
BOJ tally of 1,338 solved, 1 authored, and 36 reviewed. These are different
platform counters; do not infer how the 242-problem difference is composed.
Preserve all career records, document selections, and the existing About design.

## Profile refresh (2026-12-31)

The author approved the CV update after reviewing the missing records and the
current online-profile values. Synchronize About and both PDFs with the existing
Home and Activities records; do not treat the AI Math posts as publications or
independently verified research results.

- Add Student Researcher, IBS Discrete Mathematics Group (DIMAG), with
  `Jan. 2027 (expected)`. This matches the Home position, not a claim that the
  appointment has already started. Do not infer an end date, supervisor, or duties.
- Align Academic CV and About research interests with the Home wording:
  structural graph theory and parameterized graph algorithms. About retains
  competitive programming as an additional interest.
- Add the 38th KIAS Combinatorics Workshop, December 21-23, 2026, as a participant
  entry in About and Academic CV, matching the existing Activities record. The
  audit disclosed that the event identity had originally been inferred; the
  author then approved this update. Do not imply a talk or invited participation.
  Event dates and venue: https://symposia.kias.re.kr/the-38th-kias-combinatorics/page/r38
- Add final-exam problem setting under the existing Fall 2026 CS.20002 Head TA
  role. Public DOJ problems 1866, 1892, and 1896 identify octane as author and
  KAIST CS.20002 Final Exam Open Contest as their source. Keep this one brief
  duty line, not a second teaching appointment or a count of all DOJ problems.
- AtCoder's public profile reports highest rating 1962, 1 Kyu. The authenticated
  solved.ac v4 lookup on December 31 reports tier 26 (Ruby V), rating 2762.
  Preserve the omission of solved.ac solve totals and BOJ authored/reviewed counts.
  Codeforces peak 2368 and DOJ peak 1823 remain unchanged; the BOJ solved count
  retains the author's last supplied snapshot, not a fresh verification.
- Keep all prior CV selections. Academic uses the same moderncv style and 11pt
  font with modestly expanded text-area margins (geometry scale 0.88). General
  moves Supervised Study to the start of page 2 to retain two pages after the
  new appointment; no existing credential is dropped.

## DIMAG appointment active (2027-01-01)

The author supplied https://dimag.ibs.re.kr/members/. The current live page
lists Taein Oh under Student Researchers, with `Graduate Student (2027.1-)`,
KAIST School of Computing since September 2026, and advisor Sebastian
Wiederrecht. The initial search-tool copy was stale; a direct request to the
same official URL confirmed the current listing.

Replace the expected appointment in Home, About, and both CVs with
`Jan. 2027 - present`, and use present tense in the Home introduction. Retain
the existing Student Researcher title, consistent with the official category.
The source gives the starting month, not a separately established starting day.
Do not add an office, another email address, new duties, or a different advisor.
All other December 31 selections and statistics remain unchanged.

## Templates

- Academic: moderncv's `classic` style, black, roman font, from its standard
  `template.tex`. Copyright Xavier Danaux / moderncv maintainers, LPPL 1.3c.
  Adapted under the distinct filename `docs/cv/templates/academic.tex`.
  https://github.com/moderncv/moderncv/blob/master/template.tex
  https://www.latex-project.org/lppl/lppl-1-3c/
- General: Sourabh Bajaj's single-column `sb2nov/resume`, MIT, at upstream commit
  `7b70fe14876f97180034787f2a7f661597416a17`. Adaptations are A4, wrapping title
  columns, a two-page selection, and update/page footers. Keep the accompanying
  `LICENSE-sb2nov.txt`. No sample person's resume content is included.
  https://github.com/sb2nov/resume

## Update and release

1. Read the author's latest corrections before selecting content. Update shared
   records, the document selections if needed, and `updated` in profile.json.
2. Run `npm.cmd run generate:cv`. Requires Node and a working `pdflatex`
   installation (MiKTeX or TeX Live), with moderncv, lmodern, babel, geometry,
   fullpage, titlesec, enumitem, hyperref, fancyhdr, and tabularx.
   `PDFLATEX` can override the executable path. No shell escape is used.
3. The generator writes editable compiled `.tex` sources, logs, and PDFs under
   ignored `output/pdf/`. It copies the final PDFs to `public/cv/` and writes a
   manifest recording source and artifact hashes. Never hand-edit the manifest.
4. Render **all pages of both PDFs**, for example with `pdftoppm -png`. Review
   typography, line wraps, missing glyphs, whitespace, and page breaks. Inspect
   extracted text as well. A successful LaTeX compile alone is not visual QA.
5. Run `npm.cmd run build`; its profile check refuses stale or missing PDFs.
   Normal CI uses the reviewed checked-in PDFs; it does not need LaTeX installed.
6. Check About in desktop and narrow mobile viewports, including dates and both
   download links. Update the data/templates and regenerate if anything changes.
7. Stage only the intended profile source, generator/templates/docs, About, and
   reviewed PDF artifacts. Preserve unrelated writing/Lens work. After an
   authorized push, verify Pages succeeds and download both live PDF URLs to
   compare their hashes with the manifest; also check the live About text.

Stable download URLs:

- `/cv/taein-oh-academic-cv.pdf`
- `/cv/taein-oh-general-cv.pdf`

Do not turn profile updates into post edits or change post publication timestamps.
