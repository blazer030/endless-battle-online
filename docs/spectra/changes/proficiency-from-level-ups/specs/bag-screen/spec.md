## MODIFIED Requirements

### Requirement: Item details

Clicking an item cell SHALL open its details card from the bottom; clicking the same cell, the backdrop or "×" SHALL close it. The card SHALL show the picture, name with `+N`, the category, "裝備中" for equipped items and "持有 N" for non-equipment. Equipment SHALL show its bonus rows with the difference from the item in the same slot (none for the equipped item itself), its requirements with unmet rows in red or "無", its weapon skill (name, level, activation rate) and its sockets ("已鑲 / 孔數", each stone's name on one line and its bonus on the line below, "空孔" for empty holes). Bonus names SHALL be the full names 物理攻擊, 魔法攻擊, 物理護甲, 魔法護甲 and HP 上限 (and 穿甲 for armor penetration); elixir and skill effects on the character SHALL be named 物理傷害, 魔法傷害, 物理護甲 and 魔法護甲. A name and its value SHALL NOT be split across lines; a list of bonuses SHALL break only after "、". Non-equipment SHALL show one effect row built from the item's values, and none for materials and medals.

#### Scenario: Effect rows

- **WHEN** the player opens the details of each non-equipment item
- **THEN** the effect row reads as in the table

##### Example: effect rows

| Item | Row |
| --- | --- |
| supply with 50 health points, 0 mana points | 回復 HP +50 |
| supply with 1500 health points, 300 mana points | 回復 HP +1,500、SP +300 |
| stat potion with strength 3 | 效果 力量 +3 |
| elixir Attack ×1.05 for 7200 seconds | 效果 物理傷害 ×1.05・120 分鐘 |
| experience capsule amount 9000 | 效果 經驗值 +9,000 |
| stone box amount 2 | 效果 打開獲得 2 顆魔石 |
| refine box amount 3 | 效果 打開獲得 1 顆 Lv 3 精鍊石 |
| pet egg amount 280 | 效果 孵出一隻寵物・能力 ×280 |
| capture net amount 8 | 效果 捕捉寵物・能力 ×8 |
| bag expansion ticket amount 5 | 效果 背包任一分類 +5 格 |
| fixed stone physical attack 5 | 鑲嵌效果 物理攻擊 +5 |
| fixed stone physical attack 5, magic armor -2 | 鑲嵌效果 物理攻擊 +5、魔法護甲 -2 |
| random stone physical attack 1～5, physical armor 1～3 | 鑲嵌效果 物理攻擊 +1～5、物理護甲 +1～3 |
| refine stone Lv 1, physical attack 1～2, physical armor 1～2 | 精鍊 Lv 1：物理攻擊 +1～2、物理護甲 +1～2 |
| key to 洞窟 for 86400 seconds | 效果 進入 洞窟 停留 24 小時 |
| material or medal | (no row) |

#### Scenario: A former proficiency book

- **WHEN** the player opens the details of 舞者心得書LV1, which is a material
- **THEN** the card shows no effect row and no "使用" action
