## Context

冒險舞台（`frontend/src/ui/adventure/AdventureStage.tsx`）是 React DOM：戰鬥圖、跳字、名牌都是 DOM 元素，姿勢由 `src/game` 的純函式依時間算出，用 `useEachFrame` 逐格更新。舞台上沒有 Pixi，也沒有 canvas。

事件現況（已讀程式確認）：

- 技能事件（`SkillEvent`）已帶 `skillId`、`role`、`caster`、`opponent`、`heal`、`lasting`、`triggered`。
- 攻擊事件（`AttackEvent`）不帶技能：攻擊技能施放後接著的每一下、普通攻擊、延後落下的一下、追加的一下都長得一樣，前端分不出是哪一招打的。`WogBattle` 記攻擊事件的地方（`SettleHit`）拿得到這次行動施放的技能。
- 遇敵事件（`EncounterEvent`）帶 `monsterId`、`petMonsterId`，不帶屬性。
- 出手在事件後 225 毫秒命中；一個動作 0.5 秒。
- 補寵物的回復是 `caster` `Pet`、`triggered` 的技能事件（規格「The stage and the log show a pet restored or returned by a skill」）。

使用者要的是第一版：先照分配表做出來看整體，之後會調。

## Design Source

- 來源：EBO-design 的筆記與板子，「EBO 設計」畫布試做頁「技能特效：分配表」（版本 1798305418-92d5）。
- 快取：`.spectra/design-cache/battle-skill-effects/`
  - `design-skill-effects-2026-12-27.md`：逐招對照表（攻擊 71、普攻 14、輔助 51）、新零件、出手點。
  - `table.json`：同一份表的 JSON（由 `table.py` 轉出）：`W` 攻擊技能、`N` 普攻、`SUP` 輔助、`CAST` 出手點（格內像素，不要用；用筆記裡的舞台像素）。鍵是技能編號的數字部分，遊戲裡的 id 是 `skill-<數字>`。
  - `board.html`：畫法參考（Canvas 2D）。`phys`、`magic`、`shape`、`impact`、`sup`、`support` 幾個函式是各零件的畫法；`Gr` 是包裝。
  - `SkillFx.dc.html`：畫布上的板子。
- 數值（抄自板子與筆記）：
  - 大小：S 0.8、M 1、L 1.4。
  - 物理顏色：白 `#ffffff`、橘 `#ffa24a`、金 `#ffe08a`，描邊 `#6b4a1a`；用元素色時取該元素的 glow，描邊取 deep。
  - 元素色（core／glow／deep）：arcane `#ffffff`／`#8fd0ff`／`#1f5fb8`；poison `#f4ffd8`／`#a6e05a`／`#3f7a14`；ice `#ffffff`／`#c4f0ff`／`#2a86b8`；star `#fffbe6`／`#ffd85a`／`#b86a10`；fire `#fff3d0`／`#ffa040`／`#b8300e`；thunder `#ffffff`／`#fff07a`／`#a07a00`；holy `#ffffff`／`#ffe49a`／`#8a6414`；dark `#f0e0ff`／`#b48cff`／`#4a1f8a`；life `#f6ffe8`／`#8be36a`／`#2c7a1e`；fury `#fff0d8`／`#ff8a4a`／`#8c2410`；smoke `#ffffff`／`#d9d5cc`／`#6b655c`。
  - 法術命中範圍約 32px × 大小，0.32 秒收掉，沒有煙；法術命中時怪物的白閃是物理的 0.4 倍。
  - 施放技能：腳下兩圈光環、12 顆光點往上飄，顏色照元素；背景壓暗 0.28。
  - 主角出手點（相對腳底、舞台像素，男／女）：sorcerer (58,−103)／(66,−107)；archmage (69,−120)／(70,−125)；priest (62,−120)／(61,−123)；hexer (46,−99)／(46,−98)；bard (41,−79)／(48,−70)；minstrel (44,−67)／(36,−68)；spellblade (68,−77)／(70,−86)；其他 (50,−82)。目測，誤差約 ±3。
  - 怪物與寵物出手點：往對手方向 34，高度 −min(80, 依圖高的概估) 再扣離地高度。板子用施法格的格內高度 ×0.42 換算；遊戲裡改用戰鬥圖清單已有的高度資料算出相近的值即可，沒有逐隻量。
  - 板子的播放時間（輔助 0.95 秒、命中時刻每招不同）只是示意，遊戲照下面的決策。
- 板子沒有的：寵物、禁區怪物的圖（板子用通用怪代替）。

## Goals / Non-Goals

**Goals**

- 舞台上每一下、每一招看得出差別，照分配表。
- 分配集中在一份表，改一招的外觀只動那一份。
- 選哪個外觀、位置、時間是純資料，可測；畫法不寫測試，用逐格截圖確認。

**Non-Goals**

- 見 proposal 的 Non-Goals。
- 不追求跟板子逐像素相同：板子是 Canvas 2D 示意，遊戲的時間軸不同。

範圍：

- 在內：後端兩個事件欄位與 OpenAPI；前端事件型別與轉換、Storybook 的技能特效展示頁、外觀表、選擇與時間的模型、特效層與各零件的畫法、舞台掛上特效層、壓暗與震動、色碼變數與時間常數。
- 不在內：戰鬥規則與數值、內容檔、admin、`tools`、戰鬥圖清單、其他頁面、姿勢與跳字與技能名的現有規則。

## Decisions

### 特效畫在一層 Canvas 2D，不用 Pixi

舞台是 DOM，全站同時只能有一個 Pixi `Application`。在舞台加 Pixi 要多管一個 Application 的建立與銷毀，也要把板子的畫法從 Canvas 2D 改寫成 Pixi。板子本來就是 Canvas 2D 畫的，使用者看過的就是這個樣子，直接沿用畫法最不會走樣。

做法：舞台裡一個 `<canvas>`，蓋在戰鬥圖上、跳字與名牌下，`pointer-events: none`；大小等於舞台，後備解析度乘上 `devicePixelRatio` 與舞台縮放倍率（上限 3，避免大螢幕過大）。用現有的 `useEachFrame` 每格清掉重畫；沒有特效在播時不畫、畫布是空的。

替代方案：加 Pixi 層（要改寫畫法、多一個 Application 的生命週期）；用 DOM／CSS 做（零件太多、柔光與粒子難做）。

### 外觀表放前端一份資料檔，不進內容檔

`frontend/src/game/skillEffectTable.ts`：四個對照——技能 id → 物理外觀／法術外觀；技能 id → 輔助外觀（一到兩個，可標「畫在寵物身上」）；職業 id → 法術普攻外觀與出手點（男／女）；屬性 → 法術普攻外觀。加上兩個後備外觀與輔助的後備。型別把每個零件限定成列舉，寫錯編譯就不過。

理由：使用者要先看第一版再調，表會常改；放內容檔要動載入器、admin 表單、試算表與 API，這一版不值得。外觀是呈現、不是規則，跟動畫時間一樣放前端。之後要讓 admin 改再另開變更。

呼喚（`skill-782`）的兩個外觀都標「畫在寵物身上」。

替代方案：`skills.json` 加 `visual` 欄位（之前筆記的構想；成本如上）。

### 攻擊事件帶技能編號

`AttackEvent` 加 `SkillId`（可為 null）：這次行動施放的攻擊技能的 id，或產生這一下的技能（延後落下、追加的一下）；普通攻擊與暈眩是 null。輔助技能施放後接著的普通攻擊是 null。API 欄位 `skillId`。

前端不從「前一個技能事件」猜，因為延後的一下、追加的一下、寵物與主角交錯時會猜錯。

### 遇敵事件帶怪物與寵物的屬性

`EncounterEvent` 加 `MonsterElement`、`PetElement`（沒帶寵物時 null），API 欄位 `monsterElement`、`petElement`，整數，跟遊戲 API 現有的屬性表示法相同。前端不另外存「怪物 id → 屬性」的表。

### 出手點放在外觀表，不改戰鬥圖清單

戰鬥圖清單只能由 `tools/assets` 更新，而且每次改都要上傳確認。出手點只有七個職業有量（男女各一），放外觀表就好；怪物與寵物用概估的算式。之後要逐隻量再考慮進清單。

### 沒在表裡的技能用後備外觀

之後新增的技能不會壞：攻擊的物理面用「斜劈・碎屑・白・中」、法術面用「射過去・奧術・光球・爆開・小」；輔助用「強化・奧術・光球」畫在施放者身上；腳下光環用奧術色。表裡有技能但沒有這一面的外觀時（例如物理技能這一下打出法術面），那一面也用後備。

### 外觀依這一下的兩面決定，物理先畫、法術疊上

一下有物理份就播物理外觀、有法術份就播法術外觀，兩面都有就兩個都播（跟「Which frames a strike plays」看的是同一個 `kind`）。普通攻擊只有法術面有各職業、各屬性的外觀；物理普攻不分主角、怪物、寵物都用後備物理外觀。這是主 session 的決定：設計筆記對怪物的物理普攻只寫「照現有的撲擊」，沒有說要不要刀光；先一致處理，使用者看第一版時可以改。

### 時間照現有動作，不照板子

- 攻擊：事件時開始，法術的送法在 0～225 毫秒飛到目標，命中從 225 毫秒起、320 毫秒收掉；物理的刀光與命中從 225 毫秒起。
- 輔助：從技能事件起一個動作（0.5 秒），可以淡出到下一個動作。
- 光環與壓暗：技能事件起一個動作；攻擊技能的壓暗撐到帶它 id 的那些下的外觀播完。
- 沒打中：那一面的外觀照播、沒有命中。
- 「從天而降」只剩約 165 毫秒，會很快；沒有試過，列在風險。

### 效果畫在實際被作用的一方

- 削弱畫在對手身上，對手不播受擊。
- 回復畫在事件回報有回復的那一方：施放者（施放事件 `heal` 大於 0），或寵物（同一招、`caster` `Pet`、`triggered`、`heal` 大於 0 的事件）。沒有人回復就不畫。
- 標「畫在寵物身上」的外觀，寵物不在場時不畫。
- 觸發與持續的技能事件不播外觀（上面寵物的回復除外）；追加的一下是攻擊事件，照攻擊播。
- 寵物施放與出手用同一份表，不鏡射（寵物跟主角同向），沒有光環與壓暗（寵物的技能本來就不顯示名字）。

### 顏色放 theme.css、時間放 timings.ts

元素色與物理色宣告成 `theme.css` 的變數（`--effect-<元素>-core`、`-glow`、`-deep`，`--effect-trail-white`、`-amber`、`-gold`、`-edge`），特效層掛載時讀一次；畫法裡不寫死色碼。命中後的時長、輔助時長、壓暗量、震動時長放 `timings.ts`。

### Storybook 展示全部技能的特效，用遊戲同一份程式

使用者 2026-12-27：「可以的話可以在 storybook 那邊做看全部技能的展示」。互動參考 `.spectra/design-cache/battle-skill-effects/SkillFx.dc.html`。

- 一個故事、一個舞台加一份清單（不是每招一個舞台）。舞台用遊戲的特效層（`EffectLayer`）、`skillEffects.ts` 的選擇與時間、`skillEffectTable.ts` 的表，不另寫畫法；改了零件或分配，展示頁跟著變。
- 清單分五類：職業、武器、怪物、普攻、輔助。點一招重播；可切正常速度與慢動作；怪物施放的從右往左。
- 舞台上的人物用通用戰鬥圖（主角一張、怪物一張），不讀內容圖；施放者是主角時用表裡第一個有出手點的職業即可，另給一個切換職業與性別的選項看出手點。
- 清單由表列出，表裡新增的技能自動出現。另外把正式內容裡「主動、有人在用、但表裡沒有」的技能列在最後一類「未分配（後備外觀）」，方便發現漏配。
- 技能名稱、分類與「誰在用」讀正式內容 `backend/content/`，只在故事檔裡讀；怎麼讀由 EBO-dev 定（建置時匯入 JSON 即可）。遊戲本體與測試都不讀。讀不到（Storybook 的檔案範圍限制）就停下來問。
- `frontend/.storybook/main.ts` 的故事搜尋範圍從 `src/ui/kit` 放寬到含這個故事檔；現有元件故事不變。
- 展示頁只在本機，不進 Docker 映像與 `check.sh`；`pnpm build-storybook` 要能建成功。

## Implementation Contract

**後端**

- `AttackEvent.SkillId`（`string?`）、`EncounterEvent.MonsterElement`（`int`）、`EncounterEvent.PetElement`（`int?`）；API 回應同名小駝峰。`AttackEvent` 的 `Equals`／`GetHashCode` 要把 `SkillId` 算進去。
- 不改事件的數量、順序、時間與其他欄位；離線結算、戰鬥歷程等用到事件的地方行為不變。
- 重新產生 `backend/openapi/EndlessBattle.Api.json` 與 `frontend/src/api/schema.ts`。

**前端資料**

- `frontend/src/game/skillEffectTable.ts`：表與型別。
- `frontend/src/game/skillEffects.ts`：純函式。
  - 攻擊事件＋攻方資訊（主角的 `jobId` 與性別、怪物與寵物的屬性）→ 要播的外觀清單（物理在前）。
  - 一次施放裡第幾下 → 輪到哪個刀光。
  - 技能事件（與之後寵物的回復事件）→ 輔助外觀與畫在誰身上。
  - 光環與壓暗的起訖。
  - 每個外觀的起點、終點（舞台座標，含鏡射）與各階段的時間。
- `stageModel.ts` 的舞台提示（cue）帶上述資料，舞台不自己查表。

**畫面**

- `frontend/src/render/skillEffects/`：各零件的畫法，吃 `CanvasRenderingContext2D`、外觀、進度（0～1）與座標；照 `board.html`。
- `frontend/src/ui/adventure/EffectLayer.tsx`：canvas 與逐格重畫。
- `AdventureStage.tsx`：掛上特效層；壓暗是背景上的一層；`heavy` 命中的震動加在舞台上（`prefers-reduced-motion` 時不震）。

**停下來問主 session 的情況**

- 板子與筆記都沒有的畫法或數值。
- 手機上掉格明顯（見風險）。
- `WogBattle` 裡有哪一種「技能產生的一下」拿不到技能 id。
- 需要動戰鬥圖清單、內容檔或其他頁面才做得出來。

## Risks / Trade-offs

- [效能] Canvas 2D 的柔光（疊加與模糊）在手機上可能掉格。→ 任務裡用開發工具的 CPU 降速量一次連續施放時的格率並回報；掉格明顯就停下來談（降低後備解析度或簡化柔光）。
- [速度感沒驗過] 使用者只看過定格；「從天而降」在 225 毫秒內會很快。→ 這是第一版，做完給使用者看整體再調；時間集中在 `timings.ts`。
- [出手點是目測與概估] 主角 ±3 像素，怪物與寵物沒有逐隻量。→ 截圖時挑幾隻體型差很多的怪看起點合不合理，明顯不對的回報。
- [表與內容會脫節] 新增技能或改 id 時表不會跟著變。→ 後備外觀保證不壞；表的鍵是技能 id，測試不釘正式內容。
- [禁區怪物沒有圖] 用通用戰鬥圖，出手點照概估。
- [與任務掛牌同時動 `stageModel.ts`、`AdventureStage.tsx`] → 等 `adventure-mission-plaque` 封存後才開始實作。

## Open Questions

- 怪物與寵物的物理普攻要不要刀光（目前：跟主角一樣用後備物理外觀）——使用者看第一版時決定。
- 之後要不要把外觀搬進內容檔讓 admin 改。
