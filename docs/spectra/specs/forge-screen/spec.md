# forge-screen Specification

## Purpose

The forge screen is the redesigned forge opened from the town's market: the smith stands behind a counter with three ledgers (refine, socket, synthesis), and each ledger opens into a full page where the player picks equipment, a recipe or a refine stone and works on it in a card. Every roll ends in a result popup that can repeat the same action.

## Requirements

### Requirement: Entering and leaving the forge screen

Clicking "鐵舖" in the town's market SHALL open the forge screen with a circular reveal centred on the stage point (195 + 115kp, 435kp + 19), where kp is the stage height / 756. The back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the latest character the forge screen holds. The forge screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the forge is opened
- **THEN** the reveal is centred on the market's forge sign

##### Example: Origins

| Stage height | Origin |
| --- | --- |
| 624 | (289.9, 378.0) |
| 700 | (301.5, 421.8) |
| 780 | (313.7, 467.8) |

#### Scenario: Back returns to the market with the latest money

- **WHEN** the player synthesizes an item and clicks "市集"
- **THEN** the town is shown at the market segment with the money after the synthesis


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
### Requirement: Loading the forge screen

Opening the forge screen SHALL request the character, the inventory, the recipe list, the refine stone recipe list and the refine stone catalogue. While they load, the money SHALL show `—`, the entrance and its options SHALL be usable, and an opened list SHALL show six blank placeholder rows in place of its rows. When a request fails, the forge SHALL NOT show the shared load failure popup: whatever place the player is at, the smith SHALL come to the front as a talk step with the failure result `讀取失敗`, the line `爐子出了點毛病，／我再看看。` and the options `再試一次` and `回市集`, and behind it the money and an opened list SHALL keep their loading look. `再試一次` SHALL request the five again and, once they arrive, SHALL show the place the player was at; when they fail again the same talk step SHALL be shown again. `回市集` SHALL leave the forge as the back control does at the entrance.

#### Scenario: Load failure can retry

- **WHEN** the recipe list request fails, the player chooses `再試一次` and the second load succeeds
- **THEN** the talk step closes and the lists show their rows

#### Scenario: The smith speaks the failure

- **WHEN** the inventory request fails while the player is on the refine list
- **THEN** the dialogue box shows the failure `讀取失敗` and `爐子出了點毛病，／我再看看。` with the options `再試一次` and `回市集`, no popup is shown, and the list behind still shows its placeholder rows

#### Scenario: Leaving after a load failure

- **WHEN** a request fails and the player chooses `回市集`
- **THEN** the town is shown at the market segment

#### Scenario: Lists open while loading

- **WHEN** the player chooses `精鍊` before the inventory has arrived
- **THEN** the refine list shows six blank placeholder rows and the money shows `—`


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Do it again

The refine, drill and synthesis results SHALL have two options: `再精鍊`, `再鑽孔` or `再合成`, which repeats the action with the choices of the attempt just made (stone, safe refine stone, count), and `好了`, which closes the result and shows the page behind it (the refine page, the socket page or the recipe page) as it now is. The card SHALL have a block `下一次` that shows what the next attempt will use, or the reason it cannot run, in which case the repeat option SHALL be disabled:

| Action | Next attempt | Reasons |
| --- | --- | --- |
| Refine | the stone to be used; `安全精鍊石` when it will be used; `成功率 X%` (red when below 50) | `已達上限 +M`; `背包裡沒有 Lv N+1 精鍊石` |
| Drill | `持有 n` of 劣質打孔石; `成功率 8%` | `孔已滿`; `劣質打孔石用完了` |
| Synthesis | `C 次` | `需完成「mission title」`; `材料不夠了`; `金錢不夠了` |

The stone of the next refine SHALL be, among the stacks of the new next level in the bag, the stone of the same kind as the one just used (same name without the `LV` suffix), or else the first listed stone; when it is of another kind than the one just used, its name SHALL be written `改用 <stone name>`. When the attempt just made used the safe refine stone, none is left and the next refine can run, the block SHALL also show `安全精鍊石用完了` and the next refine SHALL NOT use one; when the next refine cannot run, the block SHALL show only the reason. The count of the next synthesis SHALL be the count just used, lowered to the new make count when that is smaller.

While the repeat can run, the refine card SHALL show `+N → +N+1` and the drill card `N 孔 → N+1 孔` for the attempt the repeat option will make, not for the one just made; when it cannot run, the card SHALL show no arrow.

Choosing the repeat option SHALL send the action with the shared waiting and SHALL keep the result just shown in place until the answer arrives; the new result SHALL then replace it, and its first line SHALL be followed by `第 N 次`, where N counts the attempts made in a row from this result (2 for the first repeat). N SHALL go up only when an answer arrives. When the repeat is rejected or fails, the failure SHALL be shown as "Waiting and failures" describes and the count SHALL start over.

#### Scenario: Refine again until the maximum

- **WHEN** a sword with refine maximum +3 reaches +3 through `再精鍊`
- **THEN** the card shows no arrow, `下一次` reads `已達上限 +3` and `再精鍊` is disabled

#### Scenario: The arrow shows the next attempt

- **WHEN** a +1 sword is refined to +2 and level 3 stones of the same kind are in the bag
- **THEN** the card shows `+2 → +3`, `下一次` shows the level 3 stone and `成功率 71%`, and `再精鍊` is enabled

#### Scenario: Another kind of stone

- **WHEN** a refine with the only 白精鍊石LV2 fails and 紅精鍊石LV2 is still in the bag
- **THEN** `下一次` shows `改用 紅精鍊石LV2`

#### Scenario: Safe refine stone ran out

- **WHEN** a refine with the last safe refine stone fails
- **THEN** `下一次` shows `安全精鍊石用完了`

#### Scenario: No stone for the next level

- **WHEN** a +1 sword is refined to +2 and the bag has no level 3 refine stone
- **THEN** `下一次` reads `背包裡沒有 Lv 3 精鍊石` and `再精鍊` is disabled

#### Scenario: The previous result stays while waiting

- **WHEN** the player chooses `再精鍊` and the answer has not arrived
- **THEN** the result of the attempt before is still shown

#### Scenario: Attempts are counted

- **WHEN** the player refines, chooses `再精鍊` and the answer arrives, then chooses `再精鍊` again and that answer arrives
- **THEN** the first result line has no count, the second is followed by `第 2 次` and the third by `第 3 次`

#### Scenario: Drilling again without a driller

- **WHEN** a drill with the last 劣質打孔石 fails on an item with 2 holes
- **THEN** `下一次` reads `劣質打孔石用完了` and `再鑽孔` is disabled

#### Scenario: The next synthesis count drops to what can be made

- **WHEN** a synthesis of 3 attempts returns and the materials left are enough for 1 attempt
- **THEN** `下一次` reads `1 次`, and choosing `再合成` sends 1 attempt

#### Scenario: Nothing left to synthesize

- **WHEN** a synthesis returns and a material is used up
- **THEN** `下一次` reads `材料不夠了` and `再合成` is disabled

#### Scenario: Closing a result

- **WHEN** a +1 sword is refined to +2 and the player chooses `好了`
- **THEN** the refine page shows the sword as `+2` with the heading `Lv 3 精鍊石`


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Waiting and failures

A forge action SHALL use the shared action waiting: clicks are blocked at once, and the ink dots appear when the answer takes longer than 0.45 seconds and stay at least 0.3 seconds. The options and buttons SHALL keep their look while waiting. A rejected or failed action SHALL NOT open the shared failure popup: the smith SHALL answer in a talk step with a failure result, which shakes the dialogue box once, and a line, with no options and no card. Pressing the dialogue box or the background SHALL close it and show what was shown when the action was sent (the confirmation, or the result the repeat was chosen from) with the choices kept: the stone, the safe refine stone switch and the count.

| Reason | Result line | Smith's line |
| --- | --- | --- |
| `BAG_FULL` | `<category>的格子滿了` — 魔石 for removing, the result's category for synthesis | 先騰出位置，／我再動手。 |
| `NOT_ENOUGH_MONEY` | `金錢不足` | 工錢不夠，／攢夠了再來。 |
| The request did not reach the server, or the answer has no reason the screen knows | `連線失敗` | 風箱卡住了，／等一下再來一次。 |
| Other reasons | the screen's text for the reason (`ITEM_NOT_FOUND`: `找不到這件道具`) | 東西不在了？／再找找看。 |

#### Scenario: Stone category full on removing

- **WHEN** the player confirms removing a stone and the response is `BAG_FULL`
- **THEN** the dialogue box shows the failure `魔石的格子滿了` and `先騰出位置，／我再動手。`, no popup is shown, and after pressing the background the remove confirmation is shown and the stone is still in its hole

#### Scenario: Not enough money keeps the count

- **WHEN** the player confirms a synthesis with the count at 3 and the response is `NOT_ENOUGH_MONEY`
- **THEN** the dialogue box shows the failure `金錢不足` and `工錢不夠，／攢夠了再來。`, and after pressing the dialogue box the synthesis confirmation is shown with the count at 3

#### Scenario: Connection failure

- **WHEN** the player confirms a refine and the request does not reach the server
- **THEN** the dialogue box shows the failure `連線失敗` and `風箱卡住了，／等一下再來一次。`

#### Scenario: A failed repeat returns to the result

- **WHEN** the player chooses `再精鍊` and the response is `ITEM_NOT_FOUND`
- **THEN** the dialogue box shows the failure `找不到這件道具` and `東西不在了？／再找找看。`, and after pressing the background the earlier refine result is shown again


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Opening a source outside the forge

Pressing a source button SHALL take the player straight to that source without showing the town in between:

- a drop place SHALL open the map as "Map opened from another screen" of the `adventure-screen` capability describes, for that place and sub place;
- the shop SHALL open the shop screen as "Arriving from the forge" of the `shop-screen` capability describes, for that shop level and item;
- the honour hall SHALL open the honour screen as "Arriving from the forge" of the `honour-screen` capability describes, for that exchange; a refine box's button SHALL do the same for the exchange that gives the box.

When the player comes back from any of them, the forge SHALL show the same page (including the recipe pages opened through `配方` and the refine page they were opened from) scrolled where it was, SHALL request the character and the inventory again, and SHALL show the new money and owned counts once they arrive. When the player moved to the place instead, the forge SHALL NOT come back and the adventure screen SHALL be shown as when entered from the town.

#### Scenario: Back from the shop

- **GIVEN** the recipe page of recipe A showing a material as `0/1`
- **WHEN** the player presses the material's shop button, buys one and presses the shop's back button
- **THEN** the forge shows recipe A's page again and the material reads `1/1`

#### Scenario: Closing the map without moving

- **WHEN** the player presses a drop place and closes the map
- **THEN** the forge shows the same page and no battle was started

#### Scenario: Moving to the place

- **WHEN** the player presses a drop place and then `前往`
- **THEN** the adventure screen is shown at the new place and the forge is closed

#### Scenario: Back to a refine page's stone list

- **GIVEN** a refine page listing the level 2 stones of the catalogue because the bag has none
- **WHEN** the player presses a stone's drop place, closes the map
- **THEN** the forge shows that refine page again at the same scroll position


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Smith talk and layers

The forge screen SHALL show the workshop behind everything, with the back control at the top left and the money at the top right. It SHALL be at one of these places: the entrance, a list, or a page opened from a list (an item page, a hole's stone page, a recipe page); a confirmation, a result or a failure is a talk step shown in front of the place the player is at.

At the entrance the smith 洛岡 SHALL be shown with the dialogue box, name plate `洛岡`, saying `爐子剛燒旺。／今天要敲點什麼？` (a "／" marks a line break the dialogue box SHALL keep) with the options `精鍊`, `鑲嵌`, `合成`. Choosing an option SHALL hide the smith and the dialogue box and show that option's list in the panel, titled with the option's name. During a talk step the smith and the dialogue box SHALL be in front, what lies behind SHALL be dimmed and SHALL NOT be pressable, and the data of the step SHALL be on a card above the dialogue box.

The back control SHALL go back one place each time it is pressed, and its label SHALL name where it leads:

| Shown | Label | Pressing it shows |
| --- | --- | --- |
| the entrance | 市集 | the market (see "Entering and leaving the forge screen") |
| a list | 鐵舖 | the entrance |
| a refine page | 精鍊 | the refine list |
| a socket page | 鑲嵌 | the socket list |
| a hole's stone page | the item's name without its `+N` | the item's socket page |
| a recipe page opened from the recipe list | 合成 | the recipe list |
| a recipe page opened through `配方` on another recipe page | 上一張 | that recipe page |
| a recipe page opened through `配方` on a refine page | 精鍊 | that refine page |

A list or page the player goes back to SHALL be as the player left it: the same tab, the same level of the level row and the same scroll position. The back control SHALL be pressable at the entrance and SHALL NOT be pressable during a confirmation, a result or a failure. The forge screen SHALL NOT create a PixiJS application.

#### Scenario: Choosing a list at the entrance

- **WHEN** the player opens the forge and chooses `鑲嵌`
- **THEN** the smith and the dialogue box are hidden, the panel titled `鑲嵌` shows the socket list, and the back control reads `鐵舖`

#### Scenario: Back goes one place at a time

- **GIVEN** the player chose `鑲嵌`, opened the staff `木杖 +1` and then its second hole
- **WHEN** the player presses the back control three times
- **THEN** the back control read `木杖`, then `鑲嵌`, then `鐵舖`, and the entrance is shown with the options `精鍊`, `鑲嵌`, `合成`

#### Scenario: A list is as it was left

- **GIVEN** the player selected the `頭部` tab of the refine list, scrolled it and opened a helmet
- **WHEN** the player presses the back control
- **THEN** the refine list shows the `頭部` tab at the same scroll position

#### Scenario: Back cannot be pressed during a confirmation

- **WHEN** a refine confirmation is shown
- **THEN** the back control cannot be pressed, and choosing `取消` returns to the refine page


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Equipment lists

The refine list and the socket list SHALL show equipment one item to a row under tabs of the equipment categories, with no tab for all categories: 武器, 頭部, 身體, 手部, 腳部 on the refine list, and the same followed by 飾品 on the socket list. The refine list SHALL NOT list accessories, because their refine maximum is 0. Opening a list SHALL select 武器. A tab SHALL list the worn items of its category first, drawn as pinned rows, and then the items of that category in the bag in bag order. A tab with nothing to list SHALL still be selectable and SHALL show one line: `沒有可精鍊的裝備` on the refine list and `沒有可鑲嵌的裝備` on the socket list.

Each row SHALL show the item's picture with its holes drawn on it (an empty hole, or the picture of the stone it holds, see the `bag-screen` capability, "Holes show the picture of the stone they hold"), its name with `+N` when refined, and:

| | Refine list | Socket list |
| --- | --- | --- |
| Stat tags | the item's refine bonus so far | the combined effect of the stones it holds |
| Right side | `上限 +M` (M is the refine maximum); `已達上限` when the item is at its maximum | `孔 <stones>/<holes>`; `無孔` when it has no hole |

A worn item SHALL carry the status tag `裝備中`; a worn item that is inactive (`active` false in the inventory) SHALL carry `失效` instead and its picture frame SHALL be red. A row reading `已達上限` or `無孔` SHALL be dimmed. Every row, dimmed or inactive ones included, SHALL open the item's page when pressed. The hole count SHALL be written at the right side of the row and SHALL NOT be drawn over the picture.

#### Scenario: Refine list leaves out accessories

- **WHEN** the player wears a ring and opens the refine list
- **THEN** the tabs are 武器, 頭部, 身體, 手部, 腳部 with 武器 selected, and the ring is not listed under any tab

#### Scenario: The worn item comes first

- **GIVEN** a player wearing the staff `木杖 +1` with two more staffs in the bag
- **WHEN** the player opens the socket list
- **THEN** the 武器 tab lists `木杖 +1` first as a pinned row tagged `裝備中`, then the two staffs in bag order

#### Scenario: Socket list rows

- **WHEN** the socket list shows a worn staff holding one stone that gives physical attack +5 in 3 holes, and a ring with no hole
- **THEN** the staff's row shows three holes on its picture, the stat tag `物理攻擊 +5` and `孔 1/3`, and the ring's row under 飾品 reads `無孔` and is dimmed

#### Scenario: Four holes do not cover the count

- **WHEN** the socket list shows an item with 4 stones in 4 holes
- **THEN** the four stones are drawn on the picture and `孔 4/4` is written at the right side of the row

#### Scenario: An item at its refine maximum still opens

- **WHEN** the player presses a row reading `已達上限` on the refine list
- **THEN** the item's refine page opens

#### Scenario: An inactive worn item

- **GIVEN** worn boots that are inactive
- **WHEN** the player selects the 腳部 tab of the refine list
- **THEN** the boots' row is tagged `失效`, its picture frame is red, and pressing it opens the refine page

#### Scenario: An empty tab

- **GIVEN** a player with no hand equipment worn or in the bag
- **WHEN** the player selects the 手部 tab of the refine list
- **THEN** the tab shows `沒有可精鍊的裝備`


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Refine page

Pressing an item on the refine list SHALL open its refine page: the item pinned at the top as on the list (not pressable), and below it, for an item at `+N` below its maximum, the heading `Lv N+1 精鍊石` with `成功率 X%` beside it, where X = 101 − 10 × (N + 1), in red when X is below 50. Under the heading the page SHALL list the stacks of refine stones in the bag whose level is N + 1, each with its name, its stat ranges as stat tags and `持有 n`; pressing a stone SHALL open the refine confirmation with that stone. For an item at its maximum the heading SHALL read `已達上限 +M` and nothing SHALL be listed.

When the bag has no refine stone of level N + 1 and the item is below its maximum, the page SHALL show the line `背包裡沒有 Lv N+1 精鍊石` and SHALL list every refine stone of level N + 1 of the refine stone catalogue, in catalogue order, each with its name, its stat ranges and its sources (see "Sources of materials and refine stones"). These rows SHALL NOT be pressable; only their source buttons are.

#### Scenario: Stones of the next level

- **WHEN** the player opens the refine page of a +1 sword with level 2 red ×4 and green ×2 stones and no other level 2 stone
- **THEN** the heading reads `Lv 2 精鍊石` with `成功率 81%`, and exactly the red and green level 2 stones are listed with `持有 4` and `持有 2`

#### Scenario: A low success rate is red

- **WHEN** the player opens the refine page of a +5 sword
- **THEN** the heading reads `Lv 6 精鍊石` with `成功率 41%` in red

#### Scenario: At the maximum

- **WHEN** the player opens the refine page of a +3 weapon whose refine maximum is 3
- **THEN** the heading reads `已達上限 +3` and no stone is listed

#### Scenario: No stone of the next level

- **GIVEN** a catalogue with 18 refine stones of level 2 and a bag with no level 2 refine stone
- **WHEN** the player opens the refine page of a +1 sword
- **THEN** the page shows `背包裡沒有 Lv 2 精鍊石` and the 18 level 2 stones in catalogue order, each with its ranges and sources, and pressing a stone's row does nothing


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Refine confirmation

The refine confirmation SHALL be a talk step. The smith SHALL say `要敲上去了。／準備好了嗎？`, or `這一級不好敲，／碎了可別怪我。` when the success rate is below 50. The card SHALL show the item with its name and `+N`, its category (followed by `・裝備中` when worn), `+N → +N+1`, the chosen stone's name with its stat ranges, `成功率 X%` (red when below 50) and the safe refine stone switch: `安全精鍊石` with `持有 n`, off when the confirmation opens and disabled when n is 0. The options SHALL be `精鍊` and `取消`. `精鍊` SHALL send the refine with the chosen stone and the switch's state; `取消` SHALL return to the refine page.

#### Scenario: Confirming a refine

- **WHEN** the player presses the level 2 red stone on a +1 sword's refine page
- **THEN** the smith says `要敲上去了。／準備好了嗎？`, the card shows `+1 → +2`, the red stone with its ranges and `成功率 81%`, and the options are `精鍊` and `取消`

#### Scenario: A hard level

- **WHEN** the refine confirmation opens for a +5 sword
- **THEN** the smith says `這一級不好敲，／碎了可別怪我。` and `成功率 41%` is red

#### Scenario: No safe refine stone

- **WHEN** the refine confirmation opens and the bag holds no safe refine stone
- **THEN** the switch reads `持有 0`, is off and cannot be turned on

#### Scenario: Refining with the safe refine stone

- **WHEN** the player turns the switch on and chooses `精鍊`
- **THEN** the refine is sent with the chosen stone and the safe refine stone


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Socket page

Pressing an item on the socket list SHALL open its socket page: the item pinned at the top (not pressable), the heading `孔` with `<holes> / 4` beside it, and one row for each hole in order. A hole holding a stone SHALL show the stone's picture in the hole, its name, its effect as stat tags and `拆下` at the right; an empty hole SHALL show `空孔` and `鑲嵌` at the right. An item without holes SHALL show the line `沒有孔` under the heading.

While the item has fewer than 4 holes, the bottom of the panel SHALL hold a bar that does not scroll, with `成功率 8%` at the left and the button `鑽孔`; when the bag holds no 劣質打孔石 the bar SHALL read `沒有打孔石` and the button SHALL be disabled. At 4 holes the bar SHALL NOT be shown.

Pressing an empty hole SHALL open that hole's stone page: the item still pinned, the heading `第 N 孔` (N counts the holes from 1) and the stacks of magic stones in the bag, each with its name, its effect and `持有 n`. A stone SHALL be dimmed, tagged `已鑲嵌` and not pressable when this item already holds a stone of its kind, or, for a stone without a kind, the same stone. With no magic stone in the bag the page SHALL show `背包裡沒有魔石`. Pressing a stone SHALL open the socket confirmation; pressing a filled hole SHALL open the remove confirmation; pressing `鑽孔` SHALL open the drill confirmation.

#### Scenario: Holes of an item

- **WHEN** the player opens the socket page of a staff with 3 holes of which the first holds 物理攻擊魔石LV1
- **THEN** the heading reads `孔` `3 / 4`, the first row shows 物理攻擊魔石LV1 with its effect and `拆下`, the two other rows read `空孔` and `鑲嵌`, and the bar shows `成功率 8%` and `鑽孔`

#### Scenario: A ring without holes can be drilled

- **WHEN** the player opens the socket page of a ring with no hole and holds 1 劣質打孔石
- **THEN** the page shows `沒有孔` and the `鑽孔` button is enabled

#### Scenario: No hole driller

- **WHEN** the player opens the socket page of an item with 2 holes and holds no 劣質打孔石
- **THEN** the bar reads `沒有打孔石` and the `鑽孔` button is disabled

#### Scenario: Four holes

- **WHEN** the player opens the socket page of an item with 4 holes
- **THEN** no bar and no `鑽孔` button is shown

#### Scenario: A duplicate stone cannot be chosen

- **WHEN** the player opens the second hole of a staff that already holds a level 1 physical attack stone, with level 1 and level 3 physical attack stones and a life stone in the bag
- **THEN** the heading reads `第 2 孔`, both physical attack stones are dimmed and tagged `已鑲嵌`, and pressing the life stone opens the socket confirmation

#### Scenario: No magic stone

- **WHEN** the player opens an empty hole with no magic stone in the bag
- **THEN** the page shows `背包裡沒有魔石`


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Socket, remove and drill confirmations

Socketing, removing and drilling SHALL each be confirmed in a talk step before anything is sent, with these lines, cards and options; `取消` SHALL return to the page the confirmation was opened from:

| Action | Result line | Smith's line | Card | Options |
| --- | --- | --- | --- | --- |
| Socket | (none) | 這顆配得不錯。／要鑲上去嗎？ | the item with its category (followed by `・裝備中` when worn); the stone's name with its effect | `鑲嵌`, `取消` |
| Remove | warning `魔石可能會碎` | 拆下來的石頭／大多保不住，要拆嗎？ | the stone with `魔石`; `拆下後失去` with the stone's effect; `魔石回收` `24%`; `分離魔石LV1` `持有 n` | red `拆下`, `取消` |
| Drill | (none) | 打孔全看運氣。／要試試嗎？ | the item with its category (followed by `・裝備中` when worn); `N 孔 → N+1 孔`; `成功率` `8%`; `劣質打孔石` `持有 n` | `鑽孔`, `取消` |

When the bag holds no 分離魔石LV1, the remove confirmation's smith SHALL say `沒有拆石頭的工具，／我拆不下來。` and `拆下` SHALL be disabled. The warning of the remove confirmation SHALL NOT shake the dialogue box.

#### Scenario: Socketing is confirmed first

- **WHEN** the player presses the life stone on a hole's stone page
- **THEN** nothing is sent, the smith says `這顆配得不錯。／要鑲上去嗎？`, and choosing `鑲嵌` sends the socket for that hole and stone

#### Scenario: Removing warns first

- **WHEN** the player presses a hole holding 物理攻擊魔石LV1 with 3 分離魔石LV1 in the bag
- **THEN** the dialogue box shows the warning `魔石可能會碎`, the card shows `拆下後失去` with the stone's effect, `魔石回收` `24%` and `分離魔石LV1` `持有 3`, and `拆下` is red

#### Scenario: No remover

- **WHEN** the player presses a filled hole with no 分離魔石LV1 in the bag
- **THEN** the smith says `沒有拆石頭的工具，／我拆不下來。` and `拆下` is disabled

#### Scenario: Cancelling a drill

- **WHEN** the player presses `鑽孔` on an item with 3 holes and then chooses `取消`
- **THEN** the card showed `3 孔 → 4 孔`, nothing was sent, and the socket page is shown again


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Recipe lists

The synthesis list SHALL have six tabs; the first five group the recipes of the recipe list by the result item's category and the last lists the refine stone recipes:

| Tab | Result categories |
| --- | --- |
| 魔石 | Stone |
| 武器 | Weapon |
| 防具 | Head, Body, Hand, Foot |
| 飾品 | Accessory |
| 其他 | every other category |
| 精鍊石 | (the refine stone recipes) |

Opening the list SHALL select 魔石. A tab SHALL list its recipes in the order the API gives them. Each row SHALL show the result's picture and name (followed by ` ×q` when the result quantity is above 1), the result's stats as stat tags (an equipment's bonus, a magic stone's effect, a refine stone's ranges), each material as `name owned/needed` (red when owned is below needed), and the success rate at the right (red when below 50). A row SHALL carry the tag `可以做 N` when N is above 0, where N is the make count: the smallest of ⌊owned / needed⌋ over the materials (adding up a material listed more than once, counting only the bag) and, when the recipe's cost per attempt is above 0, ⌊money / cost per attempt⌋. A recipe whose required mission is not completed SHALL be dimmed, SHALL show `需完成「mission title」` and SHALL NOT show the make count. Every row SHALL open its recipe page when pressed. A tab with no recipe SHALL show `沒有配方`.

The 精鍊石 tab SHALL show a level row with the levels 1 to 10 under the tabs and SHALL list the refine stone recipes whose result is of the selected level. Selecting the tab SHALL select the lowest level that has a recipe with a make count above 0, or level 1 when there is none. In the row of a recipe that combines stones of several kinds, the material names SHALL be written without their trailing `精鍊石LV<n>`.

#### Scenario: The armour tab groups four categories

- **WHEN** the player selects the 防具 tab
- **THEN** the list shows the recipes whose results are head, body, hand or foot items, in the API's order

#### Scenario: Make count of a row

- **WHEN** the player has 2,500 money and 9 of the 3 ore a recipe costing 1,000 per attempt needs
- **THEN** the recipe's row shows `可以做 2` and the ore as `9/3`

#### Scenario: A free recipe is not limited by money

- **WHEN** the player has 0 money and 5 白精鍊石LV1, and a recipe makes 白精鍊石LV2 from 2 白精鍊石LV1 at no cost
- **THEN** that recipe's row shows `可以做 2`

#### Scenario: A short material

- **WHEN** a recipe needs 1 fang and the bag has none
- **THEN** the row shows the fang as `0/1` in red and no `可以做` tag

#### Scenario: A locked recipe shows its mission

- **WHEN** the player has not completed "玉鋼之力" and selects the 武器 tab
- **THEN** the recipes requiring it are dimmed with `需完成「玉鋼之力」` and no make count, and pressing one opens its recipe page

#### Scenario: Refine stone recipes by level

- **GIVEN** refine stone recipes for level 1 (`stone-combine-sun-1`) and level 2 (`stone-merge-white-2`, `stone-merge-yellow-2`, `stone-merge-sun-2`, `stone-combine-sun-2`), and a bag holding only 2 白精鍊石LV1
- **WHEN** the player selects the 精鍊石 tab
- **THEN** the level row has level 2 selected, the list shows the four level 2 recipes in that order, and the row of `stone-merge-white-2` shows `可以做 1`

#### Scenario: Nothing can be made

- **WHEN** the player selects the 精鍊石 tab with no refine stone in the bag
- **THEN** the level row has level 1 selected

#### Scenario: Short names in a combination row

- **WHEN** the level 2 list shows the recipe making 白陽精鍊石LV2 from 白精鍊石LV2 and 黃精鍊石LV2
- **THEN** its materials read `白 0/1` and `黃 0/1`


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Recipe page

Pressing a recipe SHALL open its recipe page: the result pinned at the top (not pressable) with its name (followed by ` ×q` when the result quantity is above 1), its success rate and its details, and below it the heading `材料` with one row for each material.

The result's details SHALL be: for equipment, every stat of its bonus as a stat tag with a signed value (`+21`, `-3`; negative values included), `N 孔`, `精鍊上限 +N`, and its requirements as `需要` followed by requirement tags, a requirement the character does not meet in red; for a magic stone, the effect it gives when socketed; for a refine stone, its stat ranges; for every other result, nothing.

Each material SHALL show its picture, its name and, at the right, `owned/needed`, where needed is the recipe's quantity for one attempt and owned counts only the bag, red when owned is below needed. Under the name the material's sources SHALL be listed (see "Sources of materials and refine stones").

The bottom of the panel SHALL hold a bar that does not scroll, with the button `合成` and, at its left, one of: `需完成「mission title」` for a locked recipe; otherwise `材料不足` when a material is short; otherwise `金錢不足` when the money is below the cost per attempt; otherwise `可以做 N 次`. The button SHALL be enabled only when the bar reads `可以做 N 次`; pressing it SHALL open the synthesis confirmation.

#### Scenario: Details of an equipment result

- **WHEN** the player opens the recipe of a weapon with physical attack 21, a strength requirement of 19, 1 hole and refine maximum 3, and the character's strength is 12
- **THEN** the pinned result shows `物理攻擊 +21`, `1 孔`, `精鍊上限 +3` and `需要` with the strength requirement 19 in red

#### Scenario: Materials of one attempt

- **WHEN** the player opens a recipe needing 3 ore with 9 ore in the bag and 2,500 money, costing 1,000 per attempt
- **THEN** the ore reads `9/3`, the bar reads `可以做 2 次` and `合成` is enabled

#### Scenario: Not enough money

- **WHEN** the player opens that recipe with 9 ore and 400 money
- **THEN** the bar reads `金錢不足` and `合成` is disabled

#### Scenario: A short material comes before money

- **WHEN** the player opens that recipe with 1 ore and 400 money
- **THEN** the ore reads `1/3` in red, the bar reads `材料不足` and `合成` is disabled

#### Scenario: A locked recipe

- **WHEN** the player opens a recipe whose required mission "玉鋼之力" is not completed
- **THEN** the bar reads `需完成「玉鋼之力」` and `合成` is disabled


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Synthesis confirmation

The synthesis confirmation SHALL be a talk step in which the smith says `材料給我，／剩下的交給爐子。`. The card SHALL show the result with its name (followed by ` ×q` when the result quantity is above 1), `成功率 X%` (red when below 50), the cost labelled `花費`, and the count with `−`, `+` and a slider between 1 and the make count; the count SHALL be 1 when the confirmation opens and the card SHALL NOT have a button that sets the count to its maximum. The cost SHALL be the cost per attempt × the count: written as that amount when the success rate is 100, and as `0～<amount>` when it is below 100. The options SHALL be `合成` and `取消`; `合成` SHALL send the synthesis of that recipe with the count as the number of attempts, and `取消` SHALL return to the recipe page.

#### Scenario: Count limits

- **WHEN** the synthesis confirmation opens for a recipe with a make count of 2
- **THEN** the count is 1, `+` raises it to 2 and not beyond, and the slider's range is 1 to 2

#### Scenario: Cost of a recipe that can fail

- **WHEN** the count is 2 on a recipe with success rate 60 and cost 1,000 per attempt
- **THEN** the cost reads `花費` `0～2,000`

#### Scenario: Cost of a recipe that always succeeds

- **WHEN** the count is 2 on a recipe with success rate 100 and cost 1,000 per attempt
- **THEN** the cost reads `花費` `2,000`

#### Scenario: A free recipe

- **WHEN** the confirmation opens for `stone-merge-white-2` (success rate 100, cost 0) with the count at 2
- **THEN** the cost reads `花費` `0`, and choosing `合成` sends the synthesis of `stone-merge-white-2` with 2 attempts


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Results

Every forge action that returns SHALL be answered in a talk step: the result on the first line of the dialogue box, the smith's line under it, and a card. A failure result SHALL shake the dialogue box once.

| Action | Result line | Smith's line | Card |
| --- | --- | --- | --- |
| Refine success | success `精鍊成功` | 成了！／這把更利了。 for a weapon; 成了！／這件更結實了。 for other equipment | the item; `剛才加上` with the stats rolled this time; `精鍊加成合計` with the refine bonus after it |
| Refine failure | failure `精鍊失敗` | 石頭碎了。／裝備沒事，放心。 | the item; `碎了` with the refine stone |
| Refine failure with the safe refine stone | failure `精鍊失敗` | 安全石替它擋下了，／精鍊石還在。 | the item; `碎了` with 安全精鍊石 |
| Socket | success `鑲嵌完成` | 嵌得剛剛好。 | the item with its holes; the stone's name with its effect |
| Remove, recovered | success `魔石回收了` | 運氣不錯，／石頭完好無缺。 | the stone; `回到背包` |
| Remove, lost | failure `魔石碎了` | 石頭碎了，／不過孔空出來了。 | the stone; `碎了` |
| Drill success | success `鑽孔成功` | 打通了！／又能多放一顆。 | the item |
| Drill failure | failure `鑽孔失敗` | 沒打穿。／裝備沒事，放心。 | the item |
| Synthesis with at least one success | success `合成成功` | 出爐了，／拿去看看。 | each result gained with `×count`; `成功` `S 次`; `失敗` `F 次` only when F is above 0; `花費` with the money spent |
| Synthesis with no success | failure `合成失敗` | 爐子沒給面子，／材料都燒掉了。 | `成功` `0 次`; `失敗` `F 次`; `花費` `0` |

The rolled stats of a refine SHALL be the difference between the item's refine bonus before and after the action. The synthesis card SHALL NOT show one mark for each attempt and SHALL NOT list the materials used.

The socket and remove results SHALL have no options: pressing the dialogue box or the background SHALL close the result and show the item's socket page with its holes as they now are. The refine, drill and synthesis results SHALL have the options described in "Do it again".

#### Scenario: Refine success shows the rolled stats

- **WHEN** a +1 sword with refine bonus attack +3 is refined and its bonus becomes attack +3 and spirit +7
- **THEN** the dialogue box shows the success `精鍊成功` and `成了！／這把更利了。`, and the card shows `剛才加上` `精神 +7` and `精鍊加成合計` `物理攻擊 +3` `精神 +7`

#### Scenario: Refine failure with the safe refine stone

- **WHEN** a refine sent with the safe refine stone fails
- **THEN** the dialogue box shows the failure `精鍊失敗`, shakes once, the smith says `安全石替它擋下了，／精鍊石還在。` and the card shows `碎了` `安全精鍊石`

#### Scenario: A socket result is closed by pressing

- **WHEN** a stone is socketed and the player presses the background
- **THEN** the result showed `鑲嵌完成` with no options, and the socket page now shows the stone in that hole with `拆下`

#### Scenario: A lost stone leaves the hole empty

- **WHEN** a stone is removed and lost, and the player presses the dialogue box
- **THEN** the result showed the failure `魔石碎了` and `石頭碎了，／不過孔空出來了。`, and the socket page shows that hole as `空孔`

#### Scenario: Synthesis with mixed results

- **WHEN** a synthesis of 3 attempts at 1,000 per attempt returns 2 successes
- **THEN** the dialogue box shows the success `合成成功`, and the card shows the result `×2`, `成功` `2 次`, `失敗` `1 次` and `花費` `2,000`

#### Scenario: Synthesis with no success

- **WHEN** a synthesis of 3 attempts returns 0 successes
- **THEN** the dialogue box shows the failure `合成失敗` and `爐子沒給面子，／材料都燒掉了。`, and the card shows `成功` `0 次`, `失敗` `3 次` and `花費` `0`


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Sources of materials and refine stones

Under each material of a recipe page, and under each stone of a refine page that lists the catalogue, the item's sources SHALL be listed in this order, each kind as a label followed by its buttons:

| Source | Label | Button | After the button |
| --- | --- | --- | --- |
| each drop place | `掉落` (once) | `<place name>` followed, inside the button, by `Lv <recommendedMinimum>` | |
| the shop | `商店` | `Lv <level>` | `<price> 金錢` with thousands separators |
| the honour hall | `兌換` | `勳章所` | |
| each recipe that makes it | `合成` (once) | `配方` when one recipe makes it; `配方1`, `配方2` and so on, in the order of `recipeIds`, when several do | |
| each refine box that can give it | `開出` (once) | the box's name | `種類隨機` |

The drop places SHALL be in the order the API gives. With more than 4 drop places the first 3 SHALL be shown with a button `其他 N 處` (N is the number not shown); pressing it SHALL show every place without leaving the page. A refine box that no honour exchange gives SHALL be written as text, not as a button. An item with no source SHALL show `目前沒有取得方式` and no button. The sources SHALL be read from the item's `sources` (`drops`, `shop`, `honour`, `recipeIds`, `boxes`); the forge screen SHALL NOT read `recipeId` or the refine stone catalogue's `drops`.

Pressing a recipe button SHALL open that recipe's page in front of the current page (see "Smith talk and layers" for the back control); recipe pages SHALL open one from another this way as far as the player goes. Pressing a place, the shop, the honour hall or a refine box button SHALL leave the forge as "Opening a source outside the forge" describes.

#### Scenario: Sources of a material

- **WHEN** a material drops at 水晶之間 (minimum 16) and is sold at the level 6 shop for 64,348
- **THEN** its sources read `掉落` `水晶之間` `Lv 16` and `商店` `Lv 6` `64,348 金錢`

#### Scenario: More than four drop places

- **WHEN** a material drops at 11 places
- **THEN** the page shows the first 3 places and `其他 8 處`, and pressing it shows all 11

#### Scenario: Exactly four drop places

- **WHEN** a material drops at 4 places
- **THEN** the page shows the 4 places and no `其他` button

#### Scenario: An item without a source

- **WHEN** a material has no drop place, shop, honour exchange, recipe or refine box
- **THEN** the page shows `目前沒有取得方式` under its name

#### Scenario: Two recipes make a stone

- **WHEN** a refine page lists 白陽精鍊石LV2, whose `recipeIds` are `stone-merge-sun-2` and `stone-combine-sun-2`
- **THEN** its sources read `合成` `配方1` `配方2`, and pressing `配方2` opens the recipe page of `stone-combine-sun-2` with the back control reading `精鍊`

#### Scenario: Following recipes and coming back

- **GIVEN** the recipe page of recipe A, a material of A that recipe B makes
- **WHEN** the player presses `配方` on that material and then the back control
- **THEN** the recipe page of B was shown with the back control reading `上一張`, and then the recipe page of A is shown again at the same scroll position

#### Scenario: A refine box

- **WHEN** a level 3 refine stone can come out of 精鍊寶盒, which an honour exchange gives
- **THEN** its sources include `開出` with the button `精鍊寶盒` followed by `種類隨機`

<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Arriving from the missions screen

When the missions screen opens the forge for a recipe (see the `missions-screen` capability, "Where objectives come from"), the forge SHALL skip the entrance and the smith's greeting and, once its data has loaded, show that recipe's page, where synthesising and following other recipes work as from the recipe list. On that first recipe page the back control SHALL read `任務板`, notwithstanding the table of "Smith talk and layers", and pressing it SHALL return to the missions screen with the latest character; the entrance and the lists SHALL NOT be reachable. A recipe page opened from it through `配方` SHALL read `上一張` as usual. While the forge was opened this way, the second option of the smith's load failure SHALL read `回任務板` and SHALL return to the missions screen. When the recipe is not in the recipe list, the forge SHALL return to the missions screen at once.

#### Scenario: Opened on the recipe

- **WHEN** the missions screen opens the forge for recipe `recipe-12`
- **THEN** the recipe page of `recipe-12` is shown, no greeting was spoken and the back control reads `任務板`

#### Scenario: Back returns to the missions screen

- **WHEN** the player synthesises once on that page and presses `任務板`
- **THEN** the missions screen is shown, not the forge entrance

#### Scenario: Following a recipe from there

- **WHEN** the player presses `配方` on a material of that page and then the back control `上一張`
- **THEN** the first recipe page is shown again with the back control reading `任務板`

#### Scenario: Load failure from the missions screen

- **WHEN** the missions screen opens the forge and the inventory fails to load
- **THEN** the smith's load failure offers `再試一次` and `回任務板`, and `回任務板` shows the missions screen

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