## MODIFIED Requirements

### Requirement: Stat detail page

The stat detail page SHALL slide in from the right like the job list, on the same paper background, with a "角色" back button at the top left that returns to the abilities page and no page title, and SHALL scroll as one page. It SHALL load `GET /api/characters/me/stat-breakdown` when it opens and SHALL show the numbers of that response without recomputing them. It SHALL have two sections: **能力** with the rows 力量, 智力, 敏捷, 精神, and **戰鬥數值** with the rows 物理傷害, 魔法傷害, 物理護甲, 魔法護甲, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 命中, 迴避, 魔法抵抗, 異常狀態抵抗; a damage row SHALL be left out when the response has null for it. Each row SHALL show the name and the result (`value`, or `maximum` for damage) with thousands separators, and SHALL expand and collapse when pressed; several rows MAY be open at once and every row SHALL start collapsed.

An expanded stat, rating or armor row SHALL list, in this order and leaving out every line whose number is 0: the base lines (`基礎 <base>` for a base stat; for a battle rating or an armor, one line per entry of `terms` written `<stat name> <value> × <weight>` with the product, at most one decimal, like the term lines of a damage row), `裝備`, `職業補正` (the job's flat value), `熟練度獎勵` (the flat sum); then, when either percent is not 0, a ruled `小計` line, `職業補正 +N%`, `熟練度獎勵 +N%`, and a ruled last line with the calculation (`<小計> × <100 + percents>%`) on the left and the result on the right. Without a percent, a row with two or more lines SHALL end with `合計 <value>` and a row with one line SHALL have no total line; a row whose numbers are all 0 SHALL show only `基礎 0`. Added amounts SHALL be written with a sign (`+21`, `−10%`, using the minus sign `−`). When the subtotal is negative the calculation SHALL be written as `<小計> ＋ <|小計|> × <percent>%`. The page SHALL take the subtotal and the products of the damage terms from the response (`subtotal`, `product`). When the entry's `floored` is true, the row SHALL end with a `最低 0` line after its other lines.

An expanded damage row SHALL NOT show a 職業倍率 line. It SHALL list one line per entry of `terms` (`<stat name> <value> × <weight>` with the product, at most one decimal), a ruled `基礎傷害` line (at most one decimal), `裝備物理攻擊 +N%` or `裝備魔法攻擊 +N%` only when it is not 0, a ruled `上限` line with the calculation and the maximum, and a `下限` line with `<maximum> × 穩定度 <stability>%` and the minimum.

While the breakdown is loading or when it fails, the page SHALL follow the screen's common loading and load-failure behaviour.

#### Scenario: A stat with flat and percent parts

- **GIVEN** a breakdown whose strength entry has `base` 340, `equipment` 21, `proficiencyFlat` 30, `jobPercent` 10 and `value` 430
- **WHEN** the player expands 力量
- **THEN** the lines are `基礎 340`, `裝備 +21`, `熟練度獎勵 +30`, `小計 391`, `職業補正 +10%`, and `391 × 110%` with 430

##### Example: which lines a row shows

| Entry | Lines |
| --- | --- |
| magic critical: `terms` spirit 168 × 1, `base` 168, everything else 0 | `精神 168 × 1　168` only |
| hit: `terms` strength 430 × 0.3 and agility 171 × 0.7, `base` 249, everything else 0 | `力量 430 × 0.3　129`, `敏捷 171 × 0.7　119.7`, `合計 249` |
| intelligence: `base` 90, `equipment` 6, no percent | `基礎 90`, `裝備 +6`, `合計 96` |
| spirit: `base` 150, `equipment` 10, `jobPercent` −10, `value` 144 | `基礎 150`, `裝備 +10`, `小計 160`, `職業補正 −10%`, `160 × 90%　144` |
| physical armor: `terms` strength 430 × 0.2, `equipment` 785, `subtotal` 871, `jobPercent` 10, `proficiencyPercent` 2, `value` 976 | `力量 430 × 0.2　86`, `裝備 +785`, `小計 871`, `職業補正 +10%`, `熟練度獎勵 +2%`, `871 × 112%　976` |
| magic armor: `terms` spirit 10 × 0.1, `equipment` −21, `subtotal` −20, `jobPercent` −10, `value` −22 | `精神 10 × 0.1　1`, `裝備 −21`, `小計 −20`, `職業補正 −10%`, `−20 ＋ 20 × −10%　−22` |
| magic armor: everything 0 | `基礎 0` only |

##### Example: damage lines

| Damage entry | Lines |
| --- | --- |
| terms strength 430 × 1.2 and agility 171 × 0.4, `baseDamage` 584.4, attack 30, maximum 760, stability 75, minimum 570 | `力量 430 × 1.2　516`, `敏捷 171 × 0.4　68.4`, `基礎傷害 584.4`, `裝備物理攻擊 +30%`, `上限 584.4 × 130%　760`, `下限 760 × 穩定度 75%　570` |
| attack 0, `baseDamage` 107.6, maximum 108 | no attack line, `上限 107.6　108` |
| `magicDamage` null | no 魔法傷害 row |
