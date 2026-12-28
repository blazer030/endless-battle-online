## MODIFIED Requirements

### Requirement: Level-up popup follows the offline summary

When the hero's report of the time away is passed (see "Offline summary popup" in the `adventure-screen` capability) and that report's `levelUp` is not null, the adventure screen SHALL go on to a level-up talk step instead of opening the level-up popup: the hero's line reads `感覺力氣變大了，／再往前走走看吧！` and the card beside the hero shows what the level-up popup shows for that report — `Lv a → b`, the six growth values, and the proficiency section with the proficiency level and `習得奧義` when the report has them (see "Level-up popup") — without a title and without a button. A press on the dialogue box or the background SHALL close the talk, or go on to the next summary when one follows. This SHALL hold for the settlement on entry and for a report kept from using an item (see "An offline report from using an item is shown on entering the adventure" in the `adventure-screen` capability); when two summaries are shown one after the other, each SHALL be followed by its own level-up step before the next summary. A settlement that shows no summary SHALL show no level-up step, and a response of `POST /api/adventure/advance` SHALL never show one: levels gained while the player is watching are shown by the stage's level-up presentation and the battle log only. The level-up popup itself SHALL stay as it is on the other screens.
#### Scenario: After the summary

- **GIVEN** an offline settlement response with `awaySeconds` 29520 and a report from level 9 to 12
- **WHEN** the player presses the dialogue box of the time-away report
- **THEN** the hero says `感覺力氣變大了，／再往前走走看吧！` beside a card with `Lv 9 → 12`, and another press leaves the adventure screen usable

#### Scenario: A summary without a level

- **WHEN** the player passes a time-away report whose response has `levelUp` null
- **THEN** no level-up step follows

#### Scenario: A short absence with a level

- **WHEN** an offline settlement response reports `awaySeconds` 120 and a report from level 9 to 10
- **THEN** no time-away report and no level-up step appear

#### Scenario: A level gained while watching

- **WHEN** the playback of an advance response reaches its `levelUp` event
- **THEN** no talk step and no popup opens, the stage plays its level-up presentation and the battle log gets its 升級 line
