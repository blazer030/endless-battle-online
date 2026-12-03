## MODIFIED Requirements

### Requirement: Facilities open the old tabbed screen

Each facility in the town except the character sign, the bag sign, the shop street, the inn, the companions, the honour hall and the mission board SHALL open the old tabbed screen at the following tab and bag sub-page, and the old tabbed screen SHALL show a "回城鎮" button on every tab that returns to the town at the gate segment. The character sign SHALL open the character screen (see the `character-screen` capability), and the old tabbed screen SHALL no longer have a character tab. Job change and skill learning SHALL happen only on the character screen; the old tabbed screen's skills tab SHALL show only the skill slots (which skills fill slots 1–5) and saving them. The bag sign SHALL open the bag screen (see the `bag-screen` capability). The shop street sign "商店街" SHALL open the shop screen (see the `shop-screen` capability), and the old tabbed screen's bag tab SHALL have only the "鍛造" sub-page. The inn SHALL open the inn screen instead (see the `inn-screen` capability), and the old tabbed screen's bag tab SHALL no longer have an inn sub-page. The companions sign SHALL open the companions screen (see the `companions-screen` capability), and the old tabbed screen SHALL no longer have a companions tab. The honour hall sign SHALL open the honour screen (see the `honour-screen` capability), and the old tabbed screen's bag tab SHALL no longer have an honour sub-page. The mission board sign SHALL open the missions screen (see the `missions-screen` capability), and the old tabbed screen SHALL no longer have a missions tab.

| Facility | Tab | Bag sub-page |
| --- | --- | --- |
| 出發 | adventure | — |
| 鐵舖 | bag | forge |

#### Scenario: Character sign opens the character screen

- **WHEN** the player clicks "角色" at the gate
- **THEN** the character screen opens and the old tabbed screen is not shown

#### Scenario: Bag sign opens the bag screen

- **WHEN** the player clicks "背包" at the gate
- **THEN** the bag screen opens and the old tabbed screen is not shown

#### Scenario: Shop street opens the shop screen

- **WHEN** the player clicks "商店街" in the market
- **THEN** the shop screen opens and the old tabbed screen is not shown

#### Scenario: Bag tab keeps only the forge

- **WHEN** the player opens "鐵舖" from the guild square
- **THEN** the bag tab shows the forge and has no "商店" sub-page

#### Scenario: Old tabbed screen has no character tab

- **WHEN** the player opens "鐵舖" from the guild square
- **THEN** the old tabbed screen's tabs do not include "角色"

#### Scenario: Inn opens the inn screen

- **WHEN** the player clicks "旅館" in the market
- **THEN** the inn screen opens and the old tabbed screen is not shown

#### Scenario: Bag tab has no inn sub-page

- **WHEN** the player opens "鐵舖" from the guild square
- **THEN** the bag tab's sub-page buttons do not include "旅館"

#### Scenario: Companions opens the companions screen

- **WHEN** the player clicks "同伴" at the gate
- **THEN** the companions entrance opens and the old tabbed screen is not shown

#### Scenario: Old tabbed screen has no companions tab

- **WHEN** the player opens "鐵舖" from the guild square
- **THEN** the old tabbed screen's tabs do not include "同伴"

#### Scenario: Honour hall opens the honour screen

- **WHEN** the player clicks "勳章所" at the guild square
- **THEN** the honour counter opens and the old tabbed screen is not shown

#### Scenario: Bag tab has no honour sub-page

- **WHEN** the player opens "鐵舖" from the guild square
- **THEN** the bag tab's sub-page buttons do not include "勳章所"

#### Scenario: Mission board opens the missions screen

- **WHEN** the player clicks "任務板" at the guild square
- **THEN** the mission board opens and the old tabbed screen is not shown

#### Scenario: Old tabbed screen has no missions tab

- **WHEN** the player opens "鐵舖" from the guild square
- **THEN** the old tabbed screen's tabs do not include "任務"

#### Scenario: Return to the town

- **WHEN** the player opens "鐵舖" from the guild square, then presses "回城鎮"
- **THEN** the town is shown at the gate segment with the character handed back by the old tabbed screen

#### Scenario: Skills tab keeps only the skill slots

- **WHEN** the player opens "鐵舖" from the guild square and switches to the skills tab
- **THEN** the tab shows the five skill slots and the save button, and no job list, "轉職" button or "學習" button
