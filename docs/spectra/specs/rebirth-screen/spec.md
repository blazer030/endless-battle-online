# rebirth-screen Specification

## Purpose

The temple screen is where the player reads what a rebirth would keep and carries it out. It is entered from the town's guild square and shows the priestess 瑟蕾娜 and the rebirth oath.

## Requirements

### Requirement: Enter and leave the temple from the guild square

The guild square segment of the town SHALL show a sign reading "神殿" with the small label "轉生". Pressing it SHALL open the temple screen. The temple screen SHALL show a back control reading "‹ 公會前" at the top left; pressing it SHALL return to the town with the guild square shown. The sign SHALL be visible and clickable only while the guild square is shown, like the other signs of that segment.

#### Scenario: Open the temple

- **WHEN** the guild square is shown and the player presses the "神殿" sign
- **THEN** the temple screen opens and requests the rebirth preview

#### Scenario: Back returns to the guild square

- **WHEN** the player presses "‹ 公會前" on the temple screen
- **THEN** the town is shown at the guild square segment

#### Scenario: Sign is inactive on other segments

- **WHEN** the market segment is shown
- **THEN** the "神殿" sign is hidden and does not respond to clicks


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
### Requirement: Temple layout follows the stage height

The temple screen SHALL be laid out on the 390-wide stage with `--pt = 250px − (844px − stage height) × 0.4`. The temple interior SHALL fill the top, the priestess portrait SHALL stand at the top left, her speech bubble SHALL sit to her right, and the oath sheet SHALL span from `--pt − 6px` to 10px above the stage bottom with 10px side margins. The oath sheet SHALL keep its heading and its signature row fixed and SHALL scroll only its middle part when the content is taller than the space. Positions, sizes, fonts and colours SHALL follow the Design Source table of this change; colours SHALL come from `theme.css` variables. Nothing SHALL be drawn outside the stage and the page SHALL NOT scroll.

#### Scenario: Six abilities fit at 780

- **WHEN** an eligible character opens the temple at stage height 780
- **THEN** all six ability rows are visible without scrolling the oath

#### Scenario: Middle part scrolls at 624

- **WHEN** an eligible character opens the temple at stage height 624
- **THEN** the heading and the signature row stay in place and the HP and SP rows are reached by scrolling inside the oath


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
### Requirement: Oath heading and signature row

The oath heading SHALL read "轉生誓約", "Oath of Rebirth", and the character's job name followed by "Lv" and the current level. The signature row SHALL show the label "立誓者", the character's name on a signature line with a decorative quill at the line's end, and the rebirth button at the right. The quill SHALL NOT respond to presses.

#### Scenario: Heading shows job and level

- **WHEN** a level 180 戰士 named 收尾者 opens the temple
- **THEN** the heading shows "戰士 Lv 180" and the signature row shows "立誓者" and "收尾者"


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
### Requirement: Retain percent scale

The oath SHALL show the retain percent as a large figure with the label "保留" beneath it, and beside it a scale from level 100 at the left end to level 500 at the right end with three threshold labels "Lv100 5%", "Lv300 10%" and "Lv500 20%". For an eligible character the large figure SHALL be the retain percent followed by "%", the scale SHALL be filled from the left end to the character's level, a diamond marker SHALL sit at that level, and every threshold the character has reached SHALL be emphasised. The marker position SHALL be (level − 100) ÷ 400 of the scale width, limited to the range 0 to 1. For a character below level 100 the large figure SHALL be "—", the scale SHALL be unfilled with no marker, and no threshold SHALL be emphasised. The positions SHALL be computed in `src/game`.

#### Scenario: Eligible character

- **WHEN** a level 180 character opens the temple and the preview reports 5 percent
- **THEN** the figure reads "5%", the scale is filled to one fifth of its width with the marker there, and only "Lv100 5%" is emphasised

##### Example: marker position and emphasised thresholds

| Level | Marker position | Emphasised thresholds |
| --- | --- | --- |
| 100 | 0 | Lv100 |
| 180 | 0.2 | Lv100 |
| 300 | 0.5 | Lv100, Lv300 |
| 500 | 1 | Lv100, Lv300, Lv500 |
| 900 | 1 | Lv100, Lv300, Lv500 |

#### Scenario: Below level 100

- **WHEN** a level 62 character opens the temple
- **THEN** the figure reads "—", the scale has no fill and no marker, and no threshold is emphasised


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
### Requirement: Kept items note opens from the info button

An info button SHALL sit beside the label "保留". Pressing it SHALL open a small note below the retain percent row titled "全部保留" with three lines: "職業・熟練度・奧義", "技能等級・裝備・道具", "金錢・同伴・密藥能力". Pressing the info button again SHALL close the note. The note SHALL be closed when the screen opens. The info button SHALL work whether or not the character is eligible. The screen SHALL NOT show any other text explaining what a rebirth resets.

#### Scenario: Open and close the note

- **WHEN** the player presses the info button and then presses it again
- **THEN** the note appears with the title and the three lines, then disappears

#### Scenario: Note is closed at first

- **WHEN** the temple screen opens
- **THEN** the note is not shown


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
### Requirement: Ability rows show now and after rebirth

For an eligible character the oath SHALL show the heading "能力" and six rows in the order 力量, 智力, 敏捷, 精神, HP, SP. Each row SHALL show the name, the current value, an arrow and the value after rebirth, and beneath them "本輪 +<growth>・留 +<retained>". All numbers SHALL come from the rebirth preview and SHALL use thousands separators.

#### Scenario: Rows for the example warrior

- **GIVEN** the preview of the "level 180 warrior at 5 percent" example
- **WHEN** the temple screen shows it
- **THEN** the 力量 row reads 498 → 73 with "本輪 +448・留 +23" and the HP row reads 9,640 → 1,138 with "本輪 +8,950・留 +448"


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
### Requirement: Below level 100 the oath shows progress to level 100

For a character below level 100 the oath SHALL show "Lv <level> / 100" with a progress bar filled to level ÷ 100 in place of the ability rows, and the rebirth button SHALL be disabled with the shared disabled look (greyscale .85 and opacity .45) and no press feedback.

#### Scenario: Level 62

- **WHEN** a level 62 character opens the temple
- **THEN** the oath shows "Lv 62 / 100" with the bar filled to 62 percent, shows no ability rows, and the rebirth button does not respond to presses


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
### Requirement: Rebirth is confirmed before it is sent

Pressing the rebirth button SHALL open a confirmation popup every time, without sending a request. The popup SHALL use formal paper A with the red seal "！" and the two centred lines "轉生後回到 Lv 1，" and "無法復原。". When equipment would become newly inactive it SHALL also show the line "以下裝備會失效" and one row per item in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, with the same row layout as the shared inactive-equipment confirmation of the `action-feedback` capability; when no equipment would become inactive that line and the list SHALL be absent. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, using the preview's values after rebirth as the character's own stats. The left button SHALL be "取消" in the light colour and the right button SHALL be "轉生" in red. While the popup is open the priestess's speech bubble SHALL be hidden. Pressing "取消" or outside the popup SHALL close it and do nothing else. Pressing "轉生" SHALL close the popup and send the rebirth request once.

#### Scenario: Confirmation without inactive equipment

- **GIVEN** an eligible character whose equipment all stays active after rebirth
- **WHEN** the player presses the rebirth button
- **THEN** the popup shows the two lines and the two buttons, with no equipment section, and no request has been sent

#### Scenario: Confirmation lists equipment that turns inactive

- **GIVEN** an eligible character wearing an active sword that requires strength 127 and an active helmet that requires strength 131, whose strength after rebirth is 73
- **WHEN** the player presses the rebirth button
- **THEN** the popup shows "以下裝備會失效" followed by the sword (武器) and then the helmet (頭部)

#### Scenario: Already inactive equipment is not listed

- **GIVEN** an eligible character wearing boots that are already inactive
- **WHEN** the player presses the rebirth button
- **THEN** the boots are not in the list

#### Scenario: Cancel sends nothing

- **WHEN** the player presses "取消" in the popup
- **THEN** the popup closes, no request is sent and the oath is unchanged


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
### Requirement: Completion popup

After a successful rebirth the screen SHALL show a popup on certificate paper with the title "轉生完成", the subtitle "Reborn", "Lv 1", "保留 <percent>%", the six retained amounts as "+<amount>" in two columns in the order 力量, 智力, 敏捷, 精神, HP, SP, and one light button "確定". The amounts and the percent SHALL come from the rebirth response, not from the preview shown before, because the settlement that precedes the rebirth can change them. Pressing "確定" SHALL close the popup; the oath SHALL then show the character as level 1 from a freshly requested preview, and the character held in `src/game` SHALL be the one returned by the rebirth response.

#### Scenario: Completion for the example warrior

- **GIVEN** the rebirth response of the "level 180 warrior at 5 percent" example
- **WHEN** the completion popup is shown
- **THEN** it reads "Lv 1", "保留 5%", 力量 +23, 智力 +5, 敏捷 +9, 精神 +9, HP +448, SP +27

#### Scenario: After confirming

- **WHEN** the player presses "確定"
- **THEN** the popup closes and the oath shows "Lv 1 / 100" with the rebirth button disabled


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
### Requirement: The offline report of a rebirth is kept for the adventure screen

The offline report carried by the rebirth response SHALL be kept and shown on next entering the adventure screen under the same rules as a report from using an item (see "An offline report from using an item is shown on entering the adventure" in the `adventure-screen` capability), except that it SHALL be kept without its `levelUp`, so that no level-up popup follows it. The temple screen itself SHALL NOT show the offline summary or a level-up popup.

#### Scenario: Two hours settled by a rebirth

- **WHEN** the rebirth response carries an offline report of 2 hours with 300 battles and the player then enters the adventure screen
- **THEN** the offline summary popup shows that report once, and closing it opens no level-up popup

#### Scenario: A short settlement is not kept

- **WHEN** the rebirth response carries an offline report of 40 seconds
- **THEN** nothing is kept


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
### Requirement: Priestess lines

The priestess 瑟蕾娜 SHALL speak one line in the speech bubble according to the state:

| State | Line |
| --- | --- |
| below level 100 | 星光還沒為你停下腳步。走到 Lv 100，再來找我吧。 |
| eligible | 歡迎回來，旅人。要把這段旅程交給星光嗎？ |
| after the completion popup is closed | 星光記住你的努力了。從這裡，重新出發吧。 |
| the rebirth request failed | 祈禱被打斷了……稍後再來一次吧。 |

The failure line SHALL be shown in the error text colour. The completion line SHALL stay until the player leaves the screen.

#### Scenario: Line follows eligibility

- **WHEN** a level 62 character opens the temple
- **THEN** the bubble reads "星光還沒為你停下腳步。走到 Lv 100，再來找我吧。"

#### Scenario: Completion line stays

- **WHEN** the player closes the completion popup
- **THEN** the bubble reads "星光記住你的努力了。從這裡，重新出發吧。" even though the character is now below level 100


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
### Requirement: Temple load and send failures

While the preview is loading the screen SHALL show the shared loading state. When the preview fails to load the screen SHALL show the shared in-page load failure popup of the `action-feedback` capability with "關閉" and "再試一次"; "關閉" SHALL return to the guild square and "再試一次" SHALL request the preview again. While the rebirth request is being sent the rebirth button SHALL show the shared waiting ink dots and a second press SHALL be ignored. When the rebirth request fails for any reason, no popup SHALL open: the priestess SHALL speak the failure line, the oath's numbers SHALL stay as they were, and the button SHALL be usable again.

#### Scenario: Preview fails to load

- **WHEN** the preview request fails
- **THEN** the shared load failure popup is shown and "再試一次" requests the preview again

#### Scenario: Rebirth request fails

- **WHEN** the player confirms and the rebirth request fails
- **THEN** no popup opens, the bubble reads "祈禱被打斷了……稍後再來一次吧。" in the error colour, and the oath still shows the same numbers

#### Scenario: Second press while sending is ignored

- **WHEN** the rebirth request is in flight and the player confirms again
- **THEN** only one request is sent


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
### Requirement: Oath paper shows no seams

The oath sheet SHALL use the nine-slice star paper with a paper-coloured background beneath it, so that no line crosses the sheet's interior and no repeated block shows along its edges at any zoom of the page.

#### Scenario: No lines at non-integer zoom

- **WHEN** the temple screen is viewed with the page scaled to 1.5, 1.8 and 2.0 times
- **THEN** the sheet's interior shows no horizontal or vertical line through it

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