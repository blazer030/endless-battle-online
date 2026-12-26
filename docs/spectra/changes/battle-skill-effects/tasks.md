## 1. 後端：事件多帶的欄位

- [ ] 1.1 規格「Attack events name the skill that struck」與「攻擊事件帶技能編號」：一次一條失敗測試（用 `TestContent` 的技能）——三下的攻擊技能，三個攻擊事件的 `SkillId` 都是那一招；普通攻擊是 null；輔助技能施放後的普通攻擊是 null；怪物的攻擊技能；延後落下與追加的一下帶產生它的技能；暈眩的攻擊事件是 null。再讓 `WogBattle` 記攻擊事件時帶上。現有戰鬥測試的事件數量、順序、時間不變。
- [ ] 1.2 [after: 1.1] 規格「Encounter events carry the elements of the monster and the pet」與「遇敵事件帶怪物與寵物的屬性」：先寫失敗測試照 Example「encounters」兩列，再讓 `EncounterEvent` 帶 `MonsterElement`、`PetElement`。
- [ ] 1.3 [after: 1.2] 兩個欄位進 API 回應（`skillId`、`monsterElement`、`petElement`）：端點測試各一條；重新產生 `backend/openapi/EndlessBattle.Api.json` 與 `frontend/src/api/schema.ts`（`pnpm generate:api`）；前端 `battleEvents.ts` 的型別與 `api/adventureData.ts` 的轉換跟著加，轉換的測試補上這三欄。

## 2. 前端：外觀表與選擇

- [ ] 2.1 [after: 1.3] 「外觀表放前端一份資料檔，不進內容檔」與「出手點放在外觀表，不改戰鬥圖清單」：建立 `frontend/src/game/skillEffectTable.ts`，照 `.spectra/design-cache/battle-skill-effects/table.json` 與筆記填入攻擊 71 招、普攻（七個職業、七種屬性）、輔助 51 招、主角出手點（男女）、後備外觀；零件用列舉型別。呼喚的兩個外觀標成畫在寵物身上。不為表的內容寫測試。
- [ ] 2.2 [after: 2.1] 規格「Which look a strike plays」與「外觀依這一下的兩面決定，物理先畫、法術疊上」「沒在表裡的技能用後備外觀」：在 `frontend/src/game/skillEffects.ts`，用測試自己的小表，一次一條測試照 Example「Looks by event」每一列轉綠；再一條「Several trails take turns」。
- [ ] 2.3 [after: 2.2] 規格「Where and when a strike's look plays」與「時間照現有動作，不照板子」：一次一條測試——主角法術一下的各階段時間（0、225、545 毫秒）與起訖點；怪物的鏡射；沒打中的物理一下沒有命中、裂痕與震動；主角出手點依職業與性別、沒列的職業用 (50, −82)；寵物跳出來擋時目標是擋的位置；新的一下不切斷還在播的外觀。
- [ ] 2.4 [after: 2.3] 規格「Support skill looks」與「效果畫在實際被作用的一方」：一次一條測試照 Example「Looks of support casts」每一列轉綠（含治癒術補寵物的第二個事件、呼喚在寵物不在場時不畫、表外技能的後備、持續事件不播）。
- [ ] 2.5 [after: 2.4] 規格「Casting aura and dimming」：一次一條測試照 Example「Aura and dimming by event」四列轉綠（攻擊技能的壓暗撐到帶它 id 的最後一下播完）。
- [ ] 2.6 [after: 2.5] `stageModel.ts` 的舞台提示帶上 2.2～2.5 算出的資料（攻方的職業、性別、屬性由舞台狀態提供）；測試：播一段「技能事件＋兩個攻擊事件」得到的提示含外觀、光環與壓暗。現有 `stageModel` 測試不改、全綠。

## 3. 畫面：特效層

- [ ] 3.1 [after: 2.6] 規格「Skill effects are drawn on a layer over the stage」與「特效畫在一層 Canvas 2D，不用 Pixi」「顏色放 theme.css、時間放 timings.ts」：`EffectLayer.tsx` 掛進 `AdventureStage.tsx`（戰鬥圖上、跳字與名牌下、不接收點擊、不超出舞台）；色碼宣告在 `theme.css`、時長放 `timings.ts`。測試：沒有外觀在播時這一層沒有東西要畫；冒險頁沒有建立 Pixi `Application`。樣式與畫法不寫測試。
- [ ] 3.2 [after: 3.1] 物理零件的畫法（`frontend/src/render/skillEffects/`，照 `board.html` 的 `phys` 與 `impact`）：九種刀光、三種命中、顏色與大小；`heavy` 的地面裂痕與舞台震動（`prefers-reduced-motion` 時不震）。逐格截圖確認：主角普攻、重斬（`skill-701`）、十字斬（`skill-711`，三種刀光輪流）、怪物的毒牙（`skill-1001`，鏡射）。
- [ ] 3.3 [after: 3.2] 法術零件的畫法（照 `magic`、`shape`、`impact`）：五種送法、八種形狀、三種命中、十一種元素色。逐格截圖確認：術士普攻、魔法連擊（`skill-741`）、暴雪（`skill-209`）、聖光（`skill-771`，從天而降）、怪物的熔岩吐息（`skill-1009`，噴出、鏡射）、元素斬（`skill-791`，兩面疊上）。
- [ ] 3.4 [after: 3.3] 輔助四種與光環、壓暗的畫法（照 `sup`、`support`）：回復、強化、護罩、身影變淡、削弱。逐格截圖確認：爆氣（`skill-1`）、魔力盾（`skill-66`）、煙霧彈（`skill-732`）、弱化詛咒（`skill-176`，畫在怪物身上、怪物不播受擊）、治癒術補寵物（`skill-772`）、怪物的輔助技能一招。

## 4. Storybook 展示

- [ ] 4.1 [after: 3.4] 「Storybook 展示全部技能的特效，用遊戲同一份程式」：新增故事「技能特效」——一個舞台加清單，分職業、武器、怪物、普攻、輔助五類與「未分配（後備外觀）」；點一招重播、可切正常與慢動作、怪物施放從右往左、可切主角的職業與性別。舞台用 `EffectLayer`、`skillEffects.ts`、`skillEffectTable.ts`，不另寫畫法。放寬 `frontend/.storybook/main.ts` 的故事搜尋範圍。驗證：`pnpm build-storybook` 成功；在展示頁每一類各點三招，截圖交回；清單筆數與表一致（攻擊 71、普攻 14、輔助 51）。不寫測試。

## 5. 確認與收尾

- [ ] 5.1 [after: 4.1] 實機確認（390×624 與 390×780）：逐格記下每個階段實際出現的東西並截圖交回——一場含普攻、攻擊技能、輔助技能、怪物技能與寵物出手的戰鬥；戰鬥結束與行進時特效層是空的；挑三隻體型差很多的怪看法術起點合不合理。用開發工具 CPU 降速 4 倍量連續施放時的格率，數字寫進回報。
- [ ] 5.2 [after: 5.1] `./scripts/check.sh` exit 0。
