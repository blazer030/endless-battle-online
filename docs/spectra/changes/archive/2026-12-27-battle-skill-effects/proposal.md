## Why

「戰鬥畫面更新」分五段（使用者 2026-12-23 同意），前四段是戰鬥圖上舞台、行進、寵物演出、任務掛牌；這是第五段，也是最後一段。現在舞台上出手只有姿勢與跳字，物理與法術、每一招技能看起來都一樣。

使用者的決定：

- 2026-12-11：「施法用施法格，然後特效用柔光，法術的話還是要依不同技能有不同效果比較好」。
- 2026-12-14：「普通攻擊感覺還是可以看是偏魔攻還是物理攻擊，魔攻的話用施法動作，會有普攻的特效」「我覺得是看職業就行」。
- 2026-12-27（看過 EBO-design 的零件分配表）：「一起做四種」（輔助技能也做，分回復、強化、防護、削弱）、「先暫時這樣好了，我想先完成第一版看整體的狀況」。

所以這是第一版：照分配表做出來，使用者看過整體後可能會調。外觀的分配要集中在好改的一份表。

## What Changes

- 冒險舞台多一層特效，用程式畫（零件組合），不用圖。
- 攻擊：每一下依它是物理還是法術播對應的外觀。法術是「送法、元素、形狀、命中、大小」，物理是「刀光、命中、顏色、大小」。
- 技能：攻擊技能 71 招、主動輔助技能 51 招各有分配；輔助分四種外觀（回復、強化自己、防護、削弱對手）。
- 普通攻擊：偏魔攻的職業（術士、魔導師、祈禱師、咒術師、樂手、吟遊詩人）與元素劍士的法術面各有外觀；怪物與寵物的法術普攻依屬性選色；物理普攻用同一組預設外觀。
- 怪物施放時整套左右鏡射。
- 施放技能時腳下有光環、背景壓暗；普通攻擊沒有。
- 表裡沒有的技能（之後新增的）用後備外觀。
- Storybook 多一頁「技能特效」：列出全部有外觀的技能與普攻，點一招就重播，用的是遊戲同一份特效程式與分配表（使用者 2026-12-27：「可以的話可以在 storybook 那邊做看全部技能的展示」）。
- 後端：攻擊事件多帶「這一下是哪一招技能打的」，遇敵事件多帶怪物與寵物的屬性。

## Non-Goals

- 不改戰鬥規則、數值、傷害與事件的時間。
- 不改姿勢、跳字、技能名大字的現有規則。
- 持續傷害、暈眩、沉默的特效（設計沒有）。
- 觸發型與持續型的技能事件不播特效（追加出手的那一下照攻擊播）。
- 外觀不進內容檔、admin 與試算表：第一版放前端一份表；之後若要讓 admin 能改再另開變更。
- 各武器的普攻差異（格鬥家等）。
- 怪物與寵物的出手點逐隻量測：第一版用概估。
- 不改戰鬥圖清單與 `tools/assets`。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `adventure-screen`：新增特效層、每個事件播哪個外觀、位置與時間、輔助技能四種外觀、施放時的光環與壓暗。
- `game-api-contract`：攻擊事件帶技能編號；遇敵事件帶怪物與寵物的屬性。

## Impact

- 後端：backend/EndlessBattle.Domain/Battle/BattleEvents.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs、backend/EndlessBattle.Api/Endpoints/Contracts.cs 與事件轉換、backend/openapi/EndlessBattle.Api.json（產生）。
- 前端：frontend/src/api/schema.ts（產生）、frontend/src/api/adventureData.ts、frontend/src/game/battleEvents.ts、frontend/src/game/stageModel.ts；新檔 frontend/src/game/skillEffectTable.ts、frontend/src/game/skillEffects.ts、frontend/src/render/skillEffects/、frontend/src/ui/adventure/EffectLayer.tsx；frontend/src/ui/adventure/AdventureStage.tsx、frontend/src/ui/theme.css、frontend/src/motion/timings.ts；Storybook：frontend/.storybook/main.ts（故事檔的搜尋範圍）與新的故事檔。
- 不影響資料庫、內容檔、admin、tools。
