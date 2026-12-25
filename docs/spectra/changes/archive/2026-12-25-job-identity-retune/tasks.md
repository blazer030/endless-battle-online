## 1. 等級獎勵的格式（結構性，行為與數值不變）

- [x] 1.1 照設計「等級獎勵改成帶 level 的清單，同一級可以有多筆」，Domain 的等級獎勵檢查改成新規則（規格「Jobs define five level bonuses and an optional mastery skill」）：先寫失敗測試 `LevelBonuses_NeedEveryLevelInOrder`（用假資料逐條驗證缺等級、亂序、同級重複目標被拒絕、一級兩筆被接受），再實作；`ReachedLevelBonuses` 改成取 `level` 不超過熟練度等級的每一筆（規格「Reached level bonuses of every job apply permanently」），測試 `ReachedLevelBonuses_TakeEveryEntryUpToTheLevel`。
- [x] 1.2 內容載入、`JobCodec`、後台職業紀錄（規格「Job records carry level bonuses and the mastery skill」）與 `GET /api/jobs`（規格「APIs report level bonuses and mastery skills」）讀寫新格式；backend/content/jobs.json 與 TestContent 的十四個職業改寫成帶 `level` 的格式、數值不變。驗證：既有測試全綠、`dotnet build` 重新產生的 OpenAPI 文件與兩份 `schema.ts` 已更新。以結構性變更單獨 commit（內容值不變）。 [after: 1.1]
- [x] 1.3 後台職業表單的等級獎勵改成可增減的清單（規格「The job form edits level bonuses and the mastery skill」）：先寫失敗測試（加一列 Lv 5 的第二筆並存檔，送出的紀錄有六筆），再實作；tools/content-sheet 的職業表跟著新格式，匯出再匯入結果一致（`pnpm check`）。 [after: 1.2]
- [x] 1.4 前端讀新格式：`src/api/skillData.ts` 轉換、`src/game/jobPages.ts` 照等級分組，角色頁熟練度獎勵仍是五格、一級多筆時逐筆列出（規格「Job detail shows proficiency rewards and the mastery skill」）：先寫 `jobPages` 的失敗測試（一級兩筆 → 該格兩組名稱與值），再實作。 [after: 1.2]

## 2. 規則

- [x] 2.1 照設計「百分比可以寫到一位小數」：先寫失敗測試 `PercentBonus_KeepsOneDecimal`（200 配 1%＋1.5% → 205、100 配 2.5% → 103、130 配 2.5% → 133；`Percent` 1.25 與 `Flat` 1.5 被拒絕），再把補正的值改成十進位小數並實作（規格「Jobs define bonuses」「A percent with one decimal is applied as written」）；API 的 `value` 與能力明細的百分比合計改成數字，後台表單 `Percent` 可輸入一位小數。 [after: 1.2]
- [x] 2.2 前端補正計算（`src/game/jobBonus.ts`）與顯示跟著小數：先寫失敗測試（與 2.1 相同的三組數字得到相同結果；`+1.5%`、`+2%` 的文字），再實作。 [after: 2.1]
- [x] 2.3 照設計「持續傷害是新的補正目標 DamageOverTime」：先寫失敗測試 `DamageOverTimeBonus_AddsToTheBoostPercent`（一跳 100、等級獎勵合計 6% → 106；再加技能 15% → 121；`Flat` 被拒絕；寵物技能的持續傷害不變），再實作（規格「Damage over time bonuses strengthen the character's own damage over time」）；前端與後台的目標名稱加「持續傷害」。 [after: 2.1]
- [x] 2.4 照設計「暴擊傷害可以當等級獎勵」：寫測試 `CriticalDamageLevelBonus_RaisesCriticalDamage`（職業魔法暴擊傷害 150、達到的獎勵 `MagicCriticalDamage` Flat 2 與 4 → 156；`Percent` 被拒絕）；若現有程式已通過就保留測試、不改實作；後台表單的目標選單開放全部 17 個；角色頁暴擊傷害的獎勵寫成帶 `%`。 [after: 1.2]

## 3. 內容

- [x] 3.1 照設計「十四個職業的補正與熟練度獎勵」與「咒術師的魔法暴擊看智力與敏捷」改 backend/content/jobs.json。驗證：內容載入成功；主 session 用腳本逐項比對設計的表。 [after: 2.3, 2.4]
- [x] 3.2 照設計「樂手的祝福之曲提高每回合的回復量」改 `skill-707` 五級的比例（規格「樂手 skills」）；依規格「樂手 skills」情境的新回復量更新對應測試。
- [x] 3.3 照設計「測試不釘正式內容的職業數值」與「規格不再列職業的數值表」：釘住正式內容職業補正、等級獎勵、權重數字的測試改成結構檢查（含規格「job-19 is 咒術師 and requires 術士 and 盜賊」「job-18 is 元素劍士, a second-tier job of 戰士 and 術士」對應的測試）；規則另有假資料測試的不重複。 [after: 3.1]
- [x] 3.4 重算平衡報告基準（backend/balance-baseline/report.json），把與現有基準的差異（各職業勝率、每秒傷害的變化）回報主 session。 [after: 3.1, 3.2]
- [x] 3.5 規格「Jobs define combat weights」拿掉「正式內容的補正不得以戰鬥值為目標、戰鬥值的固定等級獎勵一律 10」之後，刪掉釘住這兩點的測試（`NoJobBonusTargetsARating`、`RatingLevelBonusesAreTen`）；規格「Mastery skills of the tier-one jobs」合奏情境的回復量照新比例更新對應測試。 [after: 3.1, 3.2]

## 4. 驗收

- [x] 4.1 在 390 寬的角色頁實際看元素劍士（四筆補正、Lv 5 一格兩筆）、劍士（小數）、魔導師（暴擊傷害）、咒術師（持續傷害）的職業詳細，截圖回報；放不下或斷行怪異就停下回報，不自行改版面。 [after: 1.4, 2.2, 3.1]
- [x] 4.2 `./scripts/check.sh` exit code 0。 [after: 3.3, 3.4, 4.1]
