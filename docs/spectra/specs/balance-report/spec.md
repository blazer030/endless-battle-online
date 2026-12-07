# balance-report Specification

## Purpose

The balance report turns a set of game content into numbers a designer can compare: when each job can wear each shop tier, and how a reference character fares in each place. It runs the game's own domain simulation, so formula changes show up without editing the report.

## Requirements

### Requirement: Report source

The system SHALL generate a balance report from either the official content or the draft, chosen per request. A report request for the draft when no draft exists SHALL return 404 Not Found. A report request for an invalid draft SHALL return 409 Conflict with the loader's error message.

#### Scenario: Report the draft

- **WHEN** a valid draft exists and the admin requests `POST /admin/reports` with source `draft`
- **THEN** the report is computed from the draft content and the official content is not read for it

#### Scenario: Same input, same report

- **WHEN** the admin requests the same report twice for unchanged content
- **THEN** both responses are identical


<!-- @trace
source: content-admin
updated: 2026-11-05
code:
  - admin/src/api/draft.ts
  - admin/src/draft/DraftBar.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminEndpoints.cs
  - admin/src/api/report.ts
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminOpenApiTests.cs
  - admin/src/App.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - admin/.prettierrc
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - admin/src/main.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminDraftEndpoints.cs
  - admin/tsconfig.node.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Infrastructure/Content/FileContentDraftStore.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentCreateTests.cs
  - admin/eslint.config.js
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - admin/.prettierignore
  - admin/index.html
  - admin/src/content/resources.ts
  - admin/src/layout/AdminHeader.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminAccessTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Api/ApiHostStartupTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContentFileFormatterTests.cs
  - docs/research/wog45/README.md
  - docs/research/wog45/export.py
  - backend/EndlessBattle.Application/Admin/IContentDraftStore.cs
  - admin/tsconfig.json
  - backend/EndlessBattle.Api/appsettings.Development.json
  - backend/EndlessBattle.Api/Program.cs
  - admin/vite.config.ts
  - CLAUDE.md
  - backend/content/monsters.json
  - admin/tsconfig.app.json
  - backend/EndlessBattle.Application/Admin/DraftStatus.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Support/HostConfigurationSetup.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/PublishResult.cs
  - backend/content/world.json
  - scripts/check.sh
  - backend/EndlessBattle.Infrastructure/Content/ContentFileFormatter.cs
  - backend/content/jobs.json
  - .spectra.yaml
  - admin/src/report/ReportPage.tsx
  - backend/EndlessBattle.Application/Admin/ContentAdminService.cs
  - admin/src/api/schema.ts
  - admin/package.json
tests:
  - admin/src/report/compare.test.ts
  - admin/src/App.test.tsx
  - admin/src/draft/DraftBar.test.tsx
  - admin/src/test/fetchMock.ts
  - admin/src/layout/AdminHeader.test.tsx
  - admin/src/test/setup.ts
  - admin/src/report/ReportPage.test.tsx
-->

---
### Requirement: Adventure results per place

For every place that has monsters and every job of every tier, the report SHALL contain one matchup entry for a reference character of that job. The entry SHALL report four numbers: win rate, damage per second, rounds survived, and experience per hour.

The reference character SHALL wear no equipment, and within one place every job's reference character SHALL have identical base stats, so that the entries of one place differ only by what the job itself contributes. The base stats SHALL be built from a stat total and a stat profile. The stat total of a place SHALL be the average, over all jobs, of the sum of the base stats a character of that job is expected to have at the first level of the place's recommended level range, rounded to the nearest integer; each entry SHALL report this stat total. The stat profile SHALL be chosen per request and default to balanced. The balanced profile SHALL divide the stat total evenly over every base stat defined by the domain, giving the remainder one point at a time to the earliest base stats. For each base stat there SHALL be one profile that gives half of the stat total, rounded down, to that base stat and divides the rest evenly over the other base stats. A request naming a profile that does not exist SHALL be rejected with 400 Bad Request.

Win rate, damage per second, and rounds survived SHALL be measured with duels: the reference character fights each monster that can be encountered in the place's first sub-place (every monster of the place when it has no sub-places) a fixed number of times, each duel starting from full health points and full mana points, with the job's skills equipped, with no supply, no pet, and no escape, using a fixed random seed. Win rate SHALL be duels won divided by duels fought. Damage per second SHALL be total damage dealt to monsters divided by total battle seconds. Rounds survived SHALL be the reference character's maximum health points divided by the average health points lost per round, and SHALL be reported as absent when no health points were lost.

Experience per hour SHALL be measured by simulating an adventure with the domain adventure simulator, with the job's skills equipped, using a fixed random seed and fixed duration.

The report SHALL NOT contain results without skills, fight counts, loss counts, timeout counts, money per hour, levels gained, or hours needed for the next shop tier.

#### Scenario: Reference character for a place

- **WHEN** the report simulates place P for two different jobs with the same stat profile
- **THEN** both reference characters have the same base stats, both wear no equipment, and both entries report the same stat total

##### Example: balanced profile

- **GIVEN** a place whose stat total is 100 and a domain with 7 base stats
- **WHEN** the report is requested with the balanced profile
- **THEN** the reference character's first two base stats are 15 and the other five are 14

##### Example: profile weighted to one base stat

- **GIVEN** a place whose stat total is 100 and a domain with 7 base stats
- **WHEN** the report is requested with the strength profile
- **THEN** the reference character's strength is 50, the next two base stats are 9, and the remaining four are 8

#### Scenario: Equipment content does not change the entries

- **WHEN** the admin changes the bonus of a shop equipment item in the draft and reports the draft
- **THEN** every matchup entry equals the official report's entry

#### Scenario: Unknown stat profile

- **WHEN** the admin requests a report with a stat profile that is neither balanced nor a base stat code
- **THEN** the response is 400 Bad Request

#### Scenario: Every job has an entry for every place

- **WHEN** the content has starting-tier jobs and advanced-tier jobs, and place P has monsters
- **THEN** the report contains exactly one matchup entry for P for each of those jobs, including the advanced-tier jobs

#### Scenario: Duel metrics against a monster that cannot hurt the character

- **WHEN** every monster in place P's first sub-place deals no damage to the reference character and is always defeated
- **THEN** the entry's win rate is 1, its damage per second is greater than 0, and its rounds survived is absent

##### Example: damage per second

- **GIVEN** the duels of one entry dealt 12,000 damage in total and lasted 300 battle seconds in total
- **WHEN** the report is built
- **THEN** the entry's damage per second is 40

##### Example: rounds survived

- **GIVEN** a reference character with 500 maximum health points whose duels lost 2,000 health points over 80 rounds in total
- **WHEN** the report is built
- **THEN** the entry's rounds survived is 20


<!-- @trace
source: balance-report-revamp
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - admin/src/api/report.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Balance/FileBalanceBaselineStore.cs
  - admin/src/report/ReportPage.tsx
  - backend/balance-baseline/report.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Balance/IBalanceBaselineStore.cs
tests:
  - admin/src/api/report.test.ts
  - admin/src/report/ReportPage.test.tsx
  - admin/src/report/compare.test.ts
-->

---
### Requirement: Skills in the report

Every matchup entry and every stat sensitivity entry SHALL be computed with the job's skills equipped: the job's active skills in active slots and passive skills in passive slots, in content order, up to the slot limits of the domain skill loadout. The skill level SHALL be chosen per request as either level 1 or each skill's maximum level, defaulting to maximum.

#### Scenario: Skill change shows in the report

- **WHEN** the admin raises a warrior skill's chance in the draft and reports the draft
- **THEN** the warrior's matchup entries differ from the official report while the entries of jobs without that skill are the same

#### Scenario: Skill level option changes the results

- **WHEN** the admin requests the same report once with skill level 1 and once with maximum skill level, for a job whose skills grow with level
- **THEN** that job's matchup entries differ between the two reports


<!-- @trace
source: balance-report-revamp
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - admin/src/api/report.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Balance/FileBalanceBaselineStore.cs
  - admin/src/report/ReportPage.tsx
  - backend/balance-baseline/report.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Balance/IBalanceBaselineStore.cs
tests:
  - admin/src/api/report.test.ts
  - admin/src/report/ReportPage.test.tsx
  - admin/src/report/compare.test.ts
-->

---
### Requirement: Stat sensitivity

For every job and every base stat defined by the domain, the report SHALL contain one sensitivity entry. The entry SHALL be computed from the reference character of the balanced stat profile, whatever profile the request names, by raising that one base stat by 10 percent, rounded up and at least 1, re-running the duels of every place, and comparing with the results before the raise. The entry SHALL report the average relative change of damage per second, the average relative change of rounds survived, and the average difference of win rate, each averaged over the places where the value can be computed. A value SHALL be reported as absent when it cannot be computed for any place.

The set of base stats SHALL be taken from the domain's base stat definition, so that adding or removing a base stat changes the report without changing the report code.

#### Scenario: One entry per job and base stat

- **WHEN** the content has 12 jobs and the domain defines 7 base stats
- **THEN** the report contains 84 sensitivity entries, one for each job and base stat

#### Scenario: A stat the battle rules do not use for a job

- **WHEN** raising a base stat changes none of a job's duel results in any place
- **THEN** that entry's damage per second change is 0, its rounds survived change is 0 or absent, and its win rate change is 0

##### Example: relative change averaged over places

- **GIVEN** a job whose damage per second is 100 in place A and 50 in place B, and after raising strength is 110 in place A and 60 in place B
- **WHEN** the report is built
- **THEN** the job's strength entry reports a damage per second change of 0.15

#### Scenario: Sensitivity does not follow the requested profile

- **WHEN** the admin requests the same content once with the balanced profile and once with the strength profile
- **THEN** the sensitivity entries of the two reports are equal


<!-- @trace
source: balance-report-revamp
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - admin/src/api/report.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Balance/FileBalanceBaselineStore.cs
  - admin/src/report/ReportPage.tsx
  - backend/balance-baseline/report.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Balance/IBalanceBaselineStore.cs
tests:
  - admin/src/api/report.test.ts
  - admin/src/report/ReportPage.test.tsx
  - admin/src/report/compare.test.ts
-->

---
### Requirement: Report baseline

The system SHALL keep at most one report baseline in a file inside the repository. `PUT /admin/reports/baseline` SHALL compute the official content's report for every combination of skill-level option and stat profile, replace the baseline with them, record the save time in UTC, and return the save time. `GET /admin/reports/baseline` SHALL return the save time and the baseline report for the requested skill-level option and stat profile, the profile defaulting to balanced, and SHALL return 404 Not Found when no baseline has been saved or the baseline holds no report for that profile. The draft SHALL NOT be saved as a baseline.

#### Scenario: Save then read the baseline

- **WHEN** the admin requests `PUT /admin/reports/baseline` and then `GET /admin/reports/baseline` for the maximum skill level
- **THEN** the GET response contains the save time and a report equal to the official report for the maximum skill level

#### Scenario: No baseline saved

- **WHEN** no baseline file exists and the admin requests `GET /admin/reports/baseline`
- **THEN** the response is 404 Not Found

#### Scenario: Baseline per stat profile

- **WHEN** a baseline has been saved and the admin requests `GET /admin/reports/baseline` with the strength profile
- **THEN** the response contains the official report that was computed with the strength profile

#### Scenario: Baseline stays when content changes

- **WHEN** a baseline has been saved and the official content changes afterwards
- **THEN** `GET /admin/reports/baseline` still returns the report that was saved

<!-- @trace
source: balance-report-revamp
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - admin/src/api/report.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Balance/FileBalanceBaselineStore.cs
  - admin/src/report/ReportPage.tsx
  - backend/balance-baseline/report.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Balance/IBalanceBaselineStore.cs
tests:
  - admin/src/api/report.test.ts
  - admin/src/report/ReportPage.test.tsx
  - admin/src/report/compare.test.ts
-->