# adventure-screen Specification

## Purpose

The adventure screen is the redesigned idle-battle screen opened from the town gate's depart compass: a stage where the hero fights the monsters of the current place, a status box with the skill rail, and a battle log, with a full-page map, the adventure settings, the skill slots and a summary of what happened while the player was away. It replaces the old tabbed screen.

## Requirements

### Requirement: Entering and leaving the adventure screen

Clicking "出發" at the town gate SHALL open the adventure screen with a circular reveal centred on the stage point (300, H − 114), where H is the stage height, taking the same time as the other screens' reveal. The back button "城鎮" at the top left SHALL close it with the reverse reveal toward the same point and SHALL show the town at the gate segment with the latest character the adventure screen holds. The old tabbed screen SHALL no longer exist: there SHALL be no "冒險／技能" tab bar and no "回城鎮" button.

#### Scenario: Depart opens the adventure screen

- **WHEN** the player clicks "出發" at the gate
- **THEN** the adventure screen opens with its reveal centred on the depart compass and no tab bar is shown

##### Example: Origins

| Stage height | Origin |
| --- | --- |
| 624 | (300, 510) |
| 700 | (300, 586) |
| 780 | (300, 666) |

#### Scenario: Back returns to the gate with the latest character

- **WHEN** the player wins a battle that pays 35 money on the adventure screen and clicks "城鎮"
- **THEN** the town is shown at the gate segment and its status board shows the money including those 35


<!-- @trace
source: adventure-screen
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
-->

---
### Requirement: Settling on entry and polling

When the adventure screen opens, and each time the page becomes visible again after being hidden for less than 600 seconds, the screen SHALL send `POST /api/adventure/offline` and SHALL NOT send `POST /api/adventure/advance` until that request has settled. After a successful offline settlement the screen SHALL send an advance whenever one polling interval (10 seconds) has passed since its last settlement request was sent, while the page is visible, and SHALL send nothing while it is hidden; a request sent for any other reason (see `battle-pacing` "The adventure screen counts down to the next fight") SHALL restart that interval. A 409 response to either request SHALL show no error and the same kind of request SHALL be sent again 1 second later. When an offline settlement request fails for any other reason, the next interval SHALL send the offline settlement again, not advance. The screen SHALL play only the events a response carries (see `battle-pacing` "The adventure screen asks for one encounter at a time"); battles settled without events SHALL appear only as the summary line of "Battle log line for battles that were not played" and, when the conditions of "Offline summary popup" are met, in that popup. The screen SHALL NOT replay a battle that began before it was opened or before it became visible again. The polling interval is the fallback after a failed request and while nothing can be fought. A response to a request sent before a move SHALL be discarded when it arrives after the move succeeded. When the page becomes visible again after being hidden for 600 seconds or more, the screen SHALL send nothing itself and the game SHALL return to the welcome (see the `title-and-character-creation` capability, "A long time hidden returns to the welcome").

#### Scenario: The offline settlement comes first

- **WHEN** the adventure screen opens
- **THEN** exactly one `POST /api/adventure/offline` is sent, and no `POST /api/adventure/advance` is sent before its response arrives

#### Scenario: Polling follows a successful offline settlement

- **WHEN** the offline settlement response has arrived and one polling interval passes with the page visible and no other request sent
- **THEN** one `POST /api/adventure/advance` is sent

#### Scenario: Another request restarts the polling interval

- **WHEN** an advance is sent 6 seconds after the previous request because the played timeline ran out
- **THEN** no polling advance is sent 4 seconds later, and one is sent 10 seconds after that advance when no other request was sent in between

#### Scenario: Coming back to the page settles again

- **WHEN** the page is hidden for 5 minutes and becomes visible
- **THEN** no request was sent while it was hidden, and `POST /api/adventure/offline` is sent when it becomes visible

#### Scenario: A failed offline settlement is retried

- **WHEN** the offline settlement request fails without reaching the server and one polling interval passes
- **THEN** `POST /api/adventure/offline` is sent again and no advance has been sent

#### Scenario: A response from before a move is dropped

- **WHEN** an advance is sent, the player then moves to another place successfully, and the advance response arrives afterwards
- **THEN** none of that response's battles are played and the location bar keeps the new place

#### Scenario: Entering shows nothing from the time away

- **WHEN** the adventure screen opens after 2 minutes away and the offline settlement reports 13 fights with no events
- **THEN** the log gains one summary line and no line of any of those fights

#### Scenario: Coming back to the page shows nothing from the time hidden

- **WHEN** the page is hidden for 2 minutes and becomes visible
- **THEN** the offline settlement's battles appear only as a summary line, and events received before the page was hidden are played as received

#### Scenario: A conflict is retried after a second

- **WHEN** an advance sent because the played timeline ran out is answered with 409
- **THEN** no error is shown and one advance is sent 1 second later

#### Scenario: A failed advance is retried once after two seconds

- **WHEN** an advance fails for a reason other than 409
- **THEN** the connection notice is shown and one advance is sent 2 seconds later; when that one fails too, the next advance is left to the polling interval

#### Scenario: A second window shows the state without the fight

- **WHEN** another client for the same character opened the encounter, so an advance is answered with no events and a remaining wait
- **THEN** the screen updates the character's status from the response, counts down the remaining wait, and writes no battle log line for that fight

#### Scenario: A long time hidden leaves the adventure screen

- **WHEN** the page is hidden for 20 minutes and becomes visible
- **THEN** the adventure screen sends no offline settlement and the game returns to the welcome


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: Offline summary popup

After an offline settlement response whose `offline.awaySeconds` is 600 or more and that reports at least one battle or a mercenary report, the hero SHALL report the time away as a talk step over the adventure screen: the name plate carries the character's name, the line reads `打了 N 場，／收穫還不錯！` with N the number of battles with thousands separators (`／` is a line break), and beside the hero a card shows the summary. Otherwise no talk step SHALL appear. The card SHALL show, from top to bottom, and SHALL omit every section that has nothing to show:

| Section | Content |
| --- | --- |
| Heading | the time away: under one hour "N 分"; otherwise "H 小時 M 分", or "H 小時" when M is 0. When `offline.capped` is true the time is "24 小時" followed by "（最多結算 24 小時）". |
| Battles | four cells: 勝 (wins), 敗 (losses minus escapes), 膠著 (timeouts), 逃跑 (escapes). |
| 獲得 | 經驗 and 金錢 as "+N" with thousands separators; a row is omitted when its number is 0. |
| 花費 | "住宿 N 次" with "−C" when rests were charged (no amount when C is 0), "付不起住宿" with "經驗減少 N 次" when rests were paid with experience, and "用掉恢復道具" with "N 個". |
| 道具 | Every entry of `offline.items` as its name and "×N", in the order given (a region egg found while away is one of these entries), then "背包滿，丟掉" with "N 件" when `offline.discardedItems` is above 0. |
| 任務 | Every entry of `offline.missions` as its title and "p/r", with " 達成" appended when `targetsMet` is true. |
| 傭兵・name | "戰鬥 N 場" with "勝 W", 金錢 and 經驗 as "+N", and "次數用完，已解僱" when the mercenary was dismissed. |

Each summary's card SHALL start scrolled to its top. The time away and the four cells SHALL stay fixed at the top of the card; when the sections below them are taller than the card allows, only those sections SHALL scroll inside the card. The card SHALL NOT show the character's level or 熟練度: levels gained while away are reported by the talk step that follows (see "Level-up popup follows the offline summary" in the `level-up-popup` capability). A press on the dialogue box or on the background SHALL go on: to the level-up step when the report has one, and otherwise it SHALL close the talk. The battles of the offline settlement response SHALL be played behind the talk as usual.
#### Scenario: Twelve minutes away

- **WHEN** the offline settlement response reports `awaySeconds` 720, 5 fights all won, experience 70, money 35, proficiency 0, and items 鐵礦石 ×1 and 毒蜂的針 ×1
- **THEN** the hero says `打了 5 場，／收穫還不錯！` and the card shows "12 分", 勝 5, 敗 0, 膠著 0, 逃跑 0, the 獲得 rows "+70" and "+35", the two items, and no 花費, 任務 or 傭兵 section

#### Scenario: Short absences show nothing

- **WHEN** the offline settlement response reports `awaySeconds` 599 and 4 fights
- **THEN** no talk step appears

#### Scenario: Nothing happened while away

- **WHEN** the offline settlement response reports `awaySeconds` 7200, 0 fights and no mercenary report
- **THEN** no talk step appears

#### Scenario: Away time and counts

- **WHEN** the card is shown for the responses in the example
- **THEN** the heading and the 敗 count match the example

##### Example: Heading and losses

| awaySeconds | capped | losses | escapes | Heading time | 敗 |
| --- | --- | --- | --- | --- | --- |
| 720 | false | 0 | 0 | 12 分 | 0 |
| 3600 | false | 2 | 2 | 1 小時 | 0 |
| 29520 | false | 24 | 18 | 8 小時 12 分 | 6 |
| 108000 | true | 66 | 52 | 24 小時（最多結算 24 小時） | 14 |

#### Scenario: A press goes on

- **GIVEN** the report has no `levelUp`
- **WHEN** the player presses the dialogue box
- **THEN** the talk closes and the adventure screen is usable

#### Scenario: Levels gained while away are not in the summary

- **WHEN** the offline settlement response reports `awaySeconds` 29520 and a `levelUp` from level 9 to 12 with `proficiency` 1,200
- **THEN** the summary card has no "Lv 9 → 12" line and no 熟練度 row, and the level-up step follows it


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Adventure screen layout

The stage is 390 wide and H high (624 to 780); t is (H − 624) / 156. One panel SHALL sit at the bottom of the stage, 8 from the left, right and bottom edges, with its top edge at H − 314 − 60 × t from the top of the stage; it SHALL hold, from top to bottom, the status box, the skill rail and the battle log, and only the battle log SHALL grow with the stage height. The stage picture SHALL fill the stage behind the panel, with the ground line 16 above the panel's top edge. The hero, the monster, the pet and the name plates SHALL be placed from the ground line upward, so a taller stage only adds sky. The back button, the location bar and the settings gear SHALL stay in the top row, and the bonus row (left) and the mission plaque (right) in the row below it. The page SHALL NOT scroll as a whole; only the battle log and the lists of the pages opened from this screen scroll inside their own areas. Sizes, colours and radii SHALL follow the Design Source of this change's design.

#### Scenario: A taller stage

- **WHEN** the stage height changes from 624 to 780
- **THEN** the panel's top edge moves from 310 to 406 from the top of the stage, so the panel is 60 taller; the status box and the skill rail keep their heights, the battle log is 60 taller, and the ground line stays 16 above the panel


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Status box

The status box SHALL show the character's name, job name, "Lv" with the level, the money with thousands separators, and three bars with their numbers as "current / maximum": labelled `HP`, `SP` and `經驗` (current experience over the experience the next level needs). The values SHALL follow the battles as they are played, not the newest response: the money, experience and level SHALL change when the reward, rest or level-up being played happens; HP SHALL follow each played blow, heal and rest; SP SHALL follow the played encounter, the hero's skills, potions and rests.

#### Scenario: Money changes when the reward is played

- **WHEN** a response containing a fight that pays 35 money arrives while that fight has not been played yet
- **THEN** the status box still shows the money before the fight, and shows 35 more once the reward is played

#### Scenario: SP follows a skill

- **WHEN** the hero's skill event with `manaPointsAfter` 80 is played
- **THEN** the SP bar shows 80 over the maximum


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Skill rail

Below the bars the status box SHALL show five seals for skill slots 1 to 5, slots 1–3 (active) and 4–5 (passive) separated by a divider. A filled seal SHALL show the skill's icon in the skill frame of its kind (see "Skill icons sit in rounded square frames" in the `character-screen` capability) and SHALL carry the skill's name as its accessible name; an empty seal SHALL show "空" in a square with a thin frame. While a skill event cast by the hero is being played, the seal of the slot holding that skill SHALL glow. Hovering a filled seal with a mouse, or pressing and holding it on a touch screen, SHALL show a tooltip with the skill's name, "Lv" and its level, and the skill information block of the skill's learned level (see "Skill information block" in the `character-screen` capability), shown alone; for a learned skill that no job of the skill overview lists, the block SHALL be the skill's summary sentence as its only effect line. Clicking a seal SHALL open the skill page on that slot (see "Skill slot sheet"). A seal on cooldown SHALL show it as "Seals show the cooldown of their skill" says.

#### Scenario: Seals show icons

- **WHEN** slot 1 holds 重斬, slot 2 holds 破滅一擊 and slot 5 is empty
- **THEN** the seals of slots 1 and 2 show the icons of those skills and are named "重斬" and "破滅一擊", and the seal of slot 5 reads "空"

#### Scenario: A cast makes its seal glow

- **WHEN** the hero's skill event for the skill in slot 2 is played
- **THEN** the seal of slot 2 glows and the other seals do not

#### Scenario: Tooltip shows the skill information

- **WHEN** the player hovers the seal of 重斬 at level 3
- **THEN** the tooltip shows 重斬 with "Lv 3", the first line `機率 100%`, `消耗 SP 10`, `冷卻 5 回合` and the effect line `造成 156% 物理傷害`


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Battle presentation

The stage SHALL show the layered background of the current place (see "The stage background is three layers that scroll with the march"), the hero's battle sprite on the left facing right and the monster's battle sprite on the right facing left (see "Battle sprites on the stage"), with a name plate at the monster's feet, drawn over its sprite, showing its name, "Lv" with `monsterLevel`, and an HP bar. The stage SHALL present each played event as follows:

| Event | Presentation |
| --- | --- |
| The hero's hit | The hero plays the strike or the cast chosen by "Which frames a strike plays". The monster's HP bar drops when the event is played; when the strike lands, the monster plays the reaction of "Monster poses" and one damage number per part of the strike floats up above it, stacked in the order physical, magic, each line slightly later than the one above. |
| The monster's hit | The monster plays the lunge or the cast chosen by "Which frames a strike plays"; when the strike lands, the hero plays the reaction of "Hero poses" and the damage number of the monster's part floats up above the hero. |
| Damage colours | A physical number is red, a magic number blue, and true damage (damage over time and direct HP loss from skills) white on a line of its own. Reflected damage (a skill event with `triggerKind` `Reflected` and damage) SHALL show as a white number over the combatant it falls on — the hero, the pet or the monster — whether or not the event is marked `trueDamage`. Damage numbers floating over a combatant are written without thousands separators (`1234`, not `1,234`). No word is attached to a number. |
| A critical part | Its number is larger, snaps in with a recoil, and a burst of rays in the part's colour flashes behind it. |
| A magic part reduced by magic resistance | Its number is smaller and greyish blue without the outer glow, and pale blue motes scatter from the target and fade. A critical part that is also resisted keeps a smaller burst together with denser motes. |
| A physical part that misses | Its line reads "MISS" in a lighter red, smaller than a damage number, drifting up and aside without a burst. When no part of the strike hits, the target plays no hit reaction: the hero dodges and the monster hops back, as the pose requirements say. Magic parts never show "MISS". |
| The hero's skill | The skill's name above the hero's head as "Skill names over the caster" says, the pose of "Hero poses", and the seal glow of the skill rail. |
| Reward with drops | The monster plays its defeat and each dropped item's name floats up from where it stood, one after another; a dropped region egg is shown the same way as any other drop. |
| Level up | "升級！" above the hero, centred at x 76 (the hero's standing x − 28), and the level in the status box glows; the HP and SP bars are full. |
| The hero is defeated, then rests | The monster finishes the action that was being shown when the defeat is played (the 500 milliseconds of its strike) and is then gone; the hero shows its down frame until the bed takes its place (see "A resting hero is shown as a bed"); a plate reads "倒下了" with a countdown of the rest's waiting seconds and "休息後回到 " followed by the sub place name (the place name when there is none). |
| A rest without defeat | The bed takes the hero's place (see "A resting hero is shown as a bed"). A plate reads "旅館休息" with a countdown of the rest's waiting seconds, and "付了 N 金錢" when the rest charged money or "付不起，經驗減少" when it was paid with experience. |
| Escape | The hero turns, showing its walking frame mirrored to face left, and runs off the left edge; the view then follows it and the hero comes back, as "The view follows an escaping hero" says. |
| Timeout | Both step back and a red seal reads "膠著" for 1400 milliseconds; then the monster fades out over 400 milliseconds, drifting left with the ground as the march starts (its plate and shadow with it), and the hero marches on, as "Marching between fights" says. A rest played while the seal is still shown does not cut it short: the seal stays for its 1400 milliseconds and the monster fades out as usual, and only then does the bed take the hero's place, without a march. |
| Potion | The hero shows its drinking frame for one action, with no separate flask picture, and a green "+N HP" above the hero, or "+N SP" for mana, both when the potion restores both. |
| Pet carried, off the field | No picture and no bar of the pet; only the empty slot of "The pet's bar and the empty slot". |
| Pet enters | The pet's sprite (see "The pet is drawn with its monster's battle sprite") drops in as "Pet poses" says, and the pet's bar shows `healthPoints` of `maxHealthPoints`. The pet's name is not shown on the stage. |
| The pet's hit | The pet plays the strike or the cast of "Pet poses"; the monster reacts and the damage numbers show as for the hero's hit. |
| The monster's hit on the pet | The pet jumps in front of the hero to take it, as "Pet poses" says; the damage numbers of the strike float up over the guard place (centred at x 164) with the same colours, sizes and "MISS" rules as over the hero, nothing shows over the hero, and the pet's bar drops to `targetHealthPointsAfter`. |
| The pet's skill | No plate on the stage (the battle log names the skill); HP it restores to itself shows as a green "+N HP" at the pet's place, in the style of the potion text. |
| Pet idle | The pet lies flattened and greyed on the ground, as "Pet poses" says, until the next round begins; the same for a failed vigor roll and for a stun carried into the round. |
| An attack lost to a stun | The stunned attacker — the hero, the monster or the pet — does not play the attack motion and the 暈眩 plate shows at its own place for one action (0.5 seconds). |
| A monster's skill damage or damage over time on the pet | A skill event with `opponent` `Pet` and damage: the pet's bar drops to `opponentHealthPointsAfter` and the white true-damage number floats up, over the guard place when the pet jumps out for it and over where the pet is for a `lasting` event, as "Pet poses" says. |
| Pet defeated | The pet plays the fall of "Pet poses" and its bar fades with it; nothing of the pet, the empty slot included, is shown for the rest of the fight unless it returns. |
| The fight ends | A pet still on the field leaves as "The pet leaves when the fight ends" says; it is not shown between fights. |
| Between fights | The hero marches, as "Marching between fights" says, and the 「下一場」 plate counts down to the next fight (see the `battle-pacing` capability, "The adventure screen counts down to the next fight"). |
| NPC | No monster; a paper plate with the NPC's name and no HP bar or level, and a speech bubble with its message when it has one. |
| Mission progress | Nothing on the stage itself: the mission plaque shows it (see "Mission plaque follows the fights being played"). A liberation mission whose kill targets become full shows nothing on the stage; the location bar's liberation hint and the battle log tell the player. |

Before the first encounter is played, the stage SHALL show no monster and no name plate.

#### Scenario: A stunned attacker shows the 暈眩 plate at its own place

##### Example: where the plate shows

| Attack event | Plate | Attack motion |
| ------------ | ----- | ------------- |
| `attacker` `Player`, `stunned` true | 暈眩 at the hero's place | none |
| `attacker` `Monster`, `stunned` true | 暈眩 at the monster's place | none |
| `attacker` `Pet`, `stunned` true | 暈眩 at the pet's place | none |

#### Scenario: A mixed strike shows two numbers

- **WHEN** an attack event with parts physical 20 (hit) and magic 90 (critical) is played
- **THEN** a red "20" and below it a larger blue "90" with a burst appear above the monster, and no word accompanies them

#### Scenario: A missed physical part beside a resisted magic part

- **WHEN** an attack event with parts physical (missed) and magic 321 (resisted) is played
- **THEN** the first line reads "MISS", the second is a smaller greyish-blue "321" with motes scattering from the monster, the monster's HP bar drops by 321, and the log has the muted line "史萊姆抵抗了魔法，傷害減半。"

#### Scenario: The hero resists magic

- **WHEN** a monster's magic part of 58 marked as resisted is played
- **THEN** a smaller greyish-blue "58" appears above the hero and the log has the muted line "你抵抗了魔法，傷害減半。"

#### Scenario: Name plate shows the level

- **WHEN** an encounter with 史萊姆, `monsterLevel` 2 and 40 of 40 HP is played
- **THEN** the name plate shows "史萊姆", "Lv 2" and a full HP bar

#### Scenario: Each job and monster shows its own sprite

- **GIVEN** the manifest has `job-battle-sprites/job-7-female`, `job-battle-sprites/job-6-male`, `monster-battle-sprites/monster-1001` and `monster-battle-sprites/monster-1002`
- **WHEN** a female 術士 (`job-7`) meets `monster-1001` and later a male 戰士 (`job-6`) meets `monster-1002`
- **THEN** the first fight shows the sprites `job-7-female` and `monster-1001`, and the second shows `job-6-male` and `monster-1002`

#### Scenario: The pet does not move the hero

- **WHEN** a pet-enter event is played
- **THEN** the hero stays with its feet centred at x 104 and the pet's sprite lands at the pet's standing place behind it

#### Scenario: Defeat then rest

- **WHEN** the hero is defeated in 香茅綠地 and the following rest event with 15 waiting seconds is played
- **THEN** the stage shows no monster and a plate "倒下了" counting down from 15 with "休息後回到 香茅綠地", and the bed takes the hero's place 1825 milliseconds after the defeat event

#### Scenario: Paid and unpaid rests

- **WHEN** a rest that charged 120 money is played, and later a rest paid with experience is played
- **THEN** the first plate reads "旅館休息" with "付了 120 金錢" and the second reads "旅館休息" with "付不起，經驗減少"

#### Scenario: Pet HP bar

- **WHEN** a pet-enter event with 228 of 228 HP is played and then a monster's attack event with `target` `Pet`, damage 40 and `targetHealthPointsAfter` 188
- **THEN** the pet's bar starts full, "40" floats up over the guard place and not above the hero, and the bar shows 188 of 228

#### Scenario: Before the pet enters

- **WHEN** an encounter with `petName` 小白 and `petOnField` false is played
- **THEN** no pet picture or bar is shown, and the empty slot is shown at the pet's standing place

#### Scenario: The pet enters

- **WHEN** a pet-enter event for 小白 with 228 of 228 HP is played
- **THEN** the mirrored battle sprite of the pet's monster and a full bar are shown, and the name 小白 is not written on the stage

#### Scenario: An idle round

- **WHEN** a pet-idle event is played and then the next round event
- **THEN** the pet is marked idle until the round event and is no longer marked idle after it

#### Scenario: The pet is defeated

- **WHEN** a pet-defeat event is played and then the next round event
- **THEN** the pet is marked retired by the defeat, and once its fall has played no pet picture, bar or empty slot is shown, in that round and the rounds after it

#### Scenario: NPC without a message

- **WHEN** an NPC event named 探險者 with no message is played
- **THEN** the stage shows a plate "探險者" without an HP bar and no speech bubble

#### Scenario: Drops float one by one

- **WHEN** a reward with the drops 鐵礦石 and 毒蜂的針 is played
- **THEN** "鐵礦石" floats up first and "毒蜂的針" after it


<!-- @trace
source: adventure-mission-plaque
updated: 2026-12-27
code:
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - CLAUDE.md
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/src/game/battlePlayback.ts
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
-->


<!-- @trace
source: next-fight-countdown
updated: 2026-12-28
code:
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - tools/assets/src/cli.ts
  - frontend/src/game/stageModel.ts
  - frontend/src/assets/adventure/march-central-plain-far.webp
  - docs/art/README.md
  - tools/assets/src/missing.ts
  - tools/assets/src/preview.ts
  - tools/assets/src/process.ts
  - frontend/src/assets/adventure/march-central-plain-ground.webp
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/battlePlayback.ts
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - tools/assets/src/marchBackground.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/render/marchLayers.ts
  - frontend/src/ui/adventure/MarchBackground.tsx
  - frontend/src/assets/adventure/march-central-plain-mid.webp
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/render/marchLayers.test.ts
  - frontend/src/ui/adventure/MarchBackground.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/marchBackground.test.ts
-->

---
### Requirement: Battle log

The battle log SHALL have four tabs in this order: "全部" (every line), "掉落" (lines of the drop kind), "觸發" (lines of the trigger kind) and "升級" (lines of the level kind). The entry of a level-up (see "Battle log reports proficiency with the level-up") SHALL be of the level kind, so it appears under "全部" and "升級" and never under "觸發"; a level-up entry counts as one line of the log however many rows it has. The newest line SHALL be at the top, the log SHALL keep at most 200 lines and drop the oldest, and it SHALL scroll inside its own area. Lines SHALL carry no round number. Each line SHALL be styled by its kind (normal, muted, drop, trigger, level). The hero's attack line SHALL read "你攻擊" directly followed by the monster's name, and the escape line SHALL read the character's name, a space, "逃跑成功。".

#### Scenario: Tabs filter by kind

- **WHEN** the log holds a normal attack line, a drop line "獲得 鐵礦石" and a trigger line for a critical hit, and the player selects "掉落"
- **THEN** only the drop line is shown; selecting "觸發" shows only the critical line; selecting "全部" shows all three

#### Scenario: Level-ups have their own tab

- **WHEN** the log holds a critical hit line, a "施展" skill line and two level-up entries for Lv 8 and Lv 9, and the player selects "升級"
- **THEN** only the two level-up entries are shown, newest on top; selecting "觸發" shows the critical line and the skill line and no level-up entry; selecting "全部" shows all four

#### Scenario: Newest on top

- **WHEN** an attack is played and then a reward
- **THEN** the reward line is above the attack line

#### Scenario: Attack and escape sentences

- **WHEN** the hero 收尾者 hits 史萊姆 for 74 and later escapes
- **THEN** the log has "你攻擊史萊姆，造成 74 點傷害。" and "收尾者 逃跑成功。"


<!-- @trace
source: proficiency-from-level-ups
updated: 2026-12-09
code:
  - frontend/src/api/characterData.ts
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/bagText.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Progression/JobProficiency.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLearningTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Application/Characters/LevelUpProficiencyService.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpReportTests.cs
  - frontend/src/ui/feedback/LevelUpPopup.tsx
  - backend/EndlessBattle.Domain/Jobs/ProficiencyRules.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/Skills/SkillLearning.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/levelUpPopup.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Api/MercenaryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/ui/theme.css
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/LevelUpProficiencyServiceTests.cs
  - backend/db/ddl/V000000031__drop_job_skill_points.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs
  - frontend/src/assets/adventure/log-level-up.webp
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryJobProficiencyRepository.cs
  - frontend/src/api/missionData.ts
  - frontend/src/game/missions.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Application/Missions/MissionCompletion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobProficiencyRepositoryTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Infrastructure/Persistence/JobProficiencyRepository.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - frontend/src/game/proficiency.ts
  - frontend/src/ui/feedback/LevelUpPopup.css
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Jobs/ProficiencyStep.cs
  - frontend/src/game/battleLog.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterJobProficiency.cs
  - backend/EndlessBattle.Infrastructure/Content/RemovedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - README.md
  - backend/EndlessBattle.Tests/Api/CharacterResponseTests.cs
  - admin/src/content/items/itemLabels.ts
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/items/ItemVo.ts
tests:
  - frontend/src/game/levelUpPopup.test.ts
  - frontend/src/ui/feedback/LevelUpPopup.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
-->

---
### Requirement: Map and moving

Clicking the location bar SHALL open the map as a full page with the back button `冒險` and request `GET /api/world`. The map SHALL show one pin per place of the selected continent, each with the place's name and `建議 a–b` from its recommended levels, and SHALL open on the continent of the current place; the pin of the current place SHALL be marked. Pins SHALL all look alike: the map SHALL NOT show the labels 推薦, 偏難 or 偏易, a pass, a key count or a locked state. At the bottom of the map a menu panel SHALL show one tab per continent and the stars of the selected continent (see "The map shows and changes the stars of a continent"). Selecting another tab SHALL move and scale the map to that continent. The pins' positions, the map's framing and the animations SHALL follow the Design Source of this change's design.

Clicking a pin SHALL open the place panel from the bottom, in the place of the menu panel, which SHALL be hidden while the place panel is open; the panel's close button, a click on the same pin and the back key SHALL close the panel and show the menu panel again, and a click on another pin SHALL show that place instead. While the panel is open the map SHALL bring the selected pin into the part of the map the panel leaves free. The panel SHALL show the place's name and `建議 Lv a–b`, then its sub places as buttons; the selected sub place starts as the character's own when the panel is for the current place and the first one otherwise. Below them the panel SHALL list the monsters of the selected sub place from the world list (the place's own list when it has no sub places), each with its picture, its name and `Lv a–b` (`Lv a` when the two are equal), and the tag `稀有` on a rare one; a common monster SHALL carry no tag. The monster list SHALL scroll inside the panel. In debug mode each monster row SHALL keep its `模擬` control (capability `battle-simulation`).

Clicking `前往` SHALL move the character to the selected place and sub place. The sub place the character is already in SHALL be marked as the current one, and with it selected the button SHALL be disabled and read `目前在這裡`. After a successful move the map SHALL close, the stage SHALL show no monster until the next encounter, battles not yet played SHALL be discarded, the location bar SHALL show the new location, and a capsule "已前往 " followed by the new location SHALL show for 3 seconds. Moving SHALL use the waiting ink dots and the failure line of "Waiting and failures".

While the world list loads the map SHALL show no pins, no menu panel and the loading ink dots. When it fails the hero SHALL say `奇怪，地圖攤不開……` under the red first line `讀取失敗`, with the options `再試一次`, which requests the world list again, and `返回`, which closes the map; the map behind SHALL keep showing no pins.

#### Scenario: Opening a place

- **GIVEN** the map shows 魔法王國 and the character is elsewhere
- **WHEN** the player clicks the pin of 試練洞窟, whose sub places are 燈影隧道, 晶礦源地, 狹窄地道 and 地底空洞
- **THEN** the menu panel is hidden, the place panel shows `試練洞窟`, `建議 Lv 21–25`, the four sub places with 燈影隧道 selected, the monsters of 燈影隧道 with their pictures and level ranges, and an enabled `前往`

#### Scenario: Closing the place panel

- **GIVEN** the place panel of 試練洞窟 is open
- **WHEN** the player clicks the pin of 試練洞窟 again
- **THEN** the panel closes and the menu panel with the tabs and the stars is shown again

#### Scenario: No difficulty labels

- **WHEN** the map shows a continent whose places have the recommendations 推薦, 偏難 and 偏易
- **THEN** every pin looks the same and neither the pins nor the place panel read 推薦, 偏難 or 偏易

#### Scenario: A rare monster

- **GIVEN** a sub place whose monsters are a common 燈影蝙蝠 at levels 21 to 22 and a rare 晶礦守衛 at level 24
- **WHEN** its place panel shows that sub place
- **THEN** the rows read `燈影蝙蝠` `Lv 21–22` without a tag and `晶礦守衛` `Lv 24` with `稀有`

#### Scenario: Already there

- **WHEN** the place panel shows the character's own place with its own sub place selected
- **THEN** that sub place is marked as the current one and the button is disabled and reads `目前在這裡`

#### Scenario: Moving

- **WHEN** the player selects 晶礦源地 of 試練洞窟, clicks `前往` and the request succeeds
- **THEN** the map closes, the stage shows no monster, the location bar reads "試練洞窟・晶礦源地" and the capsule "已前往 試練洞窟・晶礦源地" shows for 3 seconds

#### Scenario: The world list cannot be read

- **WHEN** `GET /api/world` fails
- **THEN** the hero says `奇怪，地圖攤不開……` under `讀取失敗` with `再試一次` and `返回`, and pressing `返回` closes the map


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Adventure settings sheet

The settings gear SHALL open the `冒險設定` page over the adventure screen, with the back button `冒險`, and SHALL request `GET /api/adventure/potions` (capability `auto-potions`). The page SHALL show three groups:

| Group | Rows |
| --- | --- |
| 自動用藥 | the HP potion row and its threshold; the SP potion row and its threshold |
| 自動住宿 | the HP threshold; the SP threshold |
| 逃跑 | the HP threshold |

A threshold SHALL have a slider with a minus and a plus button, each changing it by 5, a value that is not a multiple of 5 going to the next multiple in that direction; every threshold SHALL run from 0 to 100. It SHALL read `N%`, except that 0 reads `不用` for a potion threshold, `略過` for a rest threshold and `不逃` for the escape threshold. A stored rest threshold of −1 SHALL be shown as 0, and SHALL be sent as 0 when the settings are saved.

A potion row SHALL show the chosen item's picture, its name and `×quantity` from the potions list, with a chevron; with no item chosen, or none of the listed kind in the bag and none chosen, it SHALL read `沒有藥水`, and it SHALL NOT be pressable when its list is empty. Pressing a potion row SHALL show that kind's list in place of the settings, titled `HP 藥水` or `SP 藥水`: one row per entry of `healthPotions` or `manaPotions`, the chosen one first with the tag `使用中` and the rest in the given order, each with its picture, name, what it restores (`HP +N`, `SP +N`, both for an item that restores both) and `×quantity`. Pressing a row SHALL choose that item and return to the settings; the back button SHALL return without choosing. The list SHALL NOT offer choosing nothing: a potion is switched off with its threshold.

While the potions list loads, the two potion rows SHALL show no item and SHALL NOT be pressable, and the thresholds SHALL be usable. When it fails the hero SHALL say `奇怪，藥水找不到……` under the red first line `讀取失敗`, with the options `再試一次`, which requests the list again, and `返回`, which closes the page.

Nothing SHALL be sent while the player changes the page. The `確認` button at the bottom SHALL be disabled, with no press feedback, while every value equals the saved one. Pressing it SHALL first request an advance so the battles up to that moment are queued for playing, then send the whole settings — the two potion ids, the five thresholds — with the waiting ink dots; on success the page SHALL close and the capsule `設定好了` SHALL show for 3 seconds; on failure the page SHALL stay as the player left it and the hero SHALL say the failure line (see "Waiting and failures"). The back button and the back key SHALL close the page and discard the changes without asking. While the page is open no control behind it SHALL be operable. The rest thresholds are the same setting the inn screen edits. The page SHALL NOT offer an attack method and SHALL carry no explanatory text.

#### Scenario: Nothing changed

- **WHEN** the page opens
- **THEN** `確認` is disabled

#### Scenario: Zero reads as off

- **WHEN** the player lowers 自動用藥 HP from 5, 自動住宿 SP from 5 and 逃跑 HP from 5
- **THEN** they read `不用`, `略過` and `不逃`, and their minus buttons are disabled

#### Scenario: Choosing a potion

- **GIVEN** the health potion is 300HP回復劑 and the bag holds 23 of it, 12 50HP回復劑 and 5 1500HP回復劑
- **WHEN** the player presses the HP potion row and then 1500HP回復劑
- **THEN** the list showed 300HP回復劑 first with `使用中` and `×23`, then 50HP回復劑 `×12` and 1500HP回復劑 `×5`; after the press the settings show `1500HP回復劑` `×5` on the HP potion row, `確認` is enabled and nothing has been sent

#### Scenario: No potion of a kind

- **GIVEN** `manaPotions` is empty
- **WHEN** the page opens
- **THEN** the SP potion row reads `沒有藥水` and is not pressable, and its threshold can still be changed

#### Scenario: The potions list cannot be read

- **WHEN** `GET /api/adventure/potions` fails
- **THEN** the hero says `奇怪，藥水找不到……` under `讀取失敗` with `再試一次` and `返回`; pressing `再試一次` requests the list again and pressing `返回` closes the page

#### Scenario: Confirming saves once

- **GIVEN** the player changed 自動用藥 HP from 15 to 30 and chose another health potion
- **WHEN** the player presses `確認` and the requests succeed
- **THEN** one advance and then one `PUT /api/characters/me/settings` with the new potion id and thresholds were sent, the page closes and the capsule `設定好了` shows

#### Scenario: Going back discards

- **GIVEN** the player changed 逃跑 HP from 20 to 40
- **WHEN** the player presses the back button and opens the page again
- **THEN** nothing was sent and 逃跑 HP reads `20%`

#### Scenario: A stored skip

- **GIVEN** the stored 自動住宿 SP is −1
- **WHEN** the page opens and the player changes only 逃跑 HP and confirms
- **THEN** 自動住宿 SP read `略過` and was sent as 0


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Skill slot sheet

Clicking a seal of the skill rail SHALL open the skill page over the adventure screen with the back button `冒險`, on that slot. From top to bottom the page SHALL show:

1. The five slots as seals, slots 1–3 (active) and 4–5 (passive) separated as on the rail, the slot the page is on marked; pressing another seal SHALL put the page on that slot.
2. The skill in the slot — icon, name, level and the skill information block of its level (see "Skill information block" in the `character-screen` capability) — with `卸下` in the danger colour, or `欄位 N 是空的` for an empty slot.
3. The filters: for an active slot the three-way choice `全部`, `攻擊`, `輔助` and the job button; for a passive slot the job button alone. The job button SHALL read `全部職業` or the chosen job's name.
4. The candidates: every other learned skill (level 1 or higher) of the slot's type from every job the skill overview lists that passes the filters, grouped under each job's name, the job heading left out while one job is chosen. Each row SHALL show the skill's icon in its skill frame, its name, the tag `攻擊`, `輔助` or `被動`, `欄位 N` when the skill is in another slot, `Lv` with level over maximum level, and the skill information block of its level shown alone.

Only the candidates SHALL scroll; the slots, the slot's skill and the filters SHALL stay in place, and the filters SHALL NOT change them. With no candidate passing the filters the list SHALL read `沒有符合的技能`; with no candidate at all it SHALL read `沒有其他學過的主動技能` or `沒有其他學過的被動技能`, or `還沒有學過主動技能` or `還沒有學過被動技能` when the slot is also empty. The filters SHALL be reset when the page is opened from the rail and kept when the slot is changed inside the page; a type choice SHALL NOT apply to a passive slot.

Pressing the job button SHALL show the job list in place of the page, with the back button `技能`: `全部職業` first, then the tiers 一階 to 五階 as tabs, a tier with no candidate for this slot disabled, and one row per job of the chosen tier that has a candidate for this slot, with the job's head picture, its name and the names of those candidates. Pressing a row or `全部職業` SHALL choose it and return to the skill page.

Pressing a candidate SHALL save at once and stay on the page, sending all five slots in one `PUT /api/skills/slots`:

| The slot | The pressed skill | Result |
| --- | --- | --- |
| holds a skill | is in no slot | the pressed skill replaces it |
| holds a skill | is in another slot | the two slots swap their skills |
| is empty | is in another slot | the pressed skill moves here and the other slot becomes empty |
| is empty | is in no slot | the pressed skill is put here |

`卸下` SHALL empty the slot and save at once. On success the rail and the page SHALL show the saved slots, and each changed seal SHALL pulse once. On failure the slots SHALL return to what they were and the hero SHALL say the failure line (see "Waiting and failures").

#### Scenario: Swapping two slots

- **GIVEN** slot 1 holds 重斬 and slot 3 holds 連擊
- **WHEN** the player opens the page on slot 1 and presses 連擊, which carries `欄位 3`
- **THEN** one `PUT /api/skills/slots` is sent with 連擊 in slot 1 and 重斬 in slot 3, and afterwards the page shows 連擊 in slot 1 and 重斬 among the candidates with `欄位 3`

#### Scenario: Moving into an empty slot

- **GIVEN** slot 2 is empty and slot 3 holds 連擊
- **WHEN** the player opens the page on slot 2 and presses 連擊
- **THEN** the request carries 連擊 in slot 2 and slot 3 empty

#### Scenario: Passive slots swap too

- **GIVEN** slot 4 holds 鐵壁 and slot 5 holds 鬥志
- **WHEN** the player opens the page on slot 4 and presses 鬥志
- **THEN** the request carries 鬥志 in slot 4 and 鐵壁 in slot 5

#### Scenario: Filtering by type and job

- **GIVEN** the candidates for slot 1 are the attack skill 重斬 and the support skill 戰吼 of 戰士 and the attack skill 連擊 of 盜賊
- **WHEN** the player chooses `輔助`, and then the job 盜賊
- **THEN** after the first choice only 戰吼 is listed under 戰士, and after the second the list reads `沒有符合的技能`, while the slot's own skill is still shown above

#### Scenario: Changing the slot keeps the filters

- **GIVEN** the player chose the job 戰士 on slot 1
- **WHEN** the player presses the seal of slot 2, and later leaves the page and opens it again from the rail
- **THEN** slot 2 lists only 戰士's skills, and the reopened page lists every job's

#### Scenario: Taking a skill off

- **WHEN** the player presses `卸下` on slot 1
- **THEN** the request carries slot 1 empty and the page reads `欄位 1 是空的`

#### Scenario: The save fails

- **WHEN** the player presses a candidate and the request fails
- **THEN** the slots are shown as before and the hero says the failure line


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Loading and connection states

Until the first offline settlement response arrives the screen SHALL show the stage background without hero or monster and the loading ink dots, the bars empty, the numbers, the money and the seals blank, and the log with blank placeholder rows; the back button SHALL work. While an offline settlement response has `offline.caughtUp` false the screen SHALL stay in that loading state, SHALL show the line "結算離開期間的冒險" under the ink dots, and SHALL request the offline settlement again at once; it SHALL leave the loading state, and judge the offline summary popup and its level-up popup, only with the response whose `offline.caughtUp` is true. When an offline settlement or advance request fails for a reason other than a 409, a capsule "連線不穩，稍後自動重試" SHALL show above the status box, with no button, and SHALL disappear after the next successful response. The loading state and the capsule SHALL be announced to assistive technology as the other screens' loading and failures are (see the `action-feedback` capability).

#### Scenario: Before the first response

- **WHEN** the adventure screen has opened and the offline settlement response has not arrived
- **THEN** the money and the bar numbers are blank and no monster is shown

#### Scenario: Unstable connection

- **WHEN** an advance fails without reaching the server
- **THEN** "連線不穩，稍後自動重試" shows above the status box, and it disappears when a later advance succeeds

#### Scenario: A conflict shows nothing

- **WHEN** an advance is answered with 409
- **THEN** no capsule appears

#### Scenario: Catching up after a long absence

- **GIVEN** the first offline settlement response has `offline.caughtUp` false and the second has it true
- **WHEN** the adventure screen is entered
- **THEN** the loading state with "結算離開期間的冒險" stays until the second response, two offline requests are sent, and the offline summary popup is judged from the second response only

#### Scenario: A failure while catching up

- **GIVEN** the first offline settlement response has `offline.caughtUp` false and the next request fails with a network error
- **WHEN** the automatic retry succeeds with `offline.caughtUp` true
- **THEN** the capsule "連線不穩，稍後自動重試" shows during the failure and the screen then leaves the loading state


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: Waiting and failures

Moving, saving the settings, every skill slot change, a change of stars and a liberation SHALL use the shared waiting ink dots of the `action-feedback` capability: the stage is blocked while the request is in flight, the ink dots appear only when it takes longer than 0.45 seconds, and the pressed control SHALL NOT turn grey while waiting. A failure SHALL be spoken by the hero as a talk step, with the character's name on the name plate, a red first line and a line, and SHALL NOT use the shared failure popup; a press on the dialogue box or the background SHALL close it and leave the page the player was on. The first line SHALL be `連線失敗` when the request did not reach the server or carries no reason code the screen knows, and otherwise the screen's text for the first known reason code. The line SHALL be `路好像不通……／我等一下再出發。` for a move and `剛才沒有換好……／我再試一次。` for the settings, a skill slot change, a change of stars and a liberation.

#### Scenario: A quick save shows no ink dots

- **WHEN** the player confirms changed settings and the save is answered after 0.2 seconds
- **THEN** no ink dots appear

#### Scenario: A move refused with a reason

- **WHEN** the player clicks "前往" and the server answers with the reason code `SUB_PLACE_REQUIRED`
- **THEN** the hero says `路好像不通……／我等一下再出發。` under the screen's text for that code, and after a press the map is still open

#### Scenario: A save that does not reach the server

- **WHEN** the player presses a skill candidate and the request does not reach the server
- **THEN** the hero says `剛才沒有換好……／我再試一次。` under `連線失敗`


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Drops of one reward are shown without overlapping

When a reward is played, the drops of that reward that were not discarded SHALL be grouped by item: each item SHALL float up as one label, in the order the item first appears among the drops. A label SHALL read the item's name alone when the summed quantity is 1 and 「name ×N」 when it is N greater than 1. Labels SHALL appear one after another at a fixed interval, all from the same place, and rise at a steady speed that carries each label clear of the next one's starting place before that one appears, so that no label overlaps another shown at the same time, no label moves sideways when another is removed, and every label stays inside the stage above the status box however many are handed over at once (the labels of one reward, or of several rewards played in the same frame). The battle log is unchanged.

#### Scenario: The same item dropped twice

- **WHEN** a reward with the drops 鐵礦石, 鐵礦石 and 毒蜂的針 is played
- **THEN** two labels float up, 「鐵礦石 ×2」 first and 「毒蜂的針」 second

#### Scenario: A single drop shows no quantity

- **WHEN** a reward with the single drop 鐵礦石 of quantity 1 is played
- **THEN** one label reading 「鐵礦石」 floats up

#### Scenario: Many rewards played in one frame

- **WHEN** the tab returns from the background and rewards with 9 different items in total are played in the same frame
- **THEN** the labels appear one after another, no two labels shown at the same time overlap, and every label is shown above the status box

#### Scenario: Discarded drops are left out

- **WHEN** a reward has the drops 鐵礦石 and a discarded 毒蜂的針
- **THEN** only 「鐵礦石」 floats up


<!-- @trace
source: adventure-wrap-up
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: The hero's shadow leaves with an escaping hero

When an escape is played the hero's shadow SHALL disappear together with the hero, and SHALL be shown again at the hero's standing place once the hero has come back from the left edge, 2300 milliseconds after the escape event; an encounter or NPC encounter played before that SHALL bring it back at once. A rest played before that SHALL NOT bring it back early: the shadow comes back at 2300 milliseconds with the hero and leaves again when the bed takes the hero's place. While the bed is shown the hero's shadow SHALL NOT be shown. The monster's shadow stays with the monster.

#### Scenario: Escape

- **WHEN** an escape is played
- **THEN** the hero's shadow is marked as escaping together with the hero

#### Scenario: The shadow is back when the hero has returned

- **WHEN** an escape event is played at time 0 and nothing else is played
- **THEN** the hero's shadow is not shown at 1500 milliseconds and is shown at the hero's standing place at 2300 milliseconds

#### Scenario: The next encounter brings the shadow back

- **WHEN** an encounter is played after an escape
- **THEN** the hero's shadow is no longer marked as escaping

---
### Requirement: An offline report from using an item is shown on entering the adventure

When the response of using an item carries an offline report that meets the conditions of the offline summary popup (away 10 minutes or more, with at least one battle or a mercenary report), the game SHALL keep it until the adventure screen is next entered; a report that does not meet them SHALL be discarded. While one report is kept, a later qualifying report SHALL replace it only when its time away is longer. On entering the adventure screen the kept report SHALL be shown in the offline summary popup once and then cleared; when the screen's own settlement on entry also qualifies, the kept report SHALL be shown first and the new one after it is closed. A kept report SHALL keep the `levelUp` of its offline report, and closing its popup SHALL open the level-up popup when that `levelUp` is not null (see "Level-up popup follows the offline summary" in the `level-up-popup` capability); the next summary SHALL wait until that level-up popup is closed. The kept report SHALL be cleared on logout. The battles behind a kept report SHALL NOT be played on the stage.

#### Scenario: Elixir after two hours away

- **WHEN** the player returns after 2 hours, uses an elixir in the bag whose response carries an offline report of 2 hours with 300 battles, and then enters the adventure screen
- **THEN** the offline summary popup shows that report once, and entering the adventure screen again shows no popup for it

#### Scenario: A short settlement is not kept

- **WHEN** the response of using an item carries an offline report of 40 seconds
- **THEN** nothing is kept and entering the adventure screen shows no popup for it

#### Scenario: Both reports qualify

- **WHEN** a report of 2 hours is kept and the settlement on entering the adventure screen reports 15 minutes away with battles
- **THEN** the popup shows the 2 hour report first and the 15 minute report after it is closed


<!-- @trace
source: proficiency-from-level-ups
updated: 2026-12-09
code:
  - frontend/src/api/characterData.ts
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/bagText.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Progression/JobProficiency.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLearningTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Application/Characters/LevelUpProficiencyService.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpReportTests.cs
  - frontend/src/ui/feedback/LevelUpPopup.tsx
  - backend/EndlessBattle.Domain/Jobs/ProficiencyRules.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/Skills/SkillLearning.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/levelUpPopup.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Api/MercenaryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/ui/theme.css
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/LevelUpProficiencyServiceTests.cs
  - backend/db/ddl/V000000031__drop_job_skill_points.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs
  - frontend/src/assets/adventure/log-level-up.webp
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryJobProficiencyRepository.cs
  - frontend/src/api/missionData.ts
  - frontend/src/game/missions.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Application/Missions/MissionCompletion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobProficiencyRepositoryTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Infrastructure/Persistence/JobProficiencyRepository.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - frontend/src/game/proficiency.ts
  - frontend/src/ui/feedback/LevelUpPopup.css
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Jobs/ProficiencyStep.cs
  - frontend/src/game/battleLog.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterJobProficiency.cs
  - backend/EndlessBattle.Infrastructure/Content/RemovedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - README.md
  - backend/EndlessBattle.Tests/Api/CharacterResponseTests.cs
  - admin/src/content/items/itemLabels.ts
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/items/ItemVo.ts
tests:
  - frontend/src/game/levelUpPopup.test.ts
  - frontend/src/ui/feedback/LevelUpPopup.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
-->

---

#### Scenario: A kept report with levels

- **WHEN** a kept report of 2 hours carries a `levelUp` from level 9 to 12 and the settlement on entering the adventure screen reports 15 minutes away with battles and no level
- **THEN** the 2 hour summary is shown, then the level-up popup `Lv 9 → 12`, then the 15 minute summary, and no level-up popup after it

---
### Requirement: Mastery skills in the skill slot sheet and the skill rail

In the skill slot sheet a candidate skill with `mastery` true SHALL appear as the last skill of its job's group, with a "奧義" mark where other candidates show their level (`Lv 3/10`) and the mastery frame on its icon; everything else about the candidate (the skill information block, the slot tag, putting it in and taking it off) SHALL behave like any other skill. On the skill rail a slot holding a mastery skill SHALL have the mastery frame on its seal, and its tooltip SHALL read the skill's name followed by 奧義 instead of a level.

The adventure screen SHALL read the skill overview again whenever the character gains a mastery skill while the screen is open: when playback reaches a level-up entry in which a `levelUp` event has a `masterySkillName`, and when an offline report the screen receives (the one settled on entering, and a kept report shown on entering) has a `levelUp` report with a `masterySkillName`. When the read succeeds the screen SHALL replace its skill overview, and a skill slot sheet that is open SHALL list the new candidates without being reopened. When the read fails the screen SHALL keep the overview it had and SHALL show no error. Level-ups without a `masterySkillName` SHALL NOT cause another read.

#### Scenario: Slotting a mastery skill

- **GIVEN** a character that mastered 戰士, whose mastery skill is passive
- **WHEN** the player opens the sheet for slot 4
- **THEN** the 戰士 group ends with that skill marked "奧義", and choosing it puts it into slot 4 with the mastery frame on the rail

#### Scenario: A mastery skill gained while watching can be slotted at once

- **GIVEN** the adventure screen is open with a 戰士 one level-up short of proficiency level 5, and the skill overview read on opening has no mastery skill
- **WHEN** playback reaches a level-up entry whose event has `masterySkillName` 不屈, and the player then opens the sheet for slot 4 without leaving the screen
- **THEN** the skill overview has been read again, the 戰士 group ends with 不屈 marked "奧義", and choosing it puts it into slot 4

#### Scenario: A mastery skill gained while away

- **GIVEN** the offline report settled on entering the adventure has a `levelUp` report with `masterySkillName` 不屈, and the skill overview read on opening came back before that settlement
- **WHEN** the player closes the popups and opens the sheet for slot 4
- **THEN** the 戰士 group ends with 不屈 marked "奧義"

#### Scenario: The sheet is open when the mastery skill arrives

- **GIVEN** the sheet for slot 4 is open
- **WHEN** playback reaches a level-up entry with a `masterySkillName` and the skill overview is read again
- **THEN** the open sheet lists the mastery skill without being closed and reopened

#### Scenario: The second read fails

- **GIVEN** slot 1 holds 爆氣 and the screen is open
- **WHEN** a level-up entry with a `masterySkillName` is played and reading the skill overview fails
- **THEN** no error is shown, the seal of slot 1 still shows 爆氣, and the sheet lists the same candidates as before

#### Scenario: An ordinary level-up reads nothing

- **WHEN** a level-up entry whose events all have `masterySkillName` null is played
- **THEN** the skill overview is not read again


<!-- @trace
source: skill-info-unified
updated: 2026-12-26
code:
  - frontend/src/assets/content-manifest.json
-->

---
### Requirement: Battle log reports proficiency with the level-up

The battle log line of a reward event SHALL be `獲得經驗 X、金錢 Y。` with thousands separators and SHALL NOT mention 熟練度. Consecutive `levelUp` events with no other event between them are the levels of one battle and SHALL give one log entry of the level kind, added when the first of them is played. The entry SHALL have these rows, each on its own line, in this order; a row whose condition is not met SHALL be left out, and no row SHALL be joined to another:

| Row | Text | Shown when |
| --- | --- | --- |
| 1 | `升級！Lv N` for one level, with that event's `newLevel`; `升級！Lv a → b` for several, where a is the first event's `newLevel` minus 1 and b is the last event's `newLevel` | always |
| 2 | the growth summed over the events: `HP+N`, `SP+N`, then `力量+N`, `智力+N`, `敏捷+N`, `精神+N`, in that order, separated by spaces, with thousands separators, leaving out every growth of 0 | at least one growth is not 0 |
| 3 | `熟練度 +N`: the events' `proficiency` summed, with thousands separators | the sum is above 0 |
| 4 | `{jobName}熟練度 Lv x → Lv y`, where x is the first event's `proficiencyLevelBefore` and y the last event's `proficiencyLevelAfter`; when y is 5 the text is `{jobName}熟練度 Lv x → Max`, followed by `，習得奧義「{name}」` when one of the events has a `masterySkillName` | y is above x |

Row 2 SHALL be laid out as two groups — `HP` and `SP`, then the four base stats — and SHALL break only between the two groups, never inside a group or inside an item. Rows 1 and 4 SHALL be bold and rows 2 and 3 regular weight in a lighter colour; row 4 SHALL use the mastery colour when y is 5 and the level colour otherwise. The stage SHALL present the events of one entry as one level-up: "升級！" above the hero once, and the level in the status box SHALL go straight to the last event's `newLevel`. No popup SHALL open for a level-up that is played on the stage (see the `level-up-popup` capability).

#### Scenario: A won battle

- **WHEN** a reward event has experience 12,000 and money 3
- **THEN** the log shows `獲得經驗 12,000、金錢 3。`

#### Scenario: Level-up entries

- **WHEN** the `levelUp` events of each row of the example are played as one battle
- **THEN** the log gains one entry whose rows read as in the example, and rows marked — are absent

##### Example: level-up entries

Growth columns are the sums over the battle's events. 職業 is 戰士, whose mastery skill is 不屈.

| Levels (`newLevel`) | HP | SP | 力量 | 智力 | 敏捷 | 精神 | proficiency | proficiency level | Row 1 | Row 2 | Row 3 | Row 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 44 | 8 | 2 | 1 | 1 | 0 | 400 | 0 → 0 | `升級！Lv 10` | `HP+44 SP+8 力量+2 智力+1 敏捷+1` | `熟練度 +400` | — |
| 10 | 44 | 8 | 2 | 1 | 1 | 0 | 600 | 0 → 0 | `升級！Lv 10` | `HP+44 SP+8 力量+2 智力+1 敏捷+1` | `熟練度 +600` | — |
| 4 to 15 | 504 | 96 | 24 | 3 | 12 | 4 | 4,800 | 1 → 2 | `升級！Lv 3 → 15` | `HP+504 SP+96 力量+24 智力+3 敏捷+12 精神+4` | `熟練度 +4,800` | `戰士熟練度 Lv 1 → Lv 2` |
| 159 to 163 | 305 | 46 | 15 | 3 | 6 | 5 | 2,000 | 4 → 5 | `升級！Lv 158 → 163` | `HP+305 SP+46 力量+15 智力+3 敏捷+6 精神+5` | `熟練度 +2,000` | `戰士熟練度 Lv 4 → Max，習得奧義「不屈」` |
| 164 to 165 | 122 | 18 | 6 | 1 | 2 | 2 | 0 | 5 → 5 | `升級！Lv 163 → 165` | `HP+122 SP+18 力量+6 智力+1 敏捷+2 精神+2` | — | — |
| 2 | 0 | 0 | 0 | 0 | 0 | 0 | 400 | 0 → 0 | `升級！Lv 2` | — | `熟練度 +400` | — |

#### Scenario: Levels of two battles stay apart

- **WHEN** a battle's reward is followed by `levelUp` events for levels 4 and 5, and the next battle's reward by a `levelUp` event for level 6
- **THEN** the log gains two entries, `升級！Lv 3 → 5` and above it `升級！Lv 6`

#### Scenario: Twelve levels in one battle on the stage

- **WHEN** a level 3 character's battle is followed by `levelUp` events for levels 4 to 15
- **THEN** "升級！" is shown above the hero once, the status box goes from Lv 3 to Lv 15 without showing the levels between, and no popup opens

#### Scenario: The growth row is too wide

- **WHEN** an entry's growth is HP+9,999, SP+9,999 and +9,999 on each of the four base stats at stage width 390
- **THEN** row 2 takes two lines, `HP+9,999 SP+9,999` and `力量+9,999 智力+9,999 敏捷+9,999 精神+9,999`


<!-- @trace
source: proficiency-from-level-ups
updated: 2026-12-09
code:
  - frontend/src/api/characterData.ts
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/bagText.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Progression/JobProficiency.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLearningTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Application/Characters/LevelUpProficiencyService.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpReportTests.cs
  - frontend/src/ui/feedback/LevelUpPopup.tsx
  - backend/EndlessBattle.Domain/Jobs/ProficiencyRules.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/Skills/SkillLearning.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/levelUpPopup.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Api/MercenaryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/ui/theme.css
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/LevelUpProficiencyServiceTests.cs
  - backend/db/ddl/V000000031__drop_job_skill_points.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs
  - frontend/src/assets/adventure/log-level-up.webp
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryJobProficiencyRepository.cs
  - frontend/src/api/missionData.ts
  - frontend/src/game/missions.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Application/Missions/MissionCompletion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobProficiencyRepositoryTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Infrastructure/Persistence/JobProficiencyRepository.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - frontend/src/game/proficiency.ts
  - frontend/src/ui/feedback/LevelUpPopup.css
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Jobs/ProficiencyStep.cs
  - frontend/src/game/battleLog.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterJobProficiency.cs
  - backend/EndlessBattle.Infrastructure/Content/RemovedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - README.md
  - backend/EndlessBattle.Tests/Api/CharacterResponseTests.cs
  - admin/src/content/items/itemLabels.ts
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/items/ItemVo.ts
tests:
  - frontend/src/game/levelUpPopup.test.ts
  - frontend/src/ui/feedback/LevelUpPopup.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
-->

---
### Requirement: Level-up entries carry an icon and a band

A level-up entry SHALL have one icon (the gold arrow with laurel) at the start of its first row and one pale gold band behind all of its rows; the rows SHALL start to the right of the icon. Lines of the other kinds SHALL have no icon and no band. When an entry is added to the log by a level-up being played, the band SHALL unfold from the left and the icon SHALL pop in, once; an entry SHALL NOT replay this when the log is scrolled, when the tab is changed or when other lines are added. When the system asks for reduced motion (`prefers-reduced-motion: reduce`) the entry SHALL appear without the animation. The two durations SHALL be constants in `src/motion/timings.ts`, and the colours SHALL be variables in `src/ui/theme.css`.

#### Scenario: Only the new entry animates

- **WHEN** the log already shows a level-up entry for Lv 9 and a level-up for Lv 10 is played
- **THEN** the Lv 10 entry unfolds its band and pops its icon once, and the Lv 9 entry does not animate

#### Scenario: Changing tabs does not replay

- **WHEN** the player selects "升級", then "觸發", then "全部" after the Lv 10 entry's animation has finished
- **THEN** no level-up entry animates again

#### Scenario: Other kinds have no icon

- **WHEN** the log holds a drop line, a trigger line and a level-up entry
- **THEN** only the level-up entry has an icon and a band

<!-- @trace
source: proficiency-from-level-ups
updated: 2026-12-09
code:
  - frontend/src/api/characterData.ts
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/bagText.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Progression/JobProficiency.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLearningTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Application/Characters/LevelUpProficiencyService.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpReportTests.cs
  - frontend/src/ui/feedback/LevelUpPopup.tsx
  - backend/EndlessBattle.Domain/Jobs/ProficiencyRules.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/Skills/SkillLearning.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/levelUpPopup.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Api/MercenaryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/ui/theme.css
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/LevelUpProficiencyServiceTests.cs
  - backend/db/ddl/V000000031__drop_job_skill_points.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs
  - frontend/src/assets/adventure/log-level-up.webp
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryJobProficiencyRepository.cs
  - frontend/src/api/missionData.ts
  - frontend/src/game/missions.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Application/Missions/MissionCompletion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobProficiencyRepositoryTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Infrastructure/Persistence/JobProficiencyRepository.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - frontend/src/game/proficiency.ts
  - frontend/src/ui/feedback/LevelUpPopup.css
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Jobs/ProficiencyStep.cs
  - frontend/src/game/battleLog.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterJobProficiency.cs
  - backend/EndlessBattle.Infrastructure/Content/RemovedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - README.md
  - backend/EndlessBattle.Tests/Api/CharacterResponseTests.cs
  - admin/src/content/items/itemLabels.ts
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/items/ItemVo.ts
tests:
  - frontend/src/game/levelUpPopup.test.ts
  - frontend/src/ui/feedback/LevelUpPopup.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
-->

---
### Requirement: Battle log line for battles that were not played

When a settlement response reports at least one fight and `eventsCoverAll` is false, the battle log SHALL gain one summary line as soon as the response arrives, before any event of that response. The line SHALL read `離開期間戰鬥 N 場（勝 W）、獲得經驗 E、金錢 M`, followed by `，任務進度 +K` when the summary's mission kills are above 0 and `，升了 L 級` when levels were gained, and SHALL end with `。`. N, W, E, M, K and L SHALL be the totals of the response's summary, which count every battle of the settlement including one whose events the same response carries, written with thousands separators. The status box SHALL take the experience, money and levels of the battles that are not played at the moment the line is written, and those of a played battle when its own lines are written. No summary line SHALL be written when `eventsCoverAll` is true or the summary reports no fight.

#### Scenario: A short time away

- **WHEN** an offline settlement reports 30 fights with 28 wins, experience 4,200, money 1,350, no mission kill and no level gained, with no events
- **THEN** the log gains `離開期間戰鬥 30 場（勝 28）、獲得經驗 4,200、金錢 1,350。` and the status box shows the settled experience and money

#### Scenario: Optional parts

- **WHEN** a settlement that leaves battles out reports 120 fights with 118 wins, experience 20,000, money 6,000, 12 mission kills and 2 levels gained
- **THEN** the line reads `離開期間戰鬥 120 場（勝 118）、獲得經驗 20,000、金錢 6,000，任務進度 +12，升了 2 級。`

#### Scenario: Nothing was left out

- **WHEN** an advance response carries the events of its only fight and `eventsCoverAll` is true
- **THEN** no summary line is written

#### Scenario: Watching writes no summary line

- **WHEN** the player watches ten fights in a row and every request succeeds
- **THEN** the log holds the lines of those ten fights and no summary line


<!-- @trace
source: pet-region-eggs
updated: 2026-12-14
code:
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/content/missions.json
  - docs/research/item-table.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/content/items.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/content/monsters.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/game/bagText.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - admin/src/content/items/ItemVo.ts
  - frontend/src/motion/timings.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - docs/research/companion-table.md
  - docs/research/wog45/gaps.md
  - backend/content/encounters.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/rarity.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/rebirthData.test.ts
-->

---
### Requirement: Damage numbers are coloured by damage type

The damage number of each part of an attack event SHALL use the colour of the part's `damageType`: the physical colour for `Physical`, the magic colour for `Magic` and the true-damage colour (the one already used for damage over time) for `True`. The part's `kind` SHALL NOT decide the colour. The marks for a critical, a miss and a resisted part SHALL stay as they are.

A part whose `trueDamage` is above 0 SHALL be shown as two numbers, one line each: first `damage` − `trueDamage` in the colour of the part's `damageType`, then `trueDamage` in the true-damage colour on the line below it. When `damage` − `trueDamage` is 0 only the true-damage number SHALL be shown. Both numbers SHALL have the critical look when the part is a critical; the resisted mark SHALL be on the first number only. The two lines SHALL belong to the same group as the other lines of the attack (see "Damage numbers on the same target do not overlap"). A part whose `trueDamage` is 0 or absent SHALL be shown as before.

#### Scenario: A physical-judged strike dealt as true damage

- **WHEN** an attack event has one part with `kind` `Physical`, `damageType` `True`, hit, damage 300
- **THEN** the number `300` is shown in the true-damage colour

#### Scenario: A normal attack keeps its colours

- **WHEN** an attack event has a part with `kind` and `damageType` `Physical` and a part with `kind` and `damageType` `Magic`
- **THEN** the first number is shown in the physical colour and the second in the magic colour

#### Scenario: A part with a true share shows two numbers

- **WHEN** an attack event has a part with `kind` and `damageType` `Physical`, hit, damage 130, `trueDamage` 60, and a part with `kind` and `damageType` `Magic`, hit, damage 80, `trueDamage` 30
- **THEN** four numbers are shown from top to bottom: `70` in the physical colour, `60` in the true-damage colour, `50` in the magic colour and `30` in the true-damage colour

#### Scenario: Nothing but the true share

- **WHEN** an attack event has one part with `damageType` `Physical`, hit, damage 100 and `trueDamage` 100
- **THEN** only `100` in the true-damage colour is shown


<!-- @trace
source: next-hit-whole-action
updated: 2026-12-29
code:
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/game/jobTiers.ts
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/character/JobListPanel.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - frontend/src/api/simulationData.ts
  - frontend/src/ui/character/CharacterSummary.tsx
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.Statuses.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/ui/simulation/SimulationLog.tsx
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentCriticalDamageTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/stage/fitStage.ts
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/ui/simulation/SimulationControls.tsx
  - admin/src/content/world/AreaListPage.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/ui/simulation/SimulationSide.tsx
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/render/portraitPoints.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - frontend/src/game/simulationLayout.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/stage/StageFrame.tsx
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/panelSlide.ts
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/game/march.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/stage/BesideStage.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/simulationLog.ts
  - frontend/src/game/characterStage.ts
  - frontend/src/ui/simulation/SimulationFight.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPublishedContentTests.cs
  - frontend/src/ui/simulation/useSimulationPlayback.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/ui/stage/StageFrame.css
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - frontend/src/game/templeJobs.ts
  - backend/EndlessBattle.Domain/Battle/BattleSnapshots.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/game/battleSimulation.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/game/town.ts
  - backend/balance-baseline/report.json
  - frontend/src/ui/simulation/FighterCard.tsx
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/game/characterSkills.ts
  - backend/EndlessBattle.Api/Endpoints/BattleSimulationContracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoItemPage.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/world.ts
  - frontend/src/assets/character/room.webp
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/ui/kit/TopBar.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/ui/character/SkillCard.css
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/ui/character/usePanelSlide.ts
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/stageContext.ts
  - frontend/src/ui/simulation/RowPicture.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield.webp
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/assets/character/tab.webp
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/characterTalk.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Domain/Battle/SnapshotRecorder.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/infoItems.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/assets/character/job-button.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/game/simulationSide.ts
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/ui/simulation/SimulationScreen.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - admin/src/content/world/testData.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterPanel.tsx
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
tests:
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/game/town.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/simulation/useSimulationPlayback.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/simulation/SimulationScreen.test.tsx
  - frontend/src/test/simulation.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterStage.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/simulationLog.test.ts
  - frontend/src/game/simulationSide.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/render/portraitPoints.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/stage/fitStage.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/simulationData.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
-->

---
### Requirement: Triggered skill events are shown as results only

A skill event whose `triggered` is true SHALL NOT be played or written as a new use of the skill: the stage SHALL NOT play the skill-use presentation for it, and the battle log SHALL NOT write the line that announces the skill (`你施展了…` or `<monster>施展了…`) nor a cost line. Its results SHALL be shown as the results of a skill use are: the numbers of its heal, damage and SP changes on the stage, and in the log one line per result with the same wording a skill use writes for that result. A skill event whose `triggered` is false SHALL be shown as before.

#### Scenario: A heal triggered by a hit

- **GIVEN** the player's attack event at 12.5 seconds followed by a skill event of the player with `triggered` true and heal 150
- **WHEN** the battle is played
- **THEN** the log has the attack line followed by `回復了 150 點 HP。` and no `你施展了` line for that event
- **AND** the stage plays no skill-use presentation for it

#### Scenario: A monster's triggered damage

- **GIVEN** a skill event of the monster with `triggered` true and damage 80
- **WHEN** the battle is played
- **THEN** the log has `你受到 80 點傷害。` and no `施展了` line for that event

#### Scenario: A skill use is unchanged

- **GIVEN** a skill event with `triggered` false
- **WHEN** the battle is played
- **THEN** it is played and logged as before this requirement existed

<!-- @trace
source: strike-adjustments-and-hit-effects
updated: 2026-12-11
code:
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/api/schema.ts
  - frontend/src/game/battleLog.ts
  - frontend/src/game/stageModel.ts
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
-->

---
### Requirement: Battle log lines for restores over rounds, follow-up hits and enduring

A skill event of the battle API SHALL carry `triggerKind`: null, `FollowUp`, `Endured`, `Reflected`, `Executed`, `Rescued`, `Amplified`, `Delayed` or `PetRevived`. The battle log SHALL write these lines, with amounts formatted as other amounts in the log; where the table has no line, the existing rules apply. The stage SHALL show the restored amount of a lasting restore as it shows a heal, SHALL play a follow-up hit and the hits that follow a `Delayed` skill event as it plays a normal attack hit, SHALL show the damage and the heal of a reflection as it shows the damage of a lasting skill and a heal, SHALL show the damage of an execution as it shows the damage of a lasting skill, SHALL show the heal of a rescue as it shows a heal, SHALL show no number for an `Amplified` event, and SHALL NOT play a skill-use presentation for any of these events. A skill event of the player or of the pet that silences the monster (`silenceRounds` above 0) SHALL be followed, after the line of the skill itself, by the muted line `<monster>被沉默了。`; an event with `silenceRounds` 0 SHALL NOT write it.

#### Scenario: The lines are written

##### Example: wording

| Event | Line |
| --- | --- |
| the player's skill event with `lasting` true and heal 30 | `祝福之曲持續作用，你回復 30 點 HP。` |
| the player's skill event with `lasting` true and SP gain 12 | `<skill>持續作用，你回復 12 點 SP。` |
| a monster's skill event with `lasting` true and heal 30 | `<skill>持續作用，<monster>回復 30 點 HP。` |
| the player's skill event with `lasting` true and damage 25 | unchanged: `<skill>持續作用，<monster>受到 25 點傷害。` |
| the player's skill event with `triggerKind` `FollowUp` | `迴響追擊！` |
| a monster's skill event with `triggerKind` `FollowUp` | `<monster>的<skill>追擊！` |
| the player's skill event with `triggerKind` `Endured` | `你以不屈撐住了，剩下 1 點 HP。` |
| a monster's skill event with `triggerKind` `Endured` | `<monster>以<skill>撐住了。` |
| the player's skill event with `triggerKind` `Reflected` and damage 45 | `<skill>反射，<monster>受到 45 點傷害。` |
| the player's skill event with `triggerKind` `Reflected`, damage 45 and heal 30 | `<skill>反射，<monster>受到 45 點傷害，你回復 30 點 HP。` |
| a monster's skill event with `triggerKind` `Reflected` and damage 45 | `<monster>的<skill>反射，你受到 45 點傷害。` |
| a monster's skill event with `triggerKind` `Reflected`, damage 45 and heal 30 | `<monster>的<skill>反射，你受到 45 點傷害，<monster>回復 30 點 HP。` |
| the player's skill event with `triggerKind` `Executed` and damage 140 | `<skill>直取要害，<monster>受到 140 點傷害。` |
| a monster's skill event with `triggerKind` `Executed` and damage 140 | `<monster>的<skill>直取要害，你受到 140 點傷害。` |
| the player's skill event with `triggerKind` `Rescued` and heal 400 | `<skill>發動，你回復 400 點 HP。` |
| a monster's skill event with `triggerKind` `Rescued` and heal 400 | `<monster>的<skill>發動，<monster>回復 400 點 HP。` |
| the player's skill event with `triggerKind` `Amplified` | `<skill>！這次的增益效果提高了。` |
| a monster's or the pet's skill event with `triggerKind` `Amplified` | `<name>的<skill>！這次的增益效果提高了。` |
| the player's skill event with `triggerKind` `Delayed` | `<skill>落下！` |
| a monster's or the pet's skill event with `triggerKind` `Delayed` | `<name>的<skill>落下！` |
| the player's skill event with `triggerKind` `PetRevived` | `<skill>！` (log kind trigger) |

#### Scenario: The follow-up hit is written as a hit

- **WHEN** the log receives a `FollowUp` skill event of the player followed by an attack event
- **THEN** the follow-up line is written first and the attack event's line after it, with the wording of a normal attack

#### Scenario: A reflection that ends the fight

- **WHEN** the log receives a player's `Reflected` skill event that leaves the monster at 0 HP
- **THEN** the reflection line is written and the fight ends as it does after a lethal hit

#### Scenario: An execution that ends the fight

- **WHEN** the log receives a player's `Executed` skill event that leaves the monster at 0 HP
- **THEN** the execution line is written and the fight ends as it does after a lethal hit

#### Scenario: An execution the opponent endures

- **WHEN** the log receives a player's `Executed` skill event followed by the monster's `Endured` skill event
- **THEN** the execution line is written first and the enduring line after it

#### Scenario: A rescue after enduring

- **WHEN** the log receives an attack event on the player followed by the player's `Endured` skill event and then the player's `Rescued` skill event with heal 400
- **THEN** the enduring line is written first and the rescue line after it

#### Scenario: A lasting restore that takes no time

- **WHEN** the log and the stage receive a round event and, at the same time, the player's skill event with `lasting` true and SP gain 10
- **THEN** the line `<skill>持續作用，你回復 10 點 SP。` is written after the round's line, and the event that follows is played at its own time without waiting for a skill-use presentation

#### Scenario: A lasting restore that shares its time with the event after it

- **WHEN** the log and the stage receive a monster's skill event with `lasting` true and damage 25, then the player's skill event with `lasting` true and SP gain 10 one action later, and then an event at that same later time
- **THEN** the damage line is written first, the restore line after it and the line of the last event after that, and the last event is played at its own time without waiting for the restore

#### Scenario: The player silences the monster

- **GIVEN** a fight against 飛兔
- **WHEN** the log receives the player's skill event of 葬心 with damage 40 and `silenceRounds` 1, then the player's skill event of 葬心 with damage 40 and `silenceRounds` 0
- **THEN** after the line of the first event the log has the muted line 飛兔被沉默了。, and the second event adds no such line

#### Scenario: An amplified cast is written after the cast

- **WHEN** the log receives the player's skill event of 戰歌 followed by the player's `Amplified` skill event of 安可 at the same time
- **THEN** the line of the cast is written first and `安可！這次的增益效果提高了。` after it, and the events after them are played at their own times

#### Scenario: The delayed hit is written as a hit

- **WHEN** the log receives a `Delayed` skill event of the player followed by an attack event, right after a round event
- **THEN** the line `<skill>落下！` is written first and the attack event's line after it, with the wording of a normal attack, and no skill-use presentation is played

#### Scenario: A delayed hit that ends the fight

- **WHEN** the log receives a player's `Delayed` skill event followed by an attack event that leaves the monster at 0 HP
- **THEN** both lines are written and the fight ends as it does after a lethal hit

<!-- @trace
source: tier-two-tamer
updated: 2026-12-21
code:
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/skills.json
  - admin/src/content/skills/skillLabels.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - admin/src/content/shared/elements.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/render/contentAssets.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/balance-baseline/report.json
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/content/monster-skills.json
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - frontend/src/ui/character/testing.ts
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/content/job-skills.json
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/api/skillData.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/jobPages.test.ts
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
-->

---

#### Scenario: A pet that returns

- **WHEN** the log receives a pet-defeat event of 小白, then the player's `PetRevived` skill event of 不離不棄, then a pet-enter event of 小白
- **THEN** the log has, in order, 小白倒下了。, 不離不棄！ and 小白登場！

---
### Requirement: The battle log names the pet

The battle log SHALL write the pet's events with the pet's name, in the sentence forms of the table, and a monster's hit or skill damage whose target is the pet SHALL name the pet where the same line names 你 for the player. A pet's skill events SHALL use the lines a monster's skill events use, with the pet's name as the caster and the monster's name as the one affected. The former pet lines (替你擋下了, 戰敗，退出了戰鬥, 會心一擊, 發動攻擊 and the idle flavours of a missed pet attack) SHALL NOT be written.

| Event | Line (pet 小白, monster 史萊姆) | Log kind |
| --- | --- | --- |
| pet enters | 小白登場！ | trigger |
| pet idle with `stunned` false | 小白提不起勁。 | muted |
| pet defeated | 小白倒下了。 | muted |
| pet's physical hit of 30 | 小白攻擊史萊姆，造成 30 點傷害。 | normal |
| pet's magic hit of 30 | 小白施放魔法，史萊姆受到 30 點傷害。 | normal |
| pet's critical hit of 30 | 小白暴擊！史萊姆受到 30 點傷害！ | trigger |
| pet's attack with no part landing | 小白的攻擊落空了。 | muted |
| pet idle with `stunned` true, or the pet's attack event with `stunned` true | 小白暈眩中，無法行動。 | muted |
| a monster's skill event with `lasting` true, `opponent` `Pet` and damage 25 | `<skill>`持續作用，小白受到 25 點傷害。 | normal |
| a monster's skill event with `opponent` `Pet` and `silenceRounds` above 0 | 小白被沉默了。 (after the line of the skill itself) | muted |
| monster's hit of 12 on the pet | 史萊姆攻擊，小白受到 12 點傷害。 | normal |
| monster's critical hit of 12 on the pet | 史萊姆暴擊！小白受到 12 點傷害！ | normal |
| monster's attack on the pet with no part landing | 史萊姆對小白的攻擊落空了。 | normal |

#### Scenario: The pet's lines

- **WHEN** a fight is played in which 小白 enters, hits 史萊姆 for 30, takes a hit of 12 from 史萊姆 and falls
- **THEN** the log has, in order, 小白登場！, 小白攻擊史萊姆，造成 30 點傷害。, 史萊姆攻擊，小白受到 12 點傷害。 and 小白倒下了。

#### Scenario: Poison, stun and silence on the pet

- **WHEN** a monster's skill event 毒牙 with `lasting` true, `opponent` `Pet` and damage 25 is played, then a pet's attack event with `stunned` true, then a monster's skill event with `opponent` `Pet` and `silenceRounds` 2
- **THEN** the log has 毒牙持續作用，小白受到 25 點傷害。, 小白暈眩中，無法行動。 and, after the line of the third event's skill, 小白被沉默了。

#### Scenario: The player's lines are unchanged

- **WHEN** a monster's attack event with `target` `Player` and damage 45 is played
- **THEN** the log line is 史萊姆攻擊，你受到 45 點傷害。

<!-- @trace
source: pet-battle-revamp
updated: 2026-12-15
code:
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - admin/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - docs/research/wog45/gaps.md
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetStrikeTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - docs/research/companion-table.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/content/encounters.json
  - frontend/src/game/inventory.ts
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/content/honour-shop.json
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetVigorTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Domain/Battle/BattlePet.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageCapTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/content/world.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/db/ddl/V000000037__add_pet_level_and_wins.sql
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/db/dml/V000000038__delete_pets_of_old_model.sql
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/content/items.json
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - docs/research/item-table.md
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/companions.ts
  - admin/src/content/monsters/rarity.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Domain/Pets/PetVigor.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Support/TestPets.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Battle/CombatSide.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryBattleTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/api/adventureData.ts
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
tests:
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/game/bag.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/api/companionData.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/honour.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Battle log shows damage taken from SP

An attack event of the battle API SHALL carry `targetManaPointsLoss`, the part of that hit's damage that was taken from the target's SP, 0 when there is none. When it is above 0 the battle log SHALL write one more line right after the line of that hit: `你失去 <n> 點 SP。` when the target is the player, `<monster>失去 <n> 點 SP。` when it is the monster and `<pet>失去 <n> 點 SP。` when it is the pet, with the amount formatted as other amounts in the log; when the target is the player the SP in the status box SHALL go down by that amount. A skill event with `lasting` true or with `triggerKind` `Reflected` that carries `opponentManaPointsLoss` above 0 SHALL get the same extra line for the side it damaged; other skill events already write that line. Every skill event whose `opponent` is the player and that carries `opponentManaPointsLoss` above 0 SHALL lower the SP in the status box by that amount, not below 0. The damage an attack event reports for a hit that landed is never 0 (the SP share is at most 99 percent, capability `skill-effects`), so the hit's own line SHALL be written as for any other hit. The stage SHALL show no number for the SP taken. With `targetManaPointsLoss` 0 the log and the stage SHALL be as before this requirement existed.

#### Scenario: A hit partly taken from the player's SP

- **GIVEN** the player at 80 SP in the status box
- **WHEN** the log receives a monster's attack event on the player with damage 150 and `targetManaPointsLoss` 50
- **THEN** the hit's line reports 150 damage as before, the next line is `你失去 50 點 SP。`, and the status box shows 30 SP

#### Scenario: A lasting skill takes SP from the player

- **GIVEN** the player at 80 SP in the status box
- **WHEN** the log receives a monster's skill event with `lasting` true, `opponent` `Player`, damage 50 and `opponentManaPointsLoss` 50
- **THEN** the line of the lasting damage is followed by `你失去 50 點 SP。` and the status box shows 30 SP

#### Scenario: A hit almost wholly taken from SP

- **WHEN** the log receives a monster's attack event on the player with damage 2 and `targetManaPointsLoss` 198
- **THEN** the hit's line reports 2 damage with the wording of any hit, and the next line is `你失去 198 點 SP。`

#### Scenario: The lines by target

##### Example: wording

| Event | Extra line |
| --- | --- |
| an attack event on the player with `targetManaPointsLoss` 1,200 | `你失去 1,200 點 SP。` |
| the player's attack event on 史萊姆 with `targetManaPointsLoss` 40 | `史萊姆失去 40 點 SP。` |
| an attack event with `targetManaPointsLoss` 0 | none |
| a monster's skill event with `lasting` true, damage 50 and `opponentManaPointsLoss` 50 on the player | `你失去 50 點 SP。` |
| the player's skill event with `triggerKind` `Reflected`, damage 30 and `opponentManaPointsLoss` 30 | `<monster>失去 30 點 SP。` |

- **WHEN** the log receives the event of a row
- **THEN** the extra line of the row follows the event's own line

<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: Battle log lines for layered and critical damage over time

A skill event of the battle API SHALL carry `critical`, true only for a tick of damage over time that landed as a critical, and `layers`, the number of layers of a tick of a layered damage over time and null for every other event. The battle log SHALL write the tick of damage over time with these lines, with amounts formatted as other amounts in the log; a tick with `critical` false and `layers` null SHALL keep its existing line. The stage SHALL show a critical tick's number as it shows the number of a critical hit, in the true-damage colour, and SHALL NOT play a skill-use presentation or show the layers. The line of a critical tick SHALL be a log entry of the kind the critical hit line of the same combatant is (the player's and the pet's are highlighted entries, a monster's is a plain entry); the other lines SHALL keep the kind of the existing line.

#### Scenario: The lines are written

##### Example: wording

| Event | Line |
| --- | --- |
| the player's skill event with `lasting` true, damage 40 and `layers` 2 | `<skill>持續作用（2 層），<monster>受到 40 點傷害。` |
| the player's skill event with `lasting` true, damage 60 and `critical` true | `<skill>持續作用，暴擊！<monster>受到 60 點傷害。` |
| the player's skill event with `lasting` true, damage 60, `layers` 2 and `critical` true | `<skill>持續作用（2 層），暴擊！<monster>受到 60 點傷害。` |
| a monster's skill event with `lasting` true, damage 40, `layers` 3 and `opponent` `Player` | `<skill>持續作用（3 層），你受到 40 點傷害。` |
| the player's skill event with `lasting` true, damage 25, `layers` null and `critical` false | unchanged: `<skill>持續作用，<monster>受到 25 點傷害。` |

- **WHEN** the log receives the event of a row
- **THEN** it writes the line of the row, and only the second and third rows are highlighted entries

#### Scenario: A critical tick that ends the fight

- **WHEN** the log receives a player's lasting skill event with `critical` true that leaves the monster at 0 HP
- **THEN** the line is written and the fight ends as it does after any lethal tick of damage over time

<!-- @trace
source: tier-two-hexer
updated: 2026-12-21
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/content/missions.json
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/jobs/testData.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - README.md
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/game/battleLog.ts
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - tools/content-sheet/src/cli.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/api/skillData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: The stage and the log show a pet restored or returned by a skill

A skill event with `caster` `Pet`, `triggered` true and `heal` above 0 that reports a restore by the player's skill SHALL be written in the log as `<pet>回復了 <heal> 點 HP。`, SHALL raise the pet's HP on the stage by `heal`, up to its maximum, and SHALL be shown the way a heal of the pet is shown; no skill-use presentation SHALL be played for it. When a pet-enter event follows a pet-defeat event of the same fight, the stage state SHALL show the pet on the field with the HP of the pet-enter event and SHALL NOT keep it marked as fallen, in the round of the return and in the rounds after it. A heal of the pet SHALL be shown at the pet's standing place; a pet that returns SHALL be shown as "A returned pet rises in a pillar of light" says.

#### Scenario: The pet's heal by 呼喚

- **GIVEN** 小白 on the stage at 400 of 1000 HP
- **WHEN** a skill event with `caster` `Pet`, skill name 呼喚, `triggered` true and `heal` 150 is played
- **THEN** the log line is 小白回復了 150 點 HP。 and the stage shows 小白 at 550 HP

#### Scenario: The pet is back on the field

- **GIVEN** a stage on which 小白 is on the field
- **WHEN** a pet-defeat event and then a pet-enter event with `healthPoints` 300 and `maxHealthPoints` 1000 are applied, and then the next round event
- **THEN** after the pet-enter event and after the round event the stage state has the pet on the field, not fallen, at 300 of 1000 HP


<!-- @trace
source: pet-stage-performance
updated: 2026-12-26
code:
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/balance-baseline/report.json
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/petPose.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - frontend/src/ui/stage/screenImages.ts
tests:
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleSprites.test.ts
-->

---
### Requirement: The log and the stage show a lasting restore of the pet by the player's skill

A skill event with `caster` `Pet`, `lasting` true and `heal` above 0 that carries the id of a skill of the player SHALL be written in the log as `<skill>持續作用，<pet>回復 <heal> 點 HP。` and SHALL raise the pet's HP on the stage by that amount. A restore of the pet by the cast itself (`caster` `Pet`, `triggered` true) SHALL be shown as the requirement for the restore by the player's skill already says, whichever skill it comes from.

#### Scenario: 祝福之曲 ticks on the pet

- **GIVEN** the pet 小白 shown at 700 HP
- **WHEN** a skill event with `caster` `Pet`, skill name 祝福之曲, `lasting` true and `heal` 30 is played
- **THEN** the log line is 祝福之曲持續作用，小白回復 30 點 HP。 and the stage shows 小白 at 730 HP

#### Scenario: 治癒術 heals the pet

- **GIVEN** the pet 小白 shown at 400 HP
- **WHEN** the player's skill event of 治癒術 with `heal` 0 and then a skill event with `caster` `Pet`, skill name 治癒術, `triggered` true and `heal` 300 are played
- **THEN** the log has the line a cast of the player always has and then 小白回復了 300 點 HP。, no line says the player regained HP, and the stage shows 小白 at 700 HP

<!-- @trace
source: ally-target-heals
updated: 2026-12-21
code:
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - backend/content/skills.json
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - admin/src/content/skills/SkillConverter.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
-->

---
### Requirement: The map shows and changes the stars of a continent

For the continent of the selected tab, the map SHALL show one star per entry of `stars.levels` of that area in the world list, in the menu panel at the bottom of the map, under the continent tabs, followed by `怪物 Lv +N` and `經驗 ×N` from `levelBonus` and `experienceMultiplier` of the selected star's entry; the stars SHALL change to the other continent's when another tab is selected, and SHALL be hidden with the menu panel while the place panel or the liberation panel is open and while the world list is loading. A continent with only one star SHALL show no stars and neither of the two numbers. Each star SHALL be in exactly one of four states:

| State | Which stars | Pressing it |
| --- | --- | --- |
| selected | the stars 1 to `stars.selected` | selects that number of stars; pressing the star whose number equals `stars.selected` does nothing |
| liberated | the stars above `stars.selected` up to `stars.unlocked` | selects that number of stars |
| next | the star `stars.unlocked` + 1, when the area's `liberation` is not null | opens the liberation panel (see "The map shows and completes the liberation mission of a continent") and sends no request |
| locked | every star after the next one | nothing: it SHALL NOT be a control |

The row of stars SHALL be labelled for assistive technology "星數 S，已解放到 U" with S the selected and U the liberated number; each star SHALL be labelled "N 星", followed by "，未解放" when it is next or locked, and the star whose number equals `stars.selected` SHALL be reported as pressed.

Selecting a number of stars other than the selected one SHALL send `PUT /api/world/areas/{areaId}/stars` at once, without a confirmation, with the waiting ink dots and the failure line of "Waiting and failures"; while the request is in flight and after it fails, the stars, the recommended ranges and the monster levels SHALL stay as they were. After it succeeds the map SHALL stay open, SHALL request `GET /api/world` again and SHALL show that area's stars, recommended level ranges, pins and monster levels as the new response gives them; the screen SHALL NOT work out levels itself. When the character is in that continent, the change SHALL be treated as a move is in "Map and moving" and "Settling on entry and polling": battles not yet played SHALL be discarded, the stage SHALL show no monster until the next encounter, the wait SHALL follow the response's `waitSecondsLeft` and `waitEvent`, and a response to a request sent before the change SHALL be discarded when it arrives after the change succeeded. Changing the stars of another continent SHALL NOT discard battles nor change the stage. The stars' placement, the four star pictures and the animations of a change SHALL follow the Design Source of this change's design.

#### Scenario: The four states of the stars

- **GIVEN** the world list gives 中央大陸 five `levels`, `selected` 2, `unlocked` 3 and a `liberation` with `stars` 4
- **WHEN** the map shows 中央大陸
- **THEN** the row of stars is labelled "星數 2，已解放到 3", the stars 1 and 2 are selected with the second reported as pressed, the third is liberated, the fourth is the next star labelled "4 星，未解放", and the fifth is locked and is not a control

#### Scenario: Raising the stars of the current continent

- **GIVEN** the character is in 中央平原 (recommended 1 to 5) with 2 liberated stars and 1 selected star in 中央大陸, whose second star has `levelBonus` 12 and `experienceMultiplier` 1.1, and the map is open on 中央大陸
- **WHEN** the player presses the second star
- **THEN** one `PUT /api/world/areas/central/stars` with `stars` 2 is sent, and after it succeeds the map is still open, shows two stars selected with `怪物 Lv +12` and `經驗 ×1.1`, and the 中央平原 pin and panel show the recommended range 13 to 17 and its monsters 12 levels higher, as the new world list gives them

#### Scenario: Lowering the stars and pressing the selected star

- **GIVEN** 中央大陸 has 3 liberated and 3 selected stars
- **WHEN** the player presses the third star, and then the first star
- **THEN** the first press sends nothing, and the second sends one `PUT /api/world/areas/central/stars` with `stars` 1

#### Scenario: Battles not yet played are discarded

- **GIVEN** the adventure screen still has a battle of the current continent to play
- **WHEN** the player changes that continent's stars and the request succeeds
- **THEN** that battle is not played, the stage shows no monster, and the next monster shown comes from a request sent after the change

#### Scenario: Stars that are not liberated cannot be selected

- **GIVEN** a continent with five stars of which 2 are liberated
- **WHEN** the player presses the third star
- **THEN** no request is sent, the selected stars stay as they were and the liberation panel opens; the fourth and fifth stars are not controls

#### Scenario: Every star is liberated

- **WHEN** the map shows a continent with five `levels`, `unlocked` 5 and a null `liberation`
- **THEN** every star is selected or liberated and none is next or locked

#### Scenario: A continent with one star

- **WHEN** the map shows a continent whose `stars` has one level
- **THEN** the menu panel shows its tab and no stars

#### Scenario: The change fails

- **WHEN** the request to change the stars fails
- **THEN** the hero says the failure line and the map keeps showing the stars, recommended ranges and monsters it showed before


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: The map shows and completes the liberation mission of a continent

For the continent of the selected tab whose `liberation` in the world list is not null, pressing the next star SHALL open the liberation panel from the bottom, in the place of the menu panel, which SHALL be hidden while the liberation panel is open; the panel's close button, a press on the map outside it and the back key SHALL close it and show the menu panel again, and SHALL do nothing else. The panel SHALL be closed when the map opens. The panel SHALL show, from that `liberation` and the `levels` entry of its star:

- the heading `解放 N 星` with N the liberation's `stars`, and the tags `怪物 Lv +N` and `經驗 ×N` of that star;
- one line per kill target in the given order, with the monster's picture: "擊敗 " followed by `monsterName`; below it a small note with "Lv N 以上", a full-width space and `placeName` when the target has `minimumMonsterLevel` N, and `placeName` alone when it has none; and at the right "progress / count";
- one line per delivery in the given order: "交付 " followed by `itemName`, no note, and at the right "owned / quantity" with owned limited to quantity;
- the control `解放`, enabled only while the liberation's `ready` is true; while it is disabled it SHALL give no press feedback (see the `action-feedback` capability).

Numbers on the panel SHALL be written with thousands separators, and a line whose target is full SHALL be marked as reached. The panel SHALL NOT offer accepting or abandoning and SHALL show no reward and no instruction text; the missions screen SHALL NOT show liberation missions. A continent whose `liberation` is null SHALL have no next star and no panel.

While the liberation of the selected continent is `ready`, its next star SHALL be marked as ready to liberate; a tab of another continent whose liberation is `ready` SHALL be marked the same way while it is not the selected tab. No mark SHALL be shown otherwise.

Pressing `解放` SHALL send `POST /api/world/areas/{areaId}/liberation` at once, without a confirmation, with the waiting ink dots and the failure line of "Waiting and failures"; the control SHALL NOT change its look while waiting. When it fails, the panel SHALL stay open and the stars and the progress SHALL stay as they were; the failure SHALL read "目標還沒達成" for `OBJECTIVE_INCOMPLETE`, "道具不夠" for `ITEMS_MISSING` and "已經全部解放" for `STARS_ALL_LIBERATED`. After it succeeds the panel SHALL close, the map SHALL stay open, SHALL request `GET /api/world` again and SHALL show the continent's stars as the new response gives them: the liberated star becomes a liberated star, the selected stars do not change, and the star after it becomes the next star when the new `liberation` is not null. The success SHALL be shown by the animation of that star and a capsule `解放了 N 星` for 3 seconds. Completing SHALL NOT discard battles, change the stage or change the wait. The placement and look of the panel, the ready marks and the animation SHALL follow the Design Source of this change's design.

#### Scenario: A liberation mission in progress

- **GIVEN** the world list gives 魔法王國 a `liberation` with `stars` 3, `title` "解放魔法王國・3 星", a kill target of 黑沼法師 with `progress` 12 of `count` 30, `minimumMonsterLevel` 46 and `placeName` 黑暗沼澤, a delivery of 藥草 with `owned` 7 of `quantity` 5, and `ready` false
- **WHEN** the player presses the next star of 魔法王國
- **THEN** the panel shows the heading `解放 3 星`, a line "擊敗 黑沼法師" with the note "Lv 46 以上　黑暗沼澤" and "12 / 30", a line "交付 藥草" with "5 / 5" marked as reached, and `解放` is disabled

#### Scenario: A target without a minimum level and a large count

- **GIVEN** a `liberation` whose only kill target is 飛兔 with `progress` 1200 of `count` 1200, no `minimumMonsterLevel` and `placeName` 中央平原
- **WHEN** the panel is open
- **THEN** the line reads "擊敗 飛兔" with the note "中央平原" and "1,200 / 1,200" marked as reached

#### Scenario: Closing the panel

- **GIVEN** the liberation panel of 中央大陸 is open
- **WHEN** the player presses its close button
- **THEN** the panel closes, the menu panel with the tabs and the stars is shown again and no request is sent

#### Scenario: Ready marks

- **GIVEN** the liberations of 中央大陸 and 蠻荒邊境 are both `ready` and the selected tab is 中央大陸
- **WHEN** the map is shown
- **THEN** the next star of 中央大陸 and the tab of 蠻荒邊境 are marked as ready to liberate, and the tab of 中央大陸 is not

#### Scenario: Completing from the map

- **GIVEN** 中央大陸 has 1 liberated star, its `liberation` is `ready` and its panel is open
- **WHEN** the player presses `解放` and the request succeeds
- **THEN** one `POST /api/world/areas/central/liberation` is sent, the panel closes, the map stays open, the world list is requested again, the second star is liberated with one star still selected, the third star is the next star, the capsule `解放了 2 星` shows for 3 seconds, and the battle being played goes on

#### Scenario: Liberating the last star

- **GIVEN** a continent with five stars, 4 liberated, whose `liberation` is `ready`
- **WHEN** the player presses `解放` and the new world list gives a null `liberation`
- **THEN** the fifth star is liberated and no star is next

#### Scenario: Every star is liberated

- **WHEN** the map shows a continent whose `liberation` is null
- **THEN** there is no next star, no panel and no `解放` control

#### Scenario: The completion is refused

- **WHEN** the player presses `解放` and the server answers with `ITEMS_MISSING`
- **THEN** the hero's failure line carries "道具不夠", the panel stays open and the map keeps showing the stars and the mission it showed before


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Location bar

The top of the screen SHALL show the current location as "place・sub place" (the place name alone when it has no sub place); clicking it SHALL open the map. The bar SHALL have no line about a pass or a time limit in any place. The bonus row below the bar SHALL show what the town's bonus row shows (see the `town-screen` capability); pressing it SHALL open the bonus list as a dark panel under the row, with the rows of the town's bonus list, and pressing it again SHALL close the panel. Opening the bonus list SHALL close the mission plaque's list, and the other way round, so at most one of the two is open. The settings gear at the top right SHALL open the adventure settings.

#### Scenario: The current location

- **WHEN** the character is in 中央平原・香茅綠地
- **THEN** the location bar reads "中央平原・香茅綠地" and clicking it opens the map

#### Scenario: A place that used to be restricted

- **WHEN** the character is in 廢棄洞窟
- **THEN** the location bar shows the place like any other, with no line about a pass

#### Scenario: Only one list is open

- **GIVEN** the bonus list is open
- **WHEN** the player presses the mission plaque
- **THEN** the mission list opens and the bonus list closes


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: The location bar shows the stars of the current area

When `areaStars.total` is above 1, the location bar SHALL show, between the location and the arrow, one star picture followed by the number of stars selected for the area of the current place (one picture and a number, also when the number is 1), taken from `areaStars` of the latest response among the settlements (`POST /api/adventure/offline`, `POST /api/adventure/advance`), a move, a change of stars and a liberation; when `total` is 1 it SHALL show neither. While `areaStars.liberationReady` is true the star SHALL be marked as ready to liberate, and SHALL carry no mark otherwise. The star, the number and the mark SHALL be display only: clicking the bar SHALL still open the map, and the stars SHALL NOT be changeable from the bar. The bar SHALL keep its one-line height in every place, and the bar with the longest location name of the content and the stars SHALL NOT touch the back control or the settings gear. Their placement and look SHALL follow the Design Source of this change's design.

#### Scenario: Stars on the bar

- **WHEN** a settlement answers with `areaStars` of `selected` 2, `total` 5 and `liberationReady` false
- **THEN** the location bar shows the star picture with "2" after the location and no ready mark

#### Scenario: One selected star of five

- **WHEN** a settlement answers with `areaStars` of `selected` 1 and `total` 5
- **THEN** the location bar shows the star picture with "1"

#### Scenario: The bar follows a change of stars

- **GIVEN** the bar shows "2"
- **WHEN** the player selects three stars for the current continent on the map and the request succeeds
- **THEN** the bar shows "3"

#### Scenario: An area with one star

- **WHEN** a settlement answers with `areaStars` of `total` 1
- **THEN** the location bar shows no star and no number

#### Scenario: The area can be liberated

- **WHEN** a settlement answers with `areaStars.liberationReady` true
- **THEN** the star on the location bar is marked as ready to liberate

#### Scenario: The mark goes after liberating

- **GIVEN** the star on the bar is marked as ready to liberate
- **WHEN** the player liberates the current continent on the map and the response has `areaStars.liberationReady` false
- **THEN** the star on the bar carries no mark


<!-- @trace
source: rule-specs-without-content
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
-->

---
### Requirement: Battle sprites on the stage

The stage SHALL draw the hero from the battle sprite sheet of the `job-battle-sprites` category with the key `<jobId>-male` or `<jobId>-female` by the character's sex (the key the portraits use), and the monster from the sheet of the `monster-battle-sprites` category with the encounter's `monsterId` as the key, both obtained only through the battle sprite lookup of the `content-assets` capability. A job or a monster without a sheet in the manifest, and a sheet that fails to load, SHALL be drawn with the generic sheet of its category; the name plate and the battle log SHALL keep the real name. A combatant SHALL NOT be drawn before its sheet has loaded.

Every sprite SHALL be drawn at half the size of its cell, showing one frame at a time, with the frame's horizontal centre on the combatant's standing x and the row at `anchorY` of the cell height on the ground line. The hero SHALL stand at x 104 of the 390-wide stage and the monster at x 304 unless "Large and hovering monsters keep clear of the edge and the name plate" moves it. The frames SHALL be numbered left to right, top to bottom: for a job 0 idle, 1 unused, 2 walking, 3 raised, 4 swing, 5 charging, 6 hit, 7 dodge, 8 down, 9 victory, 10 casting, 11 drinking; for a monster 0 idle, 1 lunge, 2 casting, 3 hit, 4 down.

#### Scenario: A job without a sheet shows the generic job sprite

- **GIVEN** the manifest has no `job-battle-sprites/job-13-male`
- **WHEN** a male 祈禱師 (`job-13`) is on the stage
- **THEN** the hero is drawn with the generic job sheet and its sheet data

#### Scenario: A monster without a sheet keeps its name

- **GIVEN** the manifest has no `monster-battle-sprites/monster-9`
- **WHEN** an encounter with `monster-9` named 飛兔 is played
- **THEN** the monster is drawn with the generic monster sheet and the name plate reads 飛兔

#### Scenario: A sheet that fails to load

- **GIVEN** the manifest has `monster-battle-sprites/monster-1001`
- **WHEN** its image fails to load
- **THEN** the monster is drawn with the generic monster sheet and the generic sheet's data

#### Scenario: Where a frame is drawn

##### Example: placement from the sheet data, ground line at y 294

| Sheet | Standing x | Drawn width × height | Left edge | Top edge |
| --- | --- | --- | --- | --- |
| cell 400×342, `anchorY` 0.9357 | 104 | 200×171 | 4 | 294 − 342 × 0.9357 × 0.5 = 134 (rounded) |
| cell 295×269, `anchorY` 0.9182 | 304 | 147.5×134.5 | 230.25 | 294 − 269 × 0.9182 × 0.5 = 170.5 (rounded to 0.5) |

- **WHEN** the idle frame of the sheet is placed for a combatant standing at that x
- **THEN** the frame's box is as in the table

---
### Requirement: Which frames a strike plays

For an attack event that is not `stunned`, the stage SHALL choose the attacker's motion from the event's `parts`. For the hero: when every part's `kind` is `Physical` the hero SHALL play the physical strike (raised frame, then swing frame); when every part's `kind` is `Magic` the hero SHALL play the cast (casting frame); when the parts have both kinds the hero SHALL play the physical strike if the character's `dominantAttackKind` is `Physical` and the cast if it is `Magic`. For the monster: when every part's `kind` is `Magic`, or when the event's skill has a physical look in the skill look table that names a projectile or whose first trail is `grasp`, the monster SHALL play the cast (casting frame, in place); otherwise it SHALL play the lunge. A `stunned` attack event SHALL play no motion. For the pet: when every part's `kind` is `Magic` the pet SHALL play the cast (casting frame, in place); otherwise it SHALL play the strike of "Pet poses".

#### Scenario: The hero's motion by parts and job

##### Example: hero attack events

| Parts (`kind`) | `dominantAttackKind` | Motion |
| --- | --- | --- |
| Physical | Physical | physical strike |
| Physical | Magic | physical strike |
| Magic | Magic | cast |
| Magic | Physical | cast |
| Physical, Magic | Physical | physical strike |
| Physical, Magic | Magic | cast |
| Physical (missed) | Physical | physical strike |
| none, `stunned` true | Physical | none |

- **WHEN** an attack event with `attacker` `Player` and those parts is played for a character with that `dominantAttackKind`
- **THEN** the hero's motion is as in the table

#### Scenario: The monster's motion by parts

##### Example: monster attack events

| Parts (`kind`) | Motion |
| --- | --- |
| Physical | lunge |
| Magic | cast |
| Physical, Magic | lunge |
| Physical, of a skill whose physical look names a projectile | cast |
| Physical, of a skill whose physical look's first trail is `grasp` | cast |
| none, `stunned` true | none |

- **WHEN** an attack event with `attacker` `Monster` and those parts is played
- **THEN** the monster's motion is as in the table


<!-- @trace
source: battle-effect-spec-catchup
updated: 2026-12-30
code:
  - frontend/src/game/damagePushes.ts
  - frontend/package.json
  - CLAUDE.md
  - .spectra/todos.json
  - frontend/src/assets/adventure/generic-monster-battle-sprite.json
  - frontend/src/game/breathPoints.ts
  - AGENTS.md
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/game/skillEffectTable.ts
  - backend/content/monster-skills.json
  - frontend/scripts/check-breath-points.ts
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/skillEffects.ts
  - frontend/tsconfig.node.json
  - README.md
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/render/skillEffects/support.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/damagePushes.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/breathPoints.test.ts
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/render/skillEffects/light.test.ts
-->

---
### Requirement: Hero poses

The hero's frame and displacement SHALL be a function of the hero's current action and the time since that action began, computed without React, Pixi or the DOM. A strike SHALL land 225 milliseconds after its attack event. In a physical strike the hero SHALL dash forward from its standing place by the distance between the monster's standing x and the hero's standing x minus 92, and by 8 more on the second, fourth and every further even-numbered swing of the same strike. The hero SHALL show:

| Situation | Frames |
| --- | --- |
| Nothing happening, standing still | Idle frame (0). |
| Marching (the march speed is not 0) | Walking frame (2), facing right, with the bob and lean of "Marching between fights". |
| Physical strike | Raised frame (3) from the attack event until the strike lands, moving toward the monster; swing frame (4) from the moment it lands; then the idle frame while returning to its standing place. |
| A further attack event by the hero while a physical strike is still playing | The same strike continues with one more swing landing 225 milliseconds after that event, showing the raised frame briefly before it, without a new wind-up from the standing place. |
| Cast | Casting frame (10) from the attack event until 90 milliseconds after the last strike of the cast lands, then the idle frame. |
| The hero's skill, cast as an action (not `lasting`, not `triggered`) | For one action (0.5 seconds): the casting frame (10) when the skill's `role` is `Attack` and the character's `dominantAttackKind` is `Magic`; the charging frame (5) otherwise. |
| A strike lands on the hero with at least one part hitting | Hit frame (6) for 340 milliseconds from the moment it lands. |
| A strike on the hero with no part hitting | Dodge frame (7) for 250 milliseconds, beginning 75 milliseconds before the moment the strike would land. |
| The hero is defeated | The hit frame of the strike that defeated it, then the down frame (8), kept until the next encounter or NPC, or until the bed takes the hero's place when a rest follows (see "A resting hero is shown as a bed"). |
| The monster is defeated | Victory frame (9) from 550 milliseconds after the defeat event until 1300 milliseconds after it, then the idle frame. |
| Potion | Drinking frame (11) for one action. |
| Escape | The frames of "The view follows an escaping hero": idle mirrored to face left while turning, walking (2) mirrored while it runs off and while it comes back, idle mirrored on arrival, then idle facing right. |
| A rest without defeat | No frame of the hero: the bed takes its place (see "A resting hero is shown as a bed"). |

A newer action of the hero SHALL replace the one in progress.

#### Scenario: A single physical strike

- **WHEN** an attack event with `attacker` `Player` and one physical part is played at time 0
- **THEN** the hero shows the raised frame at 100 milliseconds, the swing frame at 225 milliseconds, and the idle frame at its standing place once the return has finished

#### Scenario: A three-hit strike

- **WHEN** attack events with `attacker` `Player` and physical parts are played at 0, 167 and 333 milliseconds
- **THEN** the swing frame is shown from 225, from 392 and from 558 milliseconds, the hero does not return to its standing place between them, and it returns after the third

#### Scenario: Frames for a skill cast

##### Example: the hero's skill events, not lasting and not triggered

| `role` | `dominantAttackKind` | Frame |
| --- | --- | --- |
| Support | Physical | charging (5) |
| Support | Magic | charging (5) |
| Attack | Physical | charging (5) |
| Attack | Magic | casting (10) |

- **WHEN** the skill event is played
- **THEN** the hero shows the frame of the table for 0.5 seconds and then the idle frame

#### Scenario: A lasting or triggered skill event changes no pose

- **WHEN** a skill event with `caster` `Player` and `lasting` true, or `triggered` true, is played
- **THEN** the hero's frame does not change

#### Scenario: Hit and dodge

##### Example: monster attack events played at time 0

| Parts | Hero frame | From | Until |
| --- | --- | --- | --- |
| physical, hit | hit (6) | 225 ms | 565 ms |
| physical, missed | dodge (7) | 150 ms | 400 ms |
| physical missed and magic hit | hit (6) | 225 ms | 565 ms |

- **WHEN** the event is played
- **THEN** the hero shows that frame during that time and the idle frame after it

#### Scenario: Victory

- **WHEN** a defeat event with `loser` `Monster` is played at time 0
- **THEN** the hero shows the victory frame from 550 milliseconds until 1300 milliseconds and the idle frame after that

#### Scenario: Defeat then rest

- **WHEN** the hero is defeated and the rest event with `defeated` true is played
- **THEN** the hero shows the down frame until the bed takes its place, and the idle frame when the next encounter is played

#### Scenario: How far the hero dashes

##### Example: the hero stands at x 104

| Monster's standing x | Dash on the 1st and 3rd swing | Dash on the 2nd swing |
| --- | --- | --- |
| 304 | 108 | 116 |
| 292 | 96 | 104 |
| 287 | 91 | 99 |

- **WHEN** a physical strike of three swings is played against a monster standing at that x
- **THEN** the hero is displaced to the right by that distance while each swing frame is shown

---
### Requirement: Monster poses

The monster's frame and displacement SHALL be a function of its current action and the time since that action began, computed without React, Pixi or the DOM. A monster's strike SHALL land 225 milliseconds after its attack event. At the moment a lunge's strike lands, the lunge frame's horizontal centre SHALL be at the contact point: the larger of 170 (66 to the right of the hero's standing x, 104) and 84 + 0.5 × the lunge frame's left reach (the first number of that frame's pair in `frameReach`), so the artwork of a lunge frame that reaches far to the left stops with its left edge at x 84 instead of covering the hero. A monster standing at x is displaced by the contact point − x at that moment. The monster SHALL show:

| Situation | Frames |
| --- | --- |
| Nothing happening | Idle frame (0). |
| Lunge | Lunge frame (1) from the attack event until it is back at its standing place 500 milliseconds later, reaching the hero at 225 milliseconds. |
| Cast (an attack whose parts are all magic) | Casting frame (2) in place for one action. |
| The monster's skill, cast as an action (not `lasting`, not `triggered`) | Casting frame (2) in place for one action. |
| A strike lands on the monster with at least one part hitting | Hit frame (3) with a white flash for 300 milliseconds from the moment it lands. |
| A strike by the hero on the monster with no part hitting | Idle frame, hopping back and returning within 300 milliseconds, beginning 60 milliseconds before the moment the strike would land. |
| The monster is defeated | From the moment the defeating strike lands (225 milliseconds after the defeat event): the hit frame, then the down frame (4), fading out, gone 1100 milliseconds later. |

A monster with `hover` in its sheet data SHALL be drawn `hover` × 0.5 above the ground line in every frame except the down frame, which SHALL be drawn on the ground line. A newer action of the monster SHALL replace the one in progress, except that an attack event played while a lunge is still on its way to or at the hero SHALL continue that lunge instead of starting it again: the monster stays at the contact point for the further strike, which lands 225 milliseconds after its own event, and returns to its standing place after the last one. A lunge at the pet (an attack event whose `target` is `Pet`) SHALL follow the same times with its own contact point: the lunge frame's horizontal centre stops at 144 + 0.5 × the lunge frame's left reach, kept between 204 and 304. The pet's strike on the monster SHALL land 225 milliseconds after its attack event, like the hero's.

#### Scenario: A lunge

- **WHEN** an attack event with `attacker` `Monster` and one physical part is played at time 0
- **THEN** the monster shows the lunge frame from 0 to 500 milliseconds, is at the contact point at 225 milliseconds, and shows the idle frame at its standing place after 500 milliseconds

#### Scenario: A two-strike lunge continues

- **WHEN** two attack events with `attacker` `Monster` and one physical part each are played at times 0 and 250 milliseconds
- **THEN** the monster is at the contact point at 225 milliseconds, is still at the contact point at 300 and at 475 milliseconds without having returned to its standing place in between, and is back at its standing place showing the idle frame after the second strike's lunge ends

#### Scenario: A monster's skill

- **WHEN** a skill event with `caster` `Monster`, not lasting and not triggered, is played
- **THEN** the monster shows the casting frame for 0.5 seconds and then the idle frame

#### Scenario: Hit, miss and defeat

##### Example: hero attack events played at time 0

| Event | Monster frame | From | Until |
| --- | --- | --- | --- |
| one physical part, hit | hit (3) | 225 ms | 525 ms |
| one physical part, missed | idle (0), hopping back | 165 ms | 465 ms |
| a hit followed by the defeat event at the same time | hit (3), then down (4) | 225 ms | gone at 1325 ms |

- **WHEN** the events are played
- **THEN** the monster shows those frames during those times

#### Scenario: A hovering monster

##### Example: a sheet with `hover` 90, ground line at y 294

| Frame | Feet row drawn at y |
| --- | --- |
| idle | 249 |
| lunge | 249 |
| hit | 249 |
| down | 294 |

- **WHEN** the monster shows that frame at its standing place
- **THEN** the row at `anchorY` is drawn at that y

#### Scenario: Where a lunge meets the hero

##### Example: the hero stands at x 104 and the monster at x 304

| Lunge frame's left reach | Contact point | Displacement at the contact point | Left edge of the artwork |
| --- | --- | --- | --- |
| 110 | 170 | −134 | 115 |
| 172 | 170 | −134 | 84 |
| 215 | 191.5 | −112.5 | 84 |
| 269 | 218.5 | −85.5 | 84 |
| 303.5 | 235.75 | −68.25 | 84 |

- **WHEN** an attack event with `attacker` `Monster` and one physical part is played at time 0 for a monster whose lunge frame has that left reach
- **THEN** at 225 milliseconds the lunge frame's centre is at that contact point, the monster's displacement is as in the table, and the left edge of the frame's artwork is at that x


<!-- @trace
source: pet-stage-performance
updated: 2026-12-26
code:
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/balance-baseline/report.json
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/petPose.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - frontend/src/ui/stage/screenImages.ts
tests:
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleSprites.test.ts
-->

---
### Requirement: Skill names over the caster

When the hero casts a skill as an action (a skill event with `caster` `Player`, not `lasting` and not `triggered`), the stage SHALL show the skill's name in large text above the hero's head for one action (0.5 seconds) and SHALL NOT show the dark skill plate. When the monster casts a skill as an action (a skill event with `caster` `Monster`, not `lasting` and not `triggered`), the stage SHALL show the skill's name in the same way above the monster's head, and the monster's name plate SHALL stay visible. The hero's skill name SHALL be centred at x 110 (the hero's standing x + 6) and 150 above the ground line, whatever monster it faces. The monster's skill name SHALL be centred at the smaller of the monster's standing x and a limit set by the name's length — no limit for a name of up to three characters, 301 for four characters, 292 for five or more — so the text stays inside the right edge of the stage while it pops; its height above the ground line SHALL be the larger of 150 and (`hover` + `idleHeight`) × 0.5 + 22. A skill name SHALL be 30px, and 26px when it has five or more characters. A pet's skill, a lasting event and a triggered event SHALL show no name on the stage.

#### Scenario: Whose skills show a name

##### Example: skill events named 爆氣

| `caster` | `lasting` | `triggered` | Name on the stage |
| --- | --- | --- | --- |
| Player | false | false | 爆氣 above the hero |
| Monster | false | false | 爆氣 above the monster |
| Pet | false | false | none |
| Player | true | false | none |
| Monster | false | true | none |

- **WHEN** the skill event is played
- **THEN** the stage shows the name as in the table, for 0.5 seconds

#### Scenario: Where the skill names are centred

##### Example: names by length and the monster's standing x

| Caster | Name | Monster's standing x | Centre x |
| --- | --- | --- | --- |
| Monster | 爆氣 | 304 | 304 |
| Monster | 鬥氣解放 | 304 | 301 |
| Monster | 瘟疫的微笑 | 304 | 292 |
| Monster | 鬥氣解放 | 298 | 298 |
| Monster | 瘟疫的微笑 | 298 | 292 |
| Monster | 瘟疫的微笑 | 287 | 287 |
| Player | 鬥氣解放 | 304 | 110 |
| Player | 鬥氣解放 | 287 | 110 |

- **WHEN** the skill event is played against a monster standing at that x
- **THEN** the name is centred at that x

---
### Requirement: Large and hovering monsters keep clear of the edge and the name plate

The monster SHALL stand at x 304 whatever the size of its artwork: its sheet data SHALL NOT move where it stands. Whenever a frame is drawn, its horizontal centre SHALL be the monster's standing x plus the displacement of its current motion; no frame SHALL be moved left because its artwork reaches past the right edge of the stage, so a large monster keeps its distance from the hero. Artwork that reaches past the right edge of the 390-wide stage SHALL be cut off at the edge of the adventure screen and SHALL NOT be drawn outside the stage. During a lunge, a hit and a hop back the monster's shadow SHALL stay centred on the standing x. In a stand-off the monster SHALL step back by 12, whatever its size.

The monster's name plate SHALL be 148 wide and 34 high, with its left edge 74 to the left of the monster's standing x and its top 22 above the ground line, the same for every monster whatever its height or hover, drawn over the monster's sprite so the space above the monster's head stays free for its skill name. The name plate SHALL follow the standing x only.

#### Scenario: Where a monster stands, where its plate sits and where its skill name goes

##### Example: sheet data to placement

| Right reach of frames 0 to 4 (idle, lunge, casting, hit, down) | `hover` | `idleHeight` | Standing x | Plate left edge | Plate top above the ground line | Monster skill name centre above the ground line |
| --- | --- | --- | --- | --- | --- | --- |
| 78, 110, 82, 102, 110 | none | 200 | 304 | 230 | 22 | 150 |
| 156, 192, 188, 110, 262 | none | 316 | 304 | 230 | 22 | 180 |
| 198, 250, 194, 232, 196 | none | 320 | 304 | 230 | 22 | 182 |
| 226, 202, 299, 275, 268 | none | 405 | 304 | 230 | 22 | 224.5 |
| 120, 120, 120, 120, 120 | 90 | 160 | 304 | 230 | 22 | 150 |
| 166, 232, 176, 174, 190 | 40 | 324 | 304 | 230 | 22 | 204 |

- **WHEN** an encounter with a monster whose sheet has that data is played and the monster casts a skill
- **THEN** the monster stands at that x, its name plate is placed as in the table, and its skill name is at that height

#### Scenario: A wide frame runs past the right edge instead of moving left

##### Example: frame centres for a monster standing at x 304

| Right reach of frames 0 to 4 (idle, lunge, casting, hit, down) | Frame | Displacement of the motion | Frame centre x | Shadow centre x | Right edge of the artwork |
| --- | --- | --- | --- | --- | --- |
| 78, 110, 82, 102, 110 | down (4) | 0 | 304 | 304 | 359 |
| 156, 192, 188, 110, 262 | down (4) | 0 | 304 | 304 | 435, cut off at the screen edge |
| 226, 202, 299, 275, 268 | casting (2) | 0 | 304 | 304 | 453.5, cut off at the screen edge |
| 198, 250, 194, 232, 196 | hit (3) | 12 | 316 | 304 | 432, cut off at the screen edge |
| 198, 250, 194, 232, 196 | lunge (1) | −134 | 170 | 304 | 295 |
| 78, 110, 82, 102, 110 | idle (0), hopping back | 22 | 326 | 304 | 365 |

- **WHEN** the monster shows that frame with that displacement
- **THEN** the frame's horizontal centre is drawn at that x, the shadow is centred at that x, the name plate stays at x 230, and nothing is drawn outside the adventure screen

#### Scenario: Skill name size by length

##### Example: names

| Name | Size |
| --- | --- |
| 爆氣 | 30px |
| 鬥氣解放 | 30px |
| 瘟疫的微笑 | 26px |

- **WHEN** the skill's name is shown over its caster
- **THEN** the text has that size

#### Scenario: A stand-off steps every monster back the same

##### Example: idle right reach and the step

| Idle frame right reach | Standing x | Step back in a stand-off |
| --- | --- | --- |
| 100 | 304 | 12 |
| 198.5 | 304 | 12 |
| 226 | 304 | 12 |

- **WHEN** the battle ends in a stand-off
- **THEN** the monster steps back by the value in the table

---
### Requirement: Marching between fights

Between fights the hero SHALL march in place while the background scrolls. The march speed and the distance marched SHALL be a function of the events played on the stage and of the time since each was played, computed without React, Pixi or the DOM; the distance is the integral of the speed over time and SHALL be kept across fights, starting again from 0 only when the stage is cleared: by a move, or by a battle restarted at the same place (for example after the star level is changed). Full speed is 64 stage pixels per second. The speed SHALL be:

| Situation | Speed |
| --- | --- |
| Nothing has been played on this stage yet and no rest is shown (the screen was just entered, or the player just moved) | Full speed at once. |
| An encounter or an NPC encounter is played | Falls linearly from the speed at that moment to 0 over 500 milliseconds. |
| A defeat event with `loser` `Monster` | 0 until 1300 milliseconds after the event (the victory pose), then rises linearly to full speed over 500 milliseconds and stays there. |
| A timeout event | 0 until 1400 milliseconds after the event, then rises linearly to full speed over 500 milliseconds and stays there; the monster fades out over 400 milliseconds from 1400 milliseconds, and each side's step back is undone over those 500 milliseconds. |
| An escape event | As "The view follows an escaping hero" says. |
| A rest is played, or a rest is shown on a stage that resumed into it | 0 from that moment, and 0 after the rest until the next encounter or NPC encounter; a start that had not begun yet is cancelled. A rest played while an escape is still being shown does not cut the escape short: the speed follows the escape's timeline to 0 at 2300 milliseconds and stays 0 from then on. |
| A defeat event with `loser` `Player` | 0. |

The march SHALL NOT end when an interval's seconds run out: the hero keeps marching at full speed until the next encounter, NPC encounter or rest is played, however long that takes to arrive. While the speed is not 0 the hero SHALL show its walking frame; it SHALL bob by at most 4 pixels and lean by at most 0.08 radians, and its height SHALL be scaled about its feet by 1 − 0.025 × cos(2π × distance ÷ 30) × k, where k = min(1, 1.4 × speed ÷ 64) is the same factor as the bob and the lean; all three are scaled down with the speed and are 0 (a height scale of exactly 1) when the speed is 0. While the hero marches between fights the 「下一場」 plate SHALL count down to the next fight, as the `battle-pacing` capability's "The adventure screen counts down to the next fight" says.

#### Scenario: From a defeated monster to the next encounter

##### Example: a defeat event with `loser` `Monster` at time 0, then an encounter at 5500 milliseconds

| Time (ms) | Speed (px/s) | Distance since the defeat (px) |
| --- | --- | --- |
| 1000 | 0 | 0 |
| 1300 | 0 | 0 |
| 1550 | 32 | 4 |
| 1800 | 64 | 16 |
| 2800 | 64 | 80 |
| 5500 | 64 | 252.8 |
| 5750 | 32 | 264.8 |
| 6000 | 0 | 268.8 |
| 7000 | 0 | 268.8 |

- **WHEN** the events are played
- **THEN** the march has the speed and the distance of the table at each time

#### Scenario: The next encounter arrives late

- **WHEN** a defeat event with `loser` `Monster` is played at time 0, an interval of 5 seconds is played at the same time 0, and the next encounter is not played until 9000 milliseconds
- **THEN** the speed is 64 at 6000 and at 8900 milliseconds, falls from 9000 milliseconds and is 0 at 9500 milliseconds, and the 「下一場」 plate is shown from 1300 milliseconds until the encounter is played at 9000 milliseconds, reading 4 at first and 1 from 4000 milliseconds on

#### Scenario: A stage with nothing played yet

- **WHEN** the adventure screen is entered, or the player moves to another place, and no event has been played and no rest is shown
- **THEN** the speed is 64, the hero shows its walking frame, and no monster, name plate is shown, and no 「下一場」 plate unless seconds left of a wait were reported (see the `battle-pacing` capability, "A move keeps the wait in view")

#### Scenario: A rest cancels the start

- **WHEN** a defeat event with `loser` `Monster` is played at time 0 and a rest event at 500 milliseconds
- **THEN** the speed is 0 at 1300, 1800 and 5000 milliseconds

#### Scenario: After a timeout

##### Example: a timeout event at time 0

| Time (ms) | Speed (px/s) |
| --- | --- |
| 1000 | 0 |
| 1400 | 0 |
| 1650 | 32 |
| 1900 | 64 |
| 4000 | 64 |

- **WHEN** the timeout event is played
- **THEN** the speed follows the table, the "膠著" seal is gone at 1400 milliseconds, and the monster is no longer shown from 1800 milliseconds

#### Scenario: The hero stands still after a rest

- **WHEN** a rest is shown and the next encounter is played when it ends
- **THEN** the speed is 0 throughout and the hero shows its idle frame at its standing place when the encounter is played


<!-- @trace
source: next-fight-countdown
updated: 2026-12-28
code:
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - tools/assets/src/cli.ts
  - frontend/src/game/stageModel.ts
  - frontend/src/assets/adventure/march-central-plain-far.webp
  - docs/art/README.md
  - tools/assets/src/missing.ts
  - tools/assets/src/preview.ts
  - tools/assets/src/process.ts
  - frontend/src/assets/adventure/march-central-plain-ground.webp
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/battlePlayback.ts
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - tools/assets/src/marchBackground.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/render/marchLayers.ts
  - frontend/src/ui/adventure/MarchBackground.tsx
  - frontend/src/assets/adventure/march-central-plain-mid.webp
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/render/marchLayers.test.ts
  - frontend/src/ui/adventure/MarchBackground.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/marchBackground.test.ts
-->

---
### Requirement: The stage background is three layers that scroll with the march

The stage background SHALL be three layers drawn back to front — far, middle and ground — each repeating horizontally without a seam. Every layer SHALL be drawn at the same scale, the ground line divided by 742, so that row 742 of the ground layer's image lies on the ground line. Each layer SHALL be shifted horizontally by the distance marched times its ratio — far 0.12, middle 0.35, ground 1 — wrapped into one drawn width of that layer: shift = −((((distance × ratio) mod width) + width) mod width), so that a distance going backward never uncovers the left edge. The drawn width SHALL be taken from the loaded image, not from a fixed number.

Every place SHALL use its own three layers: the `march-backgrounds` content images with the keys `<place id>-far`, `<place id>-mid` and `<place id>-ground` (see the `content-assets` capability, "March background images"). When any of the three is not in the content manifest, or any of the three fails to load, the stage SHALL show the shared generic three layers bundled with the game instead, all three together and never mixed with the place's own. While the place's layers are still loading the stage SHALL show the generic three layers. The stage SHALL request only the layers of the current place. The stage SHALL NOT show the `battlefields` content image of the place. Which layers a place uses SHALL be answered by one lookup in `src/render`.

#### Scenario: Which layers a place uses

##### Example: a manifest that has all three layers of places 1 and 7, and only `9-far` and `9-mid` of place 9

| Place id | Layers |
| --- | --- |
| 1 | `march-backgrounds` `1-far`, `1-mid`, `1-ground` |
| 7 | `march-backgrounds` `7-far`, `7-mid`, `7-ground` |
| 9 | the generic far, middle and ground |
| 21 | the generic far, middle and ground |

- **WHEN** the adventure stage of that place is shown
- **THEN** it shows those three layers and requests no `battlefields` image

#### Scenario: A layer fails to load

- **WHEN** the stage of place 7 is shown and `7-mid` fails to load
- **THEN** all three layers shown are the generic ones

#### Scenario: Moving to another place

- **WHEN** the player moves from place 1 to place 7
- **THEN** the layers of place 7 are requested, the layers of no other place are requested, and the generic layers are shown until those of place 7 have loaded

#### Scenario: How far each layer has shifted

##### Example: every layer drawn 800 wide

| Distance marched | Far shift | Middle shift | Ground shift |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 100 | −12 | −35 | −100 |
| 1000 | −120 | −350 | −200 |
| −230 | −772.4 | −719.5 | −570 |

- **WHEN** the march has gone that distance
- **THEN** each layer is shifted by the value in the table, and every shift lies between −800 (exclusive) and 0 (inclusive)


<!-- @trace
source: march-backgrounds-per-place
updated: 2026-12-28
code:
  - docs/art/README.md
  - frontend/src/game/stageModel.ts
  - tools/assets/src/preview.ts
  - frontend/src/render/marchLayers.ts
  - frontend/src/assets/adventure/march-central-plain-far.webp
  - tools/assets/src/process.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - tools/assets/src/missing.ts
  - frontend/src/assets/adventure/march-central-plain-ground.webp
  - frontend/src/ui/adventure/AdventureStage.tsx
  - tools/assets/src/cli.ts
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/adventure/MarchBackground.tsx
  - frontend/src/assets/content-manifest.json
  - tools/assets/src/marchBackground.ts
  - frontend/src/assets/adventure/march-central-plain-mid.webp
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/render/marchLayers.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/MarchBackground.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/assets/src/marchBackground.test.ts
-->

---
### Requirement: The next monster slides in from the right

When an encounter is played the monster SHALL rush in from beyond the right edge of the stage, overshoot its standing place toward the hero, and settle back on it, showing its idle frame at its usual height (a hovering monster keeps its hover), without dust. Until the encounter is played the monster SHALL NOT be shown: the monster to show is taken from the encounter event, and the screen SHALL NOT ask for the next monster earlier.

The monster's displacement from its standing place and its tilt SHALL be functions of the time t since the encounter, in seconds, computed without React, Pixi or the DOM, with their constants in `src/motion/timings.ts`. With clamp(u) = u limited to 0…1, E(u) = 4u³ for u < 0.5 and 1 − (2 − 2u)³ ÷ 2 otherwise, v = clamp(t ÷ 0.5), w = clamp((t − 0.5) ÷ 0.2), and D = 394 − the monster's standing x + 0.5 × the left reach of its idle frame (the first number of that frame's pair in `frameReach`):

- displacement = D × (1 − v)² − 10 × E(v) × (1 − E(w)), positive to the right. At t = 0 it is D, which puts the whole frame 4 beyond the right edge; at 0.5 seconds it is −10, that is 10 past the standing place toward the hero; from 0.7 seconds on it is 0.
- tilt, in radians about the monster's feet, negative leaning toward the hero = −0.09 × sin(π × clamp(t ÷ 0.42)) + 0.07 × sin(π × clamp((t − 0.42) ÷ 0.28)): forward while rushing, back while braking, 0 from 0.7 seconds on.

The monster SHALL stand still from 0.7 seconds until the first round, which begins 1 second after the encounter. Its shadow and its name plate SHALL move with the displacement; the name plate SHALL NOT tilt. While the entrance is playing (the first 0.7 seconds), the limit of "Large and hovering monsters keep clear of the edge and the name plate" that keeps every frame's centre at or left of 386 − 0.5 × its right reach SHALL NOT apply; it applies again from 0.7 seconds on.

Every encounter that is played SHALL get this entrance, measured from the moment that encounter is played — also when it arrives late and when several fights received in one response are played one after another. A fight that is not played (it is only summarised in the log) SHALL show no entrance.

#### Scenario: Where the monster is during its entrance

##### Example: a monster standing at x 304 whose idle frame reaches 80 to the left (D = 130)

| Time since the encounter (ms) | Displacement | Tilt (rad) |
| --- | --- | --- |
| 0 | 130 | 0 |
| 100 | 82.88 | −0.0612 |
| 250 | 27.5 | −0.086 |
| 400 | −4.48 | −0.0134 |
| 500 | −10 | 0.0547 |
| 600 | −5 | 0.0631 |
| 700 | 0 | 0 |
| 1000 | 0 | 0 |

- **WHEN** the encounter is played
- **THEN** the monster and its shadow have the displacement and the monster the tilt of the table (to within 0.01 and 0.0001), and the name plate has the same displacement and no tilt

#### Scenario: Another standing place and reach

##### Example: a monster standing at x 286.8 whose idle frame reaches 189.5 to the left (D = 201.95)

| Time since the encounter (ms) | Displacement |
| --- | --- |
| 0 | 201.95 |
| 500 | −10 |
| 700 | 0 |

- **WHEN** the encounter is played
- **THEN** the monster has the displacement of the table

#### Scenario: Two fights from one response

- **WHEN** one response carries two fights and their encounters are played at 0 and at 12000 milliseconds
- **THEN** each monster starts beyond the right edge at the moment its own encounter is played and stands at its standing place 700 milliseconds later

---
### Requirement: A resting hero is shown as a bed

While a rest is shown, the hero's sprite and shadow SHALL be replaced by the shared bed picture, the same for every job and sex, standing on the ground line with its centre 24 to the left of the hero's standing x (x 80), with three letters "Z" rising from it one after another for as long as the bed is shown. The wording and the countdown of the rest plate are unchanged. The bed SHALL take the hero's place as follows:

| Situation | When the bed takes the hero's place |
| --- | --- |
| A rest without defeat is played | The hero fades out and the bed fades in over 350 milliseconds, beginning when the rest event is played. |
| A rest after a defeat | The hero shows its down frame first; the same 350-millisecond change begins 1600 milliseconds after the defeating strike lands, which is 1825 milliseconds after the defeat event. |
| A rest played while an escape is still being shown | The change begins when the hero has come back and turned, 2600 milliseconds after the escape event, or when the rest event is played if that is later. |
| A rest played while a timeout's seal is still shown | The change begins when the seal is gone, 1400 milliseconds after the timeout event, or when the rest event is played if that is later. The rest's plate is shown from the same moment, not while the seal is shown. |
| The stage resumes into a rest (after a move, on entering the screen, on returning to the foreground) | The bed is shown at once without the change, whether or not the rest follows a defeat. |
| The rest ends: the next encounter or NPC encounter is played | The bed fades out over 350 milliseconds and the hero shows its idle frame at its standing place. |

When the bed takes the hero's place and when it leaves SHALL be computed in `src/game`, without React, Pixi or the DOM; the screen only applies the result.

#### Scenario: A rest after a won fight

- **WHEN** a rest event with `defeated` false is played at time 0
- **THEN** the bed is marked as shown from time 0, the hero's sprite and shadow are not shown once 350 milliseconds have passed, and the plate reads "旅館休息"

#### Scenario: A rest after a defeat

- **WHEN** a defeat event with `loser` `Player` is played at time 0 and the rest event with `defeated` true at 500 milliseconds
- **THEN** the hero shows its down frame at 1000 milliseconds, the bed is marked as shown from 1825 milliseconds, and the plate "倒下了" is shown from 500 milliseconds

#### Scenario: A rest after an escape waits for the hero to come back

- **WHEN** an escape event is played at time 0 and a rest event at 500 milliseconds
- **THEN** the escape is shown to its end, the bed is marked as shown from 2600 milliseconds, and the hero does not start marching

#### Scenario: Resuming into a rest

- **WHEN** the stage resumes into a rest with 12 seconds left, with `defeated` true or false
- **THEN** the bed is shown at once and neither the down frame nor the idle frame of the hero is shown

#### Scenario: The rest ends

- **WHEN** an encounter is played after a rest
- **THEN** the bed is no longer marked as shown and the hero shows its idle frame

---
### Requirement: The view follows an escaping hero

When an escape is played, the hero SHALL run off the left edge, the background SHALL scroll backward as if the view followed it, and the hero SHALL come back to its standing place and march on. With the escape event at time 0:

| Time (ms) | What is shown |
| --- | --- |
| 0 to 120 | The hero turns: its idle frame mirrored to face left, with a small hop. |
| 120 to 1020 | The hero, in its walking frame mirrored to face left, moves left by its standing x + 80 (184), slowly at first; three puffs of dust rise at its feet at 120, 340 and 560, each lasting 600. Its shadow leaves with it. |
| 700 to 2300 | The march speed is negative, so the background scrolls backward: 0 at 700, falling linearly to −192 px/s at 1000, held until 1800, rising linearly to 0 at 2300 — 230.4 pixels backward in all. The monster moves right by the same distance as the ground and fades out over 400 from 2100. |
| 1400 to 2300 | The hero, still in its walking frame mirrored to face left, slides back from 184 to the left of its standing place to its standing place, slowing down as it arrives. |
| 2300 to 2450 | The hero stands in its idle frame mirrored to face left. |
| 2450 to 2600 | The hero turns to face right, with a small hop. |
| from 2600 | The march speed rises linearly from 0 to 64 px/s over 500 and stays there until the next encounter, NPC encounter or rest — unless a rest has been played, in which case the bed takes the hero's place instead (see "A resting hero is shown as a bed"). |

A rest played while the escape is still being shown SHALL NOT cut it short: the hero, its shadow, the background and the monster (moving right with the ground and fading out from 2100) follow the table above to 2600 milliseconds, and only the start at 2600 is replaced by the bed. The rest's plate is shown from 2600 as well, not while the escape is shown. An encounter or NPC encounter played before 2600 ends the escape at once.

The speed, the distance and the hero's displacement and frame SHALL come from the same functions of time as the rest of the march and of the hero's poses.

#### Scenario: The background during an escape

##### Example: an escape event at time 0 and nothing else played

| Time (ms) | Speed (px/s) | Distance since the escape (px) |
| --- | --- | --- |
| 500 | 0 | 0 |
| 850 | −96 | −7.2 |
| 1000 | −192 | −28.8 |
| 1800 | −192 | −182.4 |
| 2050 | −96 | −218.4 |
| 2300 | 0 | −230.4 |
| 2600 | 0 | −230.4 |
| 2850 | 32 | −226.4 |
| 3100 | 64 | −214.4 |

- **WHEN** the escape is played
- **THEN** the march has the speed and the distance of the table at each time

#### Scenario: Where the hero is during an escape

##### Example: a hero standing at x 104, escape event at time 0

| Time (ms) | Displacement | Frame | Facing |
| --- | --- | --- | --- |
| 60 | 0 | idle (0) | left |
| 1020 | −184 | walking (2) | left |
| 1400 | −184 | walking (2) | left |
| 2300 | 0 | idle (0) | left |
| 2600 | 0 | idle (0) | right |
| 3200 | 0 | walking (2) | right |

- **WHEN** the escape is played
- **THEN** the hero has the displacement, frame and facing of the table at each time

---
### Requirement: Damage numbers on the same target do not overlap

The damage numbers of one damage cue form a group on its target (the monster, the hero or the pet). While a group is still shown, every later group that appears on the same target SHALL push it up: the newest group SHALL appear at the target's usual place, and each earlier group still shown SHALL be shifted up by one line height for every line of its own and of every group between it and the newest one on the same target (a group's first line stays at the top and its further lines run downwards, so an earlier group has to clear its own height; the newest group's lines are not counted). A group's own lines SHALL keep their order, colours, marks, stagger and duration. Groups SHALL be ordered by the moment their first number lands, not by the order their cues arrive, and a group SHALL begin to push the others one push duration before it lands. While a target shows more than one line (a group of several lines, or any group that is pushed), its critical numbers SHALL be drawn smaller than a lone critical number, and when the column would not fit above the target it SHALL shrink as a whole so that it stays on the stage and clear of the controls at the top. Groups on different targets SHALL NOT affect one another. A group that has finished and been removed SHALL no longer count. The order of the groups, the number of lines each group is pushed and the largest push on each target SHALL be computed in `src/game` and the screen SHALL only apply them.

#### Scenario: A follow-up hit pushes the first number up

- **GIVEN** a damage group of 1 line is shown on the monster
- **WHEN** a second damage group of 1 line appears on the monster before the first is removed
- **THEN** the second group is at the monster's usual place and the first group is shifted up by 1 line

##### Example: lines each group is pushed

| Groups shown on the monster, oldest first (lines) | Lines each is pushed, oldest first |
| --- | --- |
| 1 | 0 |
| 1, 1 | 1, 0 |
| 2, 1 | 2, 0 |
| 1, 2 | 1, 0 |
| 2, 1, 2 | 3, 1, 0 |

#### Scenario: Other targets are not pushed

- **GIVEN** a damage group is shown on the monster
- **WHEN** a damage group appears on the hero
- **THEN** neither group is shifted

#### Scenario: A removed group no longer pushes or is pushed

- **GIVEN** a damage group on the monster has finished and been removed
- **WHEN** a new damage group appears on the monster
- **THEN** the new group is at the usual place and is not shifted

#### Scenario: The later landing is the newest

- **GIVEN** a damage group of 1 line whose number lands at 400 milliseconds and, arriving after it, a group of 1 line on the same target whose number lands at 300 milliseconds
- **WHEN** both are shown
- **THEN** the group landing at 400 milliseconds is at the usual place and the other is shifted up by 1 line

##### Example: largest push on a target

| Groups shown on the monster, oldest landing first (lines) | Largest push on the monster |
| --- | --- |
| 1 | 0 |
| 1, 1 | 1 |
| 2, 1, 2 | 3 |


<!-- @trace
source: battle-effect-spec-catchup
updated: 2026-12-30
code:
  - frontend/src/game/damagePushes.ts
  - frontend/package.json
  - CLAUDE.md
  - .spectra/todos.json
  - frontend/src/assets/adventure/generic-monster-battle-sprite.json
  - frontend/src/game/breathPoints.ts
  - AGENTS.md
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/game/skillEffectTable.ts
  - backend/content/monster-skills.json
  - frontend/scripts/check-breath-points.ts
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/skillEffects.ts
  - frontend/tsconfig.node.json
  - README.md
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/render/skillEffects/support.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/damagePushes.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/breathPoints.test.ts
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/render/skillEffects/light.test.ts
-->

---
### Requirement: Map opened from another screen

When another screen opens the map for a place and an optional sub place, the map SHALL be shown as a full page by itself: it SHALL request `GET /api/world`, SHALL open on the continent of that place with that place's panel open, and SHALL select the given sub place (or, when none is given, the sub place the panel selects by its own rule). No adventure request other than the world list, a star change, a liberation and the move SHALL be made, and no battle SHALL be started by opening the map. Closing the map without moving SHALL return to the screen that opened it. After a successful `前往` the adventure screen SHALL be shown at the new place as when entered from the town, and SHALL NOT return to the screen that opened the map. The map's loading and load failure SHALL behave as in "Map and moving", with `返回` returning to the screen that opened it. When the forge opened the map, the map's back button SHALL read `鐵舖`; when the missions screen opened it (see the `missions-screen` capability, "Where objectives come from"), the back button SHALL read `任務板`.

#### Scenario: Opened on a place and a sub place

- **WHEN** the map is opened for place 2 and sub place 3
- **THEN** the map shows the continent of place 2 with place 2's panel open and sub place 3 selected

#### Scenario: Opened on the place the character is in

- **WHEN** the map is opened for the character's own place without a sub place
- **THEN** the panel selects the character's own sub place and `前往` is disabled with `目前在這裡`

#### Scenario: Closing does not start a battle

- **WHEN** the player closes the map without pressing `前往`
- **THEN** no adventure request other than the world list was made

#### Scenario: Opened from the missions screen

- **WHEN** the missions screen opens the map for a place and the player presses the map's back button `任務板`
- **THEN** the missions screen is shown and no battle was started


<!-- @trace
source: mission-talk-screen
updated: 2026-12-30
code:
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/missions/board-frame.webp
  - frontend/src/ui/companions/HeadCard.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/api/forgeData.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/missions/pin-red.webp
  - frontend/src/game/shopTalk.ts
  - frontend/src/game/companionsPlaces.ts
  - frontend/src/ui/SourceVisit.tsx
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/missions/MissionBoard.tsx
  - frontend/src/ui/missions/MissionHand.tsx
  - frontend/src/game/forgePlaces.ts
  - frontend/src/ui/missions/MissionPanel.tsx
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/assets/missions/board-wall.webp
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/companions/PetPanel.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/ui/kit/HeadCard.tsx
  - frontend/src/ui/missions/MissionsWithSources.tsx
  - frontend/src/ui/missions/missionScreenTesting.tsx
  - backend/EndlessBattle.Application/World/ItemSourceReader.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/PetMeters.tsx
  - frontend/src/ui/forge/ForgeWithSources.tsx
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - frontend/src/ui/missions/LiseSay.tsx
  - frontend/src/ui/missions/CompletedPanel.tsx
  - frontend/src/ui/items/SourceLines.tsx
  - frontend/src/ui/missions/MissionPicture.tsx
  - frontend/src/ui/kit/ConditionTag.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/missions/cork.webp
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/missions/MissionTalkCards.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/assets/missions/guild-wall.webp
  - frontend/src/ui/companions/ContractPanel.tsx
  - frontend/src/ui/clerk/ClerkTalk.tsx
  - frontend/src/game/missionTalk.ts
  - frontend/src/ui/companions/PetFruitsPanel.tsx
  - frontend/src/game/missions.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/missions/HandCards.tsx
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/ui/forge/ForgeArrival.test.tsx
  - frontend/src/ui/feedback/useLoad.test.tsx
  - frontend/src/ui/missions/LiseSay.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/game/companionsPlaces.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - frontend/src/ui/MissionSourceVisits.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: An offline report from the map is shown on entering the adventure

The offline report carried by the response of a move, a star change or a liberation SHALL be handled exactly as the report carried by using an item (see "An offline report from using an item is shown on entering the adventure"): kept when it meets the conditions of the offline summary popup, discarded otherwise, replaced only by a longer one, and shown once, with its level-up popup, the next time the adventure screen is entered. This SHALL hold wherever the map was opened from, including the adventure screen itself.

#### Scenario: Going to a place from the forge after eight hours away

- **WHEN** the player returns after 8 hours, opens the map from the forge and presses `前往`, and the move's response carries an offline report of 8 hours with 900 battles
- **THEN** the adventure screen opens and the offline summary popup shows that report once

#### Scenario: Changing stars and closing the map

- **WHEN** the player returns after 2 hours, opens the map from the forge, changes the stars of a continent whose response carries an offline report of 2 hours with battles, and closes the map
- **THEN** no popup is shown at the forge, and the next time the adventure screen is entered the offline summary popup shows that report once

#### Scenario: A short settlement is not kept

- **WHEN** the map is opened from the adventure screen and a move's response carries an offline report of 3 seconds
- **THEN** nothing is kept and no popup is shown for it

<!-- @trace
source: forge-material-sources
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/balance-baseline/report.json
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - frontend/src/ui/forge/RecipeCard.tsx
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/jobs/testData.ts
  - frontend/src/api/schema.ts
  - frontend/src/game/itemSources.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/content/jobs.json
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/api/characterData.ts
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/game/bagStats.ts
  - frontend/src/game/journalSlide.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/game/forgeResults.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/bagText.ts
  - admin/src/api/schema.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Application/Missions/CompletedMissions.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/forge.ts
  - frontend/src/api/adventureData.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/ForgeCard.tsx
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
tests:
  - frontend/src/test/setup.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/itemSources.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/forgeResults.test.ts
-->

---
### Requirement: The pet is drawn with its monster's battle sprite

On the stage the pet SHALL be drawn with the battle sprite of its monster (`monster-battle-sprites/<petMonsterId>`), mirrored to face right, and with the generic monster sprite, mirrored, when that sprite is missing or fails to load. The shared pet silhouette SHALL NOT be used on the stage. With w = 0.5 × (the idle frame's left reach + its right reach) and h = 0.5 × `idleHeight`, the pet's scale SHALL be k = 0.5 × the smallest of 0.72, 78 ÷ w and 84 ÷ h, and all five frames SHALL be drawn at k times the size of the artwork. The pet's standing x SHALL be the larger of 44 and 4 + k × the idle frame's right reach, so the mirrored idle frame keeps 4 clear of the left edge, and its feet SHALL be 6 above the ground line. A pet whose sheet data has `hover` SHALL be drawn `hover` × k higher, except while it is idle for the round and in its down frame, when it is on the ground. The pet SHALL be drawn under the hero's sprite, which it is allowed to overlap, and over the hero while it is out in front: from 125 to 425 milliseconds of its own strike, from 60 milliseconds of a guard until it is halfway back, and during its fall. The hero's standing x SHALL NOT change for a pet.

#### Scenario: A small pet and a large pet

##### Example: scale and standing x

| Idle left reach, right reach | `idleHeight` | w | h | k | Standing x |
| --- | --- | --- | --- | --- | --- |
| 60, 70 | 160 | 65 | 80 | 0.36 | 44 |
| 150, 170 | 300 | 160 | 150 | 0.24375 | 45.4375 |
| 90, 260 | 200 | 175 | 100 | 0.222857… (0.5 × 78 ÷ 175) | 61.94… |

- **WHEN** a pet whose monster has the sheet data of a row enters
- **THEN** every frame of the pet is drawn at k times the artwork and its feet are centred at the standing x of that row

#### Scenario: A monster without its own sprite

- **GIVEN** the manifest has no `monster-battle-sprites` entry for the pet's monster
- **WHEN** the pet enters
- **THEN** the pet is drawn with the generic monster sprite, mirrored, scaled and placed by the same rule

#### Scenario: A hovering pet

- **GIVEN** a pet whose sheet data has `hover` 90 and whose k is 0.36
- **WHEN** it stands on the field, and later is idle for a round
- **THEN** it is drawn 32.4 above its feet line while standing and on the ground while idle


<!-- @trace
source: pet-stage-performance
updated: 2026-12-26
code:
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/balance-baseline/report.json
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/petPose.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - frontend/src/ui/stage/screenImages.ts
tests:
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleSprites.test.ts
-->

---
### Requirement: The pet's bar and the empty slot

A pet on the field SHALL have an HP bar and no name on the stage: a frame 44 wide and 10 high holding a bar 40 wide and 6 high, centred on the pet's standing x with its top edge 1 below the ground line. The bar SHALL stay at the standing x while the pet jumps away from it. Its fill SHALL use one colour above 50% of the maximum, a second colour above 25% and a third at 25% or below; the three colours SHALL be CSS variables of `theme.css`. The bar SHALL be removed at once when the pet leaves at the end of a fight and SHALL fade with the pet when it falls. While a fight carries a pet that has not entered in that fight, the stage SHALL show an empty slot at the pet's standing place: a dashed ellipse 48 wide and 13 high centred on the standing x, 2 below the ground line. The slot SHALL NOT be shown after the pet has fallen in that fight, and SHALL NOT be shown between fights.

#### Scenario: Bar colour by share

##### Example: a pet with 228 maximum HP

| HP | Colour |
| --- | --- |
| 228 | first |
| 115 | first |
| 114 | second |
| 58 | second |
| 57 | third |
| 1 | third |

- **WHEN** the pet's bar shows the HP of a row
- **THEN** its fill has the colour of that row

#### Scenario: When the slot is shown

- **WHEN** an encounter with `petName` 小白 and `petOnField` false is played, then a pet-enter event, then a pet-defeat event, and later the fight ends
- **THEN** the slot is shown from the encounter until the pet enters, is not shown while the pet is on the field or after it fell, and is not shown between fights

#### Scenario: A fight without a pet

- **WHEN** an encounter with no `petName` is played
- **THEN** neither a slot nor a bar is shown


<!-- @trace
source: pet-stage-performance
updated: 2026-12-26
code:
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/balance-baseline/report.json
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/petPose.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - frontend/src/ui/stage/screenImages.ts
tests:
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleSprites.test.ts
-->

---
### Requirement: Pet poses

The pet's frame, displacement, scale change and visibility SHALL be a function of its current action and the time since that action began, computed without React, Pixi or the DOM. Times are milliseconds from the event that starts the action unless a row says otherwise; a strike on or by the pet lands at 225. The pet SHALL show:

| Situation | Motion |
| --- | --- |
| Standing | Idle frame (0), breathing. |
| Entrance (a pet-enter event that does not follow a `PetRevived` skill event) | Idle frame falling onto the standing place from 140 above it, landing at 225 and settled by 500. |
| Strike (an attack by the pet with a part that is not magic) | Crouching in place until 125; lunge frame (1) jumping to the monster's standing x − 78, there at 225 when the strike lands, held until 300; idle frame jumping back, home by 500. |
| Cast (an attack by the pet whose parts are all magic) | Casting frame (2) in place for one action; the strike lands at 225. |
| Guard (an attack that is not `stunned` whose `target` is `Pet`, or a monster's skill event with `opponent` `Pet`, damage, and neither `lasting` nor `triggered`) | Jumping to the guard place, there by 150, held until 310, back at the standing place by 500. When at least one part hits, the hit frame (3) with a white flash for 320 milliseconds from 225. |
| A `lasting` skill event with damage on the pet | The pet does not jump to the guard place: it stays where it is — at its standing place, or on the way back from a guard or a strike still in progress, which goes on — and shows the hit frame for 320 milliseconds from the event. |
| A `triggered` skill event with damage on the pet (damage reflected from the pet's own strike) | The pet does not jump to the guard place: the motion in progress goes on. The damage lands when the pet's strike lands, 225 after the event: the hit frame shows for 320 milliseconds from then and the number floats up, white, over where the pet is, whether or not the event is marked `trueDamage`. |
| Idle for the round (a pet-idle event) | Idle frame flattened and greyed, on the ground, until the next round event. |
| Fall (a pet-defeat event) | The hits left in the action that brought the pet to 0 HP land on it first, as guards with its bar at 0 (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"), and the pet-defeat event follows the last of them. From the moment the damage of the event before the pet-defeat event lands (225 after an attack event or a `triggered` skill event, at once for a `lasting` event): the hit frame, the down frame (4) from 150, fading from 330, gone by 600. The pet falls where it is and does not jump back. |

An attack by the pet that begins while its strike is still on its way to the monster or held there SHALL continue that strike instead of starting it again: the pet stays in front of the monster for the further hit, which lands 225 after its own event, and jumps back after the last one. A guard that begins while the pet is still on its way to the guard place or held there SHALL continue it: the pet stays for the further strike, which lands 225 after its own event, and returns after the last one. A guard that begins while the pet is already on its way back SHALL start again from where the pet is. A `stunned` attack whose `target` is `Pet` SHALL NOT move the pet. A newer action of the pet SHALL otherwise replace the one in progress. A round event SHALL NOT cut a fall, a return or a leave short: each plays for its own time.

#### Scenario: An entrance

- **WHEN** a pet-enter event is played and the next event is a round event
- **THEN** the pet is 140 above its standing place at 0, on it at 225 and standing in its idle frame at 500

#### Scenario: A strike and a cast

##### Example: the monster stands at x 292

| The pet's attack | At 225 | At 500 |
| --- | --- | --- |
| one physical part | lunge frame at x 214 | idle frame at the standing place |
| one physical and one magic part | lunge frame at x 214 | idle frame at the standing place |
| one magic part | casting frame at the standing place | idle frame at the standing place |

- **WHEN** the pet's attack of a row is played
- **THEN** the pet is where the row says at those times

#### Scenario: A guard, hit and missed

- **WHEN** the monster's attack with `target` `Pet` is played, once with a part that hits and once with no part hitting
- **THEN** both times the pet is at x 164 from 150 to 310 and back at its standing place at 500; it shows the hit frame from 225 to 545 the first time and no hit frame the second

#### Scenario: Two strikes in a row on the pet

- **WHEN** a second attack with `target` `Pet` is played 250 milliseconds after the first
- **THEN** the pet is still at x 164 when the second lands, 225 after its own event, and returns to its standing place after it

#### Scenario: Damage over time on the pet

- **WHEN** a `lasting` skill event with `opponent` `Pet` and damage 12 is played
- **THEN** the pet stays at its standing place, shows the hit frame for 320 milliseconds, and "12" floats up over the standing place

#### Scenario: A stunned monster does not draw the pet out

- **WHEN** the monster's attack with `stunned` true and `target` `Pet` is played
- **THEN** the pet stays at its standing place in its idle frame

#### Scenario: Reflected damage during the pet's strike

- **GIVEN** the monster stands at x 292
- **WHEN** the pet's physical attack is played and, with the same `atSeconds`, a `triggered` skill event with `opponent` `Pet` and damage 15
- **THEN** the pet goes on to x 214 as in its strike, shows the hit frame for 320 milliseconds from 225 after the events, and a white "15" floats up over the pet at x 214 and not over the guard place

#### Scenario: Reflected damage brings the pet down

- **GIVEN** the monster stands at x 292
- **WHEN** the pet's physical attack, a `triggered` skill event with `opponent` `Pet` that brings it to 0 and a pet-defeat event are played with the same `atSeconds`
- **THEN** the pet reaches x 214 at 225, falls there, and is gone 825 after the events

#### Scenario: Two hits in a row by the pet

- **GIVEN** the monster stands at x 292
- **WHEN** a second physical attack by the pet is played 250 milliseconds after the first
- **THEN** the pet is still at x 214 when the second lands, 225 after its own event, and is back at its standing place 500 after the second event

#### Scenario: A round begins during the fall

- **WHEN** a round event is played 250 milliseconds after the pet-defeat event of "A fall in front of the hero"
- **THEN** the pet still shows its down frame and is gone 825 after the attack event, as without the round event

#### Scenario: A pet at 0 HP takes the rest of the attack

- **WHEN** three attacks with `target` `Pet` are played 167 milliseconds apart, the first with `targetHealthPointsAfter` 0, followed by the pet-defeat event at the third's `atSeconds`
- **THEN** the pet stays at x 164 through all three with its bar at 0, shows its down frame from 375 after the third attack event and is gone 825 after it, and no number floats over the hero

#### Scenario: A fall in front of the hero

- **WHEN** the monster's attack with `target` `Pet` and `targetHealthPointsAfter` 0 is played, followed by the pet-defeat event
- **THEN** the pet stays at x 164, shows the down frame from 375 after the attack event and is gone 825 after it


<!-- @trace
source: pet-stage-performance
updated: 2026-12-26
code:
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/balance-baseline/report.json
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/petPose.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - frontend/src/ui/stage/screenImages.ts
tests:
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleSprites.test.ts
-->

---
### Requirement: A returned pet rises in a pillar of light

When a pet-enter event comes right after a skill event whose `triggerKind` is `PetRevived`, the pet SHALL NOT fall in from above. Its fall SHALL be shortened to 450 milliseconds (down frame from 112, fading from 248, gone by 405 after the damage landed), and a pillar of light SHALL rise at the pet's standing place 300 milliseconds after the damage landed when the pet fell away from its standing place (at the guard place, or out at the monster during its own strike), and 405 milliseconds after it when the pet fell at its standing place. The pet SHALL grow from nothing inside the pillar from 150 milliseconds after the pillar began, be full size at 375 and standing at 500, with the HP of the pet-enter event on its bar. The hero and the monster SHALL go on with their own actions meanwhile. When an action of the pet or on the pet begins before this is over, the rest SHALL be dropped and the pet SHALL be standing at its place at once.

#### Scenario: A return after a fall at the guard place

- **WHEN** an attack with `target` `Pet` that brings it to 0, a pet-defeat event, a skill event with `triggerKind` `PetRevived` and a pet-enter event with 57 of 228 HP are played with the same `atSeconds`
- **THEN** the pillar begins 525 milliseconds after the attack event at the pet's standing place, the pet is full size 900 after it and standing 1025 after it, and the bar shows 57 of 228

#### Scenario: A return after damage over time

- **WHEN** a `lasting` skill event brings the pet to 0 and the same three events follow
- **THEN** the pillar begins 405 milliseconds after that event

#### Scenario: The next action comes first

- **WHEN** the monster's attack with `target` `Pet` is played 700 milliseconds after the attack that made the pet fall and return
- **THEN** the pillar is gone and the pet guards from its standing place as usual


<!-- @trace
source: pet-stage-performance
updated: 2026-12-26
code:
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/balance-baseline/report.json
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/petPose.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - frontend/src/ui/stage/screenImages.ts
tests:
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleSprites.test.ts
-->

---
### Requirement: The pet leaves when the fight ends

A pet on the field when the fight ends SHALL leave to the left and SHALL NOT march with the hero. After a defeat event with `loser` `Monster` the pet SHALL hop in place from 600 milliseconds after the event, turn left and be off the stage and gone 1300 milliseconds after the event, when the march begins. On an escape or a timeout event the pet SHALL play the same 700 milliseconds at once. When the hero is defeated the pet SHALL fade out where it stands over 600 milliseconds, beginning 300 milliseconds after the defeating strike lands. The pet's bar SHALL be removed when it starts to leave.

#### Scenario: After a win

- **WHEN** a defeat event with `loser` `Monster` is played with the pet on the field
- **THEN** the pet stands until 600 milliseconds, is moving left after that and is not shown from 1300 milliseconds on, and its bar is gone from 600 milliseconds

#### Scenario: An escape

- **WHEN** an escape event is played with the pet on the field
- **THEN** the pet starts to leave at once and is not shown 700 milliseconds later

<!-- @trace
source: pet-stage-performance
updated: 2026-12-26
code:
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/balance-baseline/report.json
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/petPose.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - frontend/src/ui/stage/screenImages.ts
tests:
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleSprites.test.ts
-->

---
### Requirement: Mission plaque

While the adventure screen is open and the character has at least one active mission, the screen SHALL show a mission plaque at the right end of the bonus row's line, under the settings gear. With no active mission the plaque SHALL NOT be shown at all. The missions come from `activeMissions` of the adventure settlement responses (see the `missions` capability); the screen SHALL NOT call the mission board API for it. Liberation missions SHALL NOT appear on the plaque.

The collapsed plaque SHALL show a scroll icon and one thin bar per active mission, in the order of `activeMissions`, each filled by the mission's progress ratio: the sum over its kill targets of min(progress, count), plus the sum over its delivery items of min(owned, quantity), plus 1 for a carried delivery pet and 1 for a met skill requirement, divided by the sum of all counts and quantities plus 1 for each of those two conditions the mission has. A mission with nothing to count has ratio 1 when `ready` and 0 otherwise. A mission whose `ready` is true SHALL have its bar in gold, and the plaque SHALL carry a red check seal while any mission is ready.

The plaque SHALL be a button. Its accessible name SHALL be "任務" followed by the number of active missions, and it SHALL expose whether the list is open. The row of active bonus timers SHALL NOT be drawn under the plaque.

#### Scenario: No active mission

- **WHEN** the settlement response has an empty `activeMissions`
- **THEN** no plaque is shown

#### Scenario: Bars follow progress

- **WHEN** `activeMissions` holds 新人入門1 with the kill target 史萊姆 3 of 5 and 草原探險 with the kill target 該死小白 10 of 10 and `ready` true
- **THEN** the plaque shows two bars, the first filled to 3/5 and the second full and gold, and the check seal is shown

##### Example: Progress ratio

| Mission | Ratio |
| --- | --- |
| kill 史萊姆 3 of 5 | 3 / 5 = 0.6 |
| kill 史萊姆 5 of 5 and deliver 蜘蛛絲 owned 2 of 10 | (5 + 2) / (5 + 10) = 7 / 15 |
| deliver 蜘蛛絲 owned 14 of 10 | min(14, 10) / 10 = 1 |
| kill 史萊姆 5 of 5 with a skill requirement that is not met | 5 / (5 + 1) = 5 / 6 |
| a delivery pet that is carried, nothing else | 1 / 1 = 1 |


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Mission plaque list

Pressing the plaque SHALL open a list under it, and pressing the plaque again SHALL close it. The list SHALL stay open while fights are played and SHALL NOT open or close by itself, except that opening the bonus list closes it (see "Location bar"). The list SHALL have one row per active mission, in the order of `activeMissions`, each showing:

- the mission title without a leading "[每日]", cut with an ellipsis when it does not fit, with a red dot before it when `daily` is true;
- "n / m", where n and m are the numerator and denominator of the progress ratio of "Mission plaque";
- the first objective — "擊敗 " and the monster name for a kill target, "交付 " and the item name for a delivery item, "交付寵物 " and the pet's name for a delivery pet, "技能 " with the skill's name and "Lv" level for a skill requirement, in that order of kinds — followed by "＋N 項" when the mission has N more objectives, a skill requirement counting as one;
- a progress bar filled by the progress ratio;
- when `ready` is true, a stamp: "可交" when the mission has a delivery item or a delivery pet, otherwise "達成".

The rows SHALL NOT be pressable: the plaque does not report, abandon or open a mission.

#### Scenario: A row in progress

- **WHEN** the list is opened with 新人入門1 (kill 史萊姆 3 of 5, not daily, not ready)
- **THEN** its row shows "新人入門1", "3 / 5", "擊敗 史萊姆", and no stamp

#### Scenario: Stamps

| Mission | `ready` | Stamp |
| --- | --- | --- |
| kill targets only | true | 達成 |
| a delivery item, with or without kill targets | true | 可交 |
| a delivery pet | true | 可交 |
| any | false | none |

#### Scenario: A daily mission with several objectives

- **WHEN** the list is opened with the daily mission "[每日]討伐令" that has the kill targets 史萊姆 2 of 5 and 毒蜂 0 of 5 and the delivery item 蜘蛛絲 owned 1 of 3
- **THEN** its row shows a red dot, "討伐令", "3 / 13", and "擊敗 史萊姆 ＋2 項"

#### Scenario: Opening and closing

- **WHEN** the player presses the plaque, a fight is played, and the player presses the plaque again
- **THEN** the list is open after the first press and through the fight, and closed after the second press


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Mission plaque follows the fights being played

The plaque SHALL take the missions of the first settlement response after the screen opens as soon as it arrives. A later response's `activeMissions` SHALL replace what the plaque shows when the playback of that response's events ends. A response with no event to play SHALL be applied once every event already queued from earlier responses has been played, which is at once when nothing is queued; it SHALL NOT show progress from a fight the player has not yet seen.

When a mission progress event of a mission on the plaque is played, the plaque SHALL set that mission's kill target for the event's `monsterId` to the event's `progress`, never lowering what is shown, and SHALL mark the mission ready when the event has `completed` true, `requiresDelivery` false and `skillTooLow` false. At that moment the plaque SHALL bounce once and a green "+1" SHALL float up beside it. Mission progress events of liberation missions and of missions that are not on the plaque SHALL change nothing on it.

When a mission on the plaque turns from not ready to ready while the screen is open, whether through a played event or through a replacing response, the plaque SHALL flash a gold frame, and in the expanded list the row of every mission that turned ready SHALL flash with it. Missions that turn ready from events played together SHALL all flash their rows in that one flash, not only the last of them. A mission that is already ready when the plaque first shows it SHALL NOT flash.

A daily mission SHALL leave the plaque once the current time reaches its `expiresAt`.

#### Scenario: A response without events arrives while earlier fights are still playing

- **WHEN** fights from an earlier response are still being played, and a response with no event arrives whose `activeMissions` already count a kill from a fight not yet played
- **THEN** the plaque keeps its current numbers until the queued fights have been played, and only then takes that response's missions

#### Scenario: A kill advances the plaque when it is played

- **WHEN** the plaque shows 新人入門1 with 史萊姆 3 of 5, and a response arrives whose events include a mission progress event of that mission for 史萊姆 with `progress` 4, and whose `activeMissions` reports 史萊姆 4 of 5
- **THEN** the plaque keeps showing 3 of 5 until that event is played, shows 4 of 5 with the bounce and "+1" when it is played, and still shows 4 of 5 after the playback ends

#### Scenario: The last kill makes the mission ready

- **WHEN** a mission progress event with `progress` 5, `required` 5, `completed` true, `requiresDelivery` false and `skillTooLow` false is played for 新人入門1
- **THEN** its bar turns gold, the check seal shows, the gold frame flashes, and its row shows the stamp "達成"

#### Scenario: Kills full but a delivery is missing

- **WHEN** a mission progress event with `completed` true and `requiresDelivery` true is played
- **THEN** the kill target shows full, the mission is not marked ready and the gold frame does not flash

#### Scenario: A delivery item found during the adventure

- **WHEN** the plaque shows a mission asking for 蜘蛛絲 owned 2 of 3 and not ready, and a response whose `activeMissions` reports owned 3 of 3 and `ready` true finishes playing
- **THEN** the row shows "可交", the bar turns gold and the gold frame flashes

#### Scenario: A liberation kill

- **WHEN** a mission progress event whose `missionId` starts with "liberation:" is played with `completed` true
- **THEN** nothing on the plaque changes and no ribbon or plate is shown on the stage

#### Scenario: A daily mission expires

- **WHEN** the plaque shows a daily mission whose `expiresAt` is 01:00 UTC and the time reaches 01:00 UTC
- **THEN** the mission's bar and row are gone, and the plaque itself is gone when it was the only mission

#### Scenario: Two missions turn ready from the same kill

- **WHEN** the list is expanded and the events played together complete two missions on the plaque that count the same monster
- **THEN** the gold frame flashes once and both missions' rows flash

#### Scenario: Already ready on entry

- **WHEN** the screen opens and the first response reports a mission with `ready` true
- **THEN** its bar is gold and the seal shows, without the gold flash

<!-- @trace
source: adventure-mission-plaque
updated: 2026-12-27
code:
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - CLAUDE.md
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/src/game/battlePlayback.ts
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
-->

---
### Requirement: Skill effects are drawn on a layer over the stage

The stage SHALL draw the effects of strikes and skills on two layers of their own: a front layer above the battle sprites and below the damage numbers, the skill names and every plate, and a back layer behind the battle sprites and above the background. The back layer SHALL hold only the parts of support looks that belong behind the figure (the glow of `heal` and `power`, the rising lines of `power` and the backing of `ward`), the casting aura and the part of a `grasp` trail that closes behind its target (the palm; the fingers are on the front layer); everything else SHALL be on the front layer. Neither layer SHALL receive presses or draw outside the stage, and both SHALL be empty while no effect is playing, between fights, while the hero rests and after the screen is left. The effects SHALL be drawn by code from parts (no image per skill). The adventure screen SHALL still create no Pixi `Application`.

Which effect an event plays, where it starts and ends, and when each of its stages begins SHALL be computed without React, the DOM or a canvas, so it can be tested as data.

When the events handed to the stage together leave the fight (the wait between fights, a rest, a meeting with a travelling NPC or an escape), the effects of the events before that one SHALL NOT play, any effect still playing SHALL be removed from both layers at once, and a darkening still showing SHALL fade back from that moment. A defeat does not leave the fight: the strike that arrives with it plays to its end.

#### Scenario: Nothing is drawn between fights

- **WHEN** the last effect of a fight has finished and the hero marches
- **THEN** the effect layer shows nothing

#### Scenario: A fight and the wait after it arrive together

- **WHEN** the tab returns from the background and the stage is handed, in one batch, the last strikes of a fight followed by the wait after it
- **THEN** no effect of that fight plays and both layers are empty


<!-- @trace
source: battle-effect-spec-catchup
updated: 2026-12-30
code:
  - frontend/src/game/damagePushes.ts
  - frontend/package.json
  - CLAUDE.md
  - .spectra/todos.json
  - frontend/src/assets/adventure/generic-monster-battle-sprite.json
  - frontend/src/game/breathPoints.ts
  - AGENTS.md
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/game/skillEffectTable.ts
  - backend/content/monster-skills.json
  - frontend/scripts/check-breath-points.ts
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/skillEffects.ts
  - frontend/tsconfig.node.json
  - README.md
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/render/skillEffects/support.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/damagePushes.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/breathPoints.test.ts
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/render/skillEffects/light.test.ts
-->

---
### Requirement: Which look a strike plays

Each attack event that is not `stunned` SHALL play one look per kind present in its `parts` (`kind` `Physical`, `kind` `Magic`): the physical look first, the magic look over it. The look of a kind SHALL be chosen in this order:

1. When the event's `skillId` is in the skill look table and the table has a look of that kind for the skill, that look.
2. When `skillId` is null: the normal-attack look of the attacker for that kind — for the hero by the character's `jobId`, for the monster by `monsterElement`, for the pet by `petElement`.
3. Otherwise the fallback look of that kind.

A physical look is one or more trails, an impact (`debris`, `spark`, `heavy`), a colour (`white`, `amber`, `gold` or an element), a size and optionally a projectile (`chain`, `volley`, `ballista`, `arrow`). A trail is one of `slash`, `chop`, `sweep`, `thrust`, `fist`, `bite`, `claw`, `shot`, `ram`, `cross`, `cleave`, `shield`, `snipe`, `grasp`, `finalHour`, `vampire`, `spear`, `stinger`, `shadow`, `skitter`, `scimitar`, `tail`, `silence`, `gauntlet`. A magic look is a delivery (`shoot`, `fall`, `rise`, `onTarget`, `breath`), an element, a shape, an impact (`burst`, `shatter`, `erupt`, `meteor`, `edge`, `pulse`, `riddle`, `starfall`, `inferno`), a size and optionally a radiance (`prayer`, `chord`, `sanctuary`, `plumes`) and a flight (`mistBlades`, `siren`, `whispers`, `glob`). An element is one of `elemental`, `arcane`, `poison`, `ice`, `star`, `fire`, `thunder`, `holy`, `dark`, `life`, `fury`, `smoke`. Each part named in the table SHALL have a drawing of its own. Sizes SHALL scale the effect by 0.8 (`S`), 1 (`M`) and 1.4 (`L`). The fallback physical look SHALL be `slash`, `debris`, `white`, `M`; the fallback magic look SHALL be `shoot`, `arcane`, `orb`, `burst`, `S`. Only the magic side has normal-attack looks of its own; every physical normal attack uses the fallback physical look.

When a skill's physical look lists several trails, the strikes of one cast SHALL use them in turn, starting again from the first after the last.

The looks of every skill, job and element SHALL live in one table in the client; changing a look SHALL need no change elsewhere.

#### Scenario: Looks by event

##### Example: a table in which skill 701 has the physical look `chop`, `heavy`, `amber`, `L`; skill 791 has both a physical and a magic look; job 術士 has the magic normal-attack look `shoot`, `arcane`, `orb`, `burst`, `S`; element 3 has `shoot`, `fire`, `flame`, `burst`, `S`

| Attacker | `skillId` | Parts (`kind`) | Looks played |
| --- | --- | --- | --- |
| Player | 701 | Physical | the physical look of 701 |
| Player | 791 | Physical, Magic | the physical look of 791, then its magic look over it |
| Player (術士) | null | Magic | the magic normal-attack look of 術士 |
| Player (a job with no magic look of its own) | null | Magic | the fallback magic look |
| Player | null | Physical | the fallback physical look |
| Player | a skill not in the table | Magic | the fallback magic look |
| Player | 701 | Magic | the fallback magic look |
| Monster (`monsterElement` 3) | null | Magic | the magic look of element 3 |
| Monster | null | Physical | the fallback physical look |
| Pet (`petElement` 3) | null | Magic | the magic look of element 3 |
| any | any, `stunned` true | none | none |

- **WHEN** the attack event is played
- **THEN** the looks are as in the table

#### Scenario: Several trails take turns

- **GIVEN** a skill whose physical look lists the trails `chop`, `sweep`, `slash`
- **WHEN** four attack events of one cast of it are played
- **THEN** their trails are `chop`, `sweep`, `slash`, `chop`


<!-- @trace
source: battle-effect-spec-catchup
updated: 2026-12-30
code:
  - frontend/src/game/damagePushes.ts
  - frontend/package.json
  - CLAUDE.md
  - .spectra/todos.json
  - frontend/src/assets/adventure/generic-monster-battle-sprite.json
  - frontend/src/game/breathPoints.ts
  - AGENTS.md
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/game/skillEffectTable.ts
  - backend/content/monster-skills.json
  - frontend/scripts/check-breath-points.ts
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/skillEffects.ts
  - frontend/tsconfig.node.json
  - README.md
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/render/skillEffects/support.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/damagePushes.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/breathPoints.test.ts
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/render/skillEffects/light.test.ts
-->

---
### Requirement: Where and when a strike's look plays

A look SHALL run from its source to its target. The target point SHALL be the body of the combatant the event names as `target`, at that combatant's place on the stage (the guard place for a pet that jumps out to take the hit). The source of a physical look SHALL be the target itself: the trail is drawn over the target; a `shield` or `vampire` trail SHALL instead have the attacker's body as its source. The source of a magic look SHALL be the attacker's casting point: for the hero the point the table gives for its job and gender, measured from its feet, and (50, −82) for a job the table does not list; for a monster or a pet a point in front of it at the height the table's rule gives from its drawn height, lowered or raised with its hover. A `breath` delivery by a monster or a pet SHALL instead start from its breath point. When the skill look table gives a breath point for the monster (for a pet, the monster it hatched as) — measured on the sprite's casting frame from its feet, in the sprite's own pixels — the breath point SHALL be that point at the scale the sprite is drawn, lowered or raised with its hover. For every other monster, and for a listed monster whose own sprite could not be shown and is drawn with the generic battle sprite (the table's point was measured on its own sprite), it SHALL be one fixed point worked out the same way for every sprite: 30 stage px in front of the attacker's centre, at 0.6 of its drawn height (the drawn height counted to at most 150) above its feet, lowered or raised with its hover. The table SHALL give a breath point for every monster that has a skill whose look uses a `breath` delivery or a `frost` or `devour` motion; the sprite's own data SHALL NOT carry one. A magic look whose radiance is `sanctuary` SHALL have the caster's body as its source, whatever its delivery.

Looks played by the monster SHALL be the mirror image, left to right, of the same look played by the hero or the pet; there SHALL be one drawing per look.

A strike lands 225 milliseconds after its attack event, as "Hero poses" says. The delivery of a magic look SHALL travel from the event to that moment and its impact SHALL begin at that moment; the impact of a physical look SHALL begin at that moment and its trail SHALL reach the target at that moment. A `shot` trail SHALL fly from the attacker's casting point starting 75 milliseconds after the event. A trail MAY draw a wind-up before the strike lands — the approach of `fist`, `ram`, `shield` and the monster weapons (`spear`, `stinger`, `shadow`, `skitter`, `scimitar`, `tail`, `silence`, `gauntlet`), the aiming of `snipe`, the opening of `finalHour`, `vampire` and `grasp` — and SHALL NOT show any impact before that moment; the other trails SHALL begin at that moment. An impact SHALL be over 320 milliseconds after it begins. When no part of a kind hits, the look of that kind SHALL play without its impact. A `heavy` impact that hits SHALL also crack the ground under the target. A `heavy` or a `meteor` impact that hits SHALL shake the stage once, and the third strike of a cast whose trail is `grasp` SHALL shake it 1.75 times as far; the shake SHALL be skipped when the player prefers reduced motion.

A new strike SHALL NOT cut short the looks still playing.

#### Scenario: Stages of a magic strike by the hero

- **WHEN** an attack event with `attacker` `Player`, one magic part that hits and a `shoot` look is played at time 0
- **THEN** the delivery runs from the hero's casting point at 0 to the monster's body at 225 milliseconds, the impact runs from 225 to 545 milliseconds, and nothing of the look is left after that

#### Scenario: The monster's look is mirrored

- **WHEN** the same look is played once with `attacker` `Player` and once with `attacker` `Monster`
- **THEN** the second runs from the monster's casting point to the hero's body and every horizontal offset of it is the first's reversed

#### Scenario: A physical strike that misses

- **WHEN** an attack event with one physical part that does not hit is played
- **THEN** the trail reaches the target at 225 milliseconds and no impact, no crack and no shake follow

#### Scenario: A monster with a breath point in the table breathes from it

- **GIVEN** a monster standing at x 304, not hovering, drawn at half the size of its cell, whose breath point in the table is 60 forward and 120 up
- **WHEN** it plays a magic look whose delivery is `breath`
- **THEN** the look starts at x 274, 60 above its feet

#### Scenario: A listed monster drawn with the generic sprite breathes from the fixed point

- **GIVEN** a monster with a breath point in the table whose sprite failed to load, so the generic battle sprite is drawn in its place
- **WHEN** it plays a magic look whose delivery is `breath`
- **THEN** the look starts from the fixed point worked out from the generic sprite, not from the table's point

#### Scenario: Every monster that breathes has a breath point

- **WHEN** the skill look table and the monsters' skills are read
- **THEN** every monster with a skill whose look uses a `breath` delivery or a `frost` or `devour` motion has a breath point in the table

#### Scenario: A breath starts from the same fixed point on a monster the table does not list

- **GIVEN** two monsters the table gives no breath point, whose sprites are drawn 100 and 200 high, neither hovering, standing at x 304
- **WHEN** each plays a magic look whose delivery is `breath`
- **THEN** the first starts at x 274, 60 above its feet, and the second at x 274, 90 above its feet

#### Scenario: Which impacts shake the stage

##### Example: shake by impact

| Look | Hit | Shake |
| --- | --- | --- |
| physical, impact `heavy` | yes | once |
| physical, impact `heavy` | no | none |
| magic, impact `meteor` | yes | once |
| magic, impact `burst` | yes | none |
| physical, trail `grasp`, impact `heavy`, third strike of the cast | yes | once, 1.75 times as far |

- **WHEN** the strike lands
- **THEN** the stage shakes as in the table


<!-- @trace
source: battle-effect-spec-catchup
updated: 2026-12-30
code:
  - frontend/src/game/damagePushes.ts
  - frontend/package.json
  - CLAUDE.md
  - .spectra/todos.json
  - frontend/src/assets/adventure/generic-monster-battle-sprite.json
  - frontend/src/game/breathPoints.ts
  - AGENTS.md
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/game/skillEffectTable.ts
  - backend/content/monster-skills.json
  - frontend/scripts/check-breath-points.ts
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/skillEffects.ts
  - frontend/tsconfig.node.json
  - README.md
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/render/skillEffects/support.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/damagePushes.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/breathPoints.test.ts
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/render/skillEffects/light.test.ts
-->

---
### Requirement: Support skill looks

A skill event cast as an action (not `lasting`, not `triggered`) whose `role` is `Support` SHALL play the support looks the table gives for its `skillId`: each one a kind — `heal`, `power`, `ward`, `veil`, `curse` — with an element and a shape, and optionally a motion of its own that the table names; a skill MAY have two. A motion SHALL change only how the look is drawn, not whom it is drawn on, when it begins or how long it lasts. The motions `frost` and `devour` are drawn between the caster and the look's target: cast by a monster or a pet their end at the caster SHALL be the caster's fixed breath point (the one "Where and when a strike's look plays" gives a `breath` delivery), and cast by the hero the hero's casting point. They SHALL begin with the event and last one action (0.5 seconds), and MAY fade into the next action. Each look SHALL be drawn on:

| Kind | Drawn on |
| --- | --- |
| `power`, `ward`, `veil` | the caster; on the pet instead when the table marks the look as the pet's, and not at all then while the pet is off the field |
| `curse` | the caster's opponent: the `opponent` of the event, or the monster for the hero's and the pet's cast and the hero for the monster's when the event names none. The opponent plays no hit reaction for it. |
| `heal` | whoever an event reports as restored: the caster, with the cast event, when its `heal` is above 0; the pet, with the triggered skill event of the same skill with `caster` `Pet` and `heal` above 0. A cast that restores nobody draws no `heal` look. |

A support skill that is not in the table SHALL play `power`, `arcane`, `orb` on the caster. Lasting and triggered skill events SHALL play no look, except the pet's `heal` above.

#### Scenario: Looks of support casts

##### Example: a table in which 魔力盾 is `ward`, 弱化詛咒 is `curse`, 治癒術 is `heal`, and 呼喚 is `heal` and a `power` marked as the pet's

| Event | Looks |
| --- | --- |
| the hero casts 魔力盾 | `ward` on the hero |
| the hero casts 弱化詛咒 | `curse` on the monster, and the monster plays no hit reaction |
| the monster casts 弱化詛咒 | `curse` on the hero, mirrored |
| the hero casts 治癒術 with `heal` 120 | `heal` on the hero |
| the hero casts 治癒術 with `heal` 0, then a triggered event of 治癒術 with `caster` `Pet` and `heal` 300 | no look with the cast; `heal` on the pet with the second event |
| the hero casts 呼喚 while the pet is on the field | `power` on the pet |
| the hero casts 呼喚 while the pet is off the field | none |
| the hero casts a support skill not in the table | `power`, `arcane`, `orb` on the hero |
| a `lasting` skill event of the monster | none |

- **WHEN** the events are played
- **THEN** the looks are as in the table


<!-- @trace
source: battle-effect-spec-catchup
updated: 2026-12-30
code:
  - frontend/src/game/damagePushes.ts
  - frontend/package.json
  - CLAUDE.md
  - .spectra/todos.json
  - frontend/src/assets/adventure/generic-monster-battle-sprite.json
  - frontend/src/game/breathPoints.ts
  - AGENTS.md
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/game/skillEffectTable.ts
  - backend/content/monster-skills.json
  - frontend/scripts/check-breath-points.ts
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/skillEffects.ts
  - frontend/tsconfig.node.json
  - README.md
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/render/skillEffects/support.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/damagePushes.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/breathPoints.test.ts
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/render/skillEffects/light.test.ts
-->

---
### Requirement: Casting aura and dimming

While the hero or the monster casts a skill as an action (a skill event with `caster` `Player` or `Monster`, not `lasting` and not `triggered`), the stage SHALL show two rings of light at the caster's feet with 12 motes rising from them, in the element of the skill's magic look, or of its support look, in the table (`arcane` for a skill not in the table), and SHALL darken the background behind the combatants by 0.28. Both SHALL last for the action (0.5 seconds); for an attack skill the darkening SHALL stay until the looks of the strikes carrying that `skillId` have finished. A skill whose only look is a physical one SHALL show no aura and SHALL still darken the background, except a skill whose physical look's first trail is `grasp`, which SHALL show the aura in `dark`. In place of the rings and motes, a skill whose first trail is `grasp`, whose magic look's impact is `meteor` or whose magic look's radiance is `sanctuary` or `plumes` SHALL show that skill's own opening figure for the same time; any other cast that plays a support look with a motion SHALL show only a soft glow on the ground at the caster's feet; a cast whose only look with a motion is not played (a `heal` look that restores nobody) SHALL keep the rings and motes. A skill whose strike lands in a later round SHALL darken the background only for the action it is cast in (0.5 seconds), and its strike landing later SHALL NOT darken it again. A normal attack SHALL show no aura and no darkening. A pet's cast SHALL show neither.

#### Scenario: Aura and dimming by event

##### Example: events

| Event | Aura | Background |
| --- | --- | --- |
| the hero casts an attack skill whose magic look is `fire`, then two strikes carrying its id | fire-coloured, for 0.5 seconds | darkened by 0.28 until the second strike's look has finished |
| the monster casts a support skill | in its first look's element, at the monster's feet | darkened by 0.28 for 0.5 seconds |
| the hero casts an attack skill that has only a physical look, then one strike carrying its id | none | darkened by 0.28 until the strike's look has finished |
| the hero casts a skill whose strike lands two rounds later | in its magic look's element, for 0.5 seconds | darkened by 0.28 for 0.5 seconds, and not again when the strike lands |
| the monster casts an attack skill that has only a physical look whose first trail is `grasp` | `dark`, drawn as the skill's opening figure | darkened by 0.28 until the last strike's look has finished |
| the hero casts an attack skill whose magic look's impact is `meteor` | in its magic look's element, drawn as the skill's opening figure | darkened by 0.28 until the strike's look has finished |
| the hero casts a support skill whose look has a motion | a soft glow on the ground in its first look's element | darkened by 0.28 for 0.5 seconds |
| the hero casts a support skill whose only look is a `heal` with a motion, and nobody is restored | the rings and motes, in that look's element | darkened by 0.28 for 0.5 seconds |
| the hero's normal attack | none | not darkened |
| the pet casts a skill | none | not darkened |

- **WHEN** the events are played
- **THEN** the aura and the background are as in the table


<!-- @trace
source: battle-effect-spec-catchup
updated: 2026-12-30
code:
  - frontend/src/game/damagePushes.ts
  - frontend/package.json
  - CLAUDE.md
  - .spectra/todos.json
  - frontend/src/assets/adventure/generic-monster-battle-sprite.json
  - frontend/src/game/breathPoints.ts
  - AGENTS.md
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/game/skillEffectTable.ts
  - backend/content/monster-skills.json
  - frontend/scripts/check-breath-points.ts
  - frontend/src/game/battleSprites.ts
  - frontend/src/game/skillEffects.ts
  - frontend/tsconfig.node.json
  - README.md
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/render/skillEffects/support.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/damagePushes.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/breathPoints.test.ts
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/render/skillEffects/light.test.ts
-->

---
### Requirement: Seals show the cooldown of their skill

While a battle is being played, a seal whose skill is on cooldown SHALL be dimmed, SHALL show the remaining rounds as a number at its centre, and SHALL show how much of the cooldown has passed as a part that brightens clockwise from the top, the passed share being 1 − remaining rounds ÷ total rounds, kept between 0 and 1. The cooldowns shown SHALL come only from the played events (see "Battle events report the player's skill cooldowns" in the `battle-turn-flow` capability):

- when a skill event of the hero with a `slot` and `cooldownRounds` above 0 is played, the seal of that slot SHALL show `cooldownRounds` remaining out of `cooldownRounds`;
- when a round event is played, the seals SHALL show exactly its `skillCooldowns`: each listed slot with its `remainingRounds` and `totalRounds`, and every other seal without a cooldown;
- when a skill event with a non-empty `cooldownReductions` is played, the remaining rounds shown on the seal of each listed slot SHALL go down by that entry's `rounds` at once, the total staying as it was; a seal that reaches 0 SHALL show no cooldown, and a listed slot whose seal shows no cooldown SHALL stay as it is.

A seal whose cooldown ends because a round event no longer lists it, or because a reduction brought it to 0, SHALL flash once, at that event and not again at the next round event. When the events of an encounter begin, when the battle ends (the monster or the hero falls, an escape, a timeout), and whenever the screen is not playing a battle, no seal SHALL show a cooldown, and clearing them SHALL NOT flash. An event without the cooldown fields SHALL be played as before, with no cooldown shown and no error. The accessible name of a seal on cooldown SHALL add the remaining rounds after the skill's name, as `重斬，冷卻 3 回合`.

#### Scenario: A cast puts its seal on cooldown

- **GIVEN** slot 2 holds 破滅一擊
- **WHEN** the hero's skill event with `slot` 2 and `cooldownRounds` 3 is played
- **THEN** the seal of slot 2 shows `3`, is named `破滅一擊，冷卻 3 回合`, and the other seals show no cooldown

#### Scenario: Round events drive the numbers

- **GIVEN** the seal of slot 2 showing `3`
- **WHEN** round events are played whose `skillCooldowns` list slot 2 with `remainingRounds` 3, then 2, then 1, each with `totalRounds` 3, and then a round event with an empty list
- **THEN** the seal shows `3`, `2`, `1` in turn, and at the last event it shows no cooldown, is named `破滅一擊` and flashes once

#### Scenario: A round event replaces what a cast showed

- **GIVEN** the seal of slot 1 showing `6` after a cast with `cooldownRounds` 6
- **WHEN** a round event is played whose `skillCooldowns` list slot 1 with `remainingRounds` 3 and `totalRounds` 6
- **THEN** the seal shows `3`

#### Scenario: A reduction shows at once

- **GIVEN** the seal of slot 1 showing `4` out of 4
- **WHEN** a skill event with `cooldownReductions` of `slot` 1, `rounds` 1 is played, and then a round event that lists slot 1 with `remainingRounds` 2 and `totalRounds` 4
- **THEN** the seal shows `3` when the skill event is played and `2` at the round event

#### Scenario: A reduction ends the cooldown

- **GIVEN** the seal of slot 1 showing `1`
- **WHEN** a skill event with `cooldownReductions` of `slot` 1, `rounds` 1 is played, and then a round event with an empty list
- **THEN** the seal shows no cooldown and flashes once when the skill event is played, and does not flash at the round event

#### Scenario: Cooldowns are cleared between battles

- **GIVEN** the seals of slots 1 and 2 showing cooldowns
- **WHEN** the monster falls and, later, the events of the next encounter begin
- **THEN** no seal shows a cooldown from the moment the monster falls, and none flashes

#### Scenario: Events without cooldown data

- **WHEN** a battle whose round events have no `skillCooldowns` and whose skill events have no `cooldownRounds` is played
- **THEN** the battle plays to its end and no seal shows a cooldown


<!-- @trace
source: next-hit-whole-action
updated: 2026-12-29
code:
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/game/jobTiers.ts
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/character/JobListPanel.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - frontend/src/api/simulationData.ts
  - frontend/src/ui/character/CharacterSummary.tsx
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.Statuses.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/ui/simulation/SimulationLog.tsx
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentCriticalDamageTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/stage/fitStage.ts
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/ui/simulation/SimulationControls.tsx
  - admin/src/content/world/AreaListPage.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/ui/simulation/SimulationSide.tsx
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/render/portraitPoints.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - frontend/src/game/simulationLayout.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/stage/StageFrame.tsx
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/panelSlide.ts
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/game/march.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/stage/BesideStage.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/simulationLog.ts
  - frontend/src/game/characterStage.ts
  - frontend/src/ui/simulation/SimulationFight.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPublishedContentTests.cs
  - frontend/src/ui/simulation/useSimulationPlayback.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/ui/stage/StageFrame.css
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - frontend/src/game/templeJobs.ts
  - backend/EndlessBattle.Domain/Battle/BattleSnapshots.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/game/battleSimulation.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/game/town.ts
  - backend/balance-baseline/report.json
  - frontend/src/ui/simulation/FighterCard.tsx
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/game/characterSkills.ts
  - backend/EndlessBattle.Api/Endpoints/BattleSimulationContracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoItemPage.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/world.ts
  - frontend/src/assets/character/room.webp
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/ui/kit/TopBar.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/ui/character/SkillCard.css
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/ui/character/usePanelSlide.ts
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/stageContext.ts
  - frontend/src/ui/simulation/RowPicture.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield.webp
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/assets/character/tab.webp
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/characterTalk.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Domain/Battle/SnapshotRecorder.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/infoItems.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/assets/character/job-button.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/game/simulationSide.ts
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/ui/simulation/SimulationScreen.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - admin/src/content/world/testData.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterPanel.tsx
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
tests:
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/game/town.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/simulation/useSimulationPlayback.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/simulation/SimulationScreen.test.tsx
  - frontend/src/test/simulation.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterStage.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/simulationLog.test.ts
  - frontend/src/game/simulationSide.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/render/portraitPoints.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/stage/fitStage.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/simulationData.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
-->

---
### Requirement: A seal shows a cooldown only for the skill it holds

A seal SHALL show a cooldown from the played events only when the cooldown's `skillId` is the skill the seal holds now. After the player changes the skill of a slot while a battle is being played, the seal of that slot SHALL show the new skill without a cooldown and its accessible name SHALL NOT mention one, until an event reports a cooldown of the new skill.

#### Scenario: Changing a skill that is cooling down

- **GIVEN** a battle being played in which the seal of slot 2 shows 2 rounds remaining for `skill-7`
- **WHEN** the player replaces the skill of slot 2 with `skill-9` and the next round event, fought before the change, still lists slot 2 with `skillId` `skill-7`
- **THEN** the seal of slot 2 shows `skill-9` without a cooldown and its accessible name is the name of `skill-9` alone

<!-- @trace
source: review-gaps-batch
updated: 2026-12-27
code:
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/game/infoPath.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/game/infoItemPage.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - docs/art/prompts/demo/MagicStones.md
  - backend/EndlessBattle.Tests/Application/InfoItemServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InfoMonsterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/infoMonsters.ts
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/info/MonsterDetail.tsx
  - CLAUDE.md
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/info/InfoPage.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/api/infoItemData.ts
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/infoMonsterPage.test.ts
-->

---
### Requirement: Talk steps set the adventure screen back

While the hero speaks on the adventure screen or its map — the time away, the levels gained while away, a failure, the map that cannot be read — the stage, the panel and the page under the talk SHALL be set back as on the other talk screens ("Talk layer" of capability `ui-kit`), and no control under the talk SHALL be operable. The hero's portrait SHALL be the character's current job and sex.

#### Scenario: The time away over the stage

- **WHEN** the hero reports the time away
- **THEN** the stage and the panel are set back, the fights go on being played behind, and the location bar, the gear and the seals cannot be pressed


<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Device back key on the adventure screen

The device's back key (capability `device-back-key`) SHALL do on the adventure screen what the topmost layer's own control does:

| Topmost layer | The back key |
| --- | --- |
| a talk step with options (the map that cannot be read) | `返回` |
| any other talk step | the same as a press on the dialogue box |
| the potion list | back to the settings without choosing |
| the settings page | closes it and discards the changes |
| the job list | back to the skill page |
| the skill page | back to the adventure screen |
| the place panel or the liberation panel | closes the panel |
| the map | back to the adventure screen, or to the screen that opened the map |
| the bonus list or the mission list | closes the list |
| the adventure screen itself | back to the town |

While a request that changes something (a move, a save, a change of stars, a liberation) is in flight the back key SHALL do nothing; while a page is only loading (the world list, the potions list) the back key SHALL close that page as its back button does.

#### Scenario: Back from the potion list

- **GIVEN** the potion list is open over the settings with a changed threshold
- **WHEN** the back key is pressed twice
- **THEN** the first press shows the settings with the changed threshold, and the second closes the settings without sending anything

<!-- @trace
source: adventure-talk-screen
updated: 2026-12-29
code:
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/inn.ts
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/game/inventory.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/worldMap.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/api/characterData.ts
  - frontend/src/ui/adventure/Capsule.tsx
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/game/adventureSettings.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - frontend/src/game/settings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/useCapsule.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/adventure/AdventureSheet.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/game/adventureTalk.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/game/character.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/db/ddl/V000000046__add_character_potions.sql
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/LocationBar.tsx
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/PlacePanel.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/assets/adventure/map-table.webp
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/game/world.ts
  - frontend/src/game/infoGuidePage.ts
tests:
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagCard.test.ts
-->