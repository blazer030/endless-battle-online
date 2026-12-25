## 1. 後端：數值列

- [x] 1.1 結構性變更（行為不變，獨立 commit）：把「一級的效果清單」從 `SkillSummary` 的效果文字裡抽出來，讓 `Of` 與 `RowsOf` 共用（design「摘要文字不變」）。驗證：改動前後 EndlessBattle.Tests 全部通過，`SkillSummary` 的現有測試不改斷言。
- [x] 1.2 [after: 1.1] `RowsOf` 每個效果一筆 `Effect` 列、整招時機獨立成 `Timing` 列、效果文字不帶時機（規格 skill-learning「Skill level detail rows」；design「數值列裡效果逐條、時機獨立，不另開欄位」）。先寫失敗測試，一條一個行為，用測試自己的假技能：`RowsOf_EachEffectIsItsOwnRow`、`RowsOf_StrikeAndOnHitEffectAreTwoRows`、`RowsOf_TimingIsItsOwnRow`（同時斷言 `Of` 仍以「魔法命中後 」開頭）、`RowsOf_CommaInsideOneEffectStaysInItsRow`（下一擊傷害 +20%、必定暴擊）。
- [x] 1.3 [after: 1.2] 後台技能預覽的文字不變（design「後台技能預覽的文字不變」）：`SkillPreview` 把多筆 `Effect` 與 `Timing` 接回原本的一段文字。先寫失敗測試 `SkillPreview_EffectTextIsUnchangedWithSeveralEffects`（兩個效果＋魔法命中後的假技能，預覽文字等於改動前的寫法）。
- [x] 1.4 [after: 1.2] API 層：`GET /api/skills` 與 `GET /api/jobs` 的數值列照新組成（規格 job-change「Job list carries each job's skills」：每級的列與技能總覽同一份）。先寫用 Testcontainers 的失敗測試（EndlessBattle.Tests/Api，用 TestContent 的技能）：一招有兩個效果的技能回兩筆 `Effect`；回應裡 `summary` 與改動前相同。`dotnet build` 後 OpenAPI 的 `SkillDetailKind` 有 `Timing`。

## 2. 前端：資料與比對

- [x] 2.1 [after: 1.4] `pnpm generate:api`（frontend；admin 的列舉有變就一起產生）；轉換層接受 `Timing` 種類。先寫 `skillData` 轉換的失敗測試。
- [x] 2.2 [after: 2.1] `frontend/src/game/skillInformation.ts`（純 TS）：由一級的數值列建出區塊——第一行各項（`Timing`→發動、`Trigger` 是「機率 N%」→機率 N%、「常駐」→不列、其他→發動＋全文、消耗、冷卻）與效果各行，`Role` 不進區塊（規格 character-screen「Skill information block」前三個情境）。每個情境先寫一條失敗測試。
- [x] 2.3 [after: 2.2] 與前一級比較（規格「Comparing two levels」的例表五列，每列一條失敗測試；design「新舊比對在前端做，規則寫在 `src/game`」）：數字變了寫「舊 → 新」、整條新增標「新」、前一級有而這一級沒有的劃掉並排在第一條新增之前（沒有新增就排最後）、句尾多出文字或中間插入一個括號時只標多出來的部分。參考 `.design-work/work/skillinfo/info.js` 的 `skInfo`，行為以規格為準。
- [x] 2.4 [after: 2.3] 只標新增的模式（規格「Marking only what a level adds」）與「哪些等級要在等級條上標出來」（比較結果有新增、多出文字或劃掉的等級；Lv 1 不標）。各先寫一條失敗測試；後者用 5 級假技能（只有 Lv 5 多一條）斷言結果是 [5]。
- [x] 2.5 [after: 2.2] 標籤文字：主動技能依 `Role` 列寫「主動・攻擊」或「主動・輔助」，被動寫「被動」（規格 character-screen「The tag carries the role」）。先寫失敗測試。

## 3. 前端：畫面

- [x] 3.1 [after: 2.4] `SkillInformation` 元件：畫第一行與效果各行，舊值、新值、「新」、劃掉各有可辨識的標記（測試用文字與 `del`／`ins` 之類的語意元素或 aria 判斷，不靠顏色）。先寫元件的失敗測試（重斬 Lv 3→4、鐵壁 Lv 4→5、流星拳 Lv 4→5 三種）。尺寸照 design 的 Design Source 表，不寫測試。
- [x] 3.2 [after: 3.1, 2.5] 角色頁技能卡（規格 character-screen「Skill cards」新增的三個情境）：標題「Lv N → Lv N+1」、未學只有 Lv 1、滿級只有目前一級、標籤帶類型；移除兩欄的寫法。一個情境一條失敗測試；現有「Disabled reasons」「Cost line」「Maximum level」的測試維持通過。
- [x] 3.3 [after: 3.1] 升級／習得成功彈窗（規格「Learning from the skills page」的新情境）與技能頁的奧義卡（「Mastery skills on the skills page」）。各先寫一條失敗測試。
- [x] 3.4 [after: 3.1] 職業詳情的技能（規格「Job detail」的「Skill levels」「Moving the slider」「A skill not learned starts on level 1」）：等級條（原生 range）、起始位置、「Lv N / M」、只列選到的那一級並標「新」、條上的標記與數字；一級的技能沒有等級條；奧義卡改用區塊（「Job detail shows proficiency rewards and the mastery skill」）。一個情境一條失敗測試（用 `fireEvent.change` 或鍵盤移動等級條）；移除每級一行的寫法。
- [x] 3.5 [after: 3.1] 冒險頁（規格 adventure-screen「Skill rail」「Skill slot sheet」「Mastery skills in the skill slot sheet and the skill rail」）：選技能卡片顯示學到那一級的區塊、不放介紹文、「卸下」在名稱那一行右邊；技能列提示顯示名稱、等級與區塊（design「冒險頁用技能總覽裡同一招的數值列」）。先寫「Tooltip shows the skill information」「A card shows the learned level」兩條失敗測試；現有選技能與奧義的測試維持通過。主動技能的卡片在等級旁加「攻擊／輔助」小標（規格的情境「The role tag on the cards」，先寫失敗測試）。
- [x] 3.6 [after: 3.2, 3.4] 15 級的排法：角色頁等級菱形超過 10 級時縮小排成一行、等級條 15 級可用。樣式不寫測試；用 15 級的假資料在實機（或測試用的臨時資料，不 commit）對照板子的 `skills15`、`detail15`。

## 4. 驗證

- [x] 4.1 [after: 3.5, 3.6] 實機確認：390×780 與 390×624 各看角色頁技能卡（未學、可升、滿級、奧義）、職業詳情（5 級、10 級、奧義）、升級彈窗、冒險頁選技能與提示，對照 design 列的板子狀態；手機尺寸模擬觸控拖等級條，並確認手指從條上開始能上下捲頁；360 與 430 寬不出現整頁捲動。把差異與沒驗到的寫在回報裡。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
