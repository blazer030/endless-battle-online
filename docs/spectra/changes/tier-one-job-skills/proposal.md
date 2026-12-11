## Why

一階四個職業（戰士、術士、盜賊、樂手）現在掛的是沿用 WOG 的 16 招舊技能，職業改版擬的新技能表一招都還沒進遊戲，新的出手機制也沒有任何正式內容在用。使用者 2026-12-12 決定：「把這次目標訂成完成所有一階職業技能並設定好」「還有包含要產技能的 icon」「我是想要一個提案就完成」。

## What Changes

- 新增 8 招一階技能（每招 5 級）並改寫 4 招奧義，一階四個職業改教這些技能：
  - 戰士：重斬（攻擊）、鐵壁（被動）、奧義 不屈
  - 術士：魔力過載（攻擊）、魔力吸收（被動）、奧義 魔力奔流
  - 盜賊：連擊（攻擊）、急影（被動）、奧義 先機
  - 樂手：祝福之曲（輔助）、迴響（被動）、奧義 合奏（原 安魂曲 改名改內容）
- **BREAKING** 一階四個職業不再教原本的 16 招舊技能；舊技能留在內容裡（武器附帶技能還在用），已學過的角色照樣能裝、能升級。
- 為了做出這些技能，技能的組成零件增加這些通用的種類（內容檔可設定、後台可編、技能說明會描述、玩家與怪物都適用）：
  - 效果只在自己 HP 低於某個比例時生效（鐵壁 Lv 5）
  - 效果在自己迴避成功後生效到下一次出手結束（急影 Lv 5）
  - 出手有任一下暴擊時才生效的效果、讓技能不進入冷卻的效果（連擊 Lv 5）
  - 消耗目前 SP 的一個比例（有上限），以及照這次消耗的 SP 加傷害的出手調整（魔力過載）
  - 自己的魔法命中後觸發的技能時機、暴擊時回復量加倍（魔力吸收）
  - 持續幾回合、每回合開頭回復（祝福之曲）
  - 普通攻擊命中後追加出手的技能時機、照普通攻擊計算的出手來源（迴響）
  - HP 歸零時撐住、技能不消耗 SP、必定先手、放大輔助技能的增益（四招奧義）
- 推翻的舊規則：規格 skill-strikes「正式技能內容不得使用出手設定」與 battle-turn-flow「正式內容每招的類型照舊效果種類決定」，改成只約束沿用 WOG 的舊技能。裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）沒有對應條目。
- 12 張技能圖示由 EBO-design 產生、用圖片匯入工具上傳並更新清單；技能圖示的匯入規格改成 128×128 不透明滿版。
- 六個放技能圖示的地方從圓框改成圓角方框，冒險頁技能列與技能欄位卡從技能名前兩字改成放圖示（使用者 2026-12-12：「感覺圓角方框比較順眼」）。
- 平衡報告重算並重存基準。

## Non-Goals (optional)

見 design.md 的「Goals / Non-Goals」。

## Capabilities

### New Capabilities

- `tier-one-job-skills`: 一階四個職業教哪些技能、每招每級的數值、四招奧義的內容、舊技能的去留。

### Modified Capabilities

- `skill-effects`: 新增效果的生效條件（HP 低於、迴避後）、新的效果種類（每回合回復、撐住致命一擊、技能不耗 SP、必定先手、放大增益、不進入冷卻）、新的 SP 消耗寫法、魔法命中後的時機與暴擊加倍的回復、說明文字與載入檢查。
- `skill-strikes`: 出手設定可用在正式內容與追加出手的技能、新增「任一下暴擊」的生效時機、照消耗 SP 加傷害的調整、照普通攻擊計算的來源。
- `battle-turn-flow`: 回合順序加入每回合回復與必定先手；舊技能的過渡規則只適用沿用的舊技能。
- `content-draft`: 技能紀錄帶新的零件。
- `admin-console`: 技能表單可以編新的零件。
- `adventure-screen`: 戰鬥紀錄顯示每回合回復、追加出手與撐住致命一擊；技能列與技能欄位卡改放圖示。
- `character-screen`: 技能圖示放在圓角方框裡（各頁共用的規則）。
- `content-assets`: 技能圖示的匯入規格。
- `skill-learning`、`job-change`、`public-game-data`: 規則不變，只把用正式內容舊技能當例子的情境換成新技能。

## Impact

- Domain：`backend/EndlessBattle.Domain/Skills/`（SkillDefinition、SkillParts、SkillStrike）、`backend/EndlessBattle.Domain/Battle/`（WogBattle、SkillCaster、RoundResolver、BattleModifiers）
- Application：`backend/EndlessBattle.Application/Skills/SkillSummary.cs`、`backend/EndlessBattle.Application/Admin/Content/`（技能紀錄與轉換）、`backend/EndlessBattle.Application/Balance/`
- Infrastructure：`backend/EndlessBattle.Infrastructure/Content/`（SkillPartsReader、JsonGameContent、技能的 codec 與格式）
- Api：`backend/EndlessBattle.Api/Endpoints/Admin/`（技能紀錄的欄位）、`backend/openapi/` 兩份文件重新產生
- Tests：`backend/EndlessBattle.Tests/`、平衡基準 `backend/balance-baseline/report.json`
- content：`backend/content/skills.json`、`backend/content/job-skills.json`
- frontend：`frontend/src/game/battleLog.ts` 與戰鬥事件的轉換、`frontend/src/api/schema.ts` 重新產生、`frontend/src/assets/content-manifest.json`（由匯入工具更新）
- admin：`admin/src/content/skills/`、`admin/src/api/schema.ts` 重新產生
- tools：`tools/assets/src/process.ts`；文件 `docs/art/README.md`
- frontend 樣式：`frontend/src/ui/theme.css`、`frontend/src/ui/character/`、`frontend/src/ui/adventure/`、`frontend/src/ui/bag/`、`frontend/src/ui/stage/screenImages.ts`，刪除 `frontend/src/assets/character/skill-disc-active.webp` 與 `skill-disc-passive.webp`
- 不涉及 db（沒有資料表變更）
