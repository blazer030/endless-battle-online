## MODIFIED Requirements

### Requirement: Official content comes from the WOG 4.5 records

The official content files in `backend/content/` SHALL be the only source of the game's content and SHALL be edited directly; no script SHALL regenerate them from `docs/research/wog45/data/*.json`, from which they were first imported. Records that came from the original data SHALL use ids of the form `<kind>-<original id>` (`monster-1`, `item-660`, `job-6`, `skill-<id of level 1 row>`, `mission-1`, `recipe-1`, `honour-1`, `mercenary-1`). Item variants that share a name SHALL remain separate records.

#### Scenario: A regular monster keeps its original values

- **WHEN** the official content is loaded
- **THEN** each imported monster has the level, hit points, attack, defence, element, place, sub-places and drops of its original record

##### Example: slime

- **GIVEN** the original monster 1 史萊姆 with level 2, hp 32, element 風, place 1, sub-place 香茅綠地, and a drop of item 204 錢包 with topr 90
- **WHEN** the official content is loaded
- **THEN** monster `monster-1` is named 史萊姆 with level 2, hp 32, element 5, placeId 1, subPlaces `[1]` (香茅綠地 is sub-place 1 of 中央平原), and a drop of `item-204` with topr 90

#### Scenario: Item variants stay separate

- **WHEN** two original items share the name 木刀 with ids 660 and 928
- **THEN** the official content holds both `item-660` and `item-928`, each with its own original values

#### Scenario: A job keeps its original growth

- **GIVEN** the original job 6 戰士 with strength growth `"1,3"` and no parent job
- **WHEN** the official content is loaded
- **THEN** job `job-6` is a tier 1 job whose strength growth is `[1, 3]`

#### Scenario: A delivery mission keeps its original goal and reward

- **GIVEN** the original mission 1 製作漁網 that needs one 蜘蛛絲 (item 331) and rewards one 白色布料 (item 342)
- **WHEN** the official content is loaded
- **THEN** mission `mission-1` is titled 製作漁網, delivers one `item-331`, and rewards one `item-342`

#### Scenario: No import script

- **WHEN** the repository is checked out
- **THEN** there is no `scripts/import-wog45.py`, and the README files under `docs/research/` do not tell the reader to run it

## REMOVED Requirements

### Requirement: Importing is repeatable

**Reason**: The import script is retired. The content files have been edited directly since the import, and running the script again would overwrite them with the old format.

**Migration**: Edit `backend/content/*.json` directly, through the content admin, or in bulk with `tools/content-sheet`. The canonical content file format is still enforced by the content admin and `ContentFileFormatter`.
