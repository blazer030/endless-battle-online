## MODIFIED Requirements

### Requirement: Completing a mission

`POST /api/missions/complete` SHALL check in this order and fail with the first failing reason: `MISSION_NOT_ACTIVE`, `OBJECTIVE_INCOMPLETE` (a kill target is not full), `ITEMS_MISSING` (the bag lacks a delivery item), `PET_MISSING` (no carried pet of the asked species), `SKILL_TOO_LOW`, then the reward checks `BAG_FULL` (a reward item does not fit the bag after delivery) and `PETS_FULL` (a pet reward with 10 pets after delivery), which SHALL be reported together. On failure nothing SHALL change. On success the delivery items and the delivered pet SHALL be removed, the character SHALL gain experience (mission level × 190, levelling up at once) and money, the reward items SHALL go into the bag, a reward skill SHALL be learned at its level unless the character already knows that skill at any level, whether or not the job the mission requires teaches that skill (the content SHALL load with such a reward, and SHALL be refused when the reward skill does not exist), a reward pet SHALL be added to the stable, and the record SHALL become completed. The response SHALL return the new board, the updated character, the mission's completion message, the experience, money, items, skill, whether the skill was learned (`skillGranted`), the number of levels gained and the pet.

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

#### Scenario: The official missions grant no skill for now

- **WHEN** the official content is loaded
- **THEN** no mission's reward has a skill, and these are not in the content: the six 修煉 missions that granted one (`mission-258`, `mission-260`, `mission-286`, `mission-287`, `mission-288`, `mission-289`), `mission-318` whose required skill `skill-414` nothing teaches any more, `mission-319` that came after it, and its mission monster `monster-473` with its encounter and monster-skill rows; `mission-323` whose required skill `skill-424` nothing teaches any more, `mission-324` that came after it, and its mission monster `monster-475` with its encounter and monster-skill rows; `mission-320` whose required skill `skill-434` nothing teaches any more, `mission-321` and `mission-322` that came after it, and the mission monster `monster-476` of `mission-322` with its encounter and monster-skill rows; `mission-331` whose required skill `skill-348` nothing teaches any more, `mission-332` and `mission-333` that came after it, and the mission monster `monster-483` of `mission-333` with its encounter and monster-skill rows; `mission-334` whose required skill `skill-384` nothing teaches any more, `mission-335` and `mission-336` that came after it, and the mission monster `monster-485` of `mission-336` with its encounter and monster-skill rows; `mission-328` whose required skill `skill-404` nothing teaches any more, `mission-329` and `mission-330` that came after it, and the mission monsters `monster-479` and `monster-480` of `mission-329` and `monster-481` of `mission-330` with their encounter and monster-skill rows; `mission-337` whose required skill `skill-267` nothing teaches any more, `mission-338` and `mission-339` that came after it, and the mission monster `monster-490` of `mission-339` with its encounter and monster-skill rows

#### Scenario: A reward skill that does not exist

- **WHEN** a mission's reward names a skill id that is not in `skills.json`
- **THEN** loading the content is refused
