## ADDED Requirements

### Requirement: The skill form edits the assassin parts

The skill form SHALL let the developer set or clear `openingRounds` on a `StatChange` and a `Stun` effect, choose the effect kinds `GuaranteedStrike` and `Execute` with their fields, choose the `trigger` value `CriticalHit`, and set or clear `opponentHitPointsBelow` on a `DamageMultiplier` modifier. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Lengthen the opening of 奇襲

- **WHEN** the developer opens `skill-733` at level 1, changes the `openingRounds` of both effects from 3 to 4 and saves
- **THEN** both saved effects have `"openingRounds": 4` and the preview shows `開場 4 回合 對手命中 -15%`

#### Scenario: Change the threshold of 要害狙擊

- **WHEN** the developer opens `skill-731` at level 10, sets the `opponentHitPointsBelow` of the `DamageMultiplier` modifier to 40 and saves
- **THEN** the saved modifier is `{ "kind": "DamageMultiplier", "percent": 130, "opponentHitPointsBelow": 40 }` and the preview shows `對手 HP 低於 40% 時傷害 ×1.3`

#### Scenario: Add an execution

- **WHEN** the developer adds an `Execute` effect with 15 to an always-on level
- **THEN** the saved effect is `{ "kind": "Execute", "opponentHitPointsBelow": 15, "rounds": 0, "trigger": "CriticalHit" }` and the preview shows `暴擊後對手 HP 低於 15% 時直接擊倒`
