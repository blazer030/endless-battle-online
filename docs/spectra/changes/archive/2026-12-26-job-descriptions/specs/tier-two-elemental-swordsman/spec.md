## MODIFIED Requirements

### Requirement: The job pages and the skill pages name 元素劍士

The game frontend's job texts SHALL have an entry for `job-18` with the English name `Spellblade` and the description of the table, and the four skills SHALL have the `description` of the table in the released content. The job list, the job detail and the skill pages SHALL show them as they do for the other jobs and skills.

#### Scenario: Texts

##### Example: wording

| Id | Text |
| --- | --- |
| `job-18` English name | `Spellblade` |
| `job-18` description | `打破「習武不修法」成見的雙修者。將元素魔力纏繞在劍鋒上，讓每一次揮砍都兼顧物理重擊與魔法侵襲。` |
| `skill-791` `description` | `劍鋒纏上元素魔力，斬擊與魔法在同一瞬間落下。` |
| `skill-792` `description` | `魔力見底時向四周的元素借力，順勢灌進下一劍。` |
| `skill-793` `description` | `讓元素在身邊流轉成一層護壁，每一刻的屬性都不相同。` |
| `skill-613` `description` | `與元素的呼吸合而為一，每一劍都帶著不同的屬性。` |

- **WHEN** the player opens 元素劍士's detail and the four skills
- **THEN** each text of the table is shown

#### Scenario: The detail lists both conditions

- **GIVEN** a character with 戰士 proficiency level 3 and 術士 proficiency level 0
- **WHEN** the player opens 元素劍士's detail
- **THEN** `轉職條件` shows ✓ `戰士熟練度 Lv 3` and ✕ `術士熟練度 Lv 3`, the button is disabled with only ✕ `術士熟練度 Lv 3` listed below it, and `前一階職業` shows 戰士's row

#### Scenario: 元素劍士 is on the advancement routes of 戰士 and 術士

- **WHEN** the player opens 戰士's detail and then 術士's detail
- **THEN** each `進階路線` has one row for 元素劍士, and 元素劍士's own detail still shows 戰士's row under `前一階職業`
