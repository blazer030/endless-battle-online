## ADDED Requirements

### Requirement: Drops of one reward are shown without overlapping

When a reward is played, the drops of that reward that were not discarded SHALL be grouped by item: each item SHALL float up as one label, in the order the item first appears among the drops. A label SHALL read the item's name alone when the summed quantity is 1 and 「name ×N」 when it is N greater than 1. Labels SHALL appear one after another at a fixed interval, all from the same place, and rise at a steady speed that carries each label clear of the next one's starting place before that one appears, so that no label overlaps another shown at the same time, no label moves sideways when another is removed, and every label stays inside the stage above the status box however many are handed over at once (the labels of one reward, or of several rewards played in the same frame). The battle log is unchanged.

#### Scenario: The same item dropped twice

- **WHEN** a reward with the drops 鐵礦石, 鐵礦石 and 毒蜂的針 is played
- **THEN** two labels float up, 「鐵礦石 ×2」 first and 「毒蜂的針」 second

#### Scenario: A single drop shows no quantity

- **WHEN** a reward with the single drop 鐵礦石 of quantity 1 is played
- **THEN** one label reading 「鐵礦石」 floats up

#### Scenario: Many rewards played in one frame

- **WHEN** the tab returns from the background and rewards with 9 different items in total are played in the same frame
- **THEN** the labels appear one after another, no two labels shown at the same time overlap, and every label is shown above the status box

#### Scenario: Discarded drops are left out

- **WHEN** a reward has the drops 鐵礦石 and a discarded 毒蜂的針
- **THEN** only 「鐵礦石」 floats up

### Requirement: The hero's shadow leaves with an escaping hero

When an escape is played the hero's shadow SHALL disappear together with the hero, and SHALL be shown again when the next encounter, NPC encounter or rest is played. The monster and its shadow are unchanged by an escape.

#### Scenario: Escape

- **WHEN** an escape is played
- **THEN** the hero's shadow is marked as escaping together with the hero

#### Scenario: The next encounter brings the shadow back

- **WHEN** an encounter is played after an escape
- **THEN** the hero's shadow is no longer marked as escaping

### Requirement: An offline report from using an item is shown on entering the adventure

When the response of using an item carries an offline report that meets the conditions of the offline summary popup (away 10 minutes or more, with at least one battle or a mercenary report), the game SHALL keep it until the adventure screen is next entered; a report that does not meet them SHALL be discarded. While one report is kept, a later qualifying report SHALL replace it only when its time away is longer. On entering the adventure screen the kept report SHALL be shown in the offline summary popup once and then cleared; when the screen's own settlement on entry also qualifies, the kept report SHALL be shown first and the new one after it is closed. The kept report SHALL be cleared on logout. The battles behind a kept report SHALL NOT be played on the stage.

#### Scenario: Elixir after two hours away

- **WHEN** the player returns after 2 hours, uses an elixir in the bag whose response carries an offline report of 2 hours with 300 battles, and then enters the adventure screen
- **THEN** the offline summary popup shows that report once, and entering the adventure screen again shows no popup for it

#### Scenario: A short settlement is not kept

- **WHEN** the response of using an item carries an offline report of 40 seconds
- **THEN** nothing is kept and entering the adventure screen shows no popup for it

#### Scenario: Both reports qualify

- **WHEN** a report of 2 hours is kept and the settlement on entering the adventure screen reports 15 minutes away with battles
- **THEN** the popup shows the 2 hour report first and the 15 minute report after it is closed
