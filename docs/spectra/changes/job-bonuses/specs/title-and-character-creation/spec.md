## ADDED Requirements

### Requirement: Job introduction book lists job bonuses

A page of the job introduction book SHALL show `補正` between the growth and the skills: the job's `bonuses` from `GET /api/public/jobs`, four to a row across the full width of the page, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name above its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus.

#### Scenario: Bonuses of 戰士

- **GIVEN** 戰士 with bonuses strength +10% and physical armor +10%
- **WHEN** the book shows 戰士
- **THEN** `補正` shows 力量 `+10%` and 物理護甲 `+10%` above the skills

#### Scenario: A job without bonuses

- **WHEN** the book shows a job with no bonuses
- **THEN** `補正` shows `無`
