## Context

現況（2026-12-12 讀程式與內容確認）：

- 技能每一級由條件、消耗、效果組成（`SkillParts.cs`），攻擊技能另有出手清單 `strikes`（每筆可帶調整 `modifiers` 與命中後效果 `onHit`），一級的效果可以用 `when` 等出手打完才生效。沒有條件的技能是常駐。
- 時機有 `BeforeAttack`、`AfterHit`（自己物理命中後，嗜血在用）、`RoundEnd`。`SkillCaster` 管發動、冷卻、持續回合與修正值，玩家與怪物各一個；`WogBattle.Run` 依回合順序呼叫。
- 一階四個職業在 `job-skills.json` 掛了 16 招舊技能（job-6 戰士 5 招、job-7 術士 4 招、job-8 盜賊 4 招、job-9 樂手 5 招，其中 skill-21 連擊、skill-31 急影、skill-113 祝福之曲與新技能同名）。這 16 招沒有被其他職業的關聯使用，但武器附帶技能（`items.json` 的 `weaponSkill`，11 種技能、33 件武器）用到其中幾招，例如 skill-31、skill-88、skill-71、skill-1、skill-61。
- 四招一階奧義已經存在：skill-601 不屈、skill-602 魔力奔流、skill-603 先機、skill-604 安魂曲，各 1 級，內容是暫代的能力增減；`jobs.json` 的 `masterySkillId` 指向它們。武器與怪物沒有用到這四招。
- 已學技能存在 `character_skills`、技能欄存在 `character_skill_slots`；學過的技能不看職業就能升級與裝備（`SkillLearning`、`SkillLoadout`）。
- 技能說明文字由 `SkillSummary`（Application）從零件產生；戰鬥紀錄的文字在前端 `frontend/src/game/battleLog.ts`，目前把 `lasting` 的技能事件一律當成持續傷害。
- 內容清單 `frontend/src/assets/content-manifest.json` 目前沒有任何技能圖示。

技能表的數字來自機制成品的示意值（`.design-work/work/mechanics/skilldata.py`），是 Claude 擬的第一版，沒有模擬過；SP 消耗、學習金額、祝福之曲的發動條件是這次另外擬的。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- 一階四個職業的 8 招技能與 4 招奧義在遊戲裡可以學、可以裝、戰鬥中照說明生效。
- 新機制做成通用的零件，不寫死在某一招；玩家與怪物都能用。
- 12 張技能圖示上線。

**Non-Goals:**

- 二階以上的職業與它們的技能、舊技能的內容都不動；舊的連打效果 `MultiHit` 這次不拿掉。
- 學技能與升級的方式不動（花錢學下一級）；技能書關卡、同線技能加成不在這次。
- 不刪舊技能、不清存檔、沒有資料表變更。
- 同名的舊技能（skill-21 連擊、skill-31 急影、skill-113 祝福之曲）不改名；它們只會出現在武器附帶技能與已學過的角色身上。
- 不調整怪物數值與其他職業的平衡。

## Decisions

### 新技能用新編號，舊技能留著

8 招新技能用 skill-701～708；奧義沿用 skill-601～604（skill-604 由安魂曲改名為合奏）。舊的 16 招只從一階四個職業的關聯拿掉，`skills.json` 不刪，因為武器附帶技能還在用，而且已學過的角色靠技能編號繼續使用。這樣不需要 migration，也不用動存檔。

| 編號 | 技能 | 職業 | 欄位 | 類型 |
| --- | --- | --- | --- | --- |
| skill-701 | 重斬 | 戰士 job-6 | 主動 | 攻擊 |
| skill-702 | 鐵壁 | 戰士 job-6 | 被動 | 輔助（常駐） |
| skill-703 | 魔力過載 | 術士 job-7 | 主動 | 攻擊 |
| skill-704 | 魔力吸收 | 術士 job-7 | 被動 | 輔助（常駐） |
| skill-705 | 連擊 | 盜賊 job-8 | 主動 | 攻擊 |
| skill-706 | 急影 | 盜賊 job-8 | 被動 | 輔助（常駐） |
| skill-707 | 祝福之曲 | 樂手 job-9 | 主動 | 輔助 |
| skill-708 | 迴響 | 樂手 job-9 | 被動 | 輔助（常駐） |
| skill-601 | 不屈 | 戰士奧義 | 被動 | 輔助（常駐） |
| skill-602 | 魔力奔流 | 術士奧義 | 主動 | 輔助 |
| skill-603 | 先機 | 盜賊奧義 | 被動 | 輔助（常駐） |
| skill-604 | 合奏 | 樂手奧義 | 被動 | 輔助（常駐） |

這是 Claude 的決定，使用者可以改。

### 每個新機制對應一個通用零件

| 技能 | 需要的零件 | 寫法 |
| --- | --- | --- |
| 重斬 | 無（現有的出手設定） | `strikes` |
| 鐵壁 Lv 5 | 效果只在自己 HP 低於比例時生效 | 效果欄位 `whileHitPointsBelow` |
| 連擊 Lv 5 | 任一下暴擊才生效、不進入冷卻 | `when: AnyStrikeCritical`、效果 `ResetCooldown` |
| 急影 Lv 5 | 迴避成功後生效到下一次出手結束 | 效果欄位 `trigger: Evaded` |
| 魔力過載 | 消耗目前 SP 的比例（有上限）、照消耗量加傷害 | 消耗 `percentOfCurrent`＋`maximum`、調整 `DamagePerSkillPointSpent` |
| 魔力吸收 | 魔法命中後的時機、暴擊加倍 | 時機 `AfterMagicHit`、回復的 `criticalMultiplier` |
| 祝福之曲 | 每回合開頭回復 | 效果 `RestoreOverTime` |
| 迴響 | 普通攻擊命中後追加出手、照普通攻擊計算 | 時機 `AfterNormalAttackHit`、來源 `NormalAttack` |
| 不屈 | HP 歸零時撐住 | 效果 `Endure` |
| 魔力奔流 | 技能不消耗 SP | 效果 `FreeSkillPoints` |
| 先機 | 必定先手 | 效果 `ActsFirst` |
| 合奏 | 放大輔助技能的增益 | 效果 `BuffAmplify` |

`trigger` 另開欄位、不併進 `when`，因為 `when` 的意思是「等這一級的出手打完」，只能用在有出手清單的一級；迴避是戰鬥中的事件，用在常駐技能上。

### 迴響的暈眩照現有的暈眩規則

技能表寫「50% 機率讓敵人暈眩 1 回合」。現有的暈眩效果是「持續期間對手每次出手前擲機率」，所以寫成命中後效果 `Stun` 機率 50、1 回合：追加的一下命中後，同一回合裡對手如果還沒出手，出手前擲 50%（再乘抵抗）。樂手後出手的那一回合不會暈到對手。不另外做「套上時擲一次、暈到下一次出手」的新暈眩。這是 Claude 的決定，使用者可以改。

### 祝福之曲加上「HP 低於 80%」的發動條件

技能表沒有寫發動條件。沒有條件的話第一回合滿血就會放掉、浪費 SP 和 7 回合冷卻，所以加 `HitPointsBelow` 80。這是 Claude 擬的值。

### 魔力奔流期間，魔力過載照「原本會消耗的量」加傷害

`FreeSkillPoints` 生效時 SP 消耗不扣；`DamagePerSkillPointSpent` 用的是「這次原本要付的量」。這樣術士的奧義和自己的攻擊技能有配合。

### 合奏放大哪些效果

合奏算的是施放者自己「發動中的輔助技能」（有條件、發動後持續中的，不算常駐技能與合奏自己）有幾招，每一招讓這些技能的增益提高 10%。增益指：作用在自己身上的正值能力增減、受到的傷害減少、每回合回復。一階樂手自己只有祝福之曲會被算到，合奏主要是帶去別的職業用的。

### 追加出手與撐住用現有的技能事件表示

不改戰鬥事件的形狀：追加出手先記一筆觸發的技能事件（迴響），再記那一下的攻擊事件；每回合回復是 `lasting` 且有回復量的技能事件；撐住是一筆觸發的技能事件（不屈），緊接在把 HP 打到 1 的那一下之後。前端的戰鬥紀錄要分辨「持續回復」與「持續傷害」。

### 數值

每一級的數值在規格 tier-one-job-skills 的表裡。學習金額一律 1,000／5,000／20,000／60,000／150,000（奧義 0）；SP 消耗：重斬 8～12、連擊 6～10、祝福之曲 15～24、魔力奔流 0。急影的「迴避與命中提高」用迴避值與命中值的百分比。這些都是 Claude 擬的。

### 圖示

EBO-design 依 `docs/art/README.md` 的技能圖示規格（96×96）產 12 張，鍵是技能編號，用 `tools/assets` 的 `pnpm cli import skills <技能編號> <來源圖>` 上傳 R2 並更新清單。圖到之前畫面顯示技能的佔位圖（現有行為）。圖示的畫法由 EBO-design 決定，這份提案不規定視覺。

## Implementation Contract

**行為**

- 規格 tier-one-job-skills 的表是內容的依據：12 招的類型、時機、條件、消耗、冷卻、效果與每級數值。
- 規格 skill-effects、skill-strikes、battle-turn-flow 的新增與修改條目是新零件的依據；每個情境與例子都要有測試。
- 新零件對怪物同樣成立（怪物技能用同一個 `SkillCaster`）；這次不在怪物內容裡使用。
- 沒有用到新零件的技能，戰鬥結果與耗用的亂數不變：現有戰鬥測試與平衡基準在只加零件、還沒換內容的階段必須不變。

**介面與資料**

- 內容檔鍵名（完整字詞、小駝峰）：效果的 `whileHitPointsBelow`、`trigger`；`when` 的 `AnyStrikeCritical`；效果種類 `ResetCooldown`、`RestoreOverTime`、`Endure`、`FreeSkillPoints`、`ActsFirst`、`BuffAmplify`；消耗的 `percentOfCurrent`、`maximum`；回復的 `criticalMultiplier`；調整種類 `DamagePerSkillPointSpent`；時機 `AfterMagicHit`、`AfterNormalAttackHit`；來源 `NormalAttack`。
- 硬規則：遊戲內容只改 `backend/content/skills.json` 與 `job-skills.json`（硬規則 6），測試用內容放 `EndlessBattle.Tests/TestContent/`；OpenAPI 與兩份 `schema.ts` 用產生的（產生檔不手改）；admin 只寫草稿；不涉及資料表與 scaffold。
- 內容圖只用 `tools/assets` 的 `import` 更新清單。

**失敗模式**

- 新零件寫錯（範圍外的數值、放在不允許的地方）在內容載入時丟 `GameContentException` 並指出技能與級數；後台存檔時以現有的方式拒絕。
- 圖示缺圖時顯示佔位圖，不是錯誤。

**驗收**

- 每組任務結束：`dotnet build` 無警告、後端測試全綠，並跑平衡報告回報一階四個職業的數字。
- 最後 `./scripts/check.sh` exit 0，平衡基準重存。
- 主 session 實機確認：技能頁看得到新技能與說明、戰鬥紀錄有追加出手、每回合回復與撐住的文字、圖示顯示。

**範圍**

- 在範圍內：上列零件、12 招內容、一階職業的技能關聯、技能說明文字、後台技能表單、戰鬥紀錄文字、圖示匯入、平衡基準。
- 不在範圍內：見 Non-Goals。

## Risks / Trade-offs

- 一次加入十多種零件，`SkillCaster` 與 `WogBattle` 會變複雜；任務照職業分組、每組結束都要全綠，降低一次改壞的風險。
- 數字沒有模擬過，一階職業的強度會變；每組跑平衡報告給使用者看，之後在後台調。
- 一階職業換成每職業 2 招＋奧義後，可學的技能比現在少很多，這是職業改版的方向。
- 同名的新舊技能並存（連擊、急影、祝福之曲），在武器附帶技能上可能讓人混淆；等武器附帶技能改版時處理。
- 圖示依賴 EBO-design 的產出時間；程式不等圖。
- 完成後仍不能部署 NAS（怪物重調前）。
