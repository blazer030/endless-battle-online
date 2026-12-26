## Summary

移除 18 份整份都在列正式內容的規格（119 條條文），其中 4 條夾著的規則先搬到規則規格。

## Motivation

使用者 2026-12-26 定的原則：測試不釘正式內容，也不釘它的結構；內容該守的結構由解析器保證。同一天接著決定規格也「改成只寫規則」，整份是內容清單的規格「整份移除」。

這 18 份規格的條文寫的是「中央大陸有哪 43 隻怪、Lv 1 數值多少」「騎士教哪三招、各級數值多少」「移除了哪 113 個素材」——內容一調，規格就要跟著改，而且照著內容抄出來的條文驗不出內容對不對。內容的紀錄在 `backend/content`，給人看的整理在「EBO 遊戲機制」成品。

## Proposed Solution

- 18 份規格的 119 條條文全部移除：五個大區的怪物（central-continent、magic-kingdom、wild-frontier、doom-kingdom、restricted-zone）、一階與十份二階職業技能、wog-content-import、unused-materials。封存後這些規格沒有條文，由主 session 刪掉空的規格資料夾。
- 夾在裡面的規則先搬走（文字照搬，只拿掉地區名稱）：
  - 怪物當施放者時的零件用法（原本分散在 wild-frontier、doom-kingdom、restricted-zone 三條）→ `monster-skills` 新增一條「Skill parts act for a monster caster」，12 個情境全帶過去。
  - 已移除物種的寵物仍會列出 → `pets` 新增一條。
- 其餘條文沒有要搬的規則。核對方式：這 18 份規格用到的 158 個零件與欄位名稱（反引號裡的識別字），151 個在其他規格都有出現；剩下 7 個是職業英文名、匯入紀錄用的欄位名，不是規則。「學過的技能轉職後仍可用」「缺圖顯示佔位圖」「二階職業要兩個前置職業」分別已在 skill-learning、content-assets、job-change。
- 程式面只有註解：測試註解裡指向這些規格名稱的地方，改成指向規則規格或拿掉（`backend/EndlessBattle.Tests/Content` 之後整個資料夾會刪，不用改）。

## Non-Goals

- 規則規格裡還留著的正式內容（職業權重表、「不賣寵物蛋」、例子借用的正式編號），以及另外 6 份規格對這 18 份的 8 處引用（equipment-drops、item-use、skill-strikes、battle-turn-flow、region-eggs、bag-capacity），在下一個變更處理。這次封存後那 8 處會暫時指向不存在的規格。
- 不改任何產品行為、內容檔與測試的斷言。
- 不補寫新的規則條文；核對時若發現有規則只寫在被移除的條文裡，停下來回報，補進這個變更。
- unused-materials 的 migration 與 wog-content-import 的匯入紀錄是一次性的歷史，移除後不另外保留；封存的變更裡仍查得到。

## Alternatives Considered

- 留著這些規格、改寫成只描述規則：它們幾乎沒有規則可寫，改完只剩空殼（使用者否決，選整份移除）。

## Impact

- Affected specs: central-continent-monsters、magic-kingdom-monsters、wild-frontier-monsters、doom-kingdom-monsters、restricted-zone-monsters、tier-one-job-skills、tier-two-hexer-skills、tier-two-elemental-swordsman、tier-two-fighter-skills、tier-two-bard-skills、tier-two-priest-skills、tier-two-mage-skills、tier-two-swordsman-skills、tier-two-assassin-skills、tier-two-knight-skills、tier-two-tamer-skills、wog-content-import、unused-materials（全部移除）；monster-skills、pets（各新增一條）
- Affected code:
  - Modified: backend/EndlessBattle.Tests（`Content` 資料夾以外，註解裡指向上述規格名稱的測試檔）、frontend/src（同樣的測試註解）
