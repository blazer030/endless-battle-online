## MODIFIED Requirements

### Requirement: Level-up popup after an item gives levels

After a successful `POST /api/inventory/use` whose top-level `levelUp` is not null, the bag SHALL NOT open the level-up popup and SHALL NOT speak the use's ordinary result. The player's character SHALL speak the level-up in the bag's talk layer: the success result `升到 Lv N` with N the report's level after, the line `我又變強了！`, no options, and a card built from the same report as the level-up popup that shows, each only when it applies:

- the job's proficiency block when the report's proficiency is above 0: `<job name>熟練度` with `+N`, under it the proficiency level step (for example `等級 Lv 3 → Lv 4`) only when the proficiency level rose, and `習得奧義` with the mastery skill's name only when the report carries one;
- one line for every one of 力量, 智力, 敏捷, 精神, HP 上限 and SP 上限 whose growth is above 0, in that order, with `+N`; a stat that did not grow SHALL NOT be listed.

Numbers SHALL have thousands separators. Pressing the dialogue box or the background SHALL close it and show the bag page. The screen SHALL show the returned inventory and the reloaded character as after any use.

When the top-level `levelUp` is null the use's ordinary result SHALL be spoken (see the `bag-screen` capability, "Action results") and no level-up SHALL be spoken, whatever `offline.levelUp` holds: the levels of the settlement before the use are shown after that settlement's "離開期間" popup when its report is kept, and are not shown otherwise.

#### Scenario: A capsule that gains two levels

- **WHEN** the player uses an experience capsule and the response's `levelUp` goes from level 11 to 13 for a 戰士 with `proficiency` 800, strength growth 4, agility growth 2, maximum health points growth 1200 and no other growth
- **THEN** no popup opens, the result line reads `升到 Lv 13`, the line reads `我又變強了！`, and the card shows `戰士熟練度` `+800`, `力量` `+4`, `敏捷` `+2` and `HP 上限` `+1,200` and lists neither 智力, 精神 nor SP 上限

#### Scenario: Proficiency level and mastery skill

- **WHEN** the report's proficiency level goes from 3 to 4 and it carries the mastery skill 破軍
- **THEN** the proficiency block also shows `等級 Lv 3 → Lv 4` and `習得奧義` with `破軍`

#### Scenario: No proficiency gained

- **WHEN** the report's `proficiency` is 0
- **THEN** the card shows no proficiency block

#### Scenario: Dismissing the level-up

- **WHEN** the level-up is spoken and the player presses the background
- **THEN** the bag page is shown with the capsule's stack one lower

#### Scenario: A capsule that gains no level

- **WHEN** the player uses an experience capsule of 9000 and `levelUp` is null
- **THEN** no level-up is spoken and the result reads `使用了 經驗膠囊` with the line `經驗值 +9,000。`

#### Scenario: An elixir after levels gained while away

- **WHEN** the player uses an elixir whose response has `levelUp` null and an `offline.levelUp` from level 9 to 12 in a report of 2 hours
- **THEN** the bag speaks the elixir's result and no level-up, and on entering the adventure screen the kept "離開期間" popup is followed by the level-up popup `Lv 9 → 12`
