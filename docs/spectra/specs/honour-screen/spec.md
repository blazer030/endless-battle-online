# honour-screen Specification

## Purpose

The honour screen is the redesigned honour hall, opened from the town's guild square segment: a counter where the clerk Lise greets the player over a case of five medals, a display rack of hanging tags for the rewards one medal buys, and a parchment sheet for the details and the exchange. Feedback and errors are spoken by Lise rather than shown as system messages.

## Requirements

### Requirement: Enter and leave the honour screen

Clicking "勳章所" at the town's guild square segment SHALL open the honour counter with a circular reveal of 0.55 seconds centred on that sign. The counter's back button "公會前" SHALL close it toward the same point and show the town at the guild square segment with the latest character. The rack's back button "櫃檯" SHALL raise the rack and bring Lise back to the counter. The honour screen SHALL make no adventure requests.

#### Scenario: Back from the rack and the counter

- **WHEN** the player opens "勳章所", clicks a medal, presses "櫃檯", then presses "公會前"
- **THEN** the counter is shown after "櫃檯" and the town is shown at the guild square segment after "公會前"

#### Scenario: No adventure requests

- **WHEN** the player stays on the honour screen
- **THEN** no `POST /api/adventure/advance` request is sent


<!-- @trace
source: honour-screen
updated: 2026-11-14
code:
  - frontend/src/assets/honour/felt.webp
  - backend/EndlessBattle.Tests/Api/HonourEndpointsTests.cs
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/assets/placeholders/items/head.svg
  - frontend/src/assets/placeholders/items/medal.svg
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/placeholders/items/weapon.svg
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/honour/rack-frame.webp
  - docs/art/README.md
  - frontend/src/game/inventory.ts
  - frontend/src/ui/honour/testing.ts
  - frontend/src/assets/placeholders/items/hand.svg
  - frontend/src/ui/honour/HonourScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - frontend/src/ui/honour/RewardPicture.tsx
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/assets/placeholders/items/key.svg
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/api/companionData.ts
  - frontend/src/assets/placeholders/items/foot.svg
  - frontend/src/assets/honour/tag.webp
  - frontend/src/assets/placeholders/items/consumable.svg
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - docs/art/prompts/demo/AssetsJSpare.md
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/assets/placeholders/items/stone.svg
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/assets/placeholders/items/refine-stone.svg
  - frontend/src/assets/placeholders/items/accessory.svg
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - docs/art/prompts/demo/AssetsJItem.md
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/assets/placeholders/items/body.svg
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/placeholders/items/material.svg
tests:
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/honourContent.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Honour layout follows the stage height

With stage height H and kp = H / 756, the reveal centre SHALL be (390 − 292kp, 277kp + 19); the medal case SHALL be 330 + (H − 624) × 0.282 wide, 0.47 of its width tall, centred, and 20 + (H − 624) × 0.051 above the stage bottom; the rack SHALL start 50 from the top and its height SHALL be the case's top edge minus 112. Values SHALL be rounded to whole pixels. The rack list and the parchment's upper part SHALL scroll inside their areas, and the page SHALL NOT scroll.

#### Scenario: Layout at the two ends

- **WHEN** the stage height is 624 or 780
- **THEN** the layout follows the table below

##### Example: layout by height

| H | Reveal centre | Case | Case bottom gap | Case top | Rack height |
| --- | --- | --- | --- | --- | --- |
| 624 | (149, 248) | 330 × 155 | 20 | 449 | 337 |
| 683 | (126, 269) | 347 × 163 | 23 | 497 | 385 |
| 720 | (112, 283) | 357 × 168 | 25 | 527 | 415 |
| 780 | (89, 305) | 374 × 176 | 28 | 576 | 464 |


<!-- @trace
source: town-new-panorama
updated: 2026-12-10
code:
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/temple/TempleScreen.tsx
  - frontend/src/game/missions.ts
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/game/town.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - frontend/src/assets/companions/barton.webp
  - frontend/src/assets/temple/interior.webp
  - frontend/src/assets/temple/quill.webp
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/game/honour.ts
  - frontend/src/assets/shop/keeper-5.webp
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/title/clerk.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/equipmentActivity.ts
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/forge/smith.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/rebirthData.ts
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/assets/shop/keeper-3.webp
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/shop/keeper-7.webp
  - docs/art/README.md
  - frontend/src/assets/inn/innkeeper.webp
  - frontend/src/assets/temple/priest.webp
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/companions.ts
  - frontend/src/api/client.ts
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/ui/honour/HonourScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/src/assets/temple/stamp.webp
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/assets/shop/keeper-2.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/ui/temple/TempleScreen.css
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/town/panorama-night.webp
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/companions/mira.webp
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/assets/shop/keeper-6.webp
tests:
  - frontend/src/game/missions.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/game/town.test.ts
-->

---
### Requirement: Honour counter

The counter SHALL show Lise with a speech bubble and the medal case with the five medals in content order, each with its owned count. Clicking a medal SHALL send Lise away and lower the rack for that medal. When a contract exists, a note `僱用中` with the contract name SHALL be pinned above the case. Lise's line SHALL follow the clerk lines table in "Lise speaks feedback and errors".

#### Scenario: Counter with medals and a contract

- **WHEN** the player with 14 continent, 6 kingdom, 3 rainforest, 0 royal city and 2 silver medals and a contract named 葛雷 opens the honour screen
- **THEN** the case shows 14, 6, 3, 0, 2, the note reads `僱用中 葛雷`, and Lise says `歡迎來到勳章所！今天想兌換些什麼呢？`

#### Scenario: Counter without medals

- **WHEN** the player owns no medals
- **THEN** Lise says `啊，您還沒有勳章呢……有了再來找我喔！` and the medals can still be clicked


<!-- @trace
source: honour-screen
updated: 2026-11-14
code:
  - frontend/src/assets/honour/felt.webp
  - backend/EndlessBattle.Tests/Api/HonourEndpointsTests.cs
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/assets/placeholders/items/head.svg
  - frontend/src/assets/placeholders/items/medal.svg
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/placeholders/items/weapon.svg
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/honour/rack-frame.webp
  - docs/art/README.md
  - frontend/src/game/inventory.ts
  - frontend/src/ui/honour/testing.ts
  - frontend/src/assets/placeholders/items/hand.svg
  - frontend/src/ui/honour/HonourScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - frontend/src/ui/honour/RewardPicture.tsx
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/assets/placeholders/items/key.svg
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/api/companionData.ts
  - frontend/src/assets/placeholders/items/foot.svg
  - frontend/src/assets/honour/tag.webp
  - frontend/src/assets/placeholders/items/consumable.svg
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - docs/art/prompts/demo/AssetsJSpare.md
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/assets/placeholders/items/stone.svg
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/assets/placeholders/items/refine-stone.svg
  - frontend/src/assets/placeholders/items/accessory.svg
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - docs/art/prompts/demo/AssetsJItem.md
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/assets/placeholders/items/body.svg
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/placeholders/items/material.svg
tests:
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/honourContent.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Display rack

The rack SHALL show a brass plate with the medal's name and a tag for every exchange whose cost includes that medal, so an exchange paid with several medals appears on each of their racks. Tags SHALL be grouped under section plates in the order 傭兵, 武器, 頭部, 身體, 手部, 腳部, 飾品, 鑰匙, 道具, 魔石, 精鍊石, 材料, 勳章, with empty sections hidden, and within a section sorted by the quantity of this medal needed, ascending, then by content order. A tag SHALL show the reward's picture, its name in at most two lines, `×N` when the quantity is above one, and the cost with each medal's picture and quantity, a short quantity in red. A tag whose exchange is not affordable, or a mercenary tag while a contract exists, SHALL be dimmed but still open its sheet.

#### Scenario: Rainforest rack

- **WHEN** the player clicks the rainforest medal
- **THEN** the rack shows 武器 9, 頭部 15, 鑰匙 2, 道具 1 and 材料 1 tags, and the weapons start with 白陽短劍 (8), 偏斜針 (9), 流影套索 (10)

##### Example: silver rack order

| Position | Tag | Silver needed |
| --- | --- | --- |
| 1 | 90000HP回復劑 ×10 | 1 |
| 2 | 大魔石寶箱 | 1 |
| 3 | 魔法捕捉器 ×5 | 2 |
| 4 | 1500SP藥水 ×10 | 2 |
| 12 | 劣質打孔石 ×3 (材料) | 1 |


<!-- @trace
source: honour-screen
updated: 2026-11-14
code:
  - frontend/src/assets/honour/felt.webp
  - backend/EndlessBattle.Tests/Api/HonourEndpointsTests.cs
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/assets/placeholders/items/head.svg
  - frontend/src/assets/placeholders/items/medal.svg
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/placeholders/items/weapon.svg
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/honour/rack-frame.webp
  - docs/art/README.md
  - frontend/src/game/inventory.ts
  - frontend/src/ui/honour/testing.ts
  - frontend/src/assets/placeholders/items/hand.svg
  - frontend/src/ui/honour/HonourScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - frontend/src/ui/honour/RewardPicture.tsx
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/assets/placeholders/items/key.svg
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/api/companionData.ts
  - frontend/src/assets/placeholders/items/foot.svg
  - frontend/src/assets/honour/tag.webp
  - frontend/src/assets/placeholders/items/consumable.svg
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - docs/art/prompts/demo/AssetsJSpare.md
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/assets/placeholders/items/stone.svg
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/assets/placeholders/items/refine-stone.svg
  - frontend/src/assets/placeholders/items/accessory.svg
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - docs/art/prompts/demo/AssetsJItem.md
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/assets/placeholders/items/body.svg
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/placeholders/items/material.svg
tests:
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/honourContent.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Exchange sheet

Clicking a tag SHALL open a parchment sheet with the reward's picture with `×N`, its name, `<category>・綁定` or the category alone, the effect for consumables and keys, the stat bonus, the equipment requirements coloured green when met and red when not (colour only, the exchange is not blocked), `孔 n・精鍊上限 +n` for equipment, and for a mercenary the fights, money, drop and experience percents and death cost. The bottom of the sheet SHALL stay fixed and show, for each medal in the cost, `持有 N／需要 M` with a short N in red, and the red seal `兌換`. The seal SHALL be disabled with `勳章不足` beside it when the exchange is not affordable, and with `僱用中：<name>` for a mercenary while a contract exists. Closing the sheet or clicking another tag SHALL replace or close it.

#### Scenario: Equipment with an unmet requirement

- **WHEN** the player with base strength 300 opens 刺心者 on the continent rack
- **THEN** the sheet shows `武器・綁定`, the requirement `力量 435` in red, `孔 2・精鍊上限 +4`, and `持有 14／需要 9`

#### Scenario: Effects of consumables and keys

- **WHEN** the player opens 90000HP回復劑 or 靜止鑰匙
- **THEN** the effect reads a HP recovery of 90,000 for the potion and entry to 靜止之城 for 24 小時 for the key

##### Example: effect text

| Item kind | Effect |
| --- | --- |
| Supply with supply HP 90000 | 補給欄自動使用：HP 回復 90,000 |
| Key to 靜止之城 for 86400 seconds | 開啟「靜止之城」24 小時 |
| Elixir attack ×1.05 for 7200 seconds | 物理傷害 ×1.05，2 小時 |
| Capture with amount 5 | 捕捉寵物用（捕捉力 5） |
| Stone box with amount 1 | 打開隨機獲得魔石 ×1 |
| Refine box with amount 1 | 打開隨機獲得精鍊石 ×1 |
| Pet egg | 孵出一隻隨機寵物 |


<!-- @trace
source: combat-formula-revamp
updated: 2026-12-08
code:
  - frontend/src/ui/bag/BagScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Support/Damage.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/TestContent/inn.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/game/character.ts
  - admin/src/api/schema.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/items/testData.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/game/buffs.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/format.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/content/mercenaries.json
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/shop/PictureHoles.tsx
  - backend/EndlessBattle.Infrastructure/Content/AbbreviatedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - frontend/src/ui/theme.css
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Domain/Battle/WogDamage.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/EscapeRulesTests.cs
  - backend/content/items.json
  - admin/src/content/items/ItemVo.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/game/battleEvents.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/inn.json
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogDamageTests.cs
  - frontend/src/ui/shop/ShopInterior.css
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - frontend/src/ui/adventure/AdventureSettings.css
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/jobs/JobVo.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/EscapeRules.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - backend/EndlessBattle.Tests/TestContent/mercenaries.json
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Application/Admin/Content/RatingChecks.cs
  - frontend/src/game/bag.ts
tests:
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/characterData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/shop.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/test/apiDto.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - tools/content-sheet/src/workbook.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/inn/InnScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/api/lodgingData.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/api/forgeData.test.ts
-->

---
### Requirement: Exchanging from the sheet

Pressing an enabled seal SHALL send the exchange with the shared waiting ink dots (see the `action-feedback` capability): the stage blocks every click at once, so the close button, the tags and the medal case do not respond, and the ink dots appear when the answer takes longer than 0.45 seconds. The seal SHALL keep its look while waiting and SHALL NOT look pressed or blink. After the waiting layer is removed: on success the sheet SHALL stay open on the same exchange and the whole screen SHALL use the returned listing, so owned counts, dimming and the seal's state are recalculated, and the character SHALL be reloaded; on failure the screen SHALL reload the honour listing and keep the sheet open.

#### Scenario: Exchanging twice in a row

- **WHEN** the player with 2 silver medals exchanges 90000HP回復劑 ×10 and the sheet stays open
- **THEN** the sheet shows `持有 1／需要 1`, the seal is still enabled, and a second exchange leaves `持有 0／需要 1` with the seal disabled

#### Scenario: Slow exchange shows the waiting ink dots

- **WHEN** the player presses `兌換` and the exchange has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, the seal is not drawn pressed, and Lise's line appears only after the answer arrives and the ink dots are removed


<!-- @trace
source: screen-consistency
updated: 2026-12-04
code:
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/companions/PenButton.tsx
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/feedback/Popup.css
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/feedback/LoadingStatus.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/ui/feedback/LoadingStatus.css
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/feedback/reloadCharacter.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/game/companions.ts
  - frontend/src/ui/feedback/HiddenAlert.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/inventory.ts
  - frontend/src/game/forgeResults.ts
  - frontend/src/game/inn.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/ui/missions/MissionBoard.tsx
  - frontend/src/game/errorText.ts
  - frontend/src/ui/feedback/useActionFeedback.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/companions/KeeperSay.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/inventory.test.ts
-->

---
### Requirement: Lise speaks feedback and errors

Feedback and errors SHALL be spoken by Lise and SHALL NOT appear as system messages or toasts. At the counter she SHALL speak in the bubble; while the rack is down she SHALL speak inside the sheet above the seal row with her round portrait and one line, the frame reddish for failures. A line inside the sheet SHALL clear on the next action (another tag, closing the sheet, another exchange). Returning to the counter after at least one exchange SHALL make her say the thanks line; returning without one SHALL make her say the browsing line.

#### Scenario: Bag full names the category

- **WHEN** an exchange of 破山斧 is refused with `BAG_FULL`
- **THEN** Lise says `哎呀，武器的格子已經滿了……` in the sheet with the failure colour

##### Example: clerk lines

| Event | Failure | Lise says |
| --- | --- | --- |
| counter with any medal | no | 歡迎來到勳章所！今天想兌換些什麼呢？ |
| counter with no medals | no | 啊，您還沒有勳章呢……有了再來找我喔！ |
| back to the counter without exchanging | no | 慢慢挑沒關係，陳列板不會跑掉的～ |
| back to the counter after exchanging | no | 兌換好了！祝您冒險一路順風。 |
| loading | no | 歡迎來到勳章所！我翻一下您的帳冊喔…… |
| item exchanged | no | 換好了！已經幫您放進背包囉。 |
| mercenary exchanged | no | C級傭兵的契約簽好囉，祝您順利！ |
| `BAG_FULL` for 90000HP回復劑 | yes | 哎呀，道具的格子已經滿了…… |
| `MERCENARY_HIRED` | yes | 您已經有一位傭兵了，一次只能一位喔。 |
| `MEDALS_MISSING` | yes | 勳章好像還差一點呢…… |
| any other reason or a network failure | yes | 咦，剛剛沒送出去……再試一次吧？ |


<!-- @trace
source: load-failure-popup
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: Honour loading and load failure

While the honour listing is loading, Lise SHALL say the loading line, the medal counts SHALL keep their place without numbers, and the medals SHALL NOT respond. When loading fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); while it is shown Lise's speech bubble SHALL be hidden, and pressing `再試一次` SHALL load the listing again, with Lise saying the loading line until the load answers.

#### Scenario: Retry after a load failure

- **WHEN** the honour listing fails to load and the player presses `再試一次` after the server recovers
- **THEN** the popup is gone, the medal counts appear and Lise greets the player


<!-- @trace
source: load-failure-popup
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: Reward pictures

A tag and a sheet SHALL show the item's content image `items/<item id>`; when the item has no content image or it fails to load, they SHALL show the line placeholder for the item's category (one of the twelve item categories). A mercenary reward SHALL show the plumed helmet picture. Medals SHALL use their item content images.

#### Scenario: Item without a content image

- **WHEN** the rack shows 巨石槌, which has no content image
- **THEN** its tag shows the weapon placeholder rather than the generic item placeholder

##### Example: pictures by reward

| Reward | Content image in the manifest | Picture shown |
| --- | --- | --- |
| 巨石槌 (Weapon) | no | weapon placeholder |
| 靜止鑰匙 (Key) | no | key placeholder |
| 劣質打孔石 (Material) | no | material placeholder |
| C級傭兵 | — | plumed helmet |
| 大陸勳章 in the cost | `items/item-1304` | the medal image |

<!-- @trace
source: honour-screen
updated: 2026-11-14
code:
  - frontend/src/assets/honour/felt.webp
  - backend/EndlessBattle.Tests/Api/HonourEndpointsTests.cs
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/assets/placeholders/items/head.svg
  - frontend/src/assets/placeholders/items/medal.svg
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/placeholders/items/weapon.svg
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/honour/rack-frame.webp
  - docs/art/README.md
  - frontend/src/game/inventory.ts
  - frontend/src/ui/honour/testing.ts
  - frontend/src/assets/placeholders/items/hand.svg
  - frontend/src/ui/honour/HonourScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - frontend/src/ui/honour/RewardPicture.tsx
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/assets/placeholders/items/key.svg
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/api/companionData.ts
  - frontend/src/assets/placeholders/items/foot.svg
  - frontend/src/assets/honour/tag.webp
  - frontend/src/assets/placeholders/items/consumable.svg
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - docs/art/prompts/demo/AssetsJSpare.md
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/assets/placeholders/items/stone.svg
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/assets/placeholders/items/refine-stone.svg
  - frontend/src/assets/placeholders/items/accessory.svg
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - docs/art/prompts/demo/AssetsJItem.md
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/assets/placeholders/items/body.svg
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/placeholders/items/material.svg
tests:
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/honourContent.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/test/fixtures.ts
-->