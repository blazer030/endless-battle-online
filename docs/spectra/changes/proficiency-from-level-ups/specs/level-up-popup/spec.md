## Purpose

Levels are gained in battles, from mission rewards and from experience capsules, often while the player is away. This capability defines the report that tells the client what those levels gave — the levels, the stat growth and the proficiency — and the popup that shows it on every screen where a level can be gained.

## ADDED Requirements

### Requirement: Responses that gain levels carry a level-up report

The responses of `POST /api/adventure/advance`, `POST /api/adventure/offline`, `POST /api/inventory/use` and `POST /api/missions/complete` SHALL carry `levelUp`. It SHALL be null when the request gained no level, and otherwise an object with:

| Field | Meaning |
| --- | --- |
| `levelBefore` | the character's level before the first level gained |
| `levelAfter` | the character's level after the last level gained |
| `growth` | `strength`, `intelligence`, `agility`, `spirit`: the base stat points added by those levels, summed |
| `maxHealthPointsGrowth`, `maxManaPointsGrowth` | the base HP and SP maximum added by those levels, summed |
| `proficiency` | the proficiency points those levels added to the current job after the limit (see the `job-proficiency-levels` capability); 0 when the job was already at its total |

For the two adventure responses the report SHALL cover every level gained in the whole settlement, including levels gained in battles outside the reported events and levels gained through mercenary battles. For `POST /api/inventory/use` the top-level `levelUp` SHALL cover only the levels the item itself gave; the levels of the settlement before the use are in `offline.levelUp`. The sums SHALL be computed in the Domain from the same level-up results that changed the character.

#### Scenario: No level gained

- **WHEN** an advance settles 3 battles and the character gains no level
- **THEN** `levelUp` is null

#### Scenario: Three levels in one offline settlement

- **GIVEN** a level 9 character far below its job's total, with no active bonus
- **WHEN** the offline settlement gains three levels, two of them in battles older than the reported events
- **THEN** `levelUp` has `levelBefore` 9, `levelAfter` 12, `proficiency` 1,200, and `growth`, `maxHealthPointsGrowth` and `maxManaPointsGrowth` equal to the difference between the character's base values before and after the settlement

#### Scenario: A capsule after unsettled battles

- **GIVEN** a level 10 character whose unsettled battles gain one level
- **WHEN** the player uses an experience capsule that gains two more levels
- **THEN** `offline.levelUp` has `levelBefore` 10 and `levelAfter` 11, and the top-level `levelUp` has `levelBefore` 11, `levelAfter` 13 and `proficiency` 800

#### Scenario: A mission reward at the total

- **GIVEN** a character whose current job is at its total
- **WHEN** completing a mission raises the character from level 49 to 50
- **THEN** `levelUp` has `levelBefore` 49, `levelAfter` 50 and `proficiency` 0

### Requirement: Level-up popup

When a level-up report is shown, the screen SHALL open the 升級 popup on the certificate paper (see "Popup papers" in the `action-feedback` capability) with, from top to bottom: the title `升級`; `Lv a → b` from `levelBefore` and `levelAfter`; one row each for 力量, 智力, 敏捷, 精神, HP 上限 and SP 上限 with `+N` (thousands separators) from the report; a row `熟練度 +N` only when `proficiency` is above 0; and one "確定" button. "確定" or a press outside SHALL close the popup. The popup SHALL NOT change any game state: the character shown on the screen comes from the response's character.

#### Scenario: Three levels

- **WHEN** a report with `levelBefore` 9, `levelAfter` 12, growth 力量 6, 智力 2, 敏捷 4, 精神 3, HP 上限 45, SP 上限 12 and `proficiency` 1,200 is shown
- **THEN** the popup shows `升級`, `Lv 9 → 12`, `力量 +6`, `智力 +2`, `敏捷 +4`, `精神 +3`, `HP 上限 +45`, `SP 上限 +12` and `熟練度 +1,200`

#### Scenario: The job is already at its total

- **WHEN** a report with `proficiency` 0 is shown
- **THEN** the popup has no 熟練度 row

#### Scenario: Confirm

- **WHEN** the player presses "確定"
- **THEN** the popup closes and the screen below is usable

### Requirement: Several reports are shown as one popup

When a report arrives while another report is waiting to be shown or its popup is still open, the two SHALL be merged into one: `levelBefore` of the earlier, `levelAfter` of the later, and every growth and `proficiency` summed. An open popup SHALL show the merged numbers at once. The merge SHALL be a pure function in `src/game/`.

#### Scenario: A second level while the popup is open

- **GIVEN** the popup shows `Lv 9 → 10` with `熟練度 +400`
- **WHEN** a report from level 10 to 11 with `proficiency` 400 arrives
- **THEN** the same popup shows `Lv 9 → 11` and `熟練度 +800`

#### Scenario: Settlement and item reports of one use

- **WHEN** an item use answers with `offline.levelUp` from 10 to 11 and `levelUp` from 11 to 13
- **THEN** one popup shows `Lv 10 → 13`

### Requirement: Level-up popup on the adventure screen

After an offline settlement response with a level-up report, the adventure screen SHALL open the level-up popup when the "離開期間" popup is closed with "確定", or at once when no "離開期間" popup is shown. For a response of `POST /api/adventure/advance` with a level-up report, the popup SHALL open when the playback reaches the last `levelUp` event of that response. The battles SHALL keep playing behind the popup.

#### Scenario: After the summary

- **GIVEN** an offline settlement response with `awaySeconds` 29520 and a report from level 9 to 12
- **WHEN** the player presses "確定" on the "離開期間" popup
- **THEN** the level-up popup opens with `Lv 9 → 12`

#### Scenario: A short absence with a level

- **WHEN** an offline settlement response reports `awaySeconds` 120 and a report from level 9 to 10
- **THEN** no "離開期間" popup appears and the level-up popup opens

#### Scenario: A level gained while watching

- **WHEN** the playback of an advance response reaches its `levelUp` event
- **THEN** the level-up popup opens and the next battle starts behind it

#### Scenario: No level

- **WHEN** a settlement response has `levelUp` null
- **THEN** no level-up popup opens

### Requirement: Level-up popup after using an item

After a successful `POST /api/inventory/use` whose `levelUp` or `offline.levelUp` is not null, the bag SHALL open the level-up popup with the two reports merged. The bag's notice of the use SHALL stay as it is.

#### Scenario: A capsule that gains two levels

- **WHEN** the player uses an experience capsule and the response's `levelUp` goes from level 11 to 13 with `proficiency` 800
- **THEN** the level-up popup shows `Lv 11 → 13` and `熟練度 +800`

#### Scenario: A capsule that gains no level

- **WHEN** the player uses an experience capsule and `levelUp` and `offline.levelUp` are null
- **THEN** no level-up popup opens

### Requirement: Level-up popup after completing a mission

After a successful `POST /api/missions/complete` whose `levelUp` is not null, the mission board SHALL open the level-up popup over the mission's sheet once the waiting layer is removed. The sheet's "這次拿到" lines SHALL stay as they are.

#### Scenario: A reward that raises the level

- **WHEN** completing a mission answers with a report from level 49 to 50 with `proficiency` 400
- **THEN** the level-up popup shows `Lv 49 → 50` and `熟練度 +400`, and after "確定" the sheet shows the "完" stamp and "升到 Lv50"
