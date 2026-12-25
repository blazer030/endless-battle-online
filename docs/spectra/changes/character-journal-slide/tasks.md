## 1. 規則（src/game）

- [ ] 1.1 開工前確認 `skill-info-unified` 的實作已 commit（design「排在 skill-info-unified 之後做、之後封存」）；還沒有就先回報，不要同時改同一批檔案。驗證：回報裡寫出當時的 HEAD。
- [ ] 1.2 [after: 1.1] 一次捲動怎麼分給手帳與內容（規格「The journal slides over the desk」的例表，design「捲動怎麼分給手帳與內容，寫成 `src/game` 的純函式」）：`frontend/src/game/journalSlide.ts`。例表六列各寫一條失敗測試（`journalSlide.test.ts`），再實作；最大偏移由版面的 dt − 8 算出（H 624 → 304.52）。
- [ ] 1.3 [after: 1.2] 展開技能卡／打開職業選單需要的偏移：目標下緣超出舞台底 N → 偏移加到剛好看得到，超過最大偏移的部分交給內容捲動。先寫失敗測試（規格「Expanding a card brings its button into view」：超出 120 → 偏移 120、內容不捲；另一條：超出 400、最大 304.52 → 偏移 304.52、內容捲 95.48）。
- [ ] 1.4 技能頁職業選單的資料：五個階級分頁（沒有職業的停用）、每階的職業照總覽順序、開啟時所在的階級＝目前顯示的職業那一階（規格「Skills page job switcher」）。先在 `src/game` 寫失敗測試（戰士＋術士在 I、劍士在 II → I、II 可用，III～V 停用；顯示劍士時開在 II）。

## 2. 畫面

- [ ] 2.1 [after: 1.2] 能力頁與技能頁的手帳往上滑：滾輪與觸控都用 1.2 的規則；桌子、立繪、登記證不動；手帳在頂時立繪與登記證淡出，時間放 `src/motion/timings.ts`（design「0.2 秒進 `timings.ts`」「滾輪與手指都要能用」）。先寫失敗測試「Changing the tab keeps the height」（對手帳送滾輪事件後換分頁，偏移不變、內容回頂——用元件對外可見的狀態斷言）。手帳底圖高度與位置照 Design Source 表，不寫測試。靜止時的位置不變（規格「Character screen layout follows the stage height」），現有版面數值的測試維持通過。
- [ ] 2.2 [after: 2.1, 1.3] 展開技能卡時手帳自己往上滑到看得到「升級／學習」；換職業時偏移不變、內容回頂。樣式與實際像素在實機確認；規則已由 1.3 的測試涵蓋。
- [ ] 2.3 錢袋只在技能頁、職業列上面靠右，跟職業列一起黏在頂；桌緣與能力頁不顯示（規格「Wallet」）。先寫失敗測試「The abilities page has no wallet」，現有「Money after learning」的測試維持通過。
- [ ] 2.4 [after: 1.4] 技能頁職業選單改浮層（規格「Skills page job switcher」）：階級分頁、兩欄職業、點淡色處關閉、不推動下面的清單；打開時手帳抬到整張看得到（用 1.3）。先寫失敗測試：「Job list entries」「Changing the class tab」「The list opens on the shown job's class」「Pressing outside closes the list」；現有「Switcher of the current job」「Choosing a previous job」「The switcher and its list have no images」維持通過。
- [ ] 2.5 職業詳情「轉職」鈕下面列出沒達成的條件，取代「還有 N 項條件未達成」（規格「Job detail」的「Locked advanced job」「Two requirements, one met」）。先把這兩條現有測試改成新的預期（先紅），再實作；能力值條件沒達成時也要列出，另加一條測試。

## 3. 驗證

- [ ] 3.1 [after: 2.2, 2.3, 2.4, 2.5] 實機確認：390×624 與 390×780 走能力頁、技能頁的上滑、下滑到底再回來、換分頁、換職業、展開技能、開職業選單，對照 design 列的板子狀態；手機尺寸模擬觸控連續滑動，確認手帳到頂後接著捲內容不會卡住或跳動；360 與 430 寬沒有整頁捲動、畫面沒有畫到舞台外。把差異與做不順的地方寫在回報裡。
- [ ] 3.2 [after: 3.1] `./scripts/check.sh` exit code 0。
