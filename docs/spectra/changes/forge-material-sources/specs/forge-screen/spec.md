## ADDED Requirements

### Requirement: Material sources on the recipe card

Under each material's name the recipe card SHALL list the material's sources from the recipe list, in this order, each as a button:

| Source | Label before | Button | After the button |
| --- | --- | --- | --- |
| each drop place | `掉落` (once) | `<place name> Lv <recommendedMinimum> ›` | |
| the shop | `商店` | `Lv <level> ›` | `<price> 金錢` with thousands separators |
| the honour hall | `兌換` | `勳章所 ›` | |
| a recipe | | `配方 ›` | |

The drop places SHALL be in the order the recipe list gives. With more than 4 drop places the card SHALL show the first 3 and a button `其他 N 處` (N is the number not shown); pressing it SHALL show every place in the card without leaving it. A material with no source SHALL show `目前沒有取得方式` and no button.

Pressing `配方 ›` SHALL replace the card's content with that recipe's card and show `‹ 上一張` under the result's name; pressing `‹ 上一張` SHALL return to the previous recipe's card with the count it had, through as many recipes as were opened this way. The close button SHALL close the card and return to the list whatever was opened. The page behind the card SHALL NOT change bookmark.

Pressing a place, the shop or the honour hall button SHALL leave the forge as "Opening a source outside the forge" describes.

#### Scenario: Sources of a material

- **WHEN** a material drops at 水晶之間 (minimum 16) and is sold at the level 6 shop for 64,348
- **THEN** its sources read `掉落` `水晶之間 Lv 16 ›` and `商店` `Lv 6 ›` `64,348 金錢`

#### Scenario: More than four drop places

- **WHEN** a material drops at 11 places
- **THEN** the card shows the 3 places with the lowest minimum and `其他 8 處`, and pressing it shows all 11

#### Scenario: Exactly four drop places

- **WHEN** a material drops at 4 places
- **THEN** the card shows the 4 places and no `其他` button

#### Scenario: A material without a source

- **WHEN** a material has no drop place, shop, honour exchange or recipe
- **THEN** the card shows `目前沒有取得方式` under its name

#### Scenario: Following a recipe and coming back

- **GIVEN** the card of recipe A with the count at 3, and a material of A that recipe B makes
- **WHEN** the player presses `配方 ›` on that material and then `‹ 上一張`
- **THEN** the card shows recipe B with `‹ 上一張`, and then recipe A with the count at 3 and no `‹ 上一張`

#### Scenario: Closing from a followed recipe

- **WHEN** the player presses the close button on recipe B's card
- **THEN** the card closes and the recipe list is shown

### Requirement: Opening a source outside the forge

Pressing a source button SHALL take the player straight to that source without showing the town in between:

- a drop place SHALL open the map as "Map opened from another screen" of the `adventure-screen` capability describes, for that place and sub place;
- the shop SHALL open the shop screen as "Arriving from the forge" of the `shop-screen` capability describes, for that shop level and item;
- the honour hall SHALL open the honour screen as "Arriving from the forge" of the `honour-screen` capability describes, for that exchange.

When the player comes back from any of them, the forge SHALL show the same ledger, bookmark and card (including the recipes opened through `配方 ›` and the count) with the list scrolled where it was, SHALL request the character and the inventory again, and SHALL show the new money and owned counts once they arrive. When the player moved to the place instead, the forge SHALL NOT come back and the adventure screen SHALL be shown as when entered from the town.

`去合成 ›` on the refine card stays inside the forge (see "Refine card").

#### Scenario: Back from the shop

- **GIVEN** the card of recipe A showing a material as `0/1`
- **WHEN** the player presses the material's shop button, buys one and presses the shop's back button
- **THEN** the forge shows recipe A's card again and the material reads `1/1`

#### Scenario: Closing the map without moving

- **WHEN** the player presses a drop place and closes the map
- **THEN** the forge shows the same card and no battle was started

#### Scenario: Moving to the place

- **WHEN** the player presses a drop place and then `前往`
- **THEN** the adventure screen is shown at the new place and the forge is closed

## MODIFIED Requirements

### Requirement: Recipe card

Clicking a recipe SHALL open its card with the result, "成功率 X%", the result's details, each material, a count with "−", "+" and "最多" between 1 and the make count, the cost labelled "花費", and a "合成" seal. The seal SHALL be disabled when the make count is 0. For a locked recipe the seal SHALL be disabled and the line "需完成「mission title」" SHALL be shown in red above it.

The result's details SHALL be: for equipment, every stat of its bonus as name and signed value (`+21`, `-3`; negative values included), followed by one line `需要 <requirements>　N 孔　精鍊上限 +N` (`需要 無` when it has no requirement); for a magic stone, the effect it gives when socketed, written as the bag's item details write it; for every other result, nothing.

Each material SHALL show its picture, its name and, at the right, `owned/needed` where needed is the recipe's quantity × the count and owned counts only the bag, red when owned is below needed. Under the name the material's sources SHALL be listed as buttons (see "Material sources on the recipe card").

The cost SHALL be the cost per attempt × the count: written as that amount when the success rate is 100%, and as `0～<amount>` when it is below 100%.

#### Scenario: Count is limited by money and materials

- **WHEN** the player has 2,500 money and 9 of the 3 ore a recipe needs
- **THEN** the count can go up to 2 and "最多" sets it to 2

#### Scenario: Owned and needed follow the count

- **WHEN** the count is 2 on that recipe
- **THEN** the ore's line reads `9/6`, not red

#### Scenario: A short material is red

- **WHEN** a recipe needs 1 fang and the bag has none
- **THEN** the fang's line reads `0/1` in red

#### Scenario: Cost of a recipe that can fail

- **WHEN** the count is 2 on a recipe with success rate 60% and cost 1,000 per attempt
- **THEN** the cost reads `花費` `0～2,000`

#### Scenario: Cost of a recipe that always succeeds

- **WHEN** the count is 2 on a recipe with success rate 100% and cost 1,000 per attempt
- **THEN** the cost reads `花費` `2,000`

#### Scenario: Details of an equipment result

- **WHEN** the player opens the recipe of a weapon with physical attack 21, a strength requirement of 19, 1 hole and refine maximum 3
- **THEN** the card lists the physical attack as `+21` and the line `需要 力量 19　1 孔　精鍊上限 +3`

#### Scenario: A material result has no details

- **WHEN** the player opens a recipe whose result is a material
- **THEN** the card shows no stat and no requirement line

### Requirement: Refine card

Clicking an item on the refine page SHALL open its card with the item, `<category>・上限 +M` under its name (`<category>・裝備中・上限 +M` when the item is worn), "+N → +N+1" (or "上限" at the maximum), "成功率 X%" where X = 101 − 10 × (N + 1), and the refine bonus so far labelled `目前加成` (`無` when none). The card SHALL list only the refine stones in the bag whose level is N + 1, each with its name, stat ranges and "持有 n". The safe refine stone row SHALL show "持有 n" and toggle using it, and SHALL be disabled when n is 0. The "精鍊" seal SHALL be disabled at the refine maximum or when no stone is listed.

When the bag has no refine stone of level N + 1 and the item is below its maximum, the card SHALL show the heading `Lv N+1 精鍊石` and, from the refine stone catalogue, where to get one:

- for level 1: every level 1 stone that has a drop place, in catalogue order, each with its name, stat ranges and its drop places as buttons written and folded as on the recipe card;
- for level 2 and above: the level N + 1 stone of every kind whose level 1 stone has a drop place or of which the bag holds the level N stone, each with its name, stat ranges and the line `合成　<level N stone's name> owned/2`. A row whose owned count is at least 2 SHALL have a button `去合成 ›` and SHALL come before the rows without one; within each group the rows SHALL be in catalogue order.

Pressing `去合成 ›` SHALL close the refine card and open the synthesis ledger at the "精鍊石" bookmark with that level N stone's merge card on 同類; the forge SHALL NOT return to the refine card afterwards.

#### Scenario: Only owned stones of the next level

- **WHEN** the player opens a +1 sword's card with level 2 red ×4 and green ×2 stones and no other level 2 stone
- **THEN** the card shows "+1 → +2", "成功率 81%" and lists exactly the red and green level 2 stones with "持有 4" and "持有 2"

#### Scenario: The maximum is under the name

- **WHEN** the player opens the card of a weapon with refine maximum +5 and no refine bonus
- **THEN** the line under the name reads `武器・上限 +5` and `目前加成` reads `無`

#### Scenario: A worn item says so

- **WHEN** the player opens the card of a worn weapon with refine maximum +3
- **THEN** the line under the name reads `武器・裝備中・上限 +3`

#### Scenario: No level 1 stone

- **GIVEN** 白精鍊石LV1 drops at place 1 and 黑精鍊石LV1 drops nowhere
- **WHEN** the player opens a +0 item's card without level 1 stones
- **THEN** the card shows `Lv 1 精鍊石`, lists 白精鍊石LV1 with its ranges and a button for place 1, does not list 黑精鍊石LV1, and the "精鍊" seal is disabled

#### Scenario: No stone of a higher level

- **GIVEN** 白精鍊石LV1 and 紅精鍊石LV1 drop somewhere, and the bag holds 紅精鍊石LV3 ×4 and 白精鍊石LV3 ×1 and no level 4 stone
- **WHEN** the player opens a +3 item's card
- **THEN** the card shows `Lv 4 精鍊石`, lists 紅精鍊石LV4 first with `合成　紅精鍊石LV3 4/2` and `去合成 ›`, then 白精鍊石LV4 with `合成　白精鍊石LV3 1/2` and no button, and the "精鍊" seal is disabled

#### Scenario: Going to merge

- **WHEN** the player presses `去合成 ›` on 紅精鍊石LV4 in that card
- **THEN** the synthesis ledger is open at "精鍊石" with 紅精鍊石LV3's merge card on 同類

### Requirement: Do it again

The result popups of refine, drill, synthesis and refine stone merges SHALL have a "確定" button and a red button "再精鍊", "再鑽孔" or "再合成" that repeats the action with the card's current choices (stone, safe stone, count, pairs, partner). The line above the buttons SHALL show the next attempt, or the reason it cannot run, in which case the red button SHALL be disabled:

| Action | Next attempt | Reasons |
| --- | --- | --- |
| Refine | 下一次　+N → +N+1・成功率 X% | 已達上限 +M; 背包裡沒有 Lv N+1 精鍊石。 |
| Drill | 下一次　持有 n・成功率 8% | 孔已滿; 劣質打孔石用完了 |
| Synthesis | 下一次　C 次・花費 (money, written as on the recipe card) | 需完成「mission title」; 材料不夠了; 金錢不夠了 |
| Merge | 下一次　P 組・用掉 … | 精鍊石不夠了 |

When the stone used last time is gone, the refine card SHALL pick the next level of the same kind (same name without the "LV" suffix) before the first listed stone, and the merge card SHALL pick another stack of the same partner before the first listed partner. When the next refine uses another kind of stone, or the next cross merge another partner, the next-attempt line SHALL end with "・改用 (stone name)". When the last refine used the safe refine stone and none is left, the refine line SHALL end with "・沒有安全精鍊石了".

Pressing the red button SHALL close the popup, run the action with the shared waiting, and open a new result popup. The socket and remove popups SHALL have only "確定". "確定" or clicking outside SHALL return to the card.

#### Scenario: Refine again until the maximum

- **WHEN** a sword with refine maximum +3 reaches +3 from the result popup's "再精鍊"
- **THEN** the next popup's "再精鍊" is disabled with "已達上限 +3"

#### Scenario: Partner ran out

- **WHEN** a cross merge of 白精鍊石LV3 with the only 藍精鍊石LV3 succeeds and 紅精鍊石LV3 is still in the bag
- **THEN** the line reads "下一次　1 組・兩種各用掉 1 顆・改用 紅精鍊石LV3"

#### Scenario: Safe refine stone ran out

- **WHEN** a refine with the last safe refine stone fails
- **THEN** the line ends with "・沒有安全精鍊石了"

#### Scenario: Socket has no repeat

- **WHEN** a stone is socketed
- **THEN** the result popup has only "確定"

#### Scenario: Next synthesis of a recipe that can fail

- **WHEN** a synthesis of 2 attempts at success rate 60% and 1,000 per attempt returns and can run again
- **THEN** the line reads "下一次　2 次・花費 0～2,000"

### Requirement: Loading the forge screen

Opening the forge screen SHALL request the character, the inventory, the recipe list and the refine stone catalogue. While they load, the money SHALL show an empty placeholder, the ledgers SHALL still open, and an opened page SHALL show six blank placeholder rows and no bookmarks. When a request fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"), whether or not a ledger is open; behind it the money and an opened page SHALL keep their loading look, the smith SHALL NOT say a line for the failure and his speech bubble SHALL be hidden while the popup is shown, and pressing `再試一次` SHALL request the four again; after a successful retry the smith SHALL say the ledger's line again.

#### Scenario: Load failure can retry

- **WHEN** the recipe list request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes and the ledgers show their recipes

#### Scenario: The smith does not speak the failure

- **WHEN** the inventory request fails and no ledger is open
- **THEN** the load failure popup is shown and the smith's speech bubble is not shown
