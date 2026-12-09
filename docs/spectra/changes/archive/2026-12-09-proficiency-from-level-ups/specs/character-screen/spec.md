## MODIFIED Requirements

### Requirement: Skills page job switcher

The skills page SHALL show one job at a time from the skill overview's `jobs`, starting with the current job each time the page opens. A switcher at the top SHALL show the shown job's icon and name, `現職` when it is the current job, and `Class R・rank・已學 L / T 招` for the current job or `Class R・rank・已學 L 招` for another job (R is the Roman class number, rank is 見習, 正式, 精英, 大師 or 傳奇 for classes I to V, L the learned skills and T the job's skills). Pressing the switcher SHALL open the list of the overview's jobs grouped by class (`CLASS R・rank` with the job count), each job showing `現職` or `已學 L 招`. Choosing a job SHALL close the list and show that job's skills. The skills page SHALL NOT show the words 熟練度 or 技能點.

#### Scenario: Switcher of the current job

- **GIVEN** a 戰士 who has learned 3 of the 戰士's 4 skills
- **WHEN** the skills page opens
- **THEN** the switcher shows 戰士, `現職` and `Class I・見習・已學 3 / 4 招`, and no 技能點

#### Scenario: Choosing a previous job

- **WHEN** the player opens the switcher and chooses 術士
- **THEN** the page lists only the 術士 skills the character has learned

#### Scenario: Job list entries

- **GIVEN** a 戰士 who learned 2 術士 skills as a 術士
- **WHEN** the player opens the switcher
- **THEN** the list shows 戰士 with `現職` and 術士 with `已學 2 招`

### Requirement: Skill cards

Each skill of the shown job SHALL be a card with the skill icon (active or passive frame), the name, `Lv N/M` or `未習得` when not learned, one diamond per level up to the maximum with the learned ones lit, `主動` or `被動`, and the description. When the description is empty, the card SHALL show `（說明待補）`. Pressing a card's header SHALL expand it and collapse the card expanded before. An expanded card SHALL show a column for the current level (`尚未學習` when not learned) and a column for the next level, each listing the detail rows named 發動, 消耗, 效果 and 冷卻, with the next level's values that differ from the current level in green. Its footer SHALL show:

- At the maximum level: `已達最高等級` and a `精通` seal.
- Otherwise: `升級需要 X 金錢` (or `學習需要` when not learned), with the amount in red when the money is not enough, and a red seal button labelled `升級` (or `學習` when not learned).
- When `canLearn` is false: the seal is disabled and, on the next line, the unmet reasons joined by `・` — `前置技能：＜name＞ Lv N` and `金錢不足`, in that order.

#### Scenario: Disabled reasons

- **WHEN** an expanded card's prerequisite 防禦心得 Lv 3 is not met and its money is not enough
- **THEN** the seal is disabled and the line shows `前置技能：防禦心得 Lv 3・金錢不足`

#### Scenario: Cost line

- **WHEN** a card's next level costs 27,000 money and the money is not enough
- **THEN** the footer shows `升級需要 27,000 金錢` with `27,000 金錢` in red and no skill-point amount

#### Scenario: Maximum level

- **WHEN** a skill is at its maximum level
- **THEN** its footer shows `已達最高等級` and the `精通` seal and no button

### Requirement: Learning from the skills page

Pressing an enabled seal SHALL send `POST /api/skills/learn` with the skill id and no job id, whichever job is shown, with the shared waiting ink dots (see the `action-feedback` capability). On success the screen SHALL replace the skill overview and the character with the response, stay on the same job with the same card expanded, update the wallet, and show a success popup with one "確定" button that a press outside also closes:

- **升級成功**: the skill icon (with a `精通` seal when the new level is the maximum), the name, `Lv old → Lv new / M`, the diamonds, and the new level's detail rows, with the rows that differ from the previous level in green.
- **習得成功** (from level 0): the skill icon, the name, `Lv 1 / M`, the diamonds and level 1's detail rows.

On failure the screen SHALL keep its state and show the shared failure popup with `連線失敗`, or the text of the first known reason: `金錢不足` for `NOT_ENOUGH_MONEY`, `前置技能：＜name＞ Lv N` for `PREREQUISITE`, `已達最高等級` for `MAX_LEVEL` and `不是這個職業的技能` for `WRONG_JOB`.

#### Scenario: Upgrade with the current job

- **WHEN** the player upgrades 爆氣 from Lv 6 with the current job and the request succeeds
- **THEN** the card shows `Lv 7/10`, the wallet shows the remaining money, and the `升級成功` popup shows `Lv 6 → Lv 7 / 10`

#### Scenario: Upgrade with a previous job shown

- **WHEN** the shown job is 術士 and the player upgrades 魔力增幅
- **THEN** the request carries only the skill id, and the page stays on 術士 with the card expanded

#### Scenario: Learning a new skill

- **WHEN** the player learns 防禦心得 from level 0 and the request succeeds
- **THEN** the `習得成功` popup shows `Lv 1 / 10`

#### Scenario: Server rejection

- **WHEN** learning fails with `NOT_ENOUGH_MONEY`
- **THEN** the failure popup shows `金錢不足` and the card is unchanged
