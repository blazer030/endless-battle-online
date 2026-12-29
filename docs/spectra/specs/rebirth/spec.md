# rebirth Specification

## Purpose

Rebirth lets a character of level 100 or higher return to level 1 while keeping a share of the stats gained from level-ups in the current round, so that each round starts stronger than the last. This capability covers the rules, the stored round growth and the two game API endpoints.

## Requirements

### Requirement: Rebirth requires level 100

A character SHALL be able to rebirth only when its level is 100 or higher. Rebirth SHALL cost no money and no item, and there SHALL be no limit on how many times a character rebirths. A rebirth request from a character below level 100 SHALL be rejected with the reason code `LEVEL_TOO_LOW` and SHALL change nothing.

#### Scenario: Level 100 can rebirth

- **WHEN** a level 100 character requests a rebirth
- **THEN** the rebirth is carried out

#### Scenario: Level 99 is rejected

- **WHEN** a level 99 character requests a rebirth
- **THEN** the request fails with `LEVEL_TOO_LOW` and the character's level, experience, stats and rebirth count are unchanged

#### Scenario: Rebirth again after reaching level 100 again

- **GIVEN** a character that has rebirthed once and is level 100 again
- **WHEN** it requests a rebirth
- **THEN** the rebirth is carried out and its rebirth count is 2


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Retain percent follows level tiers

The retain percent SHALL be decided by the character's level at the moment of rebirth, as steps with no interpolation: 5 for levels 100 to 299, 10 for levels 300 to 499, and 20 for level 500 and above. Below level 100 the retain percent SHALL be 0. The minimum level and the three tiers SHALL be defined in one place in the Domain.

#### Scenario: Percent is the highest tier reached

- **WHEN** the retain percent is computed for a level
- **THEN** it is the percent of the highest tier whose level the character has reached

##### Example: retain percent by level

| Level | Retain percent |
| --- | --- |
| 99 | 0 |
| 100 | 5 |
| 299 | 5 |
| 300 | 10 |
| 499 | 10 |
| 500 | 20 |
| 1200 | 20 |


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Level-ups accumulate the round growth

Each character SHALL store the round growth: six non-negative integers for strength, intelligence, agility, spirit, base maximum HP and base maximum SP. Every level gained SHALL add that level's rolled growth to the matching round growth values, in the same step that adds it to the base stats and base maximums, whatever caused the level-up (adventure, an item, a mission reward). Stat potions and any other change to base stats or base maximums SHALL NOT change the round growth. A new character SHALL start with all six at 0.

#### Scenario: A level-up adds its growth

- **GIVEN** a character with round growth strength 10 and base maximum HP growth 200
- **WHEN** it gains one level whose rolled growth is strength 3 and maximum HP 50
- **THEN** its round growth is strength 13 and base maximum HP 250

#### Scenario: Several levels in one request all count

- **GIVEN** a character with all round growth at 0
- **WHEN** one request gains two levels with strength growth 2 and 3
- **THEN** its round growth strength is 5

#### Scenario: A stat potion does not count

- **GIVEN** a character with strength 60 and round growth strength 40
- **WHEN** it drinks a potion that raises strength by 5
- **THEN** its strength is 65 and its round growth strength is still 40


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Rebirth keeps a share of the round growth

A rebirth SHALL replace each of the four base stats, the base maximum HP and the base maximum SP with: current value − round growth + retained amount, where the retained amount is round growth × retain percent ÷ 100 rounded up to a whole number (0 when the round growth is 0). The part of each value that is not round growth — starting values, amounts retained by earlier rebirths, and stat potions — SHALL be kept in full. The computation SHALL use integer arithmetic.

#### Scenario: Values after a rebirth

- **WHEN** a character rebirths
- **THEN** each of the six values equals current − round growth + the rounded-up share

##### Example: level 180 warrior at 5 percent

| Value | Current | Round growth | Retained | After |
| --- | --- | --- | --- | --- |
| strength | 498 | 448 | 23 | 73 |
| intelligence | 112 | 90 | 5 | 27 |
| agility | 205 | 179 | 9 | 35 |
| spirit | 214 | 179 | 9 | 44 |
| base maximum HP | 9640 | 8950 | 448 | 1138 |
| base maximum SP | 1205 | 537 | 27 | 695 |

##### Example: rounding up

| Round growth | Retain percent | Retained |
| --- | --- | --- |
| 0 | 5 | 0 |
| 1 | 5 | 1 |
| 20 | 5 | 1 |
| 21 | 5 | 2 |
| 100 | 10 | 10 |
| 101 | 10 | 11 |
| 999 | 20 | 200 |

#### Scenario: Earlier retained amounts are not discounted again

- **GIVEN** a character whose strength is 73 right after a rebirth, which then gains 100 strength from level-ups and reaches level 100
- **WHEN** it rebirths at 5 percent
- **THEN** its strength is 78 (73 kept in full plus 5 of the 100)

#### Scenario: Potion stats are kept in full

- **GIVEN** a level 100 character with strength 115, of which 100 is round growth and 5 came from a potion
- **WHEN** it rebirths at 5 percent
- **THEN** its strength is 20


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Rebirth resets level and experience and refills HP and SP

A rebirth SHALL set the level to 1, the experience to 0 and the experience needed for the next level to the level 1 value, SHALL set all six round growth values to 0, and SHALL add 1 to the character's rebirth count. After the new stats are in place, HP SHALL be set to the character's maximum HP (the new base maximum plus the HP bonus of equipment that is still active) and SP SHALL be set to the new base maximum SP.

#### Scenario: Level and experience start over

- **GIVEN** a level 180 character with 12,345 experience
- **WHEN** it rebirths
- **THEN** it is level 1 with 0 experience and needs the same experience for level 2 as a newly created character

#### Scenario: Round growth is cleared and the count goes up

- **GIVEN** a character that has never rebirthed
- **WHEN** it rebirths
- **THEN** all six round growth values are 0 and its rebirth count is 1

#### Scenario: HP and SP are full afterwards

- **GIVEN** a character at 10 HP and 0 SP whose base maximums after rebirth are 1138 HP and 695 SP, wearing no equipment
- **WHEN** it rebirths
- **THEN** it has 1138 HP and 695 SP

#### Scenario: Equipment HP counts only while active

- **GIVEN** a character whose base maximum HP after rebirth is 1138, wearing active armour that adds 200 maximum HP and boots that become inactive after the rebirth and add 100 maximum HP
- **WHEN** it rebirths
- **THEN** it has 1338 HP


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Rebirth changes nothing else

Apart from the settlement that precedes it (see "Rebirth settles the adventure first") and the rest it ends (see "Rebirth ends a rest in progress"), a rebirth SHALL leave unchanged the character's job, money, place and sub-place, adventure settings and bag expansions, and SHALL leave unchanged every job's proficiency, learned skills and their levels, skill slots, equipped items, the bag, pets, mercenaries, missions and honours. Equipment whose requirements are no longer met SHALL stay equipped and inactive, as defined by the `job-bonuses` capability.

#### Scenario: Job, proficiency and skills stay

- **GIVEN** a level 180 劍士 with 戰士 proficiency level 5 and 爆氣 at level 6 in skill slot 1
- **WHEN** it rebirths
- **THEN** it is still a 劍士, 戰士 proficiency is still level 5, and 爆氣 is still level 6 in slot 1

#### Scenario: Money, items and place stay

- **GIVEN** a character with 50,000 money, a full bag and standing in place 12
- **WHEN** it rebirths
- **THEN** its money, bag and place are the same

#### Scenario: Equipment stays on but turns inactive

- **GIVEN** a character wearing a sword that requires strength 127 whose strength after rebirth is 73
- **WHEN** it rebirths
- **THEN** the sword is still equipped and is reported inactive


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: Rebirth settles the adventure first

A rebirth request SHALL first settle the elapsed adventure time with the character as it was before the rebirth, in the same way that using a character-changing item does (see the `item-use` capability), and SHALL then judge the level requirement and carry out the rebirth on the settled character. Battles that started before the rebirth SHALL NOT be settled with the level or stats the rebirth leaves. Experience, levels, growth, money, items and proficiency gained by that settlement SHALL count as gained before the rebirth: the levels raise the round growth and the retain percent is taken from the settled level. A character that has not yet sent its first adventure request SHALL have nothing settled. When the request is rejected because the settled level is below 100, the settlement SHALL still be stored.

#### Scenario: Unsettled time is settled as the old character

- **GIVEN** a level 180 character last settled 2 hours ago
- **WHEN** it rebirths
- **THEN** those 2 hours are settled with the level 180 character's stats, and the rebirth is applied afterwards

#### Scenario: Levels gained by the settlement count for the rebirth

- **GIVEN** a level 299 character whose unsettled time takes it to level 300 with 4 more strength
- **WHEN** it rebirths
- **THEN** the retain percent is 10 and the 4 strength is part of the round growth that is shared

#### Scenario: Rewards of the settlement are kept

- **GIVEN** a character whose unsettled time earns 3,000 money and 2 items
- **WHEN** it rebirths
- **THEN** the character has that money and those items after the rebirth

#### Scenario: Nothing to settle

- **GIVEN** a character that was settled a moment ago
- **WHEN** it rebirths
- **THEN** no battle is resolved and the rebirth is applied to the character as stored


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Rebirth ends a rest in progress

When, after the settlement that precedes the rebirth, the character is still inside an automatic rest — the wait stored on the character is a rest and the time its next encounter can begin is later than the instant of that settlement — a successful rebirth SHALL end the rest: the time the next encounter can begin SHALL become the instant of the settlement and the stored wait SHALL be cleared, whether the rest followed a defeat or not. Money or experience already taken by that rest SHALL NOT be given back. A stored interval between fights, and a rest whose wait has already run out, SHALL be left as they are. A rebirth that is rejected SHALL NOT change the wait.

#### Scenario: A defeated character stops waiting

- **GIVEN** a level 180 character that was defeated and has 12 seconds of its rest left after the settlement
- **WHEN** it rebirths
- **THEN** it has no stored wait, its next encounter can begin at the instant of the settlement, and it is at full HP

#### Scenario: A rest while alive also ends

- **GIVEN** a level 180 character resting after a won fight with 6 seconds left
- **WHEN** it rebirths
- **THEN** it has no stored wait and its next encounter can begin at the instant of the settlement

#### Scenario: An interval is kept

- **GIVEN** a level 180 character with 3 seconds of an interval between fights left
- **WHEN** it rebirths
- **THEN** the stored interval and the time its next encounter can begin are unchanged

#### Scenario: The rest fee is not refunded

- **GIVEN** a level 180 character that paid 3,780 money for the rest it is in
- **WHEN** it rebirths
- **THEN** its money is the same as before the rebirth

#### Scenario: A rejected rebirth keeps the rest

- **GIVEN** a level 99 character with 12 seconds of a rest left
- **WHEN** it requests a rebirth
- **THEN** the request is rejected and the rest still has its remaining wait


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Rebirth preview endpoint

`GET /api/rebirth` SHALL return, for the signed-in account's character: `level`, `requiredLevel` (100), `available` (true when the level is 100 or higher), `retainPercent`, `tiers` (three entries of `level` and `percent` in ascending level order), and `abilities` — six entries in the fixed order `strength`, `intelligence`, `agility`, `spirit`, `maxHealthPoints`, `maxManaPoints`, each with `ability`, `current`, `growth`, `retained` and `after`. `current` SHALL be the character's own base value, without equipment, lodging, elixirs or job bonuses. `after` SHALL be the value a rebirth made now would produce. When the character is below level 100, `retainPercent` and every `retained` SHALL be 0. The preview SHALL be computed in the Domain by the same code that carries out a rebirth, from the character as stored: the endpoint SHALL NOT settle the adventure and SHALL NOT change the character.

#### Scenario: Preview for an eligible character

- **GIVEN** a level 180 warrior with the values of the "level 180 warrior at 5 percent" example
- **WHEN** the preview is requested
- **THEN** `available` is true, `retainPercent` is 5, and the strength entry is current 498, growth 448, retained 23, after 73

#### Scenario: Preview below level 100

- **GIVEN** a level 62 character with strength 150 of which 130 is round growth
- **WHEN** the preview is requested
- **THEN** `available` is false, `retainPercent` is 0, and the strength entry is current 150, growth 130, retained 0, after 20

#### Scenario: Preview matches the result

- **GIVEN** an eligible character with no adventure time left to settle
- **WHEN** it requests the preview and then rebirths
- **THEN** every `after` in the preview equals the matching value of the character after the rebirth


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Rebirth endpoint

`POST /api/rebirth` SHALL take no body, SHALL settle the adventure and recompute the rebirth from the settled character, and on success SHALL return `character` (the same character response as other character-changing endpoints), `retainPercent`, `retained` — six entries of `ability` and `amount` in the same fixed order as the preview — and `offline`, the same report of the time away that `POST /api/adventure/offline` would have returned for that settlement (as `POST /api/inventory/use` does). When the rebirth ended a rest, the wait fields of `offline` SHALL describe the character after the rebirth: `waitSecondsLeft` 0 and no `waitEvent`. A character below level 100 SHALL receive HTTP 409 with the reason code `LEVEL_TOO_LOW`. The update SHALL use the character's version for optimistic locking like other character updates. Both endpoints SHALL require authorization, SHALL appear in the game OpenAPI document `v1`, and SHALL use complete camelCase field names.

#### Scenario: Successful rebirth response

- **GIVEN** the level 180 warrior of the example
- **WHEN** `POST /api/rebirth` is called
- **THEN** the response has `character.level` 1, `retainPercent` 5, and `retained` lists strength 23, intelligence 5, agility 9, spirit 9, maxHealthPoints 448, maxManaPoints 27

#### Scenario: Response carries the settled time

- **WHEN** a character last settled 2 hours ago rebirths
- **THEN** the response's `offline` reports 7200 seconds away with the battles and rewards of those 2 hours

#### Scenario: Response reports no wait after ending a rest

- **WHEN** a defeated level 180 character with 12 seconds of rest left calls `POST /api/rebirth`
- **THEN** the response's `offline` has `waitSecondsLeft` 0 and no `waitEvent`

#### Scenario: Rejected below level 100

- **WHEN** a level 99 character calls `POST /api/rebirth`
- **THEN** the response is HTTP 409 with reason `LEVEL_TOO_LOW`

#### Scenario: The rebirth is stored

- **WHEN** a rebirth succeeds and the character is read again
- **THEN** the stored character is level 1 with the new stats, zero round growth and the increased rebirth count

#### Scenario: Unauthenticated requests are refused

- **WHEN** either endpoint is called without a valid token
- **THEN** the response is HTTP 401


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Existing characters get an estimated round growth

Characters that exist before this change SHALL receive round growth values once, by data migration: each stat's growth is the stat minus 10, the base maximum HP growth is the base maximum HP minus 250, and the base maximum SP growth is the base maximum SP minus 60, each not below 0. Their rebirth count SHALL be 0. The table change SHALL add columns only.

#### Scenario: Converted values

- **WHEN** the migration runs on an existing character
- **THEN** its round growth follows the formula

##### Example: conversion

| Stored value | Kind | Round growth |
| --- | --- | --- |
| 498 | stat | 488 |
| 10 | stat | 0 |
| 8 | stat | 0 |
| 9640 | base maximum HP | 9390 |
| 250 | base maximum HP | 0 |
| 1205 | base maximum SP | 1145 |
| 40 | base maximum SP | 0 |

<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->