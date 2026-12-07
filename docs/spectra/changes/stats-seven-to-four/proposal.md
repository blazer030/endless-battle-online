## Why

現在的七項能力（力量、智力、生命、體質、敏捷、魅力、信仰）讓每個職業練起來都差不多：平衡報告的基準顯示同能力值時各職業的數字幾乎一樣，魅力幾乎沒有作用，防禦與 HP 又能靠一直升級堆上去，換裝備的意義變小。這是「加強職業特色」三段裡的第二段：把能力收成四項、把 HP／SP 與防禦從能力值拆開，讓第三段的新戰鬥公式有乾淨的地基。

## What Changes

- **BREAKING** 能力從七項改成四項：力量、智力、敏捷、精神（代碼 `spirit`）。生命、體質、魅力、信仰移除；原本看魅力的地方（魔法暴擊、寵物、技能）改看精神。
- **BREAKING** 建角拿掉配點：四項都從 10 開始，所選職業的主能力再加 5。這推翻 `character-creation-rules` 規格裡「10 點必須全部分完」的規則（裁定彙整沒有對應條目，原規則只記在該規格）。
- **BREAKING** 最大 HP、SP 不再由能力值算：建角時拿職業的起始值，之後每升一級照當時職業的範圍各擲一次成長。角色要多存 HP、SP 上限。
- **BREAKING** 物防、魔防只來自裝備，不再加體質、信仰。
- 職業內容多三樣：主能力、每級 HP／SP 成長範圍、初階職業的起始 HP／SP；成長只剩四項。數字用使用者 2026-12-07 同意先用的那一份。
- 內容檔轉換（一次性）：道具、魔石、精鍊石、能力藥水上的生命改成等值的 HP 上限（×25）、體質改成物防、信仰改成魔防、魅力改成精神；怪物的魅力改叫精神，體質、信仰拿掉；技能裡以魅力為基準或對象的改成精神，以體質為基準的改成力量。
- 現有角色轉換（migration）：精神沿用原本的魅力；HP、SP 上限照「初階起始值＋目前職業每級成長的中間值 ×（等級 − 1）」重算；已存的精鍊加成與鑲嵌魔石在讀取時照同一套規則換算。
- 遊戲 API、遊戲前端（建角、角色頁、背包、鐵舖、商店、勳章所等顯示能力的地方）、admin 內容編輯、`tools/content-sheet`、平衡報告都跟著改成四項。
- 戰鬥算式本身不動：命中、先攻、暴擊、傷害照現行公式，只是數值來源換了。新公式是第三段。

## Non-Goals (optional)

（見 design.md 的 Goals／Non-Goals。）

## Capabilities

### New Capabilities

- `character-stats`: 四項能力、戰鬥數值怎麼算、HP／SP 上限的來源與成長、舊內容與舊資料的換算

### Modified Capabilities

- `character-creation-rules`: 建角不再配點，起始能力、HP、SP 由職業決定
- `title-and-character-creation`: 建角問答拿掉能力題，登記證顯示職業給的能力與 HP／SP
- `game-api-contract`: 能力欄位改四項，角色多 HP／SP 上限的基礎值，能力代碼與儲存格式的相容規則
- `public-game-data`: 公開職業清單改給四項成長、每級 HP／SP 成長、主能力與起始值
- `character-screen`: 能力頁四項、職業列表標主能力、職業詳情六格成長
- `bag-screen`: 能力面板四項，預覽照新的算法
- `bag-actions`: 精鍊石的範圍清單不再有被移除的能力
- `forge-screen`: 精鍊結果的例子改用還存在的能力
- `honour`: 兌換品的裝備需求改用精神
- `pets`: 寵物發動率改看主人的精神
- `content-draft`: 內容紀錄的能力欄位改四項，職業多主能力與 HP／SP 欄位
- `admin-console`: 職業成長、道具加成與需求的輸入改四項，職業多主能力與 HP／SP 輸入
- `balance-report`: 參考角色的 HP／SP 改照職業成長，能力清單變四項後基準仍可比對
- `critical-hits`: 建角請求不再帶配點
- `job-change`: 職業清單改給主能力、四項與 HP／SP 成長、起始值

## Impact

- Domain：`backend/EndlessBattle.Domain` 的 Characters、Content、Items、Equipment、Progression、Battle、Skills、Pets、Forge、World
- Application：`backend/EndlessBattle.Application` 的 Admin/Content、Balance、Honour、Jobs、Skills
- Infrastructure：`backend/EndlessBattle.Infrastructure` 的 Content（各 Codec、JsonGameContent）、Persistence（CharacterRepository、EnhancementJson、scaffold 產生的 model）
- Api：`backend/EndlessBattle.Api/Endpoints`（Contracts、Character、Inventory、Job、Public、BattleEventResponses、Admin）與 `backend/openapi`
- Tests：`backend/EndlessBattle.Tests`（含 `TestContent/`）
- content：`backend/content` 的 jobs.json、items.json、monsters.json、skills.json
- db：`backend/db/ddl`、`backend/db/dml` 各一支新 migration（改欄位名、加欄位、移除欄位、換算現有角色）
- frontend：`frontend/src/api`、`frontend/src/game`、`frontend/src/ui`（create、character、bag、forge、shop、honour、companions）
- admin：`admin/src`（職業、道具、怪物、技能的表單與報告頁）
- 工具：`tools/content-sheet`
- 不能重存 `backend/balance-baseline/report.json`：它是舊規則的基準，第二、三段都要拿它比
