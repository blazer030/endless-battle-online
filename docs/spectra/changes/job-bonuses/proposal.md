## Why

職業現在只有成長範圍與傷害設定兩種差異。使用者 2026-12-07 提出要加強職業特色：職業對能力有補正（例：戰士力量 ×1.1），也能補正戰鬥值與護甲、可以是負的；好處之一是「差一點能力可以裝裝備時，可以透過轉職把裝備裝上去」。反過來，轉職後補正變低，身上的裝備可能不夠格：裝備不脫下，但「變成紅色的，然後所有能力失效」，而且會連鎖（加敏捷的裝備失效後，可能讓另一件也失效）。第三段 combat-formula-revamp 已經把戰鬥值做成獨立的數值，補正現在有地方可以加。

## What Changes

- 每個職業多一組補正：可加在四項能力、八個戰鬥值、物理護甲、魔法護甲；每一項可選百分比或固定值，可正可負。12 個職業先填一組 Claude 擬的示意數字。
- 角色的能力、傷害、戰鬥值、護甲都改用補正後的數值計算；畫面與 API 上的數字是補正後的總數。
- **BREAKING** 裝備需求改成比「補正後的能力」，而且算進身上其他有效裝備的加成（現在只比角色自己的點數）。一件裝備自己的加成不算進自己的需求。
- 穿在身上的裝備需求不足時留在身上但失效：不算任何加成（本體、精鍊、魔石），判定從頭重算到穩定，所以會連鎖；能力夠了自動恢復。
- 穿裝備時，穿上後會是失效狀態的不能穿（原因代碼不變）；穿脫導致別件失效是允許的。
- API：角色與背包回應標出每件裝備是否有效、帶目前職業的補正；職業清單與建角用的職業資料帶每個職業的補正。
- 遊戲前端背包能力面板的預覽、各處「需求是否足夠」的判斷改用同一套算法。
- 後台職業表單可以編輯補正；平衡報告的參考角色套用職業補正。
- 身上的武器失效時，它的附帶技能在戰鬥中不可用。
- **BREAKING** 護甲可以是負的：負護甲會讓受到的傷害增加（跟減傷對稱的公式，上限 +90%）；職業補正與技能、增益的百分比對負護甲照方向算（+10% 讓 −250 變 −225）；技能扣固定值可以把護甲扣到負的。
- **BREAKING** 穿甲從百分比改成直接減掉對方的護甲值，可以減到負的。目前內容檔沒有任何裝備、怪物、技能填穿甲，不用換算。
- 畫面（稿 v126，使用者 2026-12-08 確認）：職業詳情的成長與補正搬到手帳的表格卡，手帳往上捲到封蠟就停、之後只捲內容；建角介紹冊列出補正；背包人偶上失效的裝備蓋紅、詳情蓋「失效」章並劃掉數值；卸下、換裝、轉職會讓裝備失效時，先跳共用的確認彈窗；鐵舖精鍊與鑲嵌帳簿改成「裝備中」「背包」兩段、拿掉「裝」章，失效的那件整格蓋紅。
- 沒有推翻裁定彙整裡的條目；延後清單 docs/superpowers/specs/2026-10-23-deferred-backlog.md 裡「職業能力補正與需求不足的裝備」這一條由這個變更完成，做完刪掉。

## Non-Goals (optional)

（見 design.md）

## Capabilities

### New Capabilities

- `job-bonuses`: 職業補正的內容格式與檢查、補正怎麼套到能力／戰鬥值／護甲、裝備需求的比法、裝備失效與連鎖、相關 API 欄位

### Modified Capabilities

- `combat-formulas`: 護甲減傷加上負護甲增傷、穿甲改成減固定值、技能可以把護甲扣到負的、怪物穿甲的範圍
- `character-stats`: 戰鬥數值的算法加入職業補正，只算有效的裝備
- `bag-screen`: 能力面板的預覽與「裝備」鈕的可用判斷跟著新算法；失效裝備的標示；卸下與裝備前的確認
- `action-feedback`: 新增共用的「裝備會失效」確認彈窗
- `character-screen`: 職業詳情的成長與補正表格、捲動停在封蠟、轉職前的確認
- `title-and-character-creation`: 職業介紹冊列出補正
- `forge-screen`: 裝備頁分「裝備中」「背包」兩段、失效的裝備蓋紅
- `balance-report`: 參考角色套用職業補正
- `admin-console`: 職業表單可以編輯補正

## Impact

- Domain：`backend/EndlessBattle.Domain/Content/JobDefinition.cs`、`Characters/`（DerivedStats、CombatBridge）、`Equipment/`（EquipmentRules、EquipmentBonus）、`Battle/`（BattleRatings）
- Application：`Inventory/InventoryService.cs`、`Honour/HonourService.cs`、`Jobs/`、`Balance/BalanceReportService.cs`、`Admin/Content/` 的職業紀錄，以及所有組出角色戰鬥數值的服務（冒險、傭兵、住宿）
- Infrastructure：內容載入（職業補正的讀取與檢查）
- Api：`Endpoints/Contracts.cs` 與角色、背包、職業、公開設定的回應；`backend/openapi/*.json`（建置產生）
- Tests：以上各層的測試、`backend/EndlessBattle.Tests/TestContent/jobs.json`
- content：`backend/content/jobs.json`
- frontend：`src/game/`（bagStats、inventory、shop、honour、character 等）、`src/api/`（schema.ts 為產生檔）；`src/ui/`（character、bag、forge、title 的畫面與共用彈窗）
- admin：`admin/src/content/jobs/`、`admin/src/api/schema.ts`（產生檔）
- tools/content-sheet：職業工作表多一張補正子表（巢狀清單照現有規則拆表），要確認匯出再匯入後內容不變
- db 不動
