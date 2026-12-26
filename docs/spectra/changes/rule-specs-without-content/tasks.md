這個變更只動規格與測試註解，沒有行為變動，不寫新測試、不改斷言。

## 1. 註解不再指向被移除或改名的條文

- [ ] 1.1 測試註解裡引用到這次被移除的 7 條規則、被刪掉的情境、或改名的情境標題的地方，改成指向仍存在的規則條文，或直接寫出測的行為；`equipment-drops` 這個規格名稱不再出現在註解。已知的五個檔：`SkillActivationRateTests.cs`（Existing skills carry a provisional role and cooldown）、`EquipmentDropTests.cs`（equipment-drops）、`AdminSkillTests.cs`（The released content is read once the records know the parts）、`JsonGameContentTests.cs`（No monster drops a removed book）、`ConsumableUseTests.cs`（Drinking 生命之水，新標題是 Drinking a maximum HP potion）。其餘用這個變更 `specs/` 下各差異檔的 REMOVED 標題，以及主規格與差異檔對照後消失的情境標題，在 `backend/EndlessBattle.Tests`、`frontend/src`、`admin/src`、`tools/*/src` 全部搜一遍。完成的判準：搜尋那些標題與 `equipment-drops` 都沒有結果；這個 commit 只有註解變動（結構性）。若有測試的斷言其實在釘正式內容或只為被刪的情境存在，不要自己刪，列出來回報。
- [ ] 1.2 逐條確認差異檔裡「改成自帶前提」的情境（content-draft 各職業技能的讀寫、試算表匯出匯入、job-change、public-game-data、job-proficiency-levels、character-stats 的藥水、skill-learning 的例子）目前都有用假資料的測試對應；找不到對應測試的情境列出來回報，不補寫。完成的判準：回報裡有一張「情境 → 測試」的對照，缺的另外列。 [after: 1.1]

## 2. 收尾

- [ ] 2.1 `./scripts/check.sh` exit code 0 [after: 1.2]
