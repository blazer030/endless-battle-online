## MODIFIED Requirements

### Requirement: Damage numbers are coloured by damage type

The damage number of each part of an attack event SHALL use the colour of the part's `damageType`: the physical colour for `Physical`, the magic colour for `Magic` and the true-damage colour (the one already used for damage over time) for `True`. The part's `kind` SHALL NOT decide the colour. The marks for a critical, a miss and a resisted part SHALL stay as they are.

A part whose `trueDamage` is above 0 SHALL be shown as two numbers, one line each: first `damage` − `trueDamage` in the colour of the part's `damageType`, then `trueDamage` in the true-damage colour on the line below it. When `damage` − `trueDamage` is 0 only the true-damage number SHALL be shown. Both numbers SHALL have the critical look when the part is a critical; the resisted mark SHALL be on the first number only. The two lines SHALL belong to the same group as the other lines of the attack (see "Damage numbers on the same target do not overlap"). A part whose `trueDamage` is 0 or absent SHALL be shown as before.

#### Scenario: A physical-judged strike dealt as true damage

- **WHEN** an attack event has one part with `kind` `Physical`, `damageType` `True`, hit, damage 300
- **THEN** the number `300` is shown in the true-damage colour

#### Scenario: A normal attack keeps its colours

- **WHEN** an attack event has a part with `kind` and `damageType` `Physical` and a part with `kind` and `damageType` `Magic`
- **THEN** the first number is shown in the physical colour and the second in the magic colour

#### Scenario: A part with a true share shows two numbers

- **WHEN** an attack event has a part with `kind` and `damageType` `Physical`, hit, damage 130, `trueDamage` 60, and a part with `kind` and `damageType` `Magic`, hit, damage 80, `trueDamage` 30
- **THEN** four numbers are shown from top to bottom: `70` in the physical colour, `60` in the true-damage colour, `50` in the magic colour and `30` in the true-damage colour

#### Scenario: Nothing but the true share

- **WHEN** an attack event has one part with `damageType` `Physical`, hit, damage 100 and `trueDamage` 100
- **THEN** only `100` in the true-damage colour is shown


### Requirement: Seals show the cooldown of their skill

While a battle is being played, a seal whose skill is on cooldown SHALL be dimmed, SHALL show the remaining rounds as a number at its centre, and SHALL show how much of the cooldown has passed as a part that brightens clockwise from the top, the passed share being 1 − remaining rounds ÷ total rounds, kept between 0 and 1. The cooldowns shown SHALL come only from the played events (see "Battle events report the player's skill cooldowns" in the `battle-turn-flow` capability):

- when a skill event of the hero with a `slot` and `cooldownRounds` above 0 is played, the seal of that slot SHALL show `cooldownRounds` remaining out of `cooldownRounds`;
- when a round event is played, the seals SHALL show exactly its `skillCooldowns`: each listed slot with its `remainingRounds` and `totalRounds`, and every other seal without a cooldown;
- when a skill event with a non-empty `cooldownReductions` is played, the remaining rounds shown on the seal of each listed slot SHALL go down by that entry's `rounds` at once, the total staying as it was; a seal that reaches 0 SHALL show no cooldown, and a listed slot whose seal shows no cooldown SHALL stay as it is.

A seal whose cooldown ends because a round event no longer lists it, or because a reduction brought it to 0, SHALL flash once, at that event and not again at the next round event. When the events of an encounter begin, when the battle ends (the monster or the hero falls, an escape, a timeout), and whenever the screen is not playing a battle, no seal SHALL show a cooldown, and clearing them SHALL NOT flash. An event without the cooldown fields SHALL be played as before, with no cooldown shown and no error. The accessible name of a seal on cooldown SHALL add the remaining rounds after the skill's name, as `重斬，冷卻 3 回合`.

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

#### Scenario: A reduction shows at once

- **GIVEN** the seal of slot 1 showing `4` out of 4
- **WHEN** a skill event with `cooldownReductions` of `slot` 1, `rounds` 1 is played, and then a round event that lists slot 1 with `remainingRounds` 2 and `totalRounds` 4
- **THEN** the seal shows `3` when the skill event is played and `2` at the round event

#### Scenario: A reduction ends the cooldown

- **GIVEN** the seal of slot 1 showing `1`
- **WHEN** a skill event with `cooldownReductions` of `slot` 1, `rounds` 1 is played, and then a round event with an empty list
- **THEN** the seal shows no cooldown and flashes once when the skill event is played, and does not flash at the round event

#### Scenario: Cooldowns are cleared between battles

- **GIVEN** the seals of slots 1 and 2 showing cooldowns
- **WHEN** the monster falls and, later, the events of the next encounter begin
- **THEN** no seal shows a cooldown from the moment the monster falls, and none flashes

#### Scenario: Events without cooldown data

- **WHEN** a battle whose round events have no `skillCooldowns` and whose skill events have no `cooldownRounds` is played
- **THEN** the battle plays to its end and no seal shows a cooldown

