## ADDED Requirements

### Requirement: The skill form edits the bard parts

The skill form SHALL let the developer choose the `target` value `OwnSide` on a `StatChange` effect, set or clear `chanceBonus` (`opponentHitPointsAbove` and `amount`) on a `Silence` effect, set or clear `whileBuffed` on a `RestoreOverTime` effect, and choose the effect kind `CastAmplify` with its `chance` and `percent`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Give the hit rating of 戰歌 to the pet as well

- **WHEN** the developer opens `skill-752` at level 5, changes the `target` of the `HitRating` effect from `Caster` to `OwnSide` and saves
- **THEN** the saved effect has `"target": "OwnSide"` and the preview shows `自己與寵物命中 +10%，4 回合`

#### Scenario: Change the silence bonus of 葬心

- **WHEN** the developer opens `skill-751` at level 5, changes the `amount` of the `chanceBonus` from 15 to 20 and saves
- **THEN** the saved effect has `"chanceBonus": { "opponentHitPointsAbove": 50, "amount": 20 }` and the preview shows `命中後 封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +20），2 回合`

#### Scenario: Let 和聲 restore without a buff

- **WHEN** the developer opens `skill-753` at level 1, clears `whileBuffed` and saves
- **THEN** the saved effect has no `whileBuffed` and the preview shows `每回合回復 HP 最大值×1%`

#### Scenario: Change the chance of 安可

- **WHEN** the developer opens `skill-611`, changes the `chance` of the `CastAmplify` from 25 to 30 and saves
- **THEN** the saved effect is `{ "kind": "CastAmplify", "chance": 30, "percent": 100, "rounds": 0 }` and the preview shows `施放輔助技能時 30% 機率，這次的增益效果 +100%`
