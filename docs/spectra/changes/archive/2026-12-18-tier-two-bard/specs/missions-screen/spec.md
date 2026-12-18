## MODIFIED Requirements

### Requirement: Mission sheet

Clicking a slip SHALL open the mission sheet over the board. The sheet SHALL show the title (without "[每日]"), "委託者　giver", the description, and for a mission not yet accepted its conditions joined by "・": "Lv N", "限 job", "限 男性／女性", "限 (birth)出身", "需先完成「title」". It SHALL list every objective: "擊敗 monster" with its place and "progress / count" (or "×count" before accepting), "交付 item" with the item's category placeholder and "owned / quantity" (or "×quantity"), "交付寵物 species" with "需攜帶" before accepting and "攜帶中／未攜帶" after, and "技能 skill LvN" with "目前 LvN／未學會"; unmet objectives of an accepted mission SHALL be marked. It SHALL list the rewards: "經驗 N", money with the coin icon, "item ×N" with the category placeholder, "技能 skill LvN", "寵物 species LvN". A daily mission's sheet SHALL show "每日委託・N 小時後重置". The content SHALL scroll inside the sheet while Lise's line and the action row stay fixed at the bottom. The close button SHALL return to the board (or to the completed list when opened from it).

#### Scenario: Sheet of an available mission

- **WHEN** the player opens `mission-1` from the regular page
- **THEN** the sheet shows 委託者　giver, "Lv 20", "交付 蜘蛛絲 ×1" with the material placeholder, "經驗 3,800" and "白色布料 ×1" with the material placeholder

#### Scenario: Sheet of an active mission with an unmet skill

- **GIVEN** a mission that requires a skill at Lv2 is active and that skill is learned at Lv1
- **WHEN** the player opens its slip
- **THEN** the sheet shows "技能 … Lv2" with "目前 Lv1", marked as unmet
