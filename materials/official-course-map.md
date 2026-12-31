# Course map - Building a Data and AI Academy

Internal build record. Not linked from any page. Canon frozen 2026-12-31, before the pages.

Question: how do you train a whole company and show that it worked? Case: Estuary Water, a constructed water utility, 850 people.

## Coverage

| # | Title | Parts | Widget | Build-along |
|---|---|---|---|---|
| 1 | Start from the job, not the course | result to course; which request first; duty to train | dac-jobs | trace three requests back to a job |
| 2 | The skills matrix | levels you can see; gaps into hours; asked or tested | dac-matrix, dac-spread | one-role matrix with evidence |
| 3 | Paths for different roles | one course for all; shared steps; broad or deep | dac-paths | a path for the control room |
| 4 | Practice on real work | the practice loop; trainers or time; two bad ideas | dac-bench | beat the planner |
| 5 | Did it change anything? | four levels; who answered; comparison group | dac-study | a waiting-list test |
| 6 | Run it for a year | result leaks; calendar; honest report and cost | dac-year | keep, change or stop |

## Canon

Agreement: 4,272 values equal in JS and Python (tolerance 1e-6; plan dates, orders and weeks exact). Python uses exact fractions for the plans.
`--plant` (one value +0.1 percent, one week +1) reports 2 mismatches and exits 1.

- Matrix: 850 people, 7 roles, 6 skills. Hours a step 2, 6, 16, 30. Hours each / learner hours: field 26 / 10,920; control 46 / 2,208;
  service 44 / 5,720; planners 52 / 3,120; engineers 40 / 3,600; analysts 84 / 2,016; managers 52 / 4,056. Total 31,640. Trainer hours 1,614.
- Plan (2 trainers x 18 h, 2 learning hours a week, start Mon 4 Jan 2027), order control, planners, service, analysts, field, managers, engineers:
  weeks 23, 26, 22, 42, 33, 59, 53. Last: 18 Feb 2028. Work that waits 9,596 tasks. Best of 5,040 orders 9,356 (plan 2.6% above), middle 10,265,
  worst 11,367. Rules: managers first 9,356, smallest 9,741, waiting 10,112, biggest 10,751.
- Everyone to level 3 in all skills: 113,856 learner hours (3.6 times), 5,782.8 trainer hours, week 161 (1 Feb 2030).
- Dry season weeks 22 to 35 cut for field, control, service: waits 12,016 (+25%), field 33 to 46, control 23 to 37, service 22 to 36, managers 59 to 57.
- Trainers 1/2/3/4: last week 93/59/46/42. Hours a week 1/2/3/4: 84/59/50/46. Three trainers and 3 hours: 39.
- Requests, budget 3,000 h: votes 166, hours lost 346, per training hour 441, best 441. Budget 4,000: 328, 466, 477, 556.
- 24 analysts, need 3: said average 2.42, 216 h; shown 1.50, 404 h; average rounded down 384 and 528.
- One course for all, to level 1/2/3: sat 10,200/40,800/122,400; useful 2,232/10,056/30,920; missing 29,408/21,584/720.
- Shared steps: AI 0 to 1: 546 people; AI 1 to 2: 358; chart reading 2 to 3: 276; recording 2 to 3: 598.
- Study, 1,000 seeded years, true effect 0: before/after 5.1, after only 7.8, growth of volunteers 2.3, random draw 0.0. Effect 3: 8.1, 10.8, 5.3, 3.0.
  Range holds truth: 0, 0, 527, 942 of 1,000. Random draw range above zero: 689 at effect 3, 37 at 0. Rating 4.3 at every effect (by construction).
- Lasting, month 24: stop 48.5, practice 61.8, starter path 62.4, both 77.1; month 12: 66.1, 74.6, 73.0, 81.7.
- Cost (constructed GBP 30 a learner hour, GBP 55,000 a trainer a year): learners 949,200, trainers 124,808 for 59 weeks.

## Sources and tiers

Read at source: Cabinet Office, Evaluating One Big Thing 2023 (summary in full, technical report by search for the parts used); Digital Excellence Programme
pilot RCT summary report (to page 15); European Commission AI literacy questions and answers (read 31 Dec 2026); Singapore MOE reply of 7 April 2026;
Arthur et al. 2003 (abstract, pages on criteria, discussion of criteria); Jones, Molitor and Reif 2019 (abstract, introduction by search); J-PAL summary and
PEDL note on the garment trial; TechTarget on Levi Strauss; DigComp 3.0 page; IMDA GenAI skills (opening pages); Kirkpatrick Partners model page (four level texts).
Abstract only: Lacerenza et al. 2017.
Reported (search summary only, page refused or not opened): Airbnb Data University (Medium 403, TechCrunch 403); SFIA levels and licence (403);
Salas et al. 2012 (403); Clardy 2018 (abstract through search); Ford, Yelon and Billington 2011 (record only); Brinkerhoff; Thalheimer; Holton 1996; Uttl 2017 and the PeerJ reply.
EU regulation 2026/1744 text did not load at EUR-Lex: the Commission page is the source for the change.

Contested: whether ratings say anything about learning; whether four levels form a chain; 70-20-10; "10 percent transfers"; return figures.
Sellers named: Kirkpatrick Partners, Will Thalheimer, Apolitical (delivered the trialled programme), J-PAL trial returns come from the authors' own cost data.

## Seams (one line and a link)

Course Design b1 causes, b4 transfer, b5 one behaviour; Change Management 05; Hiring a Data Team; Performance Management b4 (one team's matrix);
Data Literacy; AI Literacy; Experimentation; Causal Inference; Data Product Owner b8 (customers).

## Not covered

Session design, choosing a learning platform, certificates, pay and grading, legal advice, funding rules.
