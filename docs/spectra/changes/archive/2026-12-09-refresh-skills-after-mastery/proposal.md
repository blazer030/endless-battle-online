## Problem

使用者 2026-12-09 回報：「我發現如果我在冒險頁面升級後拿到奧義，不過技能欄不會馬上出現，不能直接裝，要離開再回來才行」。

在冒險畫面掛著時升級、把現職練滿並取得奧義，戰報寫了「習得奧義」，但點技能印章打開技能欄位選單，候選清單裡沒有這個奧義；回城鎮再進冒險才出現。

## Root Cause

`frontend/src/ui/adventure/AdventureScreen.tsx` 的技能總覽只在畫面掛載時用 `api.getSkills()` 讀一次（註解「技能總覽：打開時讀一次」），結果放在 React state，之後沒有任何事件會重讀。冒險中取得奧義改變了伺服器的技能總覽，畫面手上的那份就過期了。

進場時也有同樣的洞：掛載時的 `getSkills` 與第一次結算是同時送出的，技能總覽若先回來，結算那段練滿取得的奧義也不在清單裡。

## Proposed Solution

冒險畫面在「得到奧義」之後重新讀技能總覽（Claude 定的行為，使用者可改）：

- 播放到帶 `masterySkillName` 的升級組那一刻重讀。
- 這個畫面收到的離線結算（這次進場的結算，以及背包留存、進場時顯示的那份）的升級回報帶 `masterySkillName` 時重讀。
- 重讀成功就換掉手上的技能總覽；技能欄位選單正開著時，候選清單跟著更新。
- 重讀失敗就維持原本的清單、不顯示錯誤，跟現有「讀不到時印章空白」同一個做法；下一次得到奧義或重新進冒險時會再讀。

範圍只有冒險畫面（已讀 `frontend/src/ui/GameScreen.tsx` 確認）：城鎮上一次只掛一個設施畫面，背包用膠囊、任務板完成任務造成升級之後，要再進冒險或角色頁才看得到技能，那時畫面重新掛載、會重讀。角色頁學技能後本來就會重讀。

## Non-Goals (optional)

- 冒險畫面改成定期重讀技能總覽，或每次升級都重讀：只有取得奧義會讓清單改變，其餘升級重讀是白讀。
- 冒險中其他讓已學技能改變的途徑：學技能在角色頁、任務獎勵的技能在任務板，都不是冒險畫面掛載期間會發生的事。
- 取得奧義時自動裝進空的技能欄位。
- 後端與 API：`GET /api/skills` 在練滿後已經回傳奧義，不用改。

## Success Criteria

- 在冒險畫面升級把現職練滿後，不離開畫面，點被動（或主動）技能印章打開技能欄位選單，該職業那一組的最後一個就是新奧義，可以直接裝上。
- 進冒險時的離開期間結算裡練滿，關掉結算與升級彈窗後打開選單，同樣看得到奧義。
- 重讀失敗時畫面沒有錯誤訊息，原本的印章與候選清單不變。
- `./scripts/check.sh` exit code 0。

## Impact

- Affected specs: `adventure-screen`（修改「Mastery skills in the skill slot sheet and the skill rail」）
- Affected code:
  - Modified: frontend/src/ui/adventure/AdventureScreen.tsx、frontend/src/ui/adventure/AdventureScreen.test.tsx（或同目錄既有的畫面測試檔）、frontend/src/game/battlePlayback.ts 或 frontend/src/game/skills.ts（放「這批項目有沒有取得奧義」的判斷）與其測試
  - New: 無
  - Removed: 無
