## Why

「加強職業特色」的第三段。前兩段已經把平衡報告改成驗證工具、把能力減成力量、智力、敏捷、精神四項，但戰鬥還是原版的算法：物攻≥魔攻就打物理、傷害是「攻²÷防−防」、魔法必中、逃跑固定 10%。在這套算法下職業之間只差在技能，敏捷與精神超過對手兩倍後就沒有用。這一段把戰鬥換成使用者 2026-12-07 定案的新公式，讓「當什麼職業」直接決定怎麼打。

## What Changes

- **職業決定怎麼打**：每個職業多四個設定——傷害權重（四項能力各乘多少）、物理加乘與魔法加乘（兩個獨立的數字；一般相加是 1，但可以像「物理 1、魔法 0.1」每下附帶一點魔法傷害，或偏防守的職業只有 0.9）、穩定度（傷害下限是上限的幾成）。寫在 `backend/content/jobs.json`，後台職業表單可以編輯。
- **一次出手**改成：基礎傷害（能力×權重加總）→ 各自乘上職業的物理加乘與魔法加乘（兩個獨立的數字，不必相加為 1）→ 各自乘上裝備的物理攻擊或魔法攻擊倍率得到上限 → 在下限與上限之間擲 → 暴擊時直接取上限再乘暴擊傷害 → 各自看對手的物理護甲或魔法護甲減傷。物理那一份要擲命中、沒中就是 0；魔法那一份一定命中，但對手的精神可能觸發魔法抵抗、減掉一半。暴擊傷害物理 150%、魔法 130%。
- **減傷**＝護甲÷（護甲＋係數×這一擊的傷害），上限 90%；另外加「穿甲」欄位（角色來自裝備、怪物、技能都能填），這次不放內容。
- **命中**只有物理要判：比命中值與迴避值（都看敏捷），魔法維持必中；**魔法抵抗**是新的：精神越高越容易觸發，觸發時那一份魔法傷害減半（跟異常狀態抵抗分開算）；**暴擊**、**先攻**、**逃跑**、**抵抗異常狀態**都改成依雙方能力比例的新算式。
- **戰鬥值**（2026-12-08 追加）：命中、迴避、物理暴擊、魔法暴擊、物理暴擊抵抗、魔法暴擊抵抗、魔法抵抗、異常狀態抵抗做成角色與怪物身上的八個值——能力×10 再加裝備加成；機率改成比這些值，公式的形狀與現在的結果不變。裝備、魔石、精鍊石、怪物內容都可以直接填這些值（這次正式內容不填）；角色頁與背包面板只顯示值、不顯示百分比。
- **真實傷害**：持續傷害（施毒）與直接扣血（星芒）不看護甲；持續傷害會被精神抵抗減少。
- **BREAKING** 冒險設定的「攻擊方式」拿掉（`PUT /api/characters/me/settings` 不再收 `attack`，錯誤代碼 `invalidAttack` 移除）。推翻裁定彙整「Task 3：冒險設定與逃跑」裡「未定義的攻擊方式回 400 `invalidAttack`」與逃跑率固定 10% 的照搬；推翻計畫 6 的「依 WOG 傷害公式 `A·(A/D)−D` 校準」。
- **內容檔改用完整名稱**：`backend/content/*.json` 的縮寫鍵（`at`、`mdf`、`str`、`hp`、`topr`…）與縮寫的列舉值改成跟後台紀錄、遊戲 API 同一套字；數值與行為不變，最先做。舊名稱不相容，載入時直接失敗。
- **BREAKING** 名稱：裝備、魔石、精鍊石上的屬性叫物理攻擊、魔法攻擊、物理護甲、魔法護甲；角色的戰鬥數值叫物理傷害、魔法傷害、物理護甲、魔法護甲、命中、迴避（只有物理用得到，所以不加「物理」）。遊戲 API 與後台 API 的欄位跟著改名（`attack`→`physicalAttack`、`defense`→`physicalArmor`、`magicDefense`→`magicArmor`；角色 `stats` 改成八項加 HP、SP 上限）。
- **BREAKING** 戰鬥事件：一次攻擊改成帶一到兩份傷害（物理、魔法各自的命中、暴擊、傷害），持續傷害與直接扣血標成真實傷害。
- **技能**：76 招的資料不重寫，只把效果對應到新數值（對應表在 design.md）；「假死」看智力加減暈眩機率的特例拿掉，異常狀態一律用精神抵抗。
- **怪物**：461 隻用同一套公式，現有數值機械式對應（物攻、魔攻當傷害上限，物防、魔防當護甲，命中與迴避由敏捷換算，穩定度 70%），資料上多了可以直接填的欄位。這一段不重調怪物強度。
- **寵物、傭兵**：寵物的一擊改用新的暴擊與減傷；傭兵沿用同一場戰鬥規則，不另外處理。
- **平衡報告**：用新公式跑，舊公式存下的基準檔保留，報告頁可以直接比「舊公式 → 新公式」。
- **畫面**：角色頁戰鬥數值（先做六格，戰鬥值追加後改成 12 個數字，版面等 EBO-design 的新稿）、背包能力面板、道具屬性全名、商店的孔畫在道具圖上、冒險頁三色傷害數字（物理紅、魔法藍、真實白；暴擊有爆炸感、魔法抵抗變小變灰並有光點散開、物理沒中顯示 MISS，都不加字）、冒險設定拿掉攻擊方式。稿是新比例成品 v101～v109（各處版本見 design.md 的 Design Source）。

## Non-Goals (optional)

- 不重調怪物強度、不調裝備數值。這一段做完後怪物與玩家的強弱還沒對齊，**不能部署到 NAS**，要等之後的怪物重調變更。
- 職業的能力補正、命中與迴避補正、熟練度 Lv 1～5、奧義、轉職回 1 等與保留：屬於之後的職業系統變更。「熟練度提高穩定度」也不做。
- 裝備直接加暴擊率（百分點）、暴擊傷害：不做。裝備加「戰鬥值」與「穿甲」的欄位照使用者要求先做好，但這次不放內容（等裝備平衡）。
- 職業補正與熟練度被動加在戰鬥值上、「穿透」類數值、在冒險地點顯示對當地怪物的實際機率：之後的變更。
- 戰力數值、經驗改看戰力、地圖推薦、拔技能點、技能書。
- 平衡報告的自動檢查界線仍不定數字。
- 不刪資料表欄位：冒險設定的攻擊方式欄位留在資料表裡不再讀寫，之後要刪再另外問。

## Capabilities

### New Capabilities

- `combat-formulas`: 一場戰鬥裡的數值規則——職業的傷害設定、一次出手的傷害、減傷與穿甲、命中、暴擊、先攻、逃跑、抵抗異常狀態、真實傷害、怪物與寵物怎麼套用、技能效果怎麼對應到新數值，以及戰鬥事件與 API 帶出的資料。

### Modified Capabilities

- `character-stats`: 角色的戰鬥數值從物攻、魔攻、物防、魔防改成物理／魔法的傷害、護甲、命中、迴避；職業定義多了傷害權重、物理加乘、魔法加乘、穩定度。
- `skill-effects`: 暈眩機率依能力比較增減的特例移除；暈眩、封技的機率與持續傷害會被精神抵抗；能力增減的種類改名並對應到新數值。
- `adventure-screen`: 冒險設定拿掉攻擊方式；傷害數字分物理、魔法、真實三色，一次出手每份一個數字，暴擊、魔法抵抗、MISS 各有表現。
- `balance-report`: 報告用新公式計算，基準檔保留舊公式的結果供對照；參考角色的數值照新規則。
- `content-draft`: 職業紀錄多了傷害權重、物理加乘、魔法加乘、穩定度；怪物紀錄多了可選的命中、迴避、穩定度、穿甲；道具紀錄的攻防欄位改名並多了穿甲。
- `admin-console`: 職業表單可以編輯傷害權重、物理加乘、魔法加乘、穩定度。
- `game-api-contract`: 道具加成與角色戰鬥數值的欄位名稱更新。
- `character-screen`: 戰鬥數值改成六格（物理傷害、魔法傷害、命中、物理護甲、魔法護甲、迴避）。
- `bag-screen`: 能力面板改成能力＋物理／魔法對照表＋命中迴避；道具屬性、排序、效果文字用全名；鑲嵌列改兩行。
- `shop-screen`: 菜單與購買卡的屬性用全名，孔數改畫在道具圖上，效果最多兩行。
- `forge-screen`、`inn-screen`、`honour-screen`、`town-screen`、`skill-learning`、`title-and-character-creation`: 文字裡的物攻、魔攻、物防、魔防換成全名。

## Impact

- Domain：`backend/EndlessBattle.Domain/Battle/`（WogBattle、RoundResolver、WogDamage、BattleModifiers、SkillCaster、EscapeRules、CombatantState、BattleEvents）、`Characters/`（DerivedStats、CombatBridge、AdventureSettings）、`Content/`（JobDefinition、MonsterDefinition）、`Pets/PetBattle.cs`、`Skills/SkillParts.cs`、`Equipment/`、`World/MonsterFormula.cs`。
- Application：`backend/EndlessBattle.Application/Balance/`、`Admin/Content/ContentRecords.cs`、冒險設定與角色的用例。
- Infrastructure：`backend/EndlessBattle.Infrastructure/Content/`（內容載入與驗證）、`Persistence/`（冒險設定的攻擊方式不再讀寫、`EnhancementJson`）、`Balance/`。
- Api：角色、背包、商店、鐵舖、冒險、設定、公開職業資料的回應型別；`Endpoints/Admin/`；`backend/openapi/` 兩份文件。
- Tests：`backend/EndlessBattle.Tests/Domain/Battle/`、`Domain/Skills/`、`Content/BalanceTests.cs`、Api 與 Application 的對應測試。
- content：`backend/content/*.json` 的縮寫鍵與列舉值全部改成完整名稱（數值不變）；`jobs.json`（12 個職業加傷害設定）、`skills.json`（能力種類改名、假死拿掉特例）；`monsters.json` 與 `items.json` 不改數值；`EndlessBattle.Tests/TestContent/` 同步。`tools/content-sheet` 的欄名跟著改。
- db：不新增 migration。
- frontend：`frontend/src/api/`（schema 重新產生、轉換層）、`src/game/`（戰鬥事件、設定、角色數值）、`src/ui/` 的角色頁、背包、商店、鐵舖、冒險頁；`src/ui/theme.css` 可能新增傷害數字的顏色變數。
- admin：`admin/src/content/jobs/`、`monsters/`、`items/`、`skills/` 的表單與 `admin/src/api/schema.ts`。
- tools：`tools/content-sheet` 的欄位由內容檔推導，測試裡寫死的舊鍵要更新，匯出匯入來回要驗證。
