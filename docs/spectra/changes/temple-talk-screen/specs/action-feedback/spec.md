## MODIFIED Requirements

### Requirement: Confirmation before equipment becomes inactive

An equipped item is newly inactive when it is active before an action, would be inactive after it, and would still be equipped after it; the item being unequipped or replaced is never in the list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, from the inventory's equipment and the job bonuses that apply after the action (the target job's `bonuses` for a job change), and SHALL be ordered 武器, 頭部, 身體, 手部, 腳部, 飾品.

Unequipping an item and equipping an item SHALL first ask the player when the list is not empty, and SHALL be carried out directly, without asking, when it is empty; the question is asked by the player's character in the talk layer (see the `bag-screen` capability, "Question before equipment becomes inactive"). A job change and a rebirth are confirmed every time, by the priestess in the talk layer, and their confirmations show the list when it is not empty (see the `temple-jobs` capability, "Job change is confirmed every time", and the `rebirth-screen` capability, "Rebirth is confirmed before it is sent"). No action SHALL ask with a popup on formal paper. No further notice about inactive equipment SHALL follow the action, and equipment that becomes active again SHALL NOT be announced.

#### Scenario: Already inactive equipment is not listed

- **GIVEN** boots that are already inactive and a target job that changes no other item
- **WHEN** the list for a change to that job is computed
- **THEN** the list is empty

##### Example: a chain is listed in slot order

- **GIVEN** a character with own strength 28 and agility 48 as a job with no bonuses, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (requires agility 50)
- **WHEN** the list for a change to a job whose bonuses are strength −10% is computed
- **THEN** the list is the boots (腳部) and then the ring (飾品)

#### Scenario: A job change shows the list in its confirmation

- **GIVEN** a character with own strength 28 wearing an active ring that requires strength 30 and active gloves with strength 3
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** no request is sent and the temple's confirmation lists the ring with 飾品
