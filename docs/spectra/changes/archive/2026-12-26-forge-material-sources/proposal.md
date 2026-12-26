## Why

鐵舖的配方卡只寫材料名稱與數量，不知道成品有什麼能力、材料去哪裡拿；精鍊卡在沒有精鍊石時只說「背包裡沒有」，不說怎麼取得（2026-12-26 盤點的嚴重項目「指引不夠」，使用者同意先處理）。EBO-design 出了稿，使用者 2026-12-26 在設計 session 認可（原話「可以」，主 session 已讀紀錄確認）；來源要能直接點過去是使用者在設計 session 的要求。

## What Changes

- 配方卡：列出成品能力（裝備再列裝備條件、孔數、精鍊上限；魔石列鑲上的效果）；材料改寫「持有/需要」；每種材料下面列來源按鈕（掉落地點＋推薦等級、商店等級＋價格、勳章所、配方）；沒有來源寫「目前沒有取得方式」。
- 材料本身有配方時可以點「配方 ›」看那張配方，再用「‹ 上一張」回來。
- 花費前的「最多」改成「花費」；成功率不到 100% 寫「0～N」。結果彈窗的「下一次」同樣改。
- 點來源直接過去：地點開地圖（不開始戰鬥）、商店開到那件的購買卡、勳章所開到那件的兌換卡；回來時回到鐵舖同一張卡，持有數與金錢換新。
- 精鍊卡：上限移到品名下面；沒有下一級精鍊石時列出有哪幾種、加多少、去哪拿或用什麼合成，湊得成的可以點「去合成 ›」。
- 後端：配方清單多回成品細節與材料來源；新增精鍊石總覽。

## Non-Goals (optional)

（見 design.md）

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `forge`: 配方清單多回成品細節與材料來源；新增來源的計算規則與精鍊石總覽。
- `forge-screen`: 配方卡、精鍊卡、結果彈窗的「下一次」、載入；新增材料來源按鈕與離開鐵舖去來源的規則。
- `shop-screen`: 新增從鐵舖直接開到某件商品。
- `honour-screen`: 新增從鐵舖直接開到某項兌換。
- `adventure-screen`: 新增由別的畫面單獨打開地圖；地圖上的結算報告留到進冒險畫面時顯示。
- `battle-pacing`: 移動、換星數、解放的回應帶離開期間報告。

## Impact

- Affected specs: `forge`, `forge-screen`, `shop-screen`, `honour-screen`, `adventure-screen`, `battle-pacing`
- Affected code:
  - Modified:
    - backend/EndlessBattle.Application/Forge/ForgeService.cs
    - backend/EndlessBattle.Application/World/WorldService.cs
    - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
    - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
    - backend/EndlessBattle.Api/Endpoints/Contracts.cs
    - backend/openapi/EndlessBattle.Api.json
    - frontend/src/api/schema.ts
    - frontend/src/api/client.ts
    - frontend/src/ui/GameScreen.tsx
    - frontend/src/ui/forge/ForgeScreen.tsx
    - frontend/src/ui/forge/RecipeCard.tsx
    - frontend/src/ui/forge/RefineCard.tsx
    - frontend/src/ui/forge/ForgeResultDialog.tsx
    - frontend/src/ui/forge/ForgePage.css
    - frontend/src/ui/shop/ShopScreen.tsx
    - frontend/src/ui/honour/HonourScreen.tsx
    - frontend/src/ui/adventure/AdventureMap.tsx
  - New:
    - backend/EndlessBattle.Domain 下計算道具來源的規則
    - frontend/src/game 下來源清單、花費文字、精鍊石取得方式的純函式
    - 對應的測試檔
  - Removed: (none)
- 路徑是提案時讀到的位置，實際檔名以程式為準；`schema.ts` 與 OpenAPI 文件用產生的。不碰資料表與內容檔；沒有新圖。
