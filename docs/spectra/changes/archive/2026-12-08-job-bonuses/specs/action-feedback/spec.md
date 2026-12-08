## ADDED Requirements

### Requirement: Confirmation before equipment becomes inactive

Unequipping an item, equipping an item and changing job SHALL first ask the player when the action would make equipment newly inactive, with one shared confirmation popup. An equipped item is newly inactive when it is active before the action, would be inactive after it, and would still be equipped after it; the item being unequipped or replaced is never in the list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, from the inventory's equipment and the job bonuses that apply after the action (the target job's `bonuses` for a job change). When the list is empty the action SHALL be carried out directly, without the popup.

The popup SHALL use formal paper A with the red seal "！", a question of two centred lines, the list, and two buttons. The list SHALL have one row per newly inactive item in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, each with the item's picture covered by the inactive red, its name with ` +N` when refined, and its slot name. The left button SHALL be "取消" in the light colour and the right button SHALL carry the action's name in red.

| Action | First line | Second line | Right button |
| --- | --- | --- | --- |
| unequip | 卸下後以下裝備會失效 | 還要卸下嗎？ | 卸下 |
| equip | 換上後以下裝備會失效 | 還要裝備嗎？ | 裝備 |
| job change | 轉職後以下裝備會失效 | 還要轉職成<job name>嗎？ | 轉職 |

Pressing "取消" or outside the popup SHALL close it and do nothing else, leaving the screen as it was. Pressing the right button SHALL close the popup and carry out the action exactly as when no confirmation is needed; no further popup or notice about inactive equipment SHALL follow the action. Equipment that becomes active again SHALL NOT be announced.

#### Scenario: Unequipping asks first

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots that require agility 50
- **WHEN** the player presses "卸下" on the ring
- **THEN** no request is sent, and the popup reads "卸下後以下裝備會失效", "還要卸下嗎？", lists the boots with 腳部, and offers "取消" and "卸下"

#### Scenario: Cancel does nothing

- **GIVEN** the popup opened by pressing "卸下" on the ring
- **WHEN** the player presses "取消"
- **THEN** the popup closes, no request is sent, and the ring's details card is still open

#### Scenario: Confirm carries out the action once

- **GIVEN** the popup opened by pressing "卸下" on the ring
- **WHEN** the player presses the popup's "卸下" and the request succeeds
- **THEN** the ring is unequipped, the notice reads "已卸下 {name}", and no other popup appears

#### Scenario: No newly inactive equipment, no question

- **GIVEN** a character whose equipment all stays active without the helmet
- **WHEN** the player presses "卸下" on the helmet
- **THEN** the request is sent without a popup

#### Scenario: Already inactive equipment is not listed

- **GIVEN** boots that are already inactive and a helmet whose removal changes no other item
- **WHEN** the player presses "卸下" on the helmet
- **THEN** the request is sent without a popup

##### Example: a chain is listed in doll order

- **GIVEN** a character with own strength 28 and agility 48 as a job with no bonuses, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (requires agility 50)
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** the popup's second line is "還要轉職成術士嗎？" and the list is the boots (腳部) and then the ring (飾品)
