## ADDED Requirements

### Requirement: Previews follow job bonuses and inactive equipment

The stats panel's current values and previews SHALL be computed with the inventory's `jobBonuses` and the active state of every equipped item, with the same rules as the server (the `job-bonuses` capability): a preview SHALL recompute which equipped items are active after the swap or the removal, so that an item which becomes inactive or active again because of the previewed change is reflected in the previewed values. The 裝備 action SHALL be disabled when the item would be inactive after being placed in its slot. With no details open, every value SHALL equal the character response's stats.

#### Scenario: Preview shows the loss from an item that would become inactive

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots with physical armor 20 that require agility 50
- **WHEN** the player opens the ring's details
- **THEN** the unequip preview shows agility 48 with ▼ and 物理 護甲 0 with ▼

##### Example: job bonus in the preview

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 40 and nothing equipped, and an unequipped sword with strength 2
- **WHEN** the player opens the sword's details
- **THEN** strength shows ▲ 46 (44 before)

##### Example: the equip action follows the adjusted stat

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 46, and an unequipped axe that requires strength 50
- **WHEN** the player opens the axe's details
- **THEN** the 裝備 action is enabled

### Requirement: Inactive equipment is marked in the bag

An equipped item whose `active` is false SHALL have its doll slot covered by the inactive red. Its details card SHALL carry a red `失效` stamp, SHALL show its bonus rows, its sockets and its weapon skill struck through, and SHALL keep "卸下" as its main action. The bonus differences shown for a bag item that goes in the slot of an inactive item SHALL be measured against no bonus. A previewed swap or removal SHALL NOT mark the doll slots, or add any text, for other items that would become inactive or active again; only the stats panel's values reflect them.

#### Scenario: Inactive boots on the doll

- **GIVEN** worn boots whose `active` is false
- **WHEN** the bag screen is shown
- **THEN** the 腳部 slot is covered in red

#### Scenario: Details of an inactive weapon

- **GIVEN** a worn weapon whose `active` is false, with physical attack 30, one socketed stone and a weapon skill
- **WHEN** the player opens its details
- **THEN** the card shows the `失效` stamp, the bonus row, the stone and the weapon skill are struck through, and the main action is "卸下"

#### Scenario: Comparison against an inactive item

- **GIVEN** worn boots with physical armor 20 whose `active` is false, and boots in the bag with physical armor 15
- **WHEN** the player opens the bag boots' details
- **THEN** 物理護甲 shows a difference of ▲15

#### Scenario: A preview marks nothing on the doll

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots that require agility 50
- **WHEN** the player opens the ring's details
- **THEN** the 腳部 slot is not marked and the card shows no text about the boots

## MODIFIED Requirements

### Requirement: Item actions

The details card SHALL offer actions by item:

| Item | Sell | Main action |
| --- | --- | --- |
| equipment in the bag | yes | 裝備, disabled when requirements are not met |
| equipped item or supply slot item | no | 卸下, disabled with "背包這一類已滿，卸不下來" when its bag category (Consumable for the supply slot) has no room for it: the category is full and, for the supply slot, the non-enhanced stacks of the same item in the bag have less room left (99 − quantity, summed) than the slot holds |
| supply or capture item | yes | 放進補給欄 (whole stack, at most 99) |
| usable consumable | yes | 使用 |
| bag expansion ticket, stone, refine stone, material, key | yes | none |
| medal | no | none |

Pressing "卸下" on an equipped item or "裝備" SHALL first show the shared confirmation popup when the action would make other equipment newly inactive (see "Confirmation before equipment becomes inactive" in the `action-feedback` capability), and SHALL send the request only after the popup's right button is pressed; cancelling SHALL leave the details card open. While a request is pending the shared waiting dots SHALL block input; on failure the shared failure popup SHALL show the reason text and the card stays open; on success the screen SHALL show the new inventory, reload the character, close the card and show a one-line notice for 2.4 seconds, except that opening a box shows the box result popup instead of a notice.

#### Scenario: Equip from the grid

- **WHEN** the player opens a sword's details and presses "裝備"
- **THEN** the sword appears in the Weapon slot, the card closes and the notice reads "已裝備 {name}"

##### Example: notices

| Action | Notice |
| --- | --- |
| use an experience capsule of 9000 that levels up | 使用了 經驗膠囊：經驗值 +9,000，升級了！ |
| use an elixir Attack ×1.05 for 7200 seconds | {name} 生效：物理傷害 ×1.05，持續 120 分鐘 |
| put 30 small potions in the supply slot | 小補給藥劑 ×30 放進補給欄 |
| unequip a helmet | 已卸下 {name} |
| sell 3 small potions for 30 | 賣出 小補給藥劑 ×3，獲得 30 金錢 |
| sell 1 sword for 100 | 賣出 {name}，獲得 100 金錢 |

#### Scenario: Supply unequip fills a matching stack

- **WHEN** the Consumable category is full and holds 51 small potions while the supply slot holds 30 small potions
- **THEN** the supply slot's "卸下" is enabled

#### Scenario: Failure keeps the card open

- **WHEN** the player presses "使用" and the server refuses with `BAG_FULL`
- **THEN** the failure popup shows "背包已滿" and after "確定" the details card is still open

#### Scenario: Equipping that makes another item inactive asks first

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots that require agility 50, and an amulet in the bag with no agility
- **WHEN** the player opens the amulet's details and presses "裝備"
- **THEN** no request is sent and the confirmation popup reads "換上後以下裝備會失效", "還要裝備嗎？" and lists the boots
