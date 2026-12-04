## MODIFIED Requirements

### Requirement: Facilities open the old tabbed screen

Each facility in the town except the character sign, the bag sign, the shop street, the forge, the inn, the companions, the honour hall and the mission board SHALL open the old tabbed screen at the following tab, and the old tabbed screen SHALL show a "回城鎮" button on every tab that returns to the town at the gate segment. The old tabbed screen SHALL have only the adventure and skills tabs. The character sign SHALL open the character screen (see the `character-screen` capability), and the old tabbed screen SHALL no longer have a character tab. Job change and skill learning SHALL happen only on the character screen; the old tabbed screen's skills tab SHALL show only the skill slots (which skills fill slots 1–5) and saving them. The bag sign SHALL open the bag screen (see the `bag-screen` capability). The shop street sign "商店街" SHALL open the shop screen (see the `shop-screen` capability). The forge sign "鐵舖" SHALL open the forge screen (see the `forge-screen` capability), and the old tabbed screen SHALL no longer have a bag tab. The inn SHALL open the inn screen instead (see the `inn-screen` capability). The companions sign SHALL open the companions screen (see the `companions-screen` capability), and the old tabbed screen SHALL no longer have a companions tab. The honour hall sign SHALL open the honour screen (see the `honour-screen` capability). The mission board sign SHALL open the missions screen (see the `missions-screen` capability), and the old tabbed screen SHALL no longer have a missions tab.

| Facility | Tab |
| --- | --- |
| 出發 | adventure |

#### Scenario: Character sign opens the character screen

- **WHEN** the player clicks "角色" at the gate
- **THEN** the character screen opens and the old tabbed screen is not shown

#### Scenario: Bag sign opens the bag screen

- **WHEN** the player clicks "背包" at the gate
- **THEN** the bag screen opens and the old tabbed screen is not shown

#### Scenario: Shop street opens the shop screen

- **WHEN** the player clicks "商店街" in the market
- **THEN** the shop screen opens and the old tabbed screen is not shown

#### Scenario: Forge opens the forge screen

- **WHEN** the player clicks "鐵舖" at the guild square
- **THEN** the forge screen opens and the old tabbed screen is not shown

#### Scenario: Old tabbed screen has only adventure and skills

- **WHEN** the player clicks "出發" at the gate
- **THEN** the old tabbed screen opens at the adventure tab and its tabs are exactly "冒險" and "技能"

#### Scenario: Inn opens the inn screen

- **WHEN** the player clicks "旅館" in the market
- **THEN** the inn screen opens and the old tabbed screen is not shown

#### Scenario: Companions opens the companions screen

- **WHEN** the player clicks "同伴" at the gate
- **THEN** the companions entrance opens and the old tabbed screen is not shown

#### Scenario: Honour hall opens the honour screen

- **WHEN** the player clicks "勳章所" at the guild square
- **THEN** the honour counter opens and the old tabbed screen is not shown

#### Scenario: Mission board opens the missions screen

- **WHEN** the player clicks "任務板" at the guild square
- **THEN** the mission board opens and the old tabbed screen is not shown

#### Scenario: Return to the town

- **WHEN** the player clicks "出發" at the gate, then presses "回城鎮"
- **THEN** the town is shown at the gate segment with the character handed back by the old tabbed screen

#### Scenario: Skills tab keeps only the skill slots

- **WHEN** the player clicks "出發" at the gate and switches to the skills tab
- **THEN** the tab shows the five skill slots and the save button, and no job list, "轉職" button or "學習" button
