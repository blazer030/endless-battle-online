## MODIFIED Requirements

### Requirement: Skill rail

Below the bars the status box SHALL show five seals for skill slots 1 to 5, slots 1–3 (active) and 4–5 (passive) separated by a divider. A filled seal SHALL show the skill's icon in the skill frame of its kind (see "Skill icons sit in rounded square frames" in the `character-screen` capability) and SHALL carry the skill's name as its accessible name; an empty seal SHALL show "空" in a dashed square. While a skill event cast by the hero is being played, the seal of the slot holding that skill SHALL glow. Hovering a filled seal with a mouse, or pressing and holding it on a touch screen, SHALL show a tooltip with the skill's name, "Lv" and its level, and the skill information block of the skill's learned level (see "Skill information block" in the `character-screen` capability), shown alone; for a learned skill that no job of the skill overview lists, the block SHALL be the skill's summary sentence as its only effect line. Clicking a seal SHALL open the skill slot sheet for that slot. A seal on cooldown SHALL show it as "Seals show the cooldown of their skill" says.

#### Scenario: Seals show icons

- **WHEN** slot 1 holds 重斬, slot 2 holds 破滅一擊 and slot 5 is empty
- **THEN** the seals of slots 1 and 2 show the icons of those skills and are named "重斬" and "破滅一擊", and the seal of slot 5 reads "空"

#### Scenario: A cast makes its seal glow

- **WHEN** the hero's skill event for the skill in slot 2 is played
- **THEN** the seal of slot 2 glows and the other seals do not

#### Scenario: Tooltip shows the skill information

- **WHEN** the player hovers the seal of 重斬 at level 3
- **THEN** the tooltip shows 重斬 with "Lv 3", the first line `機率 100%`, `消耗 SP 10`, `冷卻 5 回合` and the effect line `造成 156% 物理傷害`

## ADDED Requirements

### Requirement: Seals show the cooldown of their skill

While a battle is being played, a seal whose skill is on cooldown SHALL be dimmed, SHALL show the remaining rounds as a number at its centre, and SHALL show how much of the cooldown has passed as a part that brightens clockwise from the top, the passed share being 1 − remaining rounds ÷ total rounds, kept between 0 and 1. The cooldowns shown SHALL come only from the played events (see "Battle events report the player's skill cooldowns" in the `battle-turn-flow` capability):

- when a skill event of the hero with a `slot` and `cooldownRounds` above 0 is played, the seal of that slot SHALL show `cooldownRounds` remaining out of `cooldownRounds`;
- when a round event is played, the seals SHALL show exactly its `skillCooldowns`: each listed slot with its `remainingRounds` and `totalRounds`, and every other seal without a cooldown.

A seal whose cooldown ends because a round event no longer lists it SHALL flash once. When the events of an encounter begin, when the battle ends (the monster or the hero falls, an escape, a timeout), and whenever the screen is not playing a battle, no seal SHALL show a cooldown, and clearing them SHALL NOT flash. An event without the cooldown fields SHALL be played as before, with no cooldown shown and no error. The accessible name of a seal on cooldown SHALL add the remaining rounds after the skill's name, as `重斬，冷卻 3 回合`.

#### Scenario: A cast puts its seal on cooldown

- **GIVEN** slot 2 holds 破滅一擊
- **WHEN** the hero's skill event with `slot` 2 and `cooldownRounds` 3 is played
- **THEN** the seal of slot 2 shows `3`, is named `破滅一擊，冷卻 3 回合`, and the other seals show no cooldown

#### Scenario: Round events drive the numbers

- **GIVEN** the seal of slot 2 showing `3`
- **WHEN** round events are played whose `skillCooldowns` list slot 2 with `remainingRounds` 3, then 2, then 1, each with `totalRounds` 3, and then a round event with an empty list
- **THEN** the seal shows `3`, `2`, `1` in turn, and at the last event it shows no cooldown, is named `破滅一擊` and flashes once

#### Scenario: A round event replaces what a cast showed

- **GIVEN** the seal of slot 1 showing `6` after a cast with `cooldownRounds` 6
- **WHEN** a round event is played whose `skillCooldowns` list slot 1 with `remainingRounds` 3 and `totalRounds` 6
- **THEN** the seal shows `3`

#### Scenario: Cooldowns are cleared between battles

- **GIVEN** the seals of slots 1 and 2 showing cooldowns
- **WHEN** the monster falls and, later, the events of the next encounter begin
- **THEN** no seal shows a cooldown from the moment the monster falls, and none flashes

#### Scenario: Events without cooldown data

- **WHEN** a battle whose round events have no `skillCooldowns` and whose skill events have no `cooldownRounds` is played
- **THEN** the battle plays to its end and no seal shows a cooldown
