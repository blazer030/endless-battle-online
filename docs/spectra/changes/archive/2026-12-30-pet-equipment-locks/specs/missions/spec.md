## MODIFIED Requirements

### Requirement: Mission board lists available, active and completed missions

`GET /api/missions` SHALL return the character's mission board with `available`, `active`, `completed`, `activeLimit` (3) and `nextDailyReset`. A mission SHALL be available when it has no record and every accept condition other than `TOO_MANY` holds, so a full hand still lists what could be accepted. Available missions SHALL be ordered daily first, then regular missions by level ascending, then content order. Active missions SHALL be ordered by acceptance time, oldest first, and completed missions by completion time, newest first. Records of a past daily period, records of missions missing from the content, and records whose kind (daily or regular) no longer matches the content SHALL NOT appear. Delivery counts and `ready` SHALL use only unlocked bag entries, excluding worn and stored items. A non-null `deliverPet` SHALL report `carried` for the requested species actually carried and `locked` for a locked matching carried pet. With no matching carried pet both SHALL be false. Only a matching unlocked carried pet SHALL satisfy delivery. This applies to regular and daily objectives and to every returned board.

#### Scenario: Board order

- **WHEN** the character can accept a daily mission and two regular missions of levels 30 and 20
- **THEN** `available` lists the daily mission, then the level-20 mission, then the level-30 mission

#### Scenario: A full hand still lists available missions

- **GIVEN** the character has 3 active missions
- **WHEN** the board is read
- **THEN** missions whose only failing condition is `TOO_MANY` are still in `available`

#### Scenario: Yesterday's daily record is hidden

- **GIVEN** a daily mission completed in the previous daily period
- **WHEN** the board is read after the reset
- **THEN** the mission is not in `completed` and is in `available` again

#### Scenario: Owned does not mean available for delivery

- **WHEN** the player reads the board with a locked bag sword and a locked carried pet of the requested species
- **THEN** the sword objective reports zero available, the pet reports `carried: true` and `locked: true` and the mission is not ready

### Requirement: Completing a mission

`POST /api/missions/complete` SHALL check in this order and fail with the first failing reason: `MISSION_NOT_ACTIVE`, `OBJECTIVE_INCOMPLETE` (a kill target is not full), `ITEMS_MISSING` (insufficient unlocked bag items), `PET_MISSING` (no carried pet of the asked species), `PET_LOCKED` (the matching carried pet is locked), `SKILL_TOO_LOW`, then the reward checks `BAG_FULL` (a reward item does not fit the bag after delivery) and `PETS_FULL` (a pet reward when the stable is full after delivery under the pets capability), which SHALL be reported together. On failure nothing SHALL change. On success the delivery items and the delivered pet SHALL be removed, the character SHALL gain experience (mission level × 190, levelling up at once) and money, the reward items SHALL go into the bag, a reward skill SHALL be learned at its level unless the character already knows that skill at any level, whether or not the job the mission requires teaches that skill (the content SHALL load with such a reward, and SHALL be refused when the reward skill does not exist), a reward pet SHALL be added to the stable, and the record SHALL become completed. The response SHALL return the new board, the updated character, the mission's completion message, the experience, money, items, skill, whether the skill was learned (`skillGranted`), the number of levels gained and the pet.

The server SHALL recompute eligibility at completion. It SHALL skip locked rows before choosing unenhanced entries first and then smaller quantities and lower inventory ids. Locked entries SHALL still occupy capacity for rewards. A locked carried pet SHALL never be replaced by another pet of the same species during delivery.

#### Scenario: Completing a delivery mission

- **GIVEN** the character has `mission-1` active and 1 `item-331` in the bag
- **WHEN** the player completes it
- **THEN** the bag loses the `item-331`, gains 1 `item-342`, the character gains 3,800 experience, and `completionMessage` is the content's message for `mission-1`

#### Scenario: A known skill is not learned again

- **GIVEN** the character already knows the reward skill
- **WHEN** the player completes the mission
- **THEN** the mission completes, `skillGranted` is false and the known skill's level is unchanged

#### Scenario: Reward does not fit

- **GIVEN** the reward item's category is full in the bag after delivery
- **WHEN** the player completes the mission
- **THEN** the request fails with `BAG_FULL`, and the bag, the character and the mission record are unchanged

#### Scenario: A reward skill the required job does not teach

- **GIVEN** a mission that requires a job and rewards a skill at level 1, and `job-skills.json` has no row for that job and that skill
- **WHEN** the content is loaded and a character of that job who does not know the skill completes the mission
- **THEN** the content loads, the character knows the skill at level 1 and `skillGranted` is true

#### Scenario: A reward skill that does not exist

- **WHEN** a mission's reward names a skill id that is not in `skills.json`
- **THEN** loading the content is refused

#### Scenario: Use only eligible copies

- **WHEN** a mission requests one sword while locked sword 11 and unlocked sword 12 of that type are in the bag
- **THEN** only 12 is removed and 11 stays locked

#### Scenario: Pet protection aborts a mixed delivery

- **WHEN** a daily mission with sufficient items also requests the carried pet and that pet has been locked since the last board read
- **THEN** the response is `PET_LOCKED`, all items and pets remain, no reward is given and the mission stays active

### Requirement: Adventure settlements carry the active missions

Every response that carries an adventure settlement — `POST /api/adventure/advance`, `POST /api/adventure/offline`, and the responses that embed the offline settlement — SHALL carry `activeMissions`: the character's active missions as they stand when the request has finished, in the order the mission board lists its active missions. Expired daily missions and liberation missions SHALL NOT be listed, and the list SHALL be empty when the character has no active mission. Each entry SHALL carry, with the same values the mission board reports at that moment:

| Field | Value |
| --- | --- |
| `id`, `title`, `daily` | the mission's id, its title as the board gives it, and whether it is a daily mission |
| `kills` | for each kill target: `monsterId`, `monsterName`, `count`, `progress` (a daily mission's targets are the ones rolled for the period) |
| `deliver` | for each delivery item: `itemId`, `name`, `quantity`, and `owned`, the unlocked bag quantity after the settlement |
| `deliverPet` | null, or `monsterId`, `name`, `carried` and `locked` as on the mission board |
| `requiredSkill` | null, or `skillId`, `name`, `level` and `met` |
| `ready` | whether the mission can be completed now, excluding locked delivery instances |
| `expiresAt` | null, or for a daily mission the UTC time it stops counting |

Reading the active missions SHALL NOT change any mission record.

#### Scenario: Progress made in the same request is included

- **WHEN** a character with an active mission asking for 5 of a monster at progress 3 advances and wins one fight against that monster
- **THEN** the response's `activeMissions` lists that mission with `progress` 4, `count` 5 and `ready` false

#### Scenario: A mission no event mentions

- **WHEN** a character whose only active mission asks for 3 of a delivery item, with 3 in the bag, advances and fights a monster no mission asks for
- **THEN** `activeMissions` lists that mission with `owned` 3, `quantity` 3 and `ready` true, and the events hold no mission progress event

#### Scenario: A drop fills a delivery

- **WHEN** a character with an active mission asking for 1 of an item, owning none, wins a fight that drops that item
- **THEN** `activeMissions` reports `owned` 1 and `ready` true

#### Scenario: No active mission

- **WHEN** a character with no active mission enters the adventure
- **THEN** the offline response's `activeMissions` is an empty list

#### Scenario: An expired daily mission is left out

- **WHEN** a character holds a daily mission accepted in an earlier period and advances after the reset
- **THEN** `activeMissions` does not list it

#### Scenario: Settlement does not count a protected companion

- **WHEN** a settlement returns a delivery objective for the character’s locked carried pet
- **THEN** `activeMissions` shows `carried` and `locked` true and `ready` false
