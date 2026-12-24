## 1. 升等回滿

- [ ] 1.1 Domain（規格 `character-stats`「Levelling up grows the stats and the maximums」）：升等後目前的 HP、SP 等於新等級的上限（含裝備與其他對上限的加成），一次升多級只算最後的上限；沒升等時不變。先寫失敗測試（受傷的角色拿到足以升一級的經驗 → HP、SP 等於新上限；經驗不夠升等 → HP 不變），用測試內容、不讀正式內容。規則只寫在 Domain 一處，四個來源共用。
- [ ] 1.2 [after: 1.1] 四個來源各有一條測試證明會回滿：冒險結算（`AdventureSimulator`，升等後下一場遭遇事件的主角 HP 是滿的）、經驗道具（`ConsumableUse`）、任務獎勵（`MissionRewards`）、傭兵代打（`MercenarySimulator`）。若「倒下」是用 HP 以外的狀態記錄、回滿會跟它衝突，先停下回報主 session。
- [ ] 1.3 [after: 1.2] 把寫著舊規則的測試與註解改掉（`LevelUp.cs` 的「不回滿 HP／SP」、斷言升等後 HP 不變的測試）。

## 2. 驗收

- [ ] 2.1 [after: 1.3] `./scripts/check.sh` exit code 0，回報主 session。
- [ ] 2.2 [after: 2.1] 主 session 實機確認：升等後下一場開打時 HP、SP 是滿的。
