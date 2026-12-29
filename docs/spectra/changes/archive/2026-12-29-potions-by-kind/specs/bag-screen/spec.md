## MODIFIED Requirements

### Requirement: Sorting

The bag page's title row and a pick list's title SHALL each carry a sort button that shows the current sort and its direction; pressing it SHALL open the sort menu, in which the current sort is ticked and carries its direction arrow. The sort menu SHALL offer, for Weapon: 種類, 取得順序, 物理攻擊, 魔法攻擊; for Head, Body, Hand and Foot: 種類, 取得順序, 物理護甲, 魔法護甲; for Accessory: 種類, 取得順序, 物理攻擊, 魔法攻擊, 物理護甲, 魔法護甲; for the other six categories: 種類, 取得順序, 數量. 種類 SHALL order by content order and then higher refine level first; 取得順序 by inventory id ascending; 物理攻擊, 魔法攻擊, 物理護甲 and 魔法護甲 by the item's bonus plus refine bonus plus socketed stones, higher first; 數量 by quantity, larger first; ties SHALL follow 種類. Choosing the current sort again SHALL toggle between ascending and descending, which reverses only the main key; choosing another sort SHALL select it ascending. Each category SHALL remember its own sort and direction in the browser's local storage; the default is 種類 ascending, also when the storage cannot be read. A pick list SHALL use and change the sort, direction and remembered preference of its slot's bag category.

#### Scenario: Toggle direction

- **WHEN** the player chooses 物理攻擊 for weapons and then chooses 物理攻擊 again
- **THEN** weapons with lower attack come first, and weapons with equal attack keep content order

##### Example: weapon order

| Weapons (content order, attack) | Sort | Order shown |
| --- | --- | --- |
| A (1, 8), B (2, 12), C (3, 8) | 物理攻擊 | B, A, C |
| A (1, 8), B (2, 12), C (3, 8) | 物理攻擊 descending | A, C, B |
| A (1, 8), B (2, 12), C (3, 8) | 種類 descending | C, B, A |

#### Scenario: Sort remembered per category

- **WHEN** the player sorts weapons by 物理攻擊, leaves the bag screen and opens it again
- **THEN** weapons are sorted by 物理攻擊 and consumables by 種類

#### Scenario: The pick list shares the bag's sort

- **WHEN** the player sorts weapons by 物理攻擊 on the bag page and then opens the 武器 pick list
- **THEN** the pick list's sort button reads 物理攻擊 and its rows are in that order, and choosing 取得順序 there also changes the bag page's weapon order

### Requirement: Equipment page

The equipment page SHALL show a stats block fixed at the top and, under the heading `目前裝備`, six rows in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, and no row for potions; only the rows SHALL scroll.

The stats block SHALL show maximum health points (HP) and maximum mana points (SP), then strength, intelligence, agility and spirit, then a table headed 物理 and 魔法 with the rows 傷害 (physical damage and magic damage maximums), 護甲 (physical armor and magic armor), 暴擊 (physical and magic critical ratings) and 暴擊抵抗 (physical and magic critical resistance ratings), and beside it the single values 命中, 迴避, 魔法抵抗 and 異常狀態抵抗. Every value SHALL be computed from the character's job, base stats, base maximum health points and mana points, the inventory's equipment bonus, `jobBonuses` and the current job's `combatWeights` with the same formulas as the server (the `character-stats`, `combat-formulas`, `combat-stat-weights` and `job-bonuses` capabilities), counting only active equipment, and SHALL be shown with thousands separators. The block SHALL show the current values only: it SHALL NOT preview a change, and it SHALL show the new values as soon as an action's answer brings a new inventory.

An occupied row SHALL show the item's picture with its holes, its name with `+N` when refined, the slot's name, and one tag per bonus of the item with battle rating bonuses after the others. The tags SHALL stay on one line, and tags that do not fit SHALL be replaced by one last tag `另 N 項`. An empty row SHALL read `沒有<slot name>裝備`. Pressing any row, empty or not, SHALL show that slot's pick list.

#### Scenario: Current values match the server

- **WHEN** the equipment page shows a character's stats
- **THEN** every value equals the character response's stats

#### Scenario: Six rows

- **GIVEN** a character wearing a 鋼劍 refined to +2 with physical attack 28 and nothing else, with 24 50HP回復劑 in the bag
- **WHEN** the equipment page is shown
- **THEN** the 武器 row reads `鋼劍 +2` with the tag `物理攻擊 +28`, the 頭部 row reads `沒有頭部裝備`, and the page has no 補給 row

#### Scenario: An empty slot opens its pick list

- **WHEN** the player presses the empty 頭部 row
- **THEN** the pick list titled `頭部` is shown

#### Scenario: Values follow an action at once

- **GIVEN** the equipment page shows 力量 26
- **WHEN** the player takes off a ring with strength 2 and the answer arrives, while the reload of the character has not answered yet
- **THEN** after the result is dismissed the stats block shows 力量 24

### Requirement: Equipment pick list

A pick list SHALL be a panel titled with the slot's name, with the sort button at the right of the title. The item worn in the slot SHALL be pinned at the top, outside the scrolling rows, tagged `裝備中`, or `失效` when its `active` is false; an empty slot SHALL show no pinned row. Below it the panel SHALL list the items of the slot's bag category in the sort order of that category (see "Sorting").

Each row SHALL show the item's picture with its holes, its name with `+N`, one tag per bonus (battle rating bonuses after the others) and, for an item with requirements, `需要` followed by one tag per requirement with its name and value. A requirement the character would not meet with the item worn SHALL be marked insufficient and SHALL turn the picture's frame to the error colour; such a row SHALL still be pressable. A list with no item to offer SHALL read `沒有別的可以換`.

Pressing the pinned row SHALL open the worn item's card and pressing another row SHALL open that item's card (see "Item card"). An item card opened from a pick list SHALL NOT offer `賣出`. After an equip or an unequip started from a pick list succeeds, dismissing its result SHALL show the equipment page.

#### Scenario: A slot with a worn item

- **GIVEN** a worn 鋼劍 +2 and a 鐵劍 +3 and a 木杖 in the weapon category
- **WHEN** the player presses the 武器 row of the equipment page
- **THEN** the panel titled `武器` pins `鋼劍 +2` tagged `裝備中` and lists `鐵劍 +3` and `木杖` below it

#### Scenario: Nothing to change to

- **WHEN** the player opens the pick list of an empty slot whose bag category holds no item
- **THEN** no row is pinned and the list reads `沒有別的可以換`

#### Scenario: A requirement that is not met

- **GIVEN** a 木杖 that requires the job 術士 and intelligence 10, and a warrior with intelligence 8
- **WHEN** the weapon pick list is shown
- **THEN** the 木杖 row shows `需要` with `職業 術士` and `智力 10` both marked insufficient, and pressing the row opens its card

#### Scenario: Equipping returns to the equipment page

- **WHEN** the player opens `鐵劍 +3` from the weapon pick list, presses `裝備`, the request succeeds and the player dismisses the result
- **THEN** the equipment page is shown with `鐵劍 +3` in the 武器 row

#### Scenario: No sale from a pick list

- **WHEN** the player opens `鐵劍 +3` from the weapon pick list
- **THEN** the options are `裝備` and `取消`

### Requirement: Item card

Pressing an item cell of the bag page, a row of a pick list or the pinned row SHALL open the item's card without sending a request: the character's portrait and the dialogue box come to the front, what lies behind is dimmed and cannot be pressed, and the card is shown above the options. Pressing the dialogue box or the background SHALL do nothing while the card is shown.

The card SHALL show, from top to bottom, these blocks, each only when it has content:

1. the picture with its holes, the name with `+N`, and the category, followed by `・裝備中` for a worn item and by `・持有 N` for non-equipment;
2. `能力`, for equipment: one line for every stat that the item or the item worn in the same slot has, with the stat's name, the item's signed value and the difference against the worn item (`▲N`, `▼N` or `—`, N with thousands separators); an empty slot counts as 0, a worn item whose `active` is false counts as no bonus, and the card of a worn item SHALL show no differences;
3. `裝備條件`, for equipment with requirements: one line per requirement with its name and value, the job first as `職業` followed by the job's name (never its id; for a job other than the character's own the name comes from the game's job list, read in the background only when the inventory holds such an item, and `—` stands in until it is known), a requirement the character would not meet with the item worn in the error colour;
4. `換上之後` for equipment in the bag and `拿下來之後` for worn equipment: one line for every stat of the stats block that the change would alter, with the stat's name, its value after the change with thousands separators, and `▲` when it rises or `▼` when it falls, in the order 力量, 智力, 敏捷, 精神, HP 上限, SP 上限, 物理傷害, 魔法傷害, 物理護甲, 魔法護甲, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 命中, 迴避, 魔法抵抗, 異常狀態抵抗. The values SHALL be computed with the same rules as the stats block after recomputing which worn items are active once the item is placed in its slot or removed (the `job-bonuses` capability), so that an item which becomes inactive or active again because of the change is reflected. The block SHALL NOT be shown when the item cannot be equipped or when no value would change;
5. `附帶技能`, for a weapon with a skill: the skill's name, level and activation rate;
6. `鑲嵌`, for equipment with holes: one row per hole with the stone's picture, name and bonus, or `空孔`;
7. for non-equipment with an effect: a block headed `效果` (a stone: `鑲嵌效果`; a refine stone: `精鍊 Lv N`) with one tag per part of the item's effect text that the text joins with `、`. Materials, medals and keys SHALL show no such block.

Bonus names SHALL be the full names 物理攻擊, 魔法攻擊, 物理護甲, 魔法護甲 and HP 上限 (and 穿甲 for armor penetration); elixir and skill effects on the character SHALL be named 物理傷害, 魔法傷害, 物理護甲 and 魔法護甲. A card taller than its space SHALL scroll inside itself.

#### Scenario: Equipment against the worn item

- **GIVEN** a worn 鋼劍 with physical attack 28 and a 銀刃劍 +1 in the bag with physical attack 63
- **WHEN** the player presses the 銀刃劍 cell
- **THEN** the card is headed `銀刃劍 +1` and `武器`, and its `能力` block reads `物理攻擊` `+63` `▲35`

#### Scenario: The worn item's own card

- **WHEN** the player opens the pinned 鋼甲 +1 with physical armor 17 from the 身體 pick list
- **THEN** the card is headed `鋼甲 +1` and `身體・裝備中`, and `物理護甲` `+17` shows no difference

#### Scenario: After wearing

- **WHEN** the player opens an item that can be equipped
- **THEN** the `換上之後` block lists only the stats that would change

##### Example: swap

- **GIVEN** a character with strength 20 and agility 10 whose job has no bonuses, physical weights strength 1.2 and agility 0.4, hit weights strength 0.3 and agility 0.7, evasion weight agility 1 and `physicalArmor` weight strength 0.2; an equipped sword with physical attack 8 and an unequipped sword with physical attack 12 and strength 2
- **WHEN** the player opens the unequipped sword's card
- **THEN** `換上之後` reads `力量` `22` `▲`, `物理傷害` `34` `▲` and `命中` `14` `▲`, and lists neither 物理護甲 nor 迴避

##### Example: ratings

- **GIVEN** a character with agility 10 and spirit 10 whose job's weights are agility 1 for hit, evasion, physical critical and physical critical resistance and spirit 1 for the other four ratings, nothing equipped, and an unequipped ring with agility 2 and status resistance 25
- **WHEN** the player opens the ring's card
- **THEN** `換上之後` reads `敏捷` `12` `▲`, `物理暴擊` `12` `▲`, `物理暴擊抵抗` `12` `▲`, `命中` `12` `▲`, `迴避` `12` `▲` and `異常狀態抵抗` `35` `▲`, and lists neither 魔法暴擊, 魔法暴擊抵抗 nor 魔法抵抗

##### Example: armor with a thousands separator

- **GIVEN** base maximum health points 900, base physical armor 4, no body armor equipped, and an unequipped armor with physical armor 25 and maximum health points 100
- **WHEN** the player opens the armor's card
- **THEN** `換上之後` reads `HP 上限` `1,000` `▲` and `物理護甲` `29` `▲`

##### Example: job bonus

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 40 and nothing equipped, and an unequipped sword with strength 2
- **WHEN** the player opens the sword's card
- **THEN** `換上之後` reads `力量` `46` `▲`

#### Scenario: After taking off shows the loss from an item that would become inactive

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots with physical armor 20 that require agility 50
- **WHEN** the player opens the worn ring's card
- **THEN** `拿下來之後` lists `敏捷` `48` `▼` and `物理護甲` `0` `▼`, and the card shows no text about the boots

#### Scenario: No after block when the item cannot be equipped

- **GIVEN** an unequipped axe that requires strength 50 and a character whose strength with the axe worn would be 46
- **WHEN** the player opens the axe's card
- **THEN** `裝備條件` shows `力量` `50` in the error colour and there is no `換上之後` block

#### Scenario: Sockets and skill

- **GIVEN** a worn armor with two holes, one holding a 守護魔石 with physical armor 3, and a weapon with the skill 爆氣 Lv 2 activating at 12%
- **WHEN** the player opens each card
- **THEN** the armor's `鑲嵌` block shows `守護魔石` with `物理護甲 +3` and `空孔`, and the weapon's `附帶技能` block shows `爆氣 Lv 2` and `發動率 12%`

#### Scenario: Effect block

- **WHEN** the player opens the card of each non-equipment item
- **THEN** the effect block reads as in the table

##### Example: effect blocks

| Item | Heading | Tags |
| --- | --- | --- |
| supply with 50 health points, 0 mana points | 效果 | HP +50 |
| supply with 1500 health points, 300 mana points | 效果 | HP +1,500 and SP +300 |
| stat potion with strength 3 | 效果 | 力量 +3 |
| elixir Attack ×1.05 for 7200 seconds | 效果 | 物理傷害 ×1.05・120 分鐘 |
| experience capsule amount 9000 | 效果 | 經驗值 +9,000 |
| stone box amount 2 | 效果 | 打開獲得 2 顆魔石 |
| refine box amount 3 | 效果 | 打開獲得 1 顆 Lv 3 精鍊石 |
| region egg of 中央平原 | 效果 | 孵出一隻「中央平原」的寵物 |
| bag expansion ticket amount 5 | 效果 | 背包任一分類 +5 格 |
| fixed stone physical attack 5, magic armor -2 | 鑲嵌效果 | 物理攻擊 +5 and 魔法護甲 -2 |
| random stone physical attack 1～5, physical armor 1～3 | 鑲嵌效果 | 物理攻擊 +1～5 and 物理護甲 +1～3 |
| refine stone Lv 1, physical attack 1～2, physical armor 1～2 | 精鍊 Lv 1 | 物理攻擊 +1～2 and 物理護甲 +1～2 |
| material, medal or key | (no block) | |

#### Scenario: A material

- **WHEN** the player opens the card of 木材, which is a material with 12 in the stack
- **THEN** the card is headed `木材` and `材料・持有 12`, shows no effect block, and offers no `使用`

### Requirement: Item card actions

The item card's line and options SHALL follow the item and where the card was opened from. The first option, when there is one, SHALL be the primary button (`卸下` in the danger colour); `賣出` and `取消` SHALL be laid side by side under it, and `取消` alone SHALL take the full width.

| Item | First option | Other options | Result line | Line |
| --- | --- | --- | --- | --- |
| worn equipment | 卸下 | 取消 | none | 要拿下來嗎？／我會收進背包。 |
| the same, when its `active` is false | 卸下 | 取消 | warning `失效中` | 條件不夠，／它現在幫不上我。 |
| the same, when it does not fit back in the bag | 卸下, disabled | 取消 | failure `背包這一類滿了` | 我得先騰出位置，／才能拿下來。 |
| equipment in the bag that can be equipped | 裝備 | 賣出, 取消 | none | 我要換上這件嗎？ |
| equipment in the bag that cannot be equipped | 裝備, disabled | 賣出, 取消 | none | 條件還不夠，／我現在用不了。 |
| supply item in the bag | none | 賣出, 取消 | none | 路上要喝的，／我先收著。 |
| usable consumable | 使用 | 賣出, 取消 | none | 我要現在用掉嗎？ |
| bag expansion ticket | none | 賣出, 取消 | none | 格子不夠的時候，／我會需要它。 |
| stone, refine stone, material, key | none | 賣出, 取消 | none | 先留著吧，／我之後用得到。 |
| medal | none | 取消 | none | 拿去勳章所，／我能換些好東西。 |

A card opened from a pick list SHALL offer the same options without `賣出`. Equipment in the bag cannot be equipped when it would be inactive after being placed in its slot. A worn item does not fit back in the bag when its bag category is full. A worn item that is inactive and does not fit back SHALL show the row for not fitting back.

`取消` SHALL close the card and show the place it was opened from, unchanged. Pressing `裝備` or `卸下` SHALL first ask when the action would make other equipment newly inactive (see "Question before equipment becomes inactive"). An action SHALL be sent with the shared action waiting (see the `action-feedback` capability, "Waiting ink dots while an action is sent"), the options keeping their look while waiting, and its outcome SHALL be spoken as "Action results" says.

#### Scenario: Equip from the grid

- **WHEN** the player opens a sword's card on the bag page and presses `裝備`
- **THEN** one equip request is sent, and after it succeeds the result reads `已裝備 {name}`

#### Scenario: Cancel

- **WHEN** the player opens the card of the 9th cell of a scrolled grid and presses `取消`
- **THEN** the bag page is shown with the same category and scroll position and no request was sent

#### Scenario: A worn item that does not fit back

- **GIVEN** the 武器 category is full and the character wears a 鋼劍
- **WHEN** the player opens the worn 鋼劍
- **THEN** `卸下` is disabled, the result line is the failure `背包這一類滿了` and the line is `我得先騰出位置，／才能拿下來。`

#### Scenario: The equip action follows the adjusted stat

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 46, and an unequipped axe that requires strength 50
- **WHEN** the player opens the axe's card
- **THEN** `裝備` is enabled and the line is `我要換上這件嗎？`

#### Scenario: A medal

- **WHEN** the player opens the card of a medal
- **THEN** the only option is `取消` and the line is `拿去勳章所，／我能換些好東西。`

#### Scenario: A potion in the bag

- **WHEN** the player opens a 50HP回復劑 on the bag page
- **THEN** the card offers `賣出` and `取消` and no first option, and the line is `路上要喝的，／我先收著。`

### Requirement: Action results

The outcome of an action SHALL be spoken by the character as a talk step with a result line and a line, with no options and no card; the bag screen SHALL NOT show a timed notice or the shared failure popup. Pressing the dialogue box or the background SHALL dismiss it.

| Outcome | Result line | Line |
| --- | --- | --- |
| equipped | success `已裝備 <name>` | 嗯，我準備好了。 |
| unequipped | success `已卸下 <name>` | 我先收進背包。 |
| sold one item | success `賣出 <name>`, with ` ×N` when N is above 1 | 獲得 N 金錢。 |
| sold a batch | success `賣出 N 件` | 獲得 N 金錢。 |
| used an elixir | success `<name> 生效` | `<effect name> ×<multiplier>，持續 N 分鐘。` |
| used another consumable that is not a box or an egg and gains no level | success `使用了 <name>` | the use's result texts joined with `，` and ended with `。`; `嗯，我準備好了。` when the use reports none |
| refused with `BAG_FULL` | failure `背包已滿` | 我得先騰出一些位置。 |
| any other failure | failure with the screen's text for the first reason code it knows, or `連線失敗` when the request did not reach the server or carries no known code | 我等一下再試試看吧。 |

Numbers SHALL have thousands separators. Opening a box, hatching an egg and a use that gains a level are spoken as "Opening a box", "Hatching an egg" and the `level-up-popup` capability say.

After a success the screen SHALL show the returned inventory and reload the character, keeping the character it has when that reload fails. Dismissing a success SHALL show the bag page with the same category and scroll position when the action was started there, and the equipment page when it was started from a pick list. Dismissing a failure SHALL show the step the action was sent from — the item card, the sale, the batch sale confirmation or the expansion — with the quantities chosen there kept.

#### Scenario: Results of actions

- **WHEN** an action succeeds
- **THEN** the result line and the line read as in the table

##### Example: results

| Action | Result line | Line |
| --- | --- | --- |
| use an experience capsule of 9000 that gains no level | 使用了 經驗膠囊 | 經驗值 +9,000。 |
| use an elixir Attack ×1.05 for 7200 seconds | {name} 生效 | 物理傷害 ×1.05，持續 120 分鐘。 |
| unequip a helmet | 已卸下 {name} | 我先收進背包。 |
| sell 3 small potions for 30 | 賣出 小補給藥劑 ×3 | 獲得 30 金錢。 |
| sell 1 sword for 3010 | 賣出 {name} | 獲得 3,010 金錢。 |

#### Scenario: A failure returns to the card

- **WHEN** the player presses `使用` and the server refuses with `BAG_FULL`
- **THEN** the failure `背包已滿` is spoken with `我得先騰出一些位置。`, no popup is shown, and after dismissing it the item's card is shown again

#### Scenario: Hatching with a full stable keeps the egg

- **WHEN** the player with 10 pets presses `使用` on a region egg and the server refuses with `PETS_FULL`
- **THEN** the failure reads the text of `PETS_FULL` with `我等一下再試試看吧。`, and after dismissing it the egg's card is shown again with the same count

#### Scenario: The request does not reach the server

- **WHEN** the player presses `裝備` and the request fails without reaching the server
- **THEN** the failure `連線失敗` is spoken and announced as an alert

#### Scenario: A success on the bag page keeps the place

- **WHEN** the player scrolls the 道具 grid down, sells an item from its card and dismisses the result
- **THEN** the bag page shows the 道具 category at the same scroll position

#### Scenario: A name with a comma is not split

- **WHEN** the player sells one item named `劍，盾` for 100
- **THEN** the result line reads `賣出 劍，盾` and the line reads `獲得 100 金錢。`
