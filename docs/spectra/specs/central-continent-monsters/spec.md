# central-continent-monsters Specification

## Purpose

The redesigned monsters of the four places of the central continent (中央平原, 黑暗沼澤, 王者之路, 水晶之間): which monsters exist, their level 1 values, where and at which levels they are met, their skills, drops and images. It exists so that these places have monsters designed for the level-based rules instead of the values converted from the original game.

## Requirements

### Requirement: The central continent has 43 redesigned monsters

The official content SHALL hold the 43 monsters `monster-1001` to `monster-1043` with the names and elements of the table below, and none of them SHALL have a `missionId` or be an NPC. The encounter rows of places 1, 3, 7 and 13 SHALL name only these 43 monsters, and no other place SHALL have an encounter row for any of them. The 84 ordinary monsters that these places had before SHALL NOT be in the official content: no monster record, no encounter row, no monster skill row and no other record SHALL refer to them. The mission monsters and NPCs of these places SHALL NOT be in the official content either (capability `magic-kingdom-monsters`, 「The official content has no mission」).

#### Scenario: Roster

- **WHEN** the official content is loaded
- **THEN** the monsters below exist with these names and elements, and every ordinary monster with an encounter row in place 1, 3, 7 or 13 is one of them

##### Example: the 43 monsters

| Id | Name | Element | Place |
| --- | --- | --- | --- |
| `monster-1001` | 香茅史萊姆 | 0 (none) | 1 中央平原 |
| `monster-1002` | 草帽菇 | 4 (wood) | 1 中央平原 |
| `monster-1003` | 綠風蜂 | 5 (wind) | 1 中央平原 |
| `monster-1004` | 草原飛兔 | 5 (wind) | 1 中央平原 |
| `monster-1005` | 草地哥布林 | 1 (earth) | 1 中央平原 |
| `monster-1006` | 泥蟾 | 2 (water) | 1 中央平原 |
| `monster-1007` | 白沙蟹 | 2 (water) | 1 中央平原 |
| `monster-1008` | 淺灣水妖 | 2 (water) | 1 中央平原 |
| `monster-1009` | 洞穴棕熊 | 1 (earth) | 1 中央平原 |
| `monster-1010` | 眠洞幽影 | 0 (none) | 1 中央平原 |
| `monster-1011` | 謎語貓 | 0 (none) | 1 中央平原 |
| `monster-1012` | 沼地毒蝠 | 6 (poison) | 3 黑暗沼澤 |
| `monster-1013` | 泥沼蛇女 | 2 (water) | 3 黑暗沼澤 |
| `monster-1014` | 腐藤南瓜 | 4 (wood) | 3 黑暗沼澤 |
| `monster-1015` | 沼原餓狼 | 1 (earth) | 3 黑暗沼澤 |
| `monster-1016` | 腐葉甲蟲 | 6 (poison) | 3 黑暗沼澤 |
| `monster-1017` | 祭壇火靈 | 3 (fire) | 3 黑暗沼澤 |
| `monster-1018` | 祭火巫徒 | 3 (fire) | 3 黑暗沼澤 |
| `monster-1019` | 沼霧精 | 5 (wind) | 3 黑暗沼澤 |
| `monster-1020` | 墳場鏡妖 | 0 (none) | 3 黑暗沼澤 |
| `monster-1021` | 鏽釜骷髏兵 | 1 (earth) | 3 黑暗沼澤 |
| `monster-1022` | 盜墓者 | 0 (none) | 3 黑暗沼澤 |
| `monster-1023` | 見習劍士 | 0 (none) | 7 王者之路 |
| `monster-1024` | 石道衛兵 | 1 (earth) | 7 王者之路 |
| `monster-1025` | 幼火蜥 | 3 (fire) | 7 王者之路 |
| `monster-1026` | 棧橋遊魂 | 5 (wind) | 7 王者之路 |
| `monster-1027` | 落魄貴族亡靈 | 6 (poison) | 7 王者之路 |
| `monster-1028` | 塔底石像 | 1 (earth) | 7 王者之路 |
| `monster-1029` | 高塔刺客 | 5 (wind) | 7 王者之路 |
| `monster-1030` | 塔樓鬥士 | 3 (fire) | 7 王者之路 |
| `monster-1031` | 熔岩蟲 | 3 (fire) | 7 王者之路 |
| `monster-1032` | 灰翼墮者 | 5 (wind) | 7 王者之路 |
| `monster-1033` | 熔岩幼龍 | 3 (fire) | 7 王者之路 |
| `monster-1034` | 幻影兵 | 0 (none) | 13 水晶之間 |
| `monster-1035` | 晶霜石人 | 2 (water) | 13 水晶之間 |
| `monster-1036` | 步道幽靈 | 5 (wind) | 13 水晶之間 |
| `monster-1037` | 鏡面妖 | 0 (none) | 13 水晶之間 |
| `monster-1038` | 水池晶精 | 2 (water) | 13 水晶之間 |
| `monster-1039` | 藍晶魔石 | 2 (water) | 13 水晶之間 |
| `monster-1040` | 晶甲騎士 | 1 (earth) | 13 水晶之間 |
| `monster-1041` | 礦脈晶蟲 | 6 (poison) | 13 水晶之間 |
| `monster-1042` | 晶核人偶 | 0 (none) | 13 水晶之間 |
| `monster-1043` | 水晶王 | 1 (earth) | 13 水晶之間 |

#### Scenario: The old ordinary monsters are gone

- **WHEN** the official content is loaded
- **THEN** none of the 84 monsters below exists, and no encounter row, monster skill row, mission, drop or daily pool names any of them

##### Example: removed ordinary monsters

The numbers are the `monster-<n>` ids: 1, 2, 3, 4, 5, 6, 9, 11, 14, 15, 16, 17, 22, 23, 24, 25, 26, 27, 30, 31, 47, 48, 49, 50, 51, 60, 61, 62, 79, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 102, 103, 105, 111, 112, 128, 138, 139, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 219, 226, 254, 267, 286, 291, 339, 400, 401, 403, 404, 406, 408.

---
### Requirement: Level 1 values of the central continent monsters

Each of the 43 monsters SHALL have the level 1 values of the table below. A column marked "—" SHALL NOT be written in the monster record, so that value is derived from the monster's stats by the default weights. `stability` and `armorPenetration` SHALL NOT be written for any of them. A monster whose physical damage is at least its magic damage attacks physically, and the others attack mostly with magic, by the existing rule; the table relies on that rule and adds no field.

#### Scenario: Level 1 values

- **WHEN** the official content is loaded
- **THEN** every one of the 43 monster records has exactly the values of its row

##### Example: values

HP = `healthPoints`, SP = `manaPoints`, PD = `physicalDamage`, MD = `magicDamage`, PA = `physicalArmor`, MA = `magicArmor`, STR/INT/AGI/SPI = `strength`/`intelligence`/`agility`/`spirit`, EVA = `evasion`, PCRIT = `physicalCritical`, Rate = `encounterRate`, EXP = `experience`.

| Id | Name | HP | SP | PD | MD | PA | MA | STR | INT | AGI | SPI | EVA | PCRIT | Rate | EXP | Money |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `monster-1001` | 香茅史萊姆 | 26 | 20 | 8 | 4 | 2 | 2 | 8 | 6 | 6 | 8 | — | — | 0 | 14 | 3 |
| `monster-1002` | 草帽菇 | 48 | 20 | 8 | 4 | 4 | 4 | 10 | 8 | 7 | 10 | — | — | 0 | 21 | 5 |
| `monster-1003` | 綠風蜂 | 19 | 20 | 11 | 6 | 2 | 2 | 7 | 7 | 13 | 8 | 22 | — | 0 | 21 | 5 |
| `monster-1004` | 草原飛兔 | 29 | 20 | 11 | 6 | 3 | 3 | 9 | 8 | 17 | 9 | 13 | 10 | 0 | 23 | 5 |
| `monster-1005` | 草地哥布林 | 34 | 20 | 15 | 8 | 4 | 3 | 11 | 7 | 10 | 8 | — | — | 0 | 25 | 6 |
| `monster-1006` | 泥蟾 | 51 | 40 | 6 | 11 | 4 | 5 | 10 | 10 | 6 | 11 | — | — | 0 | 26 | 6 |
| `monster-1007` | 白沙蟹 | 34 | 20 | 12 | 6 | 12 | 2 | 12 | 6 | 8 | 7 | — | — | 0 | 26 | 6 |
| `monster-1008` | 淺灣水妖 | 24 | 20 | 8 | 16 | 3 | 5 | 7 | 13 | 10 | 11 | — | — | 0 | 26 | 6 |
| `monster-1009` | 洞穴棕熊 | 58 | 20 | 17 | 9 | 5 | 3 | 15 | 6 | 6 | 9 | — | — | 0 | 37 | 8 |
| `monster-1010` | 眠洞幽影 | 24 | 20 | 7 | 13 | 12 | 2 | 10 | 12 | 10 | 8 | — | — | 0 | 28 | 6 |
| `monster-1011` | 謎語貓 | 41 | 50 | 4 | 7 | 4 | 4 | 10 | 12 | 15 | 12 | 35 | — | 85 | 92 | 20 |
| `monster-1012` | 沼地毒蝠 | 38 | 50 | 14 | 7 | 4 | 4 | 11 | 10 | 21 | 11 | — | — | 0 | 43 | 11 |
| `monster-1013` | 泥沼蛇女 | 52 | 50 | 10 | 19 | 4 | 6 | 11 | 18 | 14 | 15 | — | — | 0 | 47 | 12 |
| `monster-1014` | 腐藤南瓜 | 93 | 50 | 10 | 5 | 6 | 6 | 15 | 11 | 8 | 20 | — | — | 0 | 47 | 12 |
| `monster-1015` | 沼原餓狼 | 52 | 30 | 16 | 8 | 4 | 4 | 14 | 8 | 20 | 11 | — | 31 | 0 | 49 | 13 |
| `monster-1016` | 腐葉甲蟲 | 58 | 30 | 14 | 7 | 15 | 4 | 18 | 8 | 10 | 13 | — | — | 0 | 47 | 12 |
| `monster-1017` | 祭壇火靈 | 35 | 30 | 12 | 24 | 3 | 6 | 10 | 21 | 15 | 14 | — | — | 0 | 49 | 13 |
| `monster-1018` | 祭火巫徒 | 58 | 50 | 8 | 15 | 5 | 6 | 13 | 17 | 14 | 15 | — | — | 0 | 49 | 13 |
| `monster-1019` | 沼霧精 | 46 | 30 | 8 | 15 | 4 | 6 | 11 | 15 | 18 | 15 | 31 | — | 0 | 49 | 13 |
| `monster-1020` | 墳場鏡妖 | 58 | 30 | 8 | 15 | 2 | 18 | 10 | 17 | 13 | 21 | — | — | 0 | 49 | 13 |
| `monster-1021` | 鏽釜骷髏兵 | 70 | 30 | 16 | 8 | 15 | 4 | 18 | 7 | 8 | 11 | — | — | 0 | 52 | 13 |
| `monster-1022` | 盜墓者 | 93 | 60 | 18 | 9 | 6 | 5 | 15 | 13 | 28 | 14 | 21 | 36 | 85 | 172 | 44 |
| `monster-1023` | 見習劍士 | 65 | 60 | 19 | 10 | 9 | 5 | 16 | 13 | 16 | 14 | — | — | 0 | 64 | 21 |
| `monster-1024` | 石道衛兵 | 72 | 40 | 17 | 9 | 21 | 5 | 21 | 10 | 11 | 14 | — | — | 0 | 67 | 22 |
| `monster-1025` | 幼火蜥 | 59 | 40 | 28 | 14 | 3 | 4 | 16 | 11 | 18 | 13 | — | — | 0 | 67 | 22 |
| `monster-1026` | 棧橋遊魂 | 42 | 40 | 11 | 21 | 6 | 7 | 11 | 18 | 21 | 18 | 35 | — | 0 | 67 | 22 |
| `monster-1027` | 落魄貴族亡靈 | 62 | 60 | 12 | 24 | 7 | 8 | 13 | 21 | 14 | 19 | — | — | 0 | 70 | 23 |
| `monster-1028` | 塔底石像 | 124 | 40 | 12 | 6 | 18 | 12 | 24 | 8 | 8 | 19 | — | — | 0 | 79 | 26 |
| `monster-1029` | 高塔刺客 | 42 | 40 | 22 | 11 | 6 | 5 | 14 | 11 | 24 | 13 | — | 42 | 0 | 70 | 23 |
| `monster-1030` | 塔樓鬥士 | 72 | 40 | 26 | 13 | 9 | 5 | 32 | 10 | 16 | 13 | — | — | 0 | 76 | 25 |
| `monster-1031` | 熔岩蟲 | 104 | 60 | 9 | 17 | 9 | 7 | 19 | 16 | 10 | 18 | — | — | 0 | 73 | 24 |
| `monster-1032` | 灰翼墮者 | 85 | 40 | 12 | 23 | 11 | 9 | 19 | 21 | 19 | 19 | — | — | 0 | 98 | 32 |
| `monster-1033` | 熔岩幼龍 | 150 | 90 | 13 | 26 | 12 | 10 | 22 | 22 | 14 | 21 | — | — | 85 | 305 | 100 |
| `monster-1034` | 幻影兵 | 48 | 50 | 20 | 10 | 5 | 8 | 13 | 13 | 21 | 16 | 35 | — | 0 | 78 | 32 |
| `monster-1035` | 晶霜石人 | 111 | 50 | 17 | 9 | 18 | 10 | 22 | 10 | 10 | 18 | — | — | 0 | 85 | 35 |
| `monster-1036` | 步道幽靈 | 59 | 50 | 11 | 21 | 21 | 3 | 14 | 19 | 18 | 14 | — | — | 0 | 78 | 32 |
| `monster-1037` | 鏡面妖 | 74 | 50 | 10 | 20 | 5 | 24 | 13 | 19 | 16 | 22 | — | — | 0 | 85 | 35 |
| `monster-1038` | 水池晶精 | 74 | 70 | 10 | 19 | 6 | 10 | 14 | 18 | 16 | 19 | — | — | 0 | 81 | 33 |
| `monster-1039` | 藍晶魔石 | 67 | 50 | 15 | 29 | 7 | 11 | 13 | 38 | 6 | 19 | — | — | 0 | 96 | 39 |
| `monster-1040` | 晶甲騎士 | 96 | 50 | 24 | 12 | 13 | 11 | 21 | 11 | 14 | 18 | — | — | 0 | 104 | 42 |
| `monster-1041` | 礦脈晶蟲 | 74 | 70 | 18 | 9 | 18 | 7 | 19 | 10 | 13 | 14 | — | — | 0 | 85 | 35 |
| `monster-1042` | 晶核人偶 | 81 | 50 | 11 | 22 | 7 | 11 | 16 | 19 | 14 | 42 | — | — | 0 | 93 | 38 |
| `monster-1043` | 水晶王 | 192 | 100 | 13 | 25 | 14 | 16 | 24 | 24 | 18 | 26 | — | — | 85 | 444 | 180 |

#### Scenario: Values grow with the level

- **GIVEN** `monster-1009` 洞穴棕熊 with 58 HP and 37 experience at level 1
- **WHEN** it is met at level 5
- **THEN** its HP and experience are the level 1 values multiplied by 1.05 to the power of 4 by the existing level rule, with no rule specific to these monsters


<!-- @trace
source: central-continent-monsters
updated: 2026-12-23
code:
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - backend/content/monster-skills.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/assets/placeholders/job-icons.svg
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/assets/adventure/star-lock.webp
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - docs/art/prompts/demo/MonsterCodexTrial.md
  - backend/EndlessBattle.Tests/Content/CentralContinentOldDrops.json
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - admin/src/content/skills/skillLabels.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/companions.ts
  - admin/src/content/shared/elements.ts
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - frontend/src/api/schema.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - admin/src/content/shared/drops.ts
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/balance-baseline/report.json
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - tools/assets/src/missing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - admin/src/report/compare.ts
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/encounters/testData.ts
  - admin/src/content/world/PlaceListPage.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/content/job-skills.json
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - docs/art/prompts/demo/JobIcons.md
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - frontend/src/game/world.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/worldData.ts
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/ui/create/CreateScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - tools/assets/src/preview.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/game/pets.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - docs/art/README.md
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/useAdventureLoop.ts
  - README.md
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - docs/art/prompts/demo/MonsterRest.md
  - frontend/src/ui/town/TownScreen.tsx
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
tests:
  - frontend/src/api/skillData.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/inventory.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - tools/assets/src/missing.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - admin/src/report/compare.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/jobBonus.test.ts
-->

---
### Requirement: Encounter rows and recommended levels of the central continent

Sub-place k (1 to 4) of a central continent place SHALL use the level range from r + k − 1 to r + k, where r is 1 for place 1, 6 for place 3, 11 for place 7 and 16 for place 13. `encounters.json` SHALL hold exactly the 62 rows of the table below for the 43 monsters, each with the range of its sub-place. The `recommended` levels in `world.json` SHALL be 1 to 5 for place 1, 6 to 10 for place 3, 11 to 15 for place 7 and 16 to 20 for place 13. The names and order of the sub-places and every other place SHALL stay as they are.

#### Scenario: Rows by sub-place

- **WHEN** the official content is loaded
- **THEN** the encounter rows of the 43 monsters are exactly the rows below

##### Example: the 62 rows

| Place | Sub-place | Levels | Monsters |
| --- | --- | --- | --- |
| 1 中央平原 | 1 香茅綠地 | 1–2 | `monster-1001` 香茅史萊姆, `monster-1002` 草帽菇, `monster-1003` 綠風蜂, `monster-1004` 草原飛兔 |
| 1 中央平原 | 2 綠風草地 | 2–3 | `monster-1002` 草帽菇, `monster-1003` 綠風蜂, `monster-1005` 草地哥布林, `monster-1006` 泥蟾 |
| 1 中央平原 | 3 白沙海灣 | 3–4 | `monster-1005` 草地哥布林, `monster-1007` 白沙蟹, `monster-1008` 淺灣水妖, `monster-1011` 謎語貓 |
| 1 中央平原 | 4 眠獸洞穴 | 4–5 | `monster-1004` 草原飛兔, `monster-1006` 泥蟾, `monster-1009` 洞穴棕熊, `monster-1010` 眠洞幽影, `monster-1011` 謎語貓 |
| 3 黑暗沼澤 | 1 巨大沼澤 | 6–7 | `monster-1012` 沼地毒蝠, `monster-1013` 泥沼蛇女, `monster-1014` 腐藤南瓜 |
| 3 黑暗沼澤 | 2 腐植草原 | 7–8 | `monster-1013` 泥沼蛇女, `monster-1014` 腐藤南瓜, `monster-1015` 沼原餓狼, `monster-1016` 腐葉甲蟲, `monster-1022` 盜墓者 |
| 3 黑暗沼澤 | 3 狂火祭壇 | 8–9 | `monster-1017` 祭壇火靈, `monster-1018` 祭火巫徒, `monster-1019` 沼霧精 |
| 3 黑暗沼澤 | 4 狩者墳場 | 9–10 | `monster-1015` 沼原餓狼, `monster-1019` 沼霧精, `monster-1020` 墳場鏡妖, `monster-1021` 鏽釜骷髏兵, `monster-1022` 盜墓者 |
| 7 王者之路 | 1 試煉之道 | 11–12 | `monster-1023` 見習劍士, `monster-1024` 石道衛兵, `monster-1025` 幼火蜥 |
| 7 王者之路 | 2 邪靈棧橋 | 12–13 | `monster-1023` 見習劍士, `monster-1026` 棧橋遊魂, `monster-1027` 落魄貴族亡靈 |
| 7 王者之路 | 3 中央高塔 | 13–14 | `monster-1028` 塔底石像, `monster-1029` 高塔刺客, `monster-1030` 塔樓鬥士 |
| 7 王者之路 | 4 熔岩斷層 | 14–15 | `monster-1025` 幼火蜥, `monster-1031` 熔岩蟲, `monster-1032` 灰翼墮者, `monster-1033` 熔岩幼龍 |
| 13 水晶之間 | 1 幻像步道 | 16–17 | `monster-1034` 幻影兵, `monster-1035` 晶霜石人, `monster-1036` 步道幽靈, `monster-1037` 鏡面妖 |
| 13 水晶之間 | 2 晶花水池 | 17–18 | `monster-1035` 晶霜石人, `monster-1038` 水池晶精, `monster-1039` 藍晶魔石, `monster-1040` 晶甲騎士 |
| 13 水晶之間 | 3 結晶礦脈 | 18–19 | `monster-1034` 幻影兵, `monster-1038` 水池晶精, `monster-1040` 晶甲騎士, `monster-1041` 礦脈晶蟲 |
| 13 水晶之間 | 4 水晶王座 | 19–20 | `monster-1037` 鏡面妖, `monster-1039` 藍晶魔石, `monster-1042` 晶核人偶, `monster-1043` 水晶王 |

#### Scenario: Recommended levels

- **WHEN** the world is requested with the official content
- **THEN** 中央平原 is recommended for levels 1 to 5, 黑暗沼澤 for 6 to 10, 王者之路 for 11 to 15 and 水晶之間 for 16 to 20

#### Scenario: A monster in two sub-places is stronger in the later one

- **GIVEN** `monster-1002` 草帽菇 with rows in sub-places 1 and 2 of place 1
- **WHEN** the encounter rows are read
- **THEN** its row in sub-place 1 has levels 1 to 2 and its row in sub-place 2 has levels 2 to 3


<!-- @trace
source: central-continent-monsters
updated: 2026-12-23
code:
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - backend/content/monster-skills.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/assets/placeholders/job-icons.svg
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/assets/adventure/star-lock.webp
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - docs/art/prompts/demo/MonsterCodexTrial.md
  - backend/EndlessBattle.Tests/Content/CentralContinentOldDrops.json
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - admin/src/content/skills/skillLabels.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/companions.ts
  - admin/src/content/shared/elements.ts
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - frontend/src/api/schema.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - admin/src/content/shared/drops.ts
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/balance-baseline/report.json
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - tools/assets/src/missing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - admin/src/report/compare.ts
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/encounters/testData.ts
  - admin/src/content/world/PlaceListPage.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/content/job-skills.json
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - docs/art/prompts/demo/JobIcons.md
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - frontend/src/game/world.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/worldData.ts
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/ui/create/CreateScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - tools/assets/src/preview.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/game/pets.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - docs/art/README.md
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/useAdventureLoop.ts
  - README.md
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - docs/art/prompts/demo/MonsterRest.md
  - frontend/src/ui/town/TownScreen.tsx
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
tests:
  - frontend/src/api/skillData.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/inventory.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - tools/assets/src/missing.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - admin/src/report/compare.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/jobBonus.test.ts
-->

---
### Requirement: Monster-only skills of the central continent

The official content SHALL hold the 11 skills `skill-1001` to `skill-1011` of the tables below. Each SHALL be an active skill with timing `BeforeAttack`, 3 levels, 0 money at every level, a `Chance` 100 condition and a `SkillPoints` cost, and no job SHALL teach any of them. The attack skills SHALL have role `Attack` and one strike entry; the others SHALL have role `Support` and no strike entry. They SHALL be built only from effect, condition and strike kinds that exist before this change. Each SHALL have the description of the table, and they SHALL count as kept custom content, not as imported skills.

#### Scenario: Attack skills

- **WHEN** the official content is loaded
- **THEN** the attack skills have the strikes, costs and cooldowns below

##### Example: attack skills by level

"DoT" is a `DamageOverTime` effect applied on hit for 3 rounds, scaled by the caster's stat named in the row at the ratio of the level.

| Skill | Name | Strike source and type | Hits | Percent Lv1/2/3 | On hit | SP cost | Cooldown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `skill-1001` | 毒牙 | `PhysicalDamage`, Physical | 1 | 100 / 100 / 100 | DoT by `PhysicalDamage`, ratio 0.20 / 0.25 / 0.30 | 6 | 4 |
| `skill-1002` | 毒沫 | `MagicDamage`, Magic | 1 | 100 / 100 / 100 | DoT by `MagicDamage`, ratio 0.20 / 0.25 / 0.30 | 6 | 4 |
| `skill-1006` | 雙連斬 | `PhysicalDamage`, Physical | 2 | 65 / 70 / 75 | — | 8 | 4 |
| `skill-1008` | 灼熱黏液 | `MagicDamage`, Magic | 1 | 100 / 100 / 100 | DoT by `MagicDamage`, ratio 0.20 / 0.25 / 0.30 | 8 | 4 |
| `skill-1009` | 熔岩吐息 | `MagicDamage`, Magic | 1 | 160 / 175 / 190 | — | 15 | 5 |
| `skill-1011` | 晶刺 | `MagicDamage`, Magic | 2 | 80 / 85 / 90 | — | 15 | 4 |

#### Scenario: Support skills

- **WHEN** the official content is loaded
- **THEN** the support skills have the conditions, effects, costs and cooldowns below

##### Example: support skills by level

| Skill | Name | Extra condition | Effect Lv1/2/3 | SP cost | Cooldown |
| --- | --- | --- | --- | --- | --- |
| `skill-1003` | 迷霧低語 | — | `StatChange` on the opponent: `HitRating` −20 / −25 / −30 percent for 3 rounds | 8 | 6 |
| `skill-1004` | 腐藤再生 | `HitPointsBelow` 80 | `RestoreOverTime` of `HitPoints` scaled by `Spirit` at ratio 0.4 / 0.5 / 0.6 for 3 rounds | 5 | 5 |
| `skill-1005` | 祭火之舞 | — | `StatChange` on the caster: `MagicDamage` +20 / +25 / +30 percent for 3 rounds | 10 | 6 |
| `skill-1007` | 怨嘆 | — | `StatChange` on the opponent: `PhysicalDamage` and `MagicDamage` each −15 / −20 / −25 percent for 3 rounds | 10 | 6 |
| `skill-1010` | 晶泉癒合 | `HitPointsBelow` 60 | `Restore` of `HitPoints` by 15 / 18 / 21 percent of the maximum | 12 | 5 |

#### Scenario: Descriptions

- **WHEN** the official content is loaded
- **THEN** each skill has the description below

##### Example: descriptions

| Skill | Description |
| --- | --- |
| `skill-1001` | 帶毒的一咬，毒會在體內留上一陣子。 |
| `skill-1002` | 吐出一口毒沫，沾上的地方隱隱作痛。 |
| `skill-1003` | 霧裡傳來低語，讓人分不清方向。 |
| `skill-1004` | 斷掉的藤蔓又慢慢長了回來。 |
| `skill-1005` | 繞著祭火起舞，火勢越燒越旺。 |
| `skill-1006` | 照著教本揮出的連續兩劍。 |
| `skill-1007` | 一聲長嘆，讓人提不起勁。 |
| `skill-1008` | 滾燙的黏液黏在身上，持續灼燒。 |
| `skill-1009` | 深吸一口氣，吐出熔岩般的火焰。 |
| `skill-1010` | 泉水流過裂痕，晶體重新癒合。 |
| `skill-1011` | 地面竄出兩道尖銳的晶柱。 |

#### Scenario: No job teaches them

- **WHEN** the job list is requested with the official content
- **THEN** no job lists any of `skill-1001` to `skill-1011`


<!-- @trace
source: central-continent-monsters
updated: 2026-12-23
code:
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - backend/content/monster-skills.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/assets/placeholders/job-icons.svg
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/assets/adventure/star-lock.webp
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - docs/art/prompts/demo/MonsterCodexTrial.md
  - backend/EndlessBattle.Tests/Content/CentralContinentOldDrops.json
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - admin/src/content/skills/skillLabels.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/companions.ts
  - admin/src/content/shared/elements.ts
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - frontend/src/api/schema.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - admin/src/content/shared/drops.ts
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/balance-baseline/report.json
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - tools/assets/src/missing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - admin/src/report/compare.ts
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/encounters/testData.ts
  - admin/src/content/world/PlaceListPage.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/content/job-skills.json
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - docs/art/prompts/demo/JobIcons.md
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - frontend/src/game/world.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/worldData.ts
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/ui/create/CreateScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - tools/assets/src/preview.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/game/pets.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - docs/art/README.md
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/useAdventureLoop.ts
  - README.md
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - docs/art/prompts/demo/MonsterRest.md
  - frontend/src/ui/town/TownScreen.tsx
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
tests:
  - frontend/src/api/skillData.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/inventory.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - tools/assets/src/missing.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - admin/src/report/compare.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/jobBonus.test.ts
-->

---
### Requirement: Skills of the central continent monsters

`monster-skills.json` SHALL hold exactly the 12 rows of the table below for the 43 monsters, each at level 1, and the other 31 monsters SHALL have no skill. The level a monster uses SHALL follow the existing rule (the row's level plus one for every 10 monster levels above 1, capped at the skill's levels), and the row's rate SHALL replace the skill's `Chance` condition as before.

#### Scenario: Skill rows

- **WHEN** the official content is loaded
- **THEN** the monster skill rows of the 43 monsters are exactly the rows below

##### Example: the 12 rows

| Monster | Skill | Level | Rate |
| --- | --- | --- | --- |
| `monster-1006` 泥蟾 | `skill-1002` 毒沫 | 1 | 15 |
| `monster-1012` 沼地毒蝠 | `skill-1001` 毒牙 | 1 | 35 |
| `monster-1013` 泥沼蛇女 | `skill-1003` 迷霧低語 | 1 | 35 |
| `monster-1014` 腐藤南瓜 | `skill-1004` 腐藤再生 | 1 | 50 |
| `monster-1018` 祭火巫徒 | `skill-1005` 祭火之舞 | 1 | 40 |
| `monster-1023` 見習劍士 | `skill-1006` 雙連斬 | 1 | 35 |
| `monster-1027` 落魄貴族亡靈 | `skill-1007` 怨嘆 | 1 | 40 |
| `monster-1031` 熔岩蟲 | `skill-1008` 灼熱黏液 | 1 | 30 |
| `monster-1033` 熔岩幼龍 | `skill-1009` 熔岩吐息 | 1 | 30 |
| `monster-1038` 水池晶精 | `skill-1010` 晶泉癒合 | 1 | 60 |
| `monster-1041` 礦脈晶蟲 | `skill-1001` 毒牙 | 1 | 30 |
| `monster-1043` 水晶王 | `skill-1011` 晶刺 | 1 | 35 |

#### Scenario: The level follows the monster level

##### Example: levels used

| Monster | Met at level | Skill level used |
| --- | --- | --- |
| `monster-1012` 沼地毒蝠 | 7 | 1 |
| `monster-1023` 見習劍士 | 11 | 2 |
| `monster-1043` 水晶王 | 20 | 2 |


<!-- @trace
source: central-continent-monsters
updated: 2026-12-23
code:
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - backend/content/monster-skills.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/assets/placeholders/job-icons.svg
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/assets/adventure/star-lock.webp
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - docs/art/prompts/demo/MonsterCodexTrial.md
  - backend/EndlessBattle.Tests/Content/CentralContinentOldDrops.json
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - admin/src/content/skills/skillLabels.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/companions.ts
  - admin/src/content/shared/elements.ts
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - frontend/src/api/schema.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - admin/src/content/shared/drops.ts
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/balance-baseline/report.json
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - tools/assets/src/missing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - admin/src/report/compare.ts
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/encounters/testData.ts
  - admin/src/content/world/PlaceListPage.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/content/job-skills.json
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - docs/art/prompts/demo/JobIcons.md
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - frontend/src/game/world.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/worldData.ts
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/ui/create/CreateScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - tools/assets/src/preview.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/game/pets.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - docs/art/README.md
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/useAdventureLoop.ts
  - README.md
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - docs/art/prompts/demo/MonsterRest.md
  - frontend/src/ui/town/TownScreen.tsx
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
tests:
  - frontend/src/api/skillData.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/inventory.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - tools/assets/src/missing.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - admin/src/report/compare.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/jobBonus.test.ts
-->

---
### Requirement: Rare monsters of the central continent

`monster-1011` 謎語貓, `monster-1022` 盜墓者, `monster-1033` 熔岩幼龍 and `monster-1043` 水晶王 SHALL have `encounterRate` 85 and `rarity` `Rare`, and SHALL NOT write `hatchable`, so they can hatch from their place's egg. Each SHALL carry the drops of the table below, in that order; none of them is equipment, because the `equipment-drops` capability removed the equipment these monsters carried. The other 39 monsters SHALL have `encounterRate` 0, SHALL NOT write `rarity` or `hatchable`, and SHALL have no drops of their own.

#### Scenario: Rarity and hatching

- **WHEN** the monster overview is read with the official content
- **THEN** the four rare monsters are `Rare` and hatchable, and the other 39 are `Common` and hatchable

#### Scenario: Rare monsters carry drops

- **WHEN** the official content is loaded
- **THEN** each rare monster has exactly the drops below and every other monster of the 43 has none

##### Example: drops of the rare monsters

| Monster | Drops (`item id` name: `dropRarity`) |
| --- | --- |
| `monster-1011` 謎語貓 | `item-289` 魅力之水: 917 |
| `monster-1022` 盜墓者 | `item-284` 速度之水: 1078 |
| `monster-1033` 熔岩幼龍 | `item-1211` 飄影魔石LV1: 150, `item-1215` 再生魔石LV1: 150 |
| `monster-1043` 水晶王 | `item-488` 解毒草: 580, `item-406` 聖潔之花: 620, `item-288` 信仰之水: 250 |

---
### Requirement: Place drop tables carry the old drops

Each of places 1, 3, 7 and 13 SHALL keep its region egg entry first in its `drops` and SHALL add one entry for every item that is not equipment (capability `equipment-drops`) that the removed ordinary monsters of that place dropped (the four monsters whose drops went to the rare monsters excepted), so that no such item loses its only drop source. The entries SHALL follow the order of those monsters in `monsters.json` before this change and of each monster's own drops, an item appearing once at its first position; the entries for equipment that these tables held before the `equipment-drops` capability SHALL NOT be in them, and the remaining entries SHALL keep their order and `dropRarity`. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was.

#### Scenario: Entries per place

- **WHEN** the official content is loaded
- **THEN** each place has the number of entries below after its egg, starting and ending with the entries shown

##### Example: place drop tables

| Place | Monsters merged (N) | Entries after the egg | First entry | Second entry | Last entry | Sum of 1 ÷ dropRarity over the entries |
| --- | --- | --- | --- | --- | --- | --- |
| 1 中央平原 | 16 | 19 | `item-204` 錢包: 1440 | `item-1893` 綠精鍊石LV1: 6720 | `item-1883` 藍精鍊石LV1: 6720 | 0.00569 |
| 3 黑暗沼澤 | 17 | 18 | `item-478` 嵐之詩集: 10625 | `item-468` 山之詩集: 10251 | `item-1863` 白精鍊石LV1: 7140 | 0.00373 |
| 7 王者之路 | 26 | 24 | `item-562` 火焰龍蛋: 12740 | `item-1863` 白精鍊石LV1: 3640 | `item-1298` 人蔘: 5980 | 0.00314 |
| 13 水晶之間 | 21 | 34 | `item-332` 水晶碎片: 9513 | `item-394` 陽光盒: 18900 | `item-1855` 魔導心得書LV1: 17850 | 0.00381 |

#### Scenario: Every old drop that is not equipment still has a source in its place

- **WHEN** the items that are not equipment among the drops of the 84 removed monsters are compared with the place tables and the rare monsters' drops
- **THEN** each of those 82 items is in the drop table of every place where one of those monsters dropped it, or in the drops of that place's rare monster

#### Scenario: The ordinary monsters drop nothing themselves

- **GIVEN** the player wins against `monster-1001` 香茅史萊姆 in place 1
- **WHEN** the drops are rolled
- **THEN** only the entries of place 1's drop table are rolled

---
### Requirement: Pets of a removed species stay listed

A saved pet whose species is no longer in the content SHALL stay in the database. The pet overview SHALL list it without stats and with an entry chance of 0 and SHALL NOT fail, and an adventure SHALL treat a carried pet of such a species as no pet, as it already does. No migration SHALL be added by this change.

#### Scenario: The pet overview with a removed species

- **GIVEN** a character with a carried pet whose species id is not in the content
- **WHEN** the pet overview is requested
- **THEN** the request succeeds and that pet is listed with null stats


<!-- @trace
source: central-continent-monsters
updated: 2026-12-23
code:
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - backend/content/monster-skills.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/assets/placeholders/job-icons.svg
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/assets/adventure/star-lock.webp
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - docs/art/prompts/demo/MonsterCodexTrial.md
  - backend/EndlessBattle.Tests/Content/CentralContinentOldDrops.json
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - admin/src/content/skills/skillLabels.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/companions.ts
  - admin/src/content/shared/elements.ts
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - frontend/src/api/schema.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - admin/src/content/shared/drops.ts
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/balance-baseline/report.json
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - tools/assets/src/missing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - admin/src/report/compare.ts
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/encounters/testData.ts
  - admin/src/content/world/PlaceListPage.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/content/job-skills.json
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - docs/art/prompts/demo/JobIcons.md
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - frontend/src/game/world.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/worldData.ts
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/ui/create/CreateScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - tools/assets/src/preview.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/game/pets.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - docs/art/README.md
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/useAdventureLoop.ts
  - README.md
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - docs/art/prompts/demo/MonsterRest.md
  - frontend/src/ui/town/TownScreen.tsx
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
tests:
  - frontend/src/api/skillData.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/inventory.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - tools/assets/src/missing.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - admin/src/report/compare.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/jobBonus.test.ts
-->

---
### Requirement: Central continent monsters have images

Each of the 43 monsters SHALL have an image in the content image manifest under the `monsters` category with the monster's id as the key, imported with the `tools/assets` import command to the existing monster image specification, and a five-frame battle sprite sheet under the `monster-battle-sprites` category with the same key, imported with the same command. The content image lookup SHALL return the monster placeholder image for a monster whose image is not in the manifest, as it does for any monster without an image. The adventure stage SHALL draw each of the 43 monsters with its own battle sprite sheet, as the `adventure-screen` capability's "Battle sprites on the stage" says; the map's monster list shows no pictures.

#### Scenario: Images are in the manifest

- **WHEN** `pnpm cli missing monsters` is run in `tools/assets` after the images are imported
- **THEN** none of `monster-1001` to `monster-1043` is listed as missing

#### Scenario: Battle sprite sheets are in the manifest

- **WHEN** `pnpm cli missing monster-battle-sprites` is run in `tools/assets` after the sheets are imported
- **THEN** the report shows 43 of 402 and none of `monster-1001` to `monster-1043` is listed as missing

#### Scenario: A monster without an image

- **GIVEN** the manifest has no image for a monster id
- **WHEN** the content image lookup is asked for that monster's image
- **THEN** it returns the monster placeholder image

#### Scenario: The adventure stage shows the monster's own sprite

- **GIVEN** the sheets of `monster-1001` to `monster-1043` are in the manifest
- **WHEN** the player meets 香茅史萊姆 (`monster-1001`) on the adventure stage
- **THEN** the stage draws the monster from the sheet `monster-battle-sprites/monster-1001`
