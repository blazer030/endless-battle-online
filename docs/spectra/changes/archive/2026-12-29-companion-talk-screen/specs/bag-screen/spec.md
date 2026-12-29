## ADDED Requirements

### Requirement: A full stable offers the way to it

When using an egg is refused with `PETS_FULL` — the first `使用` from the item card or `再孵一個` — the character SHALL speak the failure `獸欄已滿` with the line `牠沒地方住了，／我得先去獸欄整理一下。` (`／` is a line break) and the options `去獸欄` (primary) and `先不要`. Pressing the dialogue box or the background SHALL do nothing while the options are shown. `先不要` SHALL show the bag page with the same category and scroll position. `去獸欄` SHALL open the companions screen at the pet list (see the `companions-screen` capability, "Enter and leave the companions screen"); coming back from there SHALL show the bag page on the egg's category with the inventory and the character loaded again. The egg SHALL NOT be used.

#### Scenario: Going to the stable

- **WHEN** the player with 50 pets presses `使用` on a region egg, the server refuses with `PETS_FULL` and the player presses `去獸欄`
- **THEN** the pet list is shown with a back button `背包`, and pressing it shows the bag page on the egg's category with the same egg count

#### Scenario: Not now

- **WHEN** the character says `獸欄已滿` and the player presses `先不要`
- **THEN** the bag page is shown and nothing is sent

#### Scenario: The background does not dismiss it

- **WHEN** the character says `獸欄已滿` and the player presses the background
- **THEN** the options are still shown

## MODIFIED Requirements

### Requirement: Hatching an egg

When the player uses a consumable whose kind is `PetEgg` and the use succeeds, the character SHALL speak the success `孵出了 <pet name>` and the screen SHALL show the hatched pet from the response's `hatchedPet` (see the `region-eggs` capability, "Hatching reports the pet") in the middle of the stage, in the same way as "Opening a box" shows an item: the monster's content picture (the monster placeholder when it is missing or fails to load), with the character's portrait hidden, over a plate with the pet's name, after the name the tag `稀有` when the pet's `rarity` is `Rare` or the tag `傳說` when it is `Legendary` (no tag for `Common` and `Uncommon`), and the tags `Lv N` and the personality's name with the bonus it gives (`積極　物理傷害 +10%`, `冷酷　魔法傷害 +10%`, `鐵壁　最大 HP +10%` or `危急　登場率 +10%`, worded as the companions screen words them). The screen SHALL show the returned inventory.

The step SHALL count the eggs of the same item id left in the returned inventory (quantities summed). When at least one is left the line SHALL be `以後請多指教！／蛋還有 N 顆，要接著孵嗎？` and the options SHALL be `再孵一個` (primary) and `收好`, side by side; when none is left the line SHALL be `以後請多指教！`, there SHALL be no options, and pressing the dialogue box or the background SHALL close the step. `收好` SHALL close the step. Closing SHALL show the bag page. `再孵一個` SHALL use one more egg of the same item id with the shared action waiting; on success the step SHALL show only the new pet and the new count, playing the appearing motion again; on failure the step SHALL close and the failure SHALL be spoken (see "Action results"), and dismissing it SHALL show the bag page; a refusal with `PETS_FULL` SHALL instead be spoken as "A full stable offers the way to it" says. The first use of an egg that is refused is spoken from the item card as "Action results" says.

#### Scenario: Hatching shows the pet

- **WHEN** the player holding 3 中央平原的蛋 presses `使用` and the response's `hatchedPet` is 香茅史萊姆 of `monster-3`, level 2, personality `Aggressive`, rarity `Common`
- **THEN** the result line reads `孵出了 香茅史萊姆`, the middle of the stage shows the picture of `monster-3` over a plate with `香茅史萊姆`, `Lv 2` and `積極　物理傷害 +10%`, the character's portrait is not shown, the line reads `以後請多指教！／蛋還有 2 顆，要接著孵嗎？` and the options are `再孵一個` and `收好`

#### Scenario: A rare pet

- **WHEN** the hatched pet's `rarity` is `Rare`
- **THEN** the plate shows the tag `稀有` after the pet's name

#### Scenario: A legendary pet

- **WHEN** the hatched pet's `rarity` is `Legendary`
- **THEN** the plate shows the tag `傳說` after the pet's name and no tag `稀有`

#### Scenario: The last egg

- **WHEN** the player uses their only egg
- **THEN** the line reads `以後請多指教！`, there are no options, and pressing the background shows the bag page with no egg

#### Scenario: Hatching another

- **WHEN** the step shows `蛋還有 2 顆` and the player presses `再孵一個`
- **THEN** one more use request is sent, and the step then shows only the new pet and `蛋還有 1 顆`

#### Scenario: The stable fills up while hatching

- **WHEN** the player presses `再孵一個` and the server refuses with `PETS_FULL`
- **THEN** the pet is gone, the character says `獸欄已滿` with the options `去獸欄` and `先不要`, and the egg count is unchanged

#### Scenario: A pet without a picture

- **WHEN** the hatched pet's monster has no content picture
- **THEN** the monster placeholder is shown over the plate with the pet's name, level and personality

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
| an egg refused with `PETS_FULL` | failure `獸欄已滿` | as "A full stable offers the way to it" says, with options |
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

- **WHEN** the player with 50 pets presses `使用` on a region egg and the server refuses with `PETS_FULL`
- **THEN** the failure reads `獸欄已滿` with the options `去獸欄` and `先不要`, and the egg count is unchanged

#### Scenario: The request does not reach the server

- **WHEN** the player presses `裝備` and the request fails without reaching the server
- **THEN** the failure `連線失敗` is spoken and announced as an alert

#### Scenario: A success on the bag page keeps the place

- **WHEN** the player scrolls the 道具 grid down, sells an item from its card and dismisses the result
- **THEN** the bag page shows the 道具 category at the same scroll position

#### Scenario: A name with a comma is not split

- **WHEN** the player sells one item named `劍，盾` for 100
- **THEN** the result line reads `賣出 劍，盾` and the line reads `獲得 100 金錢。`
