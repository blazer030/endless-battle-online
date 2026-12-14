## ADDED Requirements

### Requirement: Capture content is left out and region eggs are kept custom content

The official content SHALL NOT hold the original capture items `item-258` 捕捉器, `item-1837` 強力捕捉器 and `item-2236` 魔法捕捉器, the exchange `honour-135`, the mission `mission-341` 新人入門2, or the mission `mission-268` 捕捉行動 with its mission monster `monster-435` 龍人逃犯 and that monster's encounter rows, because the game has no capture; `mission-269` 破局的契機 SHALL have `mission-267` as its prerequisite; `gaps.md` SHALL list them as original records that are not imported, with that reason. The custom item `pet-egg` and the custom exchange `honour-pet-egg` SHALL be removed from the official content and from the "kept custom content" section of `gaps.md`. The 21 region eggs `region-egg-1` to `region-egg-21` SHALL be kept custom content and SHALL appear in that section with their reason. The mission `mission-223` SHALL be titled `[每日]寵物徵集任務`; every other mission SHALL keep its original title and description.

#### Scenario: Capture records are absent

- **WHEN** the official content is loaded
- **THEN** it has no item `item-258`, `item-1837`, `item-2236` or `pet-egg`, no exchange `honour-135` or `honour-pet-egg`, no mission `mission-341` or `mission-268`, and no monster `monster-435`, and no remaining record refers to any of them

#### Scenario: The first tutorial mission stays

- **WHEN** the official content is loaded
- **THEN** `mission-340` 新人入門1 is present and no mission has `mission-341` as its prerequisite, and `mission-269` has `mission-267` as its prerequisite

#### Scenario: gaps.md records the change

- **WHEN** `docs/research/wog45/gaps.md` is read
- **THEN** its kept custom content section lists the region eggs and does not list `pet-egg` or `honour-pet-egg`, and the capture items, `honour-135`, `mission-341`, `mission-268` and `monster-435` are listed as not imported
