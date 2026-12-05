# battle-pacing Specification

## Purpose

How long a fight and the pauses around it take: each action in a fight, the delay after an encounter, and the time between fights, for both live play and offline settlement.

## Requirements

### Requirement: Actions in a fight happen one after another

Within one fight the encounter event SHALL be at second 0 and the first round SHALL begin 1 second later. From then on every action SHALL take 0.5 seconds: an action's event time SHALL be the end of the previous action, across round boundaries as well, so a round with more actions lasts longer. A round event SHALL carry the time at which its round begins and SHALL take no time.

Each of these SHALL be one action: a supply potion drunk at the start of a round; a successful escape; every skill event recorded before the attacks or at the end of the round, for either side; every damage-over-time skill event; one attack, whether it lands one hit or several, and an attack lost to a stun; a pet guard, which stands for the monster hit it blocks; a pet attack.

The hits of a multi-hit attack SHALL be spread evenly within its 0.5 seconds, the first at the start of the action.

These SHALL take no time and SHALL carry the time of the action they follow: a skill event triggered by a hit, and the defeat event. A timeout event SHALL carry the time at which the last action ends.

The rolls, their order and every value other than the event times SHALL be unchanged.

#### Scenario: Actions of two rounds

- **WHEN** in each round the player casts one skill before attacking, the player strikes first, the monster strikes second and the pet attacks, and nobody falls in the first round
- **THEN** the event times are as listed

##### Example: event times

| Event | Seconds |
| --- | --- |
| encounter | 0 |
| round 1 | 1.0 |
| player skill | 1.0 |
| player attack | 1.5 |
| monster attack | 2.0 |
| pet attack | 2.5 |
| round 2 | 3.0 |
| player skill | 3.0 |
| player attack | 3.5 |

#### Scenario: The monster falls to the first hit

- **WHEN** the player strikes first in round 1 and that hit defeats the monster
- **THEN** the attack and the defeat are at second 1.0, the monster never attacks, and the fight lasts 1.5 seconds

#### Scenario: A multi-hit attack

- **WHEN** the player's attack has three hits and strikes first at second 1.0
- **THEN** the three hits are spread evenly within that action, at 1.0, 1.167 and 1.333 (rounded to three decimals), and the monster's attack is at 1.5

#### Scenario: A hit-triggered skill takes no time

- **WHEN** the player's physical hit at second 1.5 triggers a skill
- **THEN** that skill event is at 1.5 and the next action is at 2.0

#### Scenario: Results do not depend on the timing

- **WHEN** the same fight is run with the same random seed before and after this change
- **THEN** the winner, the number of rounds and every event's kind, order and values are the same, and only the event times differ


<!-- @trace
source: battle-pacing
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/ui/feedback/FailurePopup.css
  - frontend/src/assets/inn/parchment-formal.webp
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/assets/inn/parchment-certificate.webp
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - frontend/src/ui/feedback/Popup.css
tests:
  - frontend/src/ui/stage/screenImages.test.ts
-->

---
### Requirement: Time between fights

During adventure settlement a fight SHALL occupy the time from its encounter to the end of its last action. When the character's state after the fight, with rewards and level-ups applied, meets the automatic rest conditions, the rest SHALL begin at the end of the fight and SHALL be settled together with that fight, including when the fight ends after the time available to the settlement; otherwise the next encounter SHALL be 5 seconds after the end of the fight. An NPC encounter SHALL be followed by the same 5 seconds. Reward, level-up, mission and capture events SHALL carry the time of the fight's last battle event.

#### Scenario: The next encounter after a one-hit fight

- **WHEN** a fight that starts at second 0 ends with the first hit at second 1.0 and the character does not need to rest
- **THEN** the next encounter is at second 6.5

#### Scenario: A stand-off

- **WHEN** a fight reaches 40 rounds with one player attack and one monster attack in every round and no other action, and the character does not need to rest
- **THEN** the timeout event is at second 41 and the next encounter is at second 46

#### Scenario: A defeated character rests at once

- **WHEN** the character falls in a fight that ends at second 3.0
- **THEN** the rest event is at second 3.0 with a wait of 20 seconds, and the next encounter is at second 23.0

#### Scenario: A rest after a won fight replaces the interval

- **WHEN** the character wins a fight that ends at second 3.0 with HP below the rest threshold
- **THEN** the rest event is at second 3.0 with a wait of 10 seconds, and the next encounter is at second 13.0

#### Scenario: A lost fight that runs past the time available

- **WHEN** 10 seconds are available, a fight starts at second 8 and the character falls in it at second 12
- **THEN** the same settlement contains the rest event at second 12 with a wait of 20 seconds, and the next encounter can begin at second 32


<!-- @trace
source: battle-pacing
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/ui/feedback/FailurePopup.css
  - frontend/src/assets/inn/parchment-formal.webp
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/assets/inn/parchment-certificate.webp
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - frontend/src/ui/feedback/Popup.css
tests:
  - frontend/src/ui/stage/screenImages.test.ts
-->

---
### Requirement: The wait before the next fight is reported

Whenever settlement applies the 5 seconds between fights it SHALL report an interval event carrying the time the wait begins and a wait of 5 seconds: the end of the fight, or the time of the NPC encounter. No interval event SHALL be reported when a rest begins at the end of the fight. An interval event SHALL be kept in or left out of the reported events together with the fight it follows.

#### Scenario: Interval after a won fight

- **WHEN** a fight that starts at second 0 ends at second 1.5 and the character does not need to rest
- **THEN** the events contain an interval event at second 1.5 with a wait of 5 seconds, before the encounter at second 6.5

#### Scenario: No interval before a rest

- **WHEN** the character falls in a fight
- **THEN** the events contain the rest event and no interval event for that fight

#### Scenario: Interval after an NPC encounter

- **WHEN** an NPC encounter happens at second 10
- **THEN** the events contain an interval event at second 10 with a wait of 5 seconds, and the next encounter is at second 15


<!-- @trace
source: battle-pacing
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/ui/feedback/FailurePopup.css
  - frontend/src/assets/inn/parchment-formal.webp
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/assets/inn/parchment-certificate.webp
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - frontend/src/ui/feedback/Popup.css
tests:
  - frontend/src/ui/stage/screenImages.test.ts
-->

---
### Requirement: Offline settlement uses the same timing

The offline settlement and the advance settlement SHALL place fights on the same timeline: every fight occupies its opening delay plus 0.5 seconds per action, followed by the 5 seconds between fights, and every rest occupies its 10 or 20 seconds. The number of fights reported for a period away SHALL be the number of fights that start within that period on this timeline, however long the period is.

#### Scenario: Fights in a period away

- **WHEN** a character who defeats every monster with the first hit and never rests is away for 65 seconds
- **THEN** the encounters are at seconds 0, 6.5, 13, 19.5, 26, 32.5, 39, 45.5, 52 and 58.5, and the offline report counts 10 fights

#### Scenario: Offline and advance agree

- **WHEN** the same character state, random seed and elapsed time are settled once through the offline settlement and once through the advance settlement
- **THEN** both report the same number of fights and the same totals


<!-- @trace
source: battle-pacing
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/ui/feedback/FailurePopup.css
  - frontend/src/assets/inn/parchment-formal.webp
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/assets/inn/parchment-certificate.webp
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - frontend/src/ui/feedback/Popup.css
tests:
  - frontend/src/ui/stage/screenImages.test.ts
-->

---
### Requirement: The adventure screen plays one action at a time

On the adventure screen the animations that show one action — the hero's and the monster's lunge, the flash and shake of the one being hit, the damage number, the skill card and the glow of the cast skill's seal — SHALL last 0.5 seconds. After a monster appears, nothing SHALL hit it or be hit by it for 1 second.

#### Scenario: A monster defeated by the first hit is seen first

- **WHEN** an encounter is played and its first hit, 1 second later, defeats the monster
- **THEN** the monster and its name plate are shown for that second before the hit, and only then does the monster fade out


<!-- @trace
source: battle-pacing
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/ui/feedback/FailurePopup.css
  - frontend/src/assets/inn/parchment-formal.webp
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/assets/inn/parchment-certificate.webp
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - frontend/src/ui/feedback/Popup.css
tests:
  - frontend/src/ui/stage/screenImages.test.ts
-->

---
### Requirement: The adventure screen counts down to the next fight

While an interval event is being played the adventure screen SHALL show a plate between the hero and the monster's place reading 「下一場」 with the seconds left, starting from the event's wait and decreasing by one each second. The plate SHALL be removed when the next encounter, NPC encounter or rest is played. The plate SHALL NOT be shown while a rest plate is shown. Whenever everything received has been played, the wait that closes it has run out and nothing further is queued, the screen SHALL request an advance at once instead of waiting for the next polling interval, so that the next encounter follows the countdown; the polling interval remains as the fallback.

#### Scenario: Counting down after a monster is defeated

- **WHEN** an interval event with a wait of 5 seconds is played after a monster is defeated
- **THEN** the plate shows 「下一場」 and 5, shows 4 one second later, and is gone when the next encounter is played

#### Scenario: The wait is played in full across two responses

- **WHEN** one advance response ends with an interval event with a wait of 5 seconds and the next response, already received, begins with an encounter
- **THEN** that encounter is played 5 seconds after the interval event, not sooner

#### Scenario: The next fight is fetched when the countdown ends

- **WHEN** the last event received is an interval with a wait of 5 seconds, nothing else is queued, and the next polling interval is 4 seconds after that wait ends
- **THEN** an advance is sent when the wait ends and the encounter from that response is played without waiting for the polling interval

#### Scenario: A defeated hero sees only the rest plate

- **WHEN** the hero falls and the rest event is played
- **THEN** the rest plate counts down from 20 and no 「下一場」 plate is shown


<!-- @trace
source: battle-pacing
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/ui/feedback/FailurePopup.css
  - frontend/src/assets/inn/parchment-formal.webp
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/assets/inn/parchment-certificate.webp
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - frontend/src/ui/feedback/Popup.css
tests:
  - frontend/src/ui/stage/screenImages.test.ts
-->

---
### Requirement: A move keeps the wait in view

The response of a successful move (`PUT /api/world/location`) SHALL report the wait the character is still in: the seconds left until the next encounter can begin (0 when there is none), and, when the settlement done by the move itself ended in an interval or a rest, that event. Moving SHALL NOT shorten or restart the wait. Every rest event SHALL say whether the character was defeated when the rest began, and the adventure screen SHALL show the fallen hero and the defeat wording of the rest plate from that value, not from an earlier event.

After a successful move the adventure screen SHALL keep counting down while seconds are left: it SHALL show the plate of the wait event reported by the move, or, when the move reports none, of the last interval or rest event the screen had received before the move (whether already played or still queued), starting from the seconds left reported by the move. When neither is known it SHALL show the 「下一場」 plate. A hero who is resting after a defeat SHALL stay shown as fallen. When no seconds are left the stage SHALL show no plate. When the seconds left after a move run out, the screen SHALL request an advance at once instead of waiting for the next polling interval, and the plate SHALL NOT count below 1.

#### Scenario: Moving while resting after a defeat

- **WHEN** the hero falls, the rest plate has counted down from 20 to 12, and the player moves to another place successfully
- **THEN** the move response reports 12 seconds left, the stage shows the new location with no monster, the hero is still shown as fallen, and the rest plate continues from 12

#### Scenario: Moving while waiting for the next fight

- **WHEN** the 「下一場」 plate shows 3 and the player moves to another place successfully
- **THEN** the 「下一場」 plate continues from 3 at the new location

#### Scenario: The move itself settles a lost fight

- **WHEN** the move settles a fight the screen never received, the character falls in it, and that fight and its rest end 22 seconds after the move
- **THEN** the move response reports 22 seconds left together with that rest event, and the stage shows the fallen hero and the rest plate counting down from 22

#### Scenario: The next fight follows the countdown after a move

- **WHEN** the player moves with 12 seconds left and the next polling interval is 9 seconds after those 12 seconds end
- **THEN** an advance is sent when the 12 seconds end, the next encounter is played from that response, and the plate never shows 0

#### Scenario: A rest event says whether it follows a defeat

- **WHEN** one rest begins with the character at 0 HP and another begins after a won fight with HP below the rest threshold
- **THEN** the first rest event is marked as defeated and the second is not

#### Scenario: Moving with no wait left

- **WHEN** the player moves and the move response reports 0 seconds left
- **THEN** the stage shows no plate until the next encounter

<!-- @trace
source: battle-pacing
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/ui/feedback/FailurePopup.css
  - frontend/src/assets/inn/parchment-formal.webp
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/assets/inn/parchment-certificate.webp
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - frontend/src/ui/feedback/Popup.css
tests:
  - frontend/src/ui/stage/screenImages.test.ts
-->

---
### Requirement: The wait in progress is remembered and reported on every settlement

Whenever a settlement advances the character's settled time, the game SHALL store with the character the wait that closes that settlement: the last interval or rest of the whole settled period, including one that is not among the reported events, with what is needed to show it again (for a rest, whether the character was defeated and the other values the rest plate shows). A settlement in which no time has passed SHALL leave the stored wait unchanged.

The responses of `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL report `waitSecondsLeft`, the seconds until the next encounter can begin (0 when there is none), and `waitEvent`: the interval or rest that closes the events of this response, or, when this response has none, the stored wait. The response of `PUT /api/world/location` SHALL report the stored wait in the same way when the move itself settled no interval or rest. `waitEvent` SHALL be null when no seconds are left, and when no wait is stored or the stored wait cannot be read; that SHALL NOT be an error.

#### Scenario: Entering during a rest after a defeat

- **WHEN** a settlement ends with the character defeated and resting for 20 seconds, and 8 seconds later `POST /api/adventure/offline` is called
- **THEN** the response has no events, `waitSecondsLeft` is 12 and `waitEvent` is that rest event marked as defeated

#### Scenario: Advancing during the wait between fights

- **WHEN** a settlement ends with an interval of 5 seconds and 2 seconds later `POST /api/adventure/advance` is called
- **THEN** the response has no events, `waitSecondsLeft` is 3 and `waitEvent` is that interval event

#### Scenario: The closing wait is outside the reported events

- **WHEN** a settlement of 2 hours ends with a rest whose event is not among the reported events
- **THEN** the stored wait is that rest

#### Scenario: Moving during a wait with nothing new to settle

- **WHEN** the character is 12 seconds from the end of a rest after a defeat and moves, and the move settles no new event
- **THEN** the move response reports 12 seconds left and that rest event

#### Scenario: No wait left

- **WHEN** `POST /api/adventure/advance` is called after the stored wait has ended and the response carries no events
- **THEN** `waitSecondsLeft` is 0 and `waitEvent` is null

#### Scenario: A character from before this change

- **WHEN** a character with no stored wait is 3 seconds from its settled time and `POST /api/adventure/advance` is called
- **THEN** `waitSecondsLeft` is 3 and `waitEvent` is null


<!-- @trace
source: adventure-wrap-up
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: The adventure screen resumes a wait it did not see begin

When a response to the adventure screen's settlement on entry, on returning to the foreground or on polling carries no events and reports seconds left, the screen SHALL show the wait as it does after a move: the plate of the reported wait event, or the 「下一場」 plate when none is reported, counting down from the seconds left and never below 1, with the hero shown as fallen when the reported rest follows a defeat. When those seconds run out the screen SHALL request an advance at once. A response that carries events SHALL be played as before, regardless of these fields.

#### Scenario: Returning to the adventure while resting after a defeat

- **WHEN** the hero falls, the player goes back to town and enters the adventure screen again with 12 seconds of the rest left
- **THEN** the stage shows the fallen hero and the rest plate counting down from 12, and an advance is sent when it ends

#### Scenario: Returning while waiting for the next fight

- **WHEN** the adventure screen is entered with 3 seconds of an interval left
- **THEN** the 「下一場」 plate counts down from 3

#### Scenario: A response with events ignores the reported wait

- **WHEN** a response carries an encounter and its fight together with seconds left
- **THEN** the events are played in order and no plate is shown before they call for one

<!-- @trace
source: adventure-wrap-up
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->