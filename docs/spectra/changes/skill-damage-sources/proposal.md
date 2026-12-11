## Why

現在每一下打物理還是魔法，是看角色的職業；攻擊技能沒有自己的傷害，只是把追加傷害、連打加在那一次普通攻擊上。技能改版要的是「每一招自己決定用哪一面算、造成什麼類型的傷害」（例：造成 150% 物理傷害的真實傷害），而且不管誰用都一樣。這是換新技能表之前要先有的能力，接在已封存的 `battle-turn-flow`（攻擊技能一次出手一招）之後。

## What Changes

- 攻擊技能的每一級可以多一個「出手」設定：用哪一面算（物理傷害、魔法傷害，或力量、智力、敏捷、精神其中一項）、倍率（百分比）、下數、造成的類型（物理、魔法、真實）。出手是一個清單：只打一下就是一筆，打多下可以每一筆有自己的來源、倍率與類型（例：兩下 80% 物理，再一下 200% 的真實傷害）。有這個設定的技能發動時，那一次出手改打技能自己的這幾擊，不打普通攻擊。
- 命中與暴擊跟著計算的那一面：照物理算的要判命中、用物理暴擊；照魔法算的必中、用魔法暴擊。用能力算的招另外指定照哪一面判定。
- 防禦跟著造成的類型：物理過物理護甲；魔法過魔法護甲、可能被魔法抵抗減半；真實不過護甲、不判魔法抵抗、不吃減傷效果。
- 職業多一個設定「普通攻擊打哪一面」（物理、魔法、兩面）。普通攻擊不再是「倍率大於 0 的面都打」，改看這個設定；12 個職業的設定照現況填，普通攻擊的結果不變。
- 12 個職業原本倍率是 0 的那一面改成暫定 0.5，讓每個角色兩面都有傷害數字可以給技能用。角色頁與背包的「傷害」會顯示這個數字（原本是 0）。
- 戰鬥的攻擊事件每一份多一個「造成的類型」，前端跳字照類型上色（真實用現有的真實傷害色）。
- 技能的效果文字多一列出手的說明（例：`造成 150% 物理傷害的真實傷害`）。
- 內容後台：職業表單可以選普通攻擊打哪一面，技能表單每一級可以編輯出手設定；存檔檢查與內容載入相同。
- 現有 88 招技能的內容不改：16 招攻擊技能沒有出手設定，照舊把效果加在普通攻擊上。
- 推翻裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）裡「出手打哪一種看職業」的做法在技能出手時的適用：技能出手看技能自己的設定。普通攻擊仍看職業。

## Non-Goals (optional)

（見 design.md 的 Goals / Non-Goals。）

## Capabilities

### New Capabilities

- `skill-strikes`: 攻擊技能自己的一擊——內容怎麼寫、載入檢查、傷害怎麼算、命中與暴擊照哪一面、防禦照哪一種類型、效果文字。

### Modified Capabilities

- `combat-formulas`: 職業的傷害設定多「普通攻擊打哪一面」並改官方數值表；倍率 0 不再代表不出手；普通攻擊照職業指定的面打；攻擊事件每一份多造成的類型。
- `adventure-screen`: 戰鬥跳字照造成的類型上色。
- `admin-console`: 職業表單編輯普通攻擊的面；技能表單編輯出手設定。
- `content-draft`: 職業紀錄帶普通攻擊的面；技能紀錄帶出手設定。

## Impact

- Domain：backend/EndlessBattle.Domain/Skills（出手設定與檢查）、Battle（RoundResolver、WogBattle、CombatantState、攻擊事件）、Content/JobDefinition.cs、Characters（傷害的計算與明細）。
- Application：backend/EndlessBattle.Application/Skills/SkillSummary.cs、Admin/Content（JobRecord、SkillRecord、JobDamageCheck）。
- Infrastructure：backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs（職業與技能的讀取與檢查）。
- Api：戰鬥事件與後台紀錄的回應型別；backend/openapi 兩份文件重新產生。
- Tests：backend/EndlessBattle.Tests（Domain/Battle、Domain/Skills、Infrastructure、Api/Admin、TestContent）。
- content：backend/content/jobs.json（normalAttack、弱面倍率）。skills.json 不改。
- frontend：frontend/src/api/schema.ts（產生）、src/game 的戰鬥事件、src/ui/adventure 的跳字。
- admin：admin/src/api/schema.ts（產生）、admin/src/content/jobs、admin/src/content/skills。
- tools/content-sheet：只加一條往返測試，確認出手設定匯出再匯入不變。
