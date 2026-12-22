# 中央平原 11 隻新怪物：立繪與戰鬥圖（Codex，2026-12-22）

使用者原話：「先產中央平原的11隻，並把圖像職業那樣建一個成品」。畫法照 [MonsterCodexTrial.md](MonsterCodexTrial.md) 的「定案」段。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物」頁，板子 `AssetsJMonster1`（產生器 `.design-work/work/assetlib/monster/build.py`）。
- 狀態：2026-12-22 使用者看過各隻與修改後說「可以，這 11 隻定案」。2026-12-23 又改了綠風蜂、草原飛兔、泥蟾、白沙蟹，使用者說「可以，這 4 隻定案」；接著改了洞穴棕熊、謎語貓，使用者說「可以，這 2 隻定案」。還沒匯入 R2，也沒動內容清單。
- 草地哥布林（monster-1005）的立繪沿用樣本；戰鬥圖原本也沿用，後來照立繪重產（見「重產」）。
- 其他 10 隻沒有造型圖，造型是 Claude 照名字、屬性、定位想的；立繪與戰鬥圖各一張，20 張都一次就成（每張 70～90 秒，兩條線並行）。

## 做法

1. 提示詞由 `.design-work/work/monsters-central/make_prompts.py` 產生，每隻填造型、戰鬥圖簡述、待機高、5 格動作。
2. 立繪附三張圖：馴獸師（男）立繪看畫法、草原史萊姆看簡化程度、定案的哥布林立繪對齊同一套的線條與霧面。
3. 戰鬥圖附三張圖：戰士貼紙圖看畫風、剛產好的立繪看造型、通用怪物 5 格看排法。
4. `run.sh` 產圖，`post.py` 後製（立繪 540×540、腳底 y=529；戰鬥圖切格、對齊腳底、加白邊）。

施法格：人型的寫單手往前伸，非人型的用自己的特徵（見「施法格」）；倒下格寫明頭朝右，這批都沒有翻轉。

## 待機高（輸出像素，戰士 280，Claude 定的）

| 編號 | 怪物 | 待機高 |
|---|---|---|
| monster-1001 | 香茅史萊姆 | 190 |
| monster-1002 | 草帽菇 | 220 |
| monster-1003 | 綠風蜂 | 170 |
| monster-1004 | 草原飛兔 | 190 |
| monster-1005 | 草地哥布林 | 250 |
| monster-1006 | 泥蟾 | 200 |
| monster-1007 | 白沙蟹 | 170 |
| monster-1008 | 淺灣水妖 | 230 |
| monster-1009 | 洞穴棕熊 | 320 |
| monster-1010 | 眠洞幽影 | 220 |
| monster-1011 | 謎語貓 | 190 |

## 已知的小問題

- 淺灣水妖：撲擊與施法都是單手往前伸，輪廓比較像。

## 施法格

使用者定案後說：「人型的怪物施法動作是舉手還ok，但動物或是一些非人型的怪物，伸手好像就有點怪」。非人型的 8 隻只重產施法格，其他 4 格與立繪不變。

| 怪物 | 施法動作 |
|---|---|
| 香茅史萊姆 | 頭上的香茅葉整束指向前方 |
| 草帽菇 | 鼓起臉頰、噘嘴往前吹 |
| 綠風蜂 | 四片翅膀全部張開，準備搧風 |
| 草原飛兔 | 四腳著地，長耳朵往前指 |
| 泥蟾 | 喉囊鼓成大球，準備往前吐 |
| 白沙蟹 | 兩螯收在身前，鼓起臉頰往前吹 |
| 洞穴棕熊 | 挺胸伸長脖子，往前大吼 |
| 謎語貓 | 問號尾巴繞過頭頂往前指 |

- 草地哥布林、淺灣水妖、眠洞幽影維持單手往前伸。
- 提示詞由 `.design-work/work/monsters-central/cast2/make.py` 產生，附待機格與立繪兩張圖，寫明「不是人，不要用手比劃」。
- 草帽菇第一次是低頭用草帽對準前方，使用者：「只有草帽菇的帽子有點歪了」。改成帽子跟待機格一樣正，靠鼓臉頰表示施法，一次就對；其他 7 隻都是第一次就用。
- `post.py` 的 `CAST2` 照不透明面積對齊待機格，再乘微調倍率；香茅史萊姆與泥蟾另外把顏色校正到跟待機格一樣。

## 飛行高度

使用者：「這種會飛的在戰鬥畫面時可能就要考慮高度」。圖一律貼齊腳底線，離地高度由程式加，寫在 `out/<id>.json` 的 `hover`（輸出像素，跟待機高同單位；舞台上乘 0.5）。

| 怪物 | hover | 舞台上 |
|---|---|---|
| 綠風蜂 | 90 | 45 |
| 淺灣水妖 | 30 | 15 |
| 眠洞幽影 | 40 | 20 |

- 待機、撲擊、施法、受擊都抬高；倒下落地（0）。影子留在地面、縮小變淡。
- 數值是 Claude 照戰鬥演出的比例（主角與怪物 0.5 倍）排圖定的，比較圖由 `.design-work/work/monsters-central/hover_preview.py` 產生；使用者看過比較圖後一起定案。

## 重產（2026-12-22）

使用者：「重產吧，另外白沙蟹倒下的時候，身體是反過來的，但臉是正的，還有的確大螫會換來換去，要維持是同一邊」。

- 草地哥布林戰鬥圖：改附第 3 版立繪重產整張，膚色與長鼻子跟立繪一致。
  - 整張裡的施法格還是把棍子換到另一隻手，所以單獨重產那一格：只附待機格，寫明「只改畫面右側那隻手，橫過胸前往左伸」，棍子對了，但使用者說「手也伸的太長了」。
    - 只寫「手縮短」：手縮到胸口，看不出往前伸，不用。
    - 改成「身體側過來、近側肩膀在身體中間、手跟待機格一樣長、伸到鼻尖附近」，一次就對（現用）。原因是身體正面時手要橫過整個胸口，才會被拉長。
  - 倒下格漏畫長鼻子（使用者：「還有倒下的鼻子不見了」）：附那一格與待機格，寫「只補鼻子」，一次就對。
  - 換格在 `post.py` 的 `SWAP`：站姿縮到跟待機格同高，倒下縮到跟原本那格同寬。
- 白沙蟹戰鬥圖：整張重產，一次就對。
  - 加 `CLAW RULE`：大螯一律在畫面右側（跟立繪一樣）、小螯在左側。撲擊改成大螯舉高往下砸，施法改成小螯往前伸（施法格後來又換，見「施法格」）。
  - 倒下格寫成「像把待機格上下翻轉，連臉一起」：嘴在眼睛上面、眼柄朝下。
- 綠風蜂立繪與戰鬥圖（使用者：「綠風蜂腳的數量和刺要注意一下」）：原本立繪只有 4 隻腳，戰鬥圖每格 1～5 隻，撲擊的刺像長在胸口。
  - 立繪：附原圖，寫「只補腳，近側 3 隻、遠側 3 隻，都長在綠色胸毛底下」，一次就對。
  - 戰鬥圖整張重產，加 `LEG RULE`（6 隻腳）與 `STINGER RULE`（刺只長在腹部尾端）；撲擊改成身體彎成 C 形、腹部往前伸。刺五格都對，腳只有施法格是 6 隻。
  - 待機、受擊、倒下單格補腳，待機與受擊一次就對。倒下另外寫明臉上下顛倒，腳有一隻長在條紋上，再重產一次才對。
  - 撲擊格補了三次，數量都不對（7、8、7 隻），改用程式墊 2 隻遠側腳；這版後來被退，不用。
  - 使用者：「撲擊變的有點怪，身體歪的太多了，被打的腳也都合在一起了」。撲擊與受擊再重產：
    - 撲擊不從 C 形那格改，改附待機格，寫「像待機格轉約 35 度，腹部一樣圓短，刺朝左下」，腳是 6 隻。
    - 受擊附原格與待機格，寫「腳像張開的手指，每兩隻之間都有空隙」。
    - 兩格的腳第一次都畫成細根的水滴，再各重產一次，寫「上下一樣粗的豆子形」；撲擊的刺同時放大（受擊現用，撲擊後來又改）。
    - 使用者：「撲擊可以更像是躺著的樣子，這樣可以讓人感覺是用針刺，但也不要完全變成真的躺著」。撲擊改成後仰約 40 度、頭在右上、腹部送在前、刺朝左（現用）。
      - 姿勢與刺 Codex 兩次就對，但腳一次長到腹部上、一次變 7 隻。改成請 Codex 畫沒有腳的底圖，`bee_attack_legs.py` 用同樣的外框粗細畫 6 隻：遠側 3 隻墊在胸毛後面、近側 3 隻疊在胸口前面。
    - 撲擊與受擊的大小用不透明面積對齊待機格（`post.py` 的 `SAME_AREA`）。
  - 第一次補單格時參考格沒產生就送出，Codex 自己到專案裡找了整排原圖來用；`gen.sh` 已加檢查，參考圖缺一張就不送。
- 倒下的暈眼要是螺旋，不是兩個圈圈（使用者，12/22）：monster-1004～1011 用 `.design-work/work/monsters-rest/eyes.py` 改成一條往外繞、尾端打開的線，其他沒動。重跑 `post.py` 之後要再跑一次 `eyes.py`；新提示詞不要只寫 swirly eyes，寫法見 [MonsterRest.md](MonsterRest.md)。
- 之後其他地點照這樣寫：左右不對稱的部位（大螯、武器、單邊飾品）每格都寫固定在畫面哪一側；倒下不要整個翻身，趴在地上、方向跟待機一樣；要用離怪物較遠的手往前伸時，寫明身體側過來、手跟待機格一樣長；有長鼻子這類臉部特徵的，每格都寫一次；多隻腳的怪物寫明總數、近側幾隻、遠側幾隻、長在哪裡，產完逐格數，數不對就從數量正確的那格改姿勢，還是不對就請 Codex 畫沒有腳的底圖、用程式畫腳；腳之間寫明要有空隙。攻擊動作要看得出是用哪個部位打，身體不要拉長變形。會飛的要定 `hover`。
- 舊版留在 `.design-work/work/monsters-central/raw/v627/`、綠風蜂在 `raw/v629/`、`raw/v630/`、`raw/v631/`。

## 倒下不翻身（2026-12-23）

使用者：「綠風蜂、泥蟾和白沙蟹的倒下也不要用整個翻過來的」。三隻的倒下改成腿軟趴在地上、方向跟待機一樣，其他 4 格沒動；狀態：使用者 12/23 定案（「可以，這 4 隻定案」）。

- 做法跟 [MonsterRest.md](MonsterRest.md) 的黑暗沼澤一樣：附整排戰鬥圖與立繪，請 Codex 只改第 5 格，`post.py` 的 `DOWN` 只取那一格，照待機格的高度比縮放。提示詞與腳本在 `.design-work/work/monsters-central/down/`。
- 泥蟾、白沙蟹一次就對。白沙蟹的眼睛這次本來就是螺旋，不跑 `eyes.py`；綠風蜂、泥蟾照舊跑。
- 綠風蜂重產一次：
  - 第一次只用文字寫：頭被拉寬、腳長到條紋下面、只有 5 隻。
  - 第二次先把待機格貼到第 5 格當底稿，寫「頭、胸毛、腹部照底稿，不要拉寬拉長」，並請它不要畫腳；腳由 `down/bee_legs.py` 畫近側 3 隻，遠側 3 隻被身體擋住、不畫。
- 之前的版本在 `.design-work/work/monsters-central/final-2026-12-22-before-down/`。

## 臉的修改（2026-12-23）

使用者：「綠風蜂立繪臉的顏色應該是要白色的區塊多一點」「草原飛兔的鼻子位子怪怪的，讓戰鬥圖也變成有點怪怪的」。狀態：使用者 12/23 定案（「可以，這 4 隻定案」）。

- 綠風蜂立繪：附原立繪與戰鬥圖待機格（只看臉的顏色），寫「整張臉是一整片奶油色」，一次就對。戰鬥圖沒動。
- 草原飛兔：原本鼻子貼在臉的左外框、跟嘴巴分開，受擊與倒下沒畫鼻子。
  - 立繪：寫「鼻子在兩眼中間、短線往下、嘴巴接在正下方，左外框是平滑的臉頰」，一次就對。
  - 戰鬥圖：附整排與新立繪，只改五張臉。施法格已在整排裡，`post.py` 的 `CAST2` 拿掉 1004。`face/clean1004.py` 抹掉撲擊格留下的舊鼻子殘影、把眼睛的小亮點填成實心。
  - 使用者看過後說「草原飛兔戰鬥圖的鼻子可以小一點點」：`face/nose1004.py` 把五格的鼻子縮到 78%，鼻尖位置不動；在 `clean1004.py` 之後跑，再跑 `post.py`、`eyes.py`。立繪沒動。
- 腳本在 `.design-work/work/monsters-central/face/`；之前的版本在 `final-2026-12-23-before-face/`。
- 之後有鼻子的動物：提示詞寫明鼻子在兩眼中間、嘴巴接在鼻子正下方，五格都要有。

## 棕熊與謎語貓的修圖（2026-12-23）

使用者：「熊倒下的眼睛上面有一個黑點不知道是什麼，另外貓的貓色有一眼應該毛是紫的，但有些動作兩眼的位子的眼睛週圍的毛都是白的」。用程式修，沒有重產；狀態：使用者 12/23 定案（「可以，這 2 隻定案」）。

- **洞穴棕熊**：黑點是遠側眼睛沒畫完整留下的，`face/bear_spot.py` 擦掉。
- **謎語貓**：照立繪，畫面左邊那隻眼睛在紫毛裡、右邊那隻在白毛裡。受擊、倒下兩格的左眼也畫成白毛，撲擊有一道、待機有一小點（使用者接著問「貓 撲擊的動作是不是也有一點點白白的」），`face/cat_eyefur.py` 四格都改成紫毛；施法本來就對。
- **謎語貓撲擊的尾巴**：使用者「撲擊的尾巴，長出來的位子好像有點怪」。尾巴原本從脖子後面冒出來，`face/cat_tail.py` 移到屁股、補上根部；圍巾多畫的第三片一併拿掉（立繪與其他格都是兩片）。格寬 265 → 283。
- 兩隻倒下的圈圈眼改在這兩支腳本裡先擦乾淨（`eyes.py` 直接擦會把兩種毛色混在一起），螺旋由 `eyes.py` 照 `eyes_manual.py` 的 `CLEAN` 畫；貓的左眼螺旋尾巴轉開，不碰到鼻子。
- 順序：`bear_spot.py`／`cat_eyefur.py`、`cat_tail.py` → `post.py` → `eyes.py`。其他格的像素沒變。
- 檢查怪物圖時，立繪與五格要並排比花紋與毛色的位置，不只比動作與大小。

## 實際送出的提示詞

白沙蟹、草地哥布林、綠風蜂的戰鬥圖是重產後的版本；綠風蜂立繪列的是第一次的全文，補腳的在最後面。

### 香茅史萊姆（monster-1001）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a LEMONGRASS SLIME, a small round slime with a soft pale yellow-green jelly body, a lighter creamy belly patch, and a little bundle of three or four long slender lemongrass blades sprouting from the top of its head, tied at the base with a thin straw-colored band. No limbs. A simple sleepy-but-grumpy face. The smallest, weakest monster of the meadow.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 香茅史萊姆（monster-1001）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a small pale yellow-green round slime with a creamy belly patch and a bundle of long lemongrass blades tied on top of its head. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. 

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: sitting round and plump, lemongrass blades upright; eyebrows slanted down in a small grumpy frown, small pouting mouth;
(2) attack: leaping forward to the left, body stretched long and leaning to the left, lemongrass blades bent back to the right; eyebrows slanted down, mouth wide open;
(3) cast: body leaning forward toward the left with a little bump of its jelly pushed out toward the hero like a reaching hand, lemongrass blades standing straight up; eyebrows slanted down, mouth open — no magic effect;
(4) hit: squashed flat and wide and pushed back to the right, two or three small droplets flying off close to the body; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: melted into a flat puddle, lemongrass blades drooping to the right; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 草帽菇（monster-1002）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a STRAW-HAT MUSHROOM, a chubby walking mushroom whose wide cap looks exactly like a woven straw sun hat — pale golden straw texture with a faded red ribbon band around it and a slightly frayed brim. Under the cap, a short thick cream-white stalk body with a round soft belly, two tiny stubby arms with three rounded fingers, and two short stubby feet. A calm, stubborn little face on the stalk just under the brim. Sturdy and hard to knock over.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 草帽菇（monster-1002）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a chubby walking mushroom with a cap that looks like a woven straw sun hat with a faded red band, a thick cream-white stalk body, tiny stubby arms and short feet. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing planted on its stubby feet, little arms at its sides, the straw-hat cap tilted slightly; calm stubborn face with a small flat mouth;
(2) attack: diving forward to the left head-first, the cap leading like a battering ram, body tilted strongly to the left, feet kicking behind; eyebrows slanted down, mouth wide open;
(3) cast: standing firm, one little arm thrust straight forward toward the left with its three-fingered hand open toward the hero, the other arm at its side; eyebrows slanted down, mouth open — no magic effect, no spores;
(4) hit: knocked back to the right, leaning back with one foot lifted, the cap knocked askew; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back with its head toward the right (away from the hero), the straw-hat cap lying flat behind it, little arms and feet up; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 綠風蜂（monster-1003）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a GREEN-WIND BEE, a round fuzzy bee about the size of a cat, with a fluffy body striped in leaf-green and soft cream, a round head with two curly antennae, four small translucent pale-mint wings with a faint swirl pattern like a little gust of wind, six short dark legs tucked under its body, and a small dark stinger at the tip of its striped abdomen. Quick and nimble, a bit cheeky.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a round fuzzy cat-sized bee striped in leaf-green and cream, with curly antennae, translucent pale-mint wings with a wind-swirl pattern and a small dark stinger. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. LEG RULE, for every cell: the bee has exactly SIX short dark-brown legs, three near legs and three far legs, all attached to the underside of the green fluffy chest right behind the head, exactly as in image 2. All six feet are visible and countable in every cell. STINGER RULE, for every cell: there is exactly ONE small dark pointed stinger, and it always grows out of the very tip of the striped abdomen, directly after the last stripe — never from the chest, the face or the middle of the body. The whole striped abdomen between the chest and the stinger is visible in every cell. The stinger is a sharp cone, clearly different from the rounded feet. It has four wings in every cell. It hovers in the air in every cell except cell 5: the bottom of its body is the same small distance above the baseline in cells 1 to 4.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: hovering in the same pose as image 2, seen from the side, wings spread; six legs hanging down under the chest (three near, three far); abdomen to the right with the stinger at its tip pointing right; a cheeky little smile;
(2) attack: a stinging attack seen from the side, the body curled like a letter C that opens to the left: the head and chest are at the top, leaning back a little to the right, and the striped abdomen hangs down below the chest and curves forward to the LEFT, so its tip is the lowest and most forward part of the body; the stinger at that tip points straight LEFT at the hero and sticks out clearly past the face, with empty space around it; the six legs are spread out in front of the chest, between the face and the abdomen, three near and three far, not touching the stinger; wings swept back to the right; eyebrows slanted down, mouth open;
(3) cast: hovering seen from the side, chest raised; the two FRONT legs (one near, one far) stretch straight forward to the left toward the hero, the other FOUR legs (two near, two far) hang down under the chest — six in total; abdomen to the lower right with the stinger at its tip pointing right; wings spread wide; eyebrows slanted down, mouth open — no magic effect, no wind lines;
(4) hit: knocked back to the right, body tilted backward with the head up, six legs flung out toward the left (three near, three far); abdomen below with the stinger at its tip pointing down; one wing bent, antennae flung back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying on its back on the ground with its head toward the right (away from the hero) and the striped abdomen toward the left, the stinger at its tip pointing left; six legs sticking up into the air from the chest, a little curled, side by side in a row (three near, three far); wings flat on the ground; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 草原飛兔（monster-1004）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a MEADOW HOPPER RABBIT, a plump light-tan wild rabbit with very long upright ears (pale pink inside, the tips a little darker brown), a fluffy cream chest and belly, a white cotton tail, strong hind legs with big feet, short front paws, and a small tuft of grass stuck in its fur behind one ear. A light-green leaf-shaped scarf knotted around its neck flutters a little. Quick, alert and ready to spring first.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 草原飛兔（monster-1004）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a plump light-tan wild rabbit with very long ears, a cream chest, strong hind legs and a light-green leaf-shaped scarf around its neck. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: crouched on its big hind feet ready to spring, front paws held up close to its chest, ears upright; an alert, confident little smile;
(2) attack: in mid-leap forward to the left, body stretched long, both hind feet kicking out behind it to the right and the front paws reaching forward to the left, ears streaming back; eyebrows slanted down, mouth open;
(3) cast: sitting up tall on its hind legs, one front paw thrust straight forward toward the left with the pad open toward the hero, ears upright; eyebrows slanted down, mouth open — no magic effect;
(4) hit: knocked back to the right, leaning back with one hind foot lifted, ears flung back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its side with its head toward the right (away from the hero), ears flopped on the ground, feet out; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 泥蟾（monster-1006）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a MUD TOAD, a big, fat, squat toad with lumpy olive-brown skin covered in patches of wet grey-brown mud that drip a little from its sides, a pale muddy-yellow throat and belly, wide webbed feet, heavy-lidded sleepy eyes, and a very wide mouth. A few small bubbles of murky water sit on its back. Slow and heavy but tough, and it can spit poisonous froth.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 泥蟾（monster-1006）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a big fat squat olive-brown toad covered in wet patches of dripping grey-brown mud, with a pale muddy-yellow belly, heavy-lidded eyes and a very wide mouth. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: squatting low and heavy, front feet planted, throat slightly puffed; heavy-lidded eyes drawn as dot eyes with a flat lid line above each, a wide flat mouth;
(2) attack: lunging forward to the left in a heavy belly-flop leap, body low and long, mud flicking off its back; eyebrows slanted down, very wide open mouth;
(3) cast: sitting up a little, cheeks and throat puffed up round, wide mouth open toward the left as if about to spit, one webbed front foot raised forward toward the hero — no froth, no magic effect;
(4) hit: knocked back to the right, squashed and tilted backward, a few small mud drops flying off close to the body; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: flipped over on its back with its head toward the right (away from the hero), pale belly up, legs limp; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 白沙蟹（monster-1007）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a WHITE-SAND CRAB, a stout crab with a thick, rounded shell the color of pale white beach sand with soft warm-beige speckles, two big heavy claws (one clearly bigger than the other), four pairs of short pointed legs, and two eyes on short stalks. A small spiral seashell and a bit of seaweed stuck on top of its shell. Very hard shell, stubborn look.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 白沙蟹（monster-1007）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a stout crab with a thick rounded pale sand-white shell with beige speckles, two big heavy claws (one bigger), eyes on short stalks and a little spiral seashell on its shell. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. CLAW RULE, for every cell: the crab has ONE big claw and ONE small claw, exactly as in image 2. The BIG claw is always on the RIGHT side of the picture, the SMALL claw is always on the LEFT side of the picture (closer to the hero). They never swap sides and never change size, in all five cells.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing turned toward the left, small claw on the left and big claw on the right both raised a little in a guard; eyebrows slanted down, a small stubborn mouth;
(2) attack: scuttling forward to the left, body tilted toward the left, the BIG claw on the right side raised high above its shell and about to smash down toward the left, the small claw on the left held low; eyebrows slanted down, mouth open;
(3) cast: standing firm, the SMALL claw on the left side stretched straight forward toward the left with its pincer wide open toward the hero, the BIG claw on the right side held low beside the body; eyebrows slanted down, mouth open — no magic effect, no bubbles;
(4) hit: knocked back to the right, tilted up on its back legs, small claw flung up on the left, big claw flung up on the right; eye stalks bent back, eyes squeezed shut drawn as > <, wavy mouth;
(5) down: the WHOLE crab is upside down, lying on its shell — as if the idle drawing had been flipped top to bottom, INCLUDING THE FACE: the shell, the spiral seashell and the seaweed are at the bottom on the ground, the legs stick up into the air at the top, and in the face the wavy mouth is ABOVE the two swirly eyes, with the eye stalks pointing DOWN. The face must not be upright. The big claw hangs limp on the right side, the small claw on the left side;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 淺灣水妖（monster-1008）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SHALLOW-BAY WATER SPRITE, a small, mischievous water sprite shaped like a little girl made of clear pale-aqua sea water, her body semi-transparent only in its colors (clean light-aqua with lighter highlights and a slightly deeper teal toward the edges), long wavy hair made of flowing water and strands of green seaweed, a tiny starfish clip in her hair, and her lower body ending in a swirl of water like a small wave instead of legs. Two small hands. A sly smile. She floats a little above the ground.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 淺灣水妖（monster-1008）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a small mischievous water sprite shaped like a little girl made of pale-aqua sea water, with long flowing water-and-seaweed hair, a tiny starfish clip and a lower body that ends in a swirl of water like a small wave. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. She floats: the bottom of her water swirl is the same small distance above the baseline in cells 1 to 4.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: floating upright, hands clasped loosely in front of her, hair flowing; a sly little smile;
(2) attack: swooping forward to the left, body leaning far forward, one hand slapping forward like a splashing wave, hair streaming back; eyebrows slanted down, mouth open;
(3) cast: floating upright facing the left, one arm thrust straight forward toward the hero with the palm open and five fingers spread, the other hand at her side; eyebrows slanted down, mouth open — no magic effect, no water splash;
(4) hit: knocked back to the right, leaning back, hair flung forward, the water swirl bent; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: collapsed into a small shallow puddle on the ground with her upper body lying in it, head toward the right (away from the hero), hair spread out; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 洞穴棕熊（monster-1009）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a CAVE BROWN BEAR, a big, heavy brown bear that lives in a sleepy cave: thick shaggy dark-brown fur drawn as a few big soft clumps, a lighter tan muzzle and chest, small round ears, a big round belly, heavy paws with short blunt pale claws, and a few small bits of cave moss and a pebble or two stuck in its fur. Slow and strong, a grumpy just-woke-up look. Much bigger and taller than the other meadow monsters.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 洞穴棕熊（monster-1009）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a big heavy dark-brown bear with shaggy fur in a few big soft clumps, a lighter tan muzzle and chest, small round ears and heavy paws with short blunt claws. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing up on its hind legs, slightly hunched, heavy front paws hanging in front of its belly; grumpy face, eyebrows down, small mouth;
(2) attack: lunging forward to the left in a big heavy swipe, one front paw swung forward and down toward the left with its claws leading, body leaning far forward; eyebrows slanted down, mouth wide open roaring;
(3) cast: standing tall and firm, one front paw thrust straight forward toward the left with the pad open toward the hero, the other paw at its side; eyebrows slanted down, mouth open — no magic effect;
(4) hit: knocked back to the right, leaning back with one foot lifted, paws flung up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back with its head toward the right (away from the hero), big belly up, paws limp; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 眠洞幽影（monster-1010）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SLEEPY CAVE SHADE, a small floating ghost of the sleeping cave: a soft, rounded body of dusky grey-violet shadow shaped like a little figure wrapped in a long drooping hooded blanket, the hood falling over its head, the hem trailing off into three soft wisps instead of legs, two small rounded hands peeking out of the blanket, a tiny long nightcap-like tip at the top of the hood ending in a small pale-blue pompom. Inside the hood, a pale lavender face with sleepy half-closed eyes and a tiny mouth. Quiet and eerie, but cute.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 眠洞幽影（monster-1010）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a small floating ghost made of dusky grey-violet shadow, shaped like a little figure wrapped in a long drooping hooded blanket with a nightcap tip and pale-blue pompom, the hem trailing into soft wisps, a pale lavender sleepy face inside the hood. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It floats: the bottom of its wisps is the same small distance above the baseline in cells 1 to 4.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: floating upright, hands tucked together in front, hood drooping, wisps curling; sleepy face with eyes drawn as two short flat lines, a tiny mouth;
(2) attack: swooping forward to the left, body stretched long and leaning to the left, one small hand reaching forward to grab, wisps streaming back to the right; eyebrows slanted down, eyes as black dots, mouth open;
(3) cast: floating upright facing the left, one small hand thrust straight forward toward the hero with the palm open, the hood blown back a little; eyebrows slanted down, eyes as black dots, mouth open — no magic effect, no glow;
(4) hit: knocked back to the right, body bent back, hood flung forward over half its face; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: slumped flat on the ground like a dropped blanket, head toward the right (away from the hero), wisps limp; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 謎語貓（monster-1011）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a RIDDLE CAT, a rare, mysterious small cat with soft dusky lavender-grey fur, a cream face and chest, big pointed ears with pale tufts, a long tail whose tip curls into the shape of a question mark, a deep-blue silk scarf with tiny pale-gold star patterns tied around its neck, and a sly, knowing half-smile. It walks on its hind legs like a little person and moves very lightly, almost impossible to hit.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 謎語貓（monster-1011）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a small mysterious cat with dusky lavender-grey fur, a cream face, big pointed ears with pale tufts, a long tail whose tip curls into a question mark and a deep-blue scarf with tiny gold stars; it stands on its hind legs. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing on its hind legs, one front paw on its hip, tail curled into a question mark above it; a sly knowing half-smile;
(2) attack: pouncing forward to the left, body stretched long, both front paws reaching forward with claws out toward the left, tail streaming back; eyebrows slanted down, mouth open;
(3) cast: standing on its hind legs facing the left, one front paw thrust straight forward toward the hero with the pad open, the scarf fluttering; eyebrows slanted down, mouth open — no magic effect, no sparkles;
(4) hit: knocked back to the right, leaning back with one foot lifted, ears flattened, tail fluffed up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back with its head toward the right (away from the hero), paws limp, the question-mark tail drooping; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 草地哥布林（monster-1005）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a grassland goblin with bright moss-green skin, long pointed ears, a LONG pointy nose, a wide grin with two small lower fangs, smooth leafy-green hair with a small tuft of grass and grain behind one ear, a patched brown leather vest, a skirt of green meadow-grass bundles, a rope belt with a small pouch, bare three-toed feet and a short wooden club with a grey stone bound to its head. Copy its skin color, its long nose and its colors exactly from image 2. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. CLUB RULE, for every cell: the club is always held in the SAME hand as in image 2 — the hand of the arm on the LEFT side of its chest in the picture (its own right hand). It never changes hands. The other hand (its own left hand, the arm on the RIGHT side of its chest in the picture, nearer to the viewer) is always empty.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing with knees a little bent, the club held like in image 2, resting back over its shoulder, the empty hand in a loose fist at its side; a cheeky grin showing two small lower fangs;
(2) attack: lunging forward to the left with a big step, the club (same hand) swung over and down in front of it toward the left, the stone head lowest and furthest left; the empty hand thrown back behind it; eyebrows slanted down, mouth wide open shouting;
(3) cast: body turned more sideways toward the left, the club still in the same hand and resting back over its shoulder exactly as in cell 1; the EMPTY hand (the arm nearer to the viewer) reaches across in front of its chest and stretches straight forward toward the left at chest height, palm open toward the hero, five fingers spread; eyebrows slanted down, mouth open — no magic effect, no glow;
(4) hit: knocked back to the right, leaning back with one foot lifted, the club still in the same hand; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its back on the ground with its head toward the RIGHT (away from the hero) and its feet toward the left, the club dropped on the ground beside it; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 草地哥布林（monster-1005）施法格（現用）

```text
Image 1 is a goblin in its idle pose (chibi battle sprite). Draw the SAME goblin in the SAME art style, size, proportions, colors, outfit and line weight, in a NEW spell-casting pose, turned MORE SIDEWAYS: its torso is now almost in profile, chest facing the LEFT edge of the image (the enemy is on the left), so we mainly see the side of its body that is nearer to the viewer.

ARMS (exactly two arms, two hands):
- The NEAR arm (nearer to the viewer, its left arm, EMPTY hand): its shoulder is now in the MIDDLE of the torso because the body is turned sideways. The arm is stretched straight forward to the LEFT at chest height, elbow slightly bent, palm pushed toward the enemy, five fingers spread. The arm is SHORT and stubby: exactly the same length and thickness as the hanging empty arm in image 1. The open hand ends only a little in front of the chest, roughly below the tip of the long nose — clearly in front of the body, but not farther left than the nose tip by more than half a hand.
- The FAR arm (its right arm, on the other side of the body, partly hidden behind the chest): its fist still holds the wooden club by the handle, the club resting back over the far shoulder, the grey stone head showing behind the head and ear on the right. The fist is visible just in front of the chin or upper chest, ABOVE the outstretched near arm. The club is never in the near hand.

Head: same as image 1, facing left in three-quarter view, same long nose, ears and grass tuft; eyebrows slanted down, mouth open shouting with the small lower fangs; eyes are the same solid black oval dots. Feet apart, the front foot a small step forward to the left. The vest seen from the side (the side panel with the square patch faces the viewer), rope belt with the small pouch on the near hip, green grass skirt, bare three-toed feet.

No magic effect, no glow, no speed lines, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 草地哥布林（monster-1005）倒下格補鼻子（現用）

```text
Image 1 is a battle sprite of a goblin lying knocked out on its back, but its LONG POINTY NOSE is missing. Image 2 is the same goblin standing, showing the correct nose: a big, long, pointed green nose, about as long as half its head, drawn with a dark outline.

Redraw image 1 with ONE correction: add the long pointy nose. It grows from the middle of the face, between the two swirly eyes and just above the wavy mouth, and points toward the UPPER LEFT, sticking up out of the face (the goblin lies on its back with its face turned up and toward the viewer). It has the same size, length, thickness, skin color, soft shading and dark outline as the nose in image 2, and its tip reaches past the edge of the face so it is clearly visible in the silhouette. It must not cover the swirly eyes; move the wavy mouth slightly lower if needed.

KEEP EXACTLY as in image 1 everything else: the lying pose with the head on the RIGHT and feet on the LEFT, both swirly eyes, the wavy mouth, ears, hair with the grass tuft, vest with the square patch, rope belt, pouch, grass skirt, both hands, both feet, the club lying on the ground at the right, all colors, outlines, size and art style.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 3:2.
```

### 草地哥布林（monster-1005）施法格第一次重產（手太長，不用）

```text
Image 1 is a battle sprite of a goblin in its idle pose. Draw the SAME goblin again in the SAME art style, size, proportions, colors, outfit and line weight, changing ONLY the arm on the RIGHT side of the picture and the expression.

KEEP EXACTLY as in image 1: the arm on the LEFT side of the picture still holds the wooden club by its handle in its fist in front of the shoulder, with the club resting back over that shoulder and the grey stone head showing behind the head on the right; the head, the long nose, both ears, the hair with the grass tuft, the vest with its square patch on the RIGHT side panel, the rope belt, the small pouch on the RIGHT side of the belt, the grass skirt and both feet.

CHANGE 1: the empty arm on the RIGHT side of the picture (the arm nearer to the viewer) no longer hangs down. It bends across the front of the chest and stretches straight toward the LEFT at chest height, below the fist that holds the club, passing in front of the vest. Its open hand, five fingers spread, palm facing the enemy, reaches out clearly past the left side of the body. The shoulder of this arm stays on the RIGHT side of the body, so the upper arm and forearm are visible crossing the chest from right to left.
CHANGE 2: eyebrows slanted down, mouth open shouting; the eyes stay the same solid black oval dots.

There are exactly two arms and two hands: one fist on the club (left side), one open hand stretched forward (arm coming from the right shoulder). The club must NOT move to the other hand.

No magic effect, no glow, no speed lines, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 草地哥布林（monster-1005）施法格第二次重產（手太短，不用）

```text
Image 1 is a battle sprite of a goblin casting a spell. Image 2 is the same goblin in its idle pose, showing how SHORT its arms really are. Redraw image 1 with ONE correction: the stretched-out arm is far too long.

CORRECTION: the empty arm (coming from the shoulder on the RIGHT side of the picture) must have the same short, stubby length and the same thickness as the hanging arm in image 2 — from shoulder to fingertips no longer than from its shoulder down to the bottom of the belt pouch in image 2. The arm is bent at the elbow: the short upper arm goes down and forward beside the chest, and the short forearm points toward the LEFT in front of the chest. Because the arm is short, the open hand ends IN FRONT OF THE CHEST, around the middle-left edge of the vest, just below the fist that holds the club. The hand must NOT reach past the end of the club handle or past the left side of the body by more than half a hand. The hand is the same small size as in image 2, open, five fingers spread, palm pushed toward the enemy on the left.

KEEP EXACTLY as in image 1: the other arm holding the club in the fist on the LEFT side of the picture with the club resting back over the shoulder, the stone head behind the head, the head, the angry eyebrows, solid black dot eyes, shouting mouth, long nose, ears, hair with the grass tuft, vest with the square patch, rope belt, pouch, grass skirt, feet, colors, outlines, size and art style.

Exactly two arms and two hands. No magic effect, no glow, no speed lines, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）立繪補腳（現用）

```text
Image 1 is a finished monster portrait of a green-wind bee. Redraw the SAME picture with ONE correction: the number of legs. A bee has SIX legs, but only four are drawn.

CORRECTION: draw exactly SIX short dark-brown legs, in three pairs, all attached to the underside of the fluffy green chest (the thorax, right behind the head) — none of them attached to the striped abdomen and none to the face.
- Three NEAR legs (on the side closer to the viewer): evenly spaced side by side, full size, drawn like the legs in image 1 (two rounded segments each).
- Three FAR legs (on the other side of the body): each one is visible in the gap just to the LEFT of a near leg, a little smaller, a little higher and a slightly darker brown, partly behind the body.
Count them: near 1, near 2, near 3, far 1, far 2, far 3 = 6 legs, all six feet clearly separated and countable, not overlapping each other completely.

The single small dark stinger stays exactly where it is: at the very tip of the striped abdomen, on the right, growing out of the last stripe. Only one stinger.

KEEP EXACTLY as in image 1 everything else: the pose facing left, the face, the smile, the eyebrows, the eyes, both curly antennae, the leafy green fur, the cream chin, the stripes, all four wings with their swirl pattern, the colors, the clean dark ink outlines, the soft matte watercolor shading, the size and the position in the image.

Background: fully transparent (PNG with a real alpha channel). No shadow, no ground, no scenery, no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）待機格補腳（現用）

```text
Image 1 is a battle sprite of a green-wind bee (idle, hovering, facing left). Image 2 is the same bee's portrait, showing its correct SIX legs: three bigger near legs and three smaller far legs, all under the fluffy green chest. Redraw image 1 with ONE correction, the number of legs (only five are drawn):

CORRECTION: under the fluffy green chest draw three near legs, evenly spaced, and three far legs, a little smaller, higher and darker, one visible in the gap just to the LEFT of each near leg. All six hang down from the green chest, none from the striped abdomen.

Count the legs before finishing: near 1, near 2, near 3, far 1, far 2, far 3 = exactly SIX legs, all six feet separated and countable, none hidden, none extra. Legs are short, rounded, dark brown, in the same simple sticker style as in image 1. There is exactly ONE stinger: the small dark sharp cone at the very tip of the striped abdomen, exactly where it is in image 1.

KEEP EXACTLY as in image 1 everything else: the pose, the face, the smile, both antennae, the fur, the stripes, the wings, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）受擊格第一次補腳（腳黏在一起，不用）

```text
Image 1 is a battle sprite of a green-wind bee (being hit, knocked back to the right). Image 2 is the same bee's portrait, showing its correct SIX legs: three bigger near legs and three smaller far legs, all under the fluffy green chest. Redraw image 1 with ONE correction, the number of legs (only four are drawn):

CORRECTION: on the LEFT side of the fluffy green chest draw six legs flung out toward the left in a fan, from top to bottom alternating near, far, near, far, near, far — near legs bigger, far legs a little smaller and darker. All six grow from the green chest, none from the striped abdomen.

Count the legs before finishing: near 1, near 2, near 3, far 1, far 2, far 3 = exactly SIX legs, all six feet separated and countable, none hidden, none extra. Legs are short, rounded, dark brown, in the same simple sticker style as in image 1. There is exactly ONE stinger: the small dark sharp cone at the very tip of the striped abdomen, exactly where it is in image 1.

KEEP EXACTLY as in image 1 everything else: the tilted pose, the > < eyes and wavy mouth, both antennae, the fur, the stripes, the wings, the stinger pointing down, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）倒下格第一次（腳長在條紋上，不用）

```text
Image 1 is a battle sprite of a green-wind bee (lying on its back, knocked out, head on the right, abdomen on the left). Image 2 is the same bee's portrait, showing its correct SIX legs: three bigger near legs and three smaller far legs, all under the fluffy green chest. Redraw image 1 with TWO corrections, the legs and the face:

CORRECTION 1, LEGS (only four are drawn, some of them on the striped abdomen): draw six legs sticking up into the air, side by side in a row, alternating near, far, near, far, near, far — near legs bigger, far legs a little smaller and darker. All six grow from the belly side of the fluffy GREEN CHEST (the green part right next to the head), which faces up. NO leg grows from the striped abdomen: the whole top edge of the stripes is bare. Make the green chest a little longer if needed so the six legs fit.
CORRECTION 2, FACE: the bee lies on its back, so its face must be UPSIDE DOWN, as if the head of a standing bee had been turned top to bottom: the cream chin is at the TOP of the head, next to the legs; the wavy mouth is ABOVE the two swirly eyes; the forehead with its leafy green tuft and both antennae are at the BOTTOM of the head, near the ground, the antennae lying on the ground toward the right.

Count the legs before finishing: near 1, near 2, near 3, far 1, far 2, far 3 = exactly SIX legs, all six feet separated and countable, none hidden, none extra. Legs are short, rounded, dark brown, in the same simple sticker style as in image 1. There is exactly ONE stinger: the small dark sharp cone at the very tip of the striped abdomen, exactly where it is in image 1.

KEEP EXACTLY as in image 1 everything else: the lying pose with the head on the right, the swirly eyes, the striped abdomen on the left with the stinger pointing left, the wings lying flat on the ground under the body, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）倒下格第二次（翻身，12/23 換掉）

```text
Image 1 is a battle sprite of a green-wind bee lying on its back, knocked out, head on the right, striped abdomen on the left. It has six legs sticking up. Image 2 is the same bee's portrait. Redraw image 1 with ONE correction: the position of the legs.

CORRECTION: the leftmost leg grows from the striped abdomen, and the rightmost ones grow from the face. That is wrong. All SIX legs must grow from the fluffy GREEN CHEST only — the green part between the stripes and the cream face. Make the green chest a little longer so that all six fit, and put the six legs side by side along its top edge, alternating big near leg, small far leg, big, small, big, small. The base of every leg is hidden in the green fur. The whole top edge of the striped abdomen is bare, and the cream face has no leg in front of it.

Count: exactly SIX legs, all six feet separated and countable. Exactly ONE stinger, at the tip of the striped abdomen, pointing left.

KEEP EXACTLY as in image 1 everything else: the lying pose, the UPSIDE-DOWN face (cream chin at the top, wavy mouth above the two swirly eyes, leafy green tuft at the bottom), both antennae lying on the ground to the right, the wings flat on the ground, the stripes, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）撲擊格第二次（8 隻腳，不用）

```text
Image 1 is a battle sprite of a green-wind bee in its stinging attack, facing left. It has only FOUR legs, all full-size, in a row under the fluffy green chest; call them leg A, B, C, D from left to right. Image 2 is the same bee's portrait, showing its correct six legs. Redraw image 1 with ONE correction: add exactly TWO more legs.

CORRECTION: keep legs A, B, C and D exactly where they are and exactly as they are. Add only two small far legs, a little smaller, shorter and darker, growing from the same lower edge of the green chest, partly behind it: one in the gap between leg B and leg C, and one in the gap between leg C and leg D. Do not add any leg to the left of leg A, between A and B, or to the right of leg D.

Total: 4 + 2 = exactly SIX legs, all six feet separated and countable. Not seven. There is exactly ONE stinger, the dark sharp cone at the tip of the curled striped abdomen, exactly where it is in image 1, pointing left; the legs do not touch it.

KEEP EXACTLY as in image 1 everything else: the curled pose, the angry face with the open mouth, the solid black oval eyes, both antennae, the fur, the stripes, the wings, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）撲擊格第三次（7 隻腳，不用）

```text
Image 1 is a battle sprite of a green-wind bee in its stinging attack, facing left; its legs are WRONG (wrong number, messy). Image 2 is the same bee in its idle pose; its legs are CORRECT. Redraw image 1 with ONE correction: replace all of its legs.

STEP 1: remove every leg from image 1, including the one beside the cheek on the left. The face and the scalloped lower edge of the green chest are now clean and bare.
STEP 2: copy the row of legs from image 2 onto the lower edge of the green chest: exactly SIX legs side by side in ONE single row, from left to right: small, BIG, small, BIG, small, BIG. Same leg shapes as in image 2. There is a clear gap between neighbours, and all feet hang down freely in the empty space above the curled abdomen, shortened a little if needed so that they do not touch the abdomen or the stinger. The row starts below the chin and ends where the abdomen begins. No leg anywhere else: none beside the face, none behind another leg, no second row.

Three BIG + three small = SIX legs in total. Not five, not seven, not eight.

There is exactly ONE stinger, the dark sharp cone at the tip of the curled striped abdomen, exactly where it is in image 1, pointing left.

KEEP EXACTLY as in image 1 everything else: the curled pose, the angry face with the open mouth, the solid black oval eyes, both antennae, the fur, the stripes, the wings, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）撲擊格換姿勢（腳像水滴，接著改下一段）

```text
Image 1 is a battle sprite of a green-wind bee in its idle pose, facing left. Draw the SAME bee, same art style, size, proportions, colors and line weight, in a NEW pose: a quick stinging attack toward the left.

POSE: the whole bee is simply tilted, like image 1 rotated about 35 degrees so that its rear end drops down: the head is at the upper left and still looks at the hero on the left, the body slopes down toward the lower right, and the striped abdomen is tucked slightly forward under it so that the stinger points DOWN and to the LEFT. It is a small, natural tilt with only a gentle bend. The abdomen keeps the SAME short, plump egg shape, the same size and the same number of stripes as in image 1. It is NOT long, NOT a tail, NOT curled like a letter C, and it does not reach past the face.

STINGER: exactly ONE small dark sharp cone, growing out of the tip of the striped abdomen after the last stripe, clearly visible against empty space.

LEGS: exactly SIX legs like in image 1, in one row under the green chest from left to right: small, BIG, small, BIG, small, BIG (three big near legs, three small far legs). They reach forward toward the lower left, as if about to grab. They are spread apart like the fingers of an open hand, with a clear empty gap between every two neighbouring feet. They do not touch the stinger or the abdomen.

WINGS: swept back toward the upper right, same shapes and swirls as in image 1. FACE: solid black oval eyes as in image 1, eyebrows slanted down, mouth open shouting. Antennae swept slightly back.

No effects, no speed lines, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）撲擊格微微傾斜（附上一段的成品，不用）

```text
Image 1 is a battle sprite of a green-wind bee (a stinging attack toward the left). Image 2 is the same bee in its idle pose, showing the correct shape of its legs and of its stinger. Redraw image 1 with TWO small corrections:

LEG SHAPE: the six legs are drawn like teardrops hanging on thin stems. That is wrong. Draw each of the six legs like the legs in image 2: a short, sturdy, rounded bean shape with an EVEN thickness from top to bottom, slightly bent, its upper end tucked under the green fur so that it clearly grows out of the chest. No thin stems, no teardrops. Keep the number (exactly SIX: three big, three small, alternating), the place and the direction of every leg as in image 1, and keep a clear empty gap between neighbouring legs so that none of them touch.

STINGER: it is too small and half hidden. Draw it like the stinger in image 2: one sharp dark cone of the same size as in image 2, growing straight out of the center of the tip of the abdomen, right after the last stripe, pointing down and to the left. The whole cone is visible against empty space.

KEEP EXACTLY as in image 1 everything else: the pose and the tilt of the body, the face, both antennae, the fur, the short plump striped abdomen, the wings, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）受擊格腳分開（腳像水滴，接著改下一段）

```text
Image 1 is a battle sprite of a green-wind bee being hit and knocked back to the right. Its six legs are bunched together into one clump. Image 2 is the same bee in its idle pose, showing six clearly separated legs. Redraw image 1 with ONE correction: spread the legs apart.

CORRECTION: exactly SIX legs (three big near legs, three small far legs) flung outward from the green chest toward the LEFT and the LOWER LEFT, spread in a wide fan like the fingers of an open hand. Going around the fan from the upper left to the bottom: small, BIG, small, BIG, small, BIG. Each leg grows from its OWN place along the left and lower-left edge of the fluffy green chest, a clear distance from the next one, and points in its own direction. There is a clear empty gap between every two neighbouring legs along their whole length, from the fur to the foot; no leg touches or overlaps another. The legs are short and thick with rounded feet, like in image 2. The green chest may be a little bigger to give them room. No leg grows from the face or from the striped abdomen.

KEEP EXACTLY as in image 1 everything else: the tilted pose, the > < eyes and wavy mouth, both antennae flung back, the fur, the stripes, the bent wings, the single stinger at the tip of the abdomen pointing down, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）受擊格（現用，附上一段的成品）

```text
Image 1 is a battle sprite of a green-wind bee (being hit, knocked back to the right). Image 2 is the same bee in its idle pose, showing the correct shape of its legs. Redraw image 1 with ONE small correction:

LEG SHAPE: the six legs are drawn like teardrops hanging on thin stems. That is wrong. Draw each of the six legs like the legs in image 2: a short, sturdy, rounded bean shape with an EVEN thickness from top to bottom, slightly bent, its upper end tucked under the green fur so that it clearly grows out of the chest. No thin stems, no teardrops. Keep the number (exactly SIX: three big, three small, alternating), the place and the direction of every leg as in image 1, and keep a clear empty gap between neighbouring legs so that none of them touch.

KEEP EXACTLY as in image 1 everything else: the pose and the tilt of the body, the face, both antennae, the fur, the short plump striped abdomen, the wings, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）撲擊格後仰第一次（腳長在腹部上，接著改下一段）

```text
Image 1 is a battle sprite of a green-wind bee in its idle pose, facing left. Draw the SAME bee, same art style, size, proportions, colors and line weight, in a NEW pose: it leans back in the air and stabs with its stinger toward the enemy on the LEFT.

POSE, seen from the side: the bee is reclining in the air like someone leaning far back in a deck chair, about halfway between sitting upright and lying flat (its back is tilted about 40 degrees from the ground, NOT fully horizontal, NOT lying on the ground). The HEAD is at the UPPER RIGHT. The body slopes from the head down to the LEFT. The striped ABDOMEN is at the LOWER LEFT and is thrust forward, so its rounded rear end leads the attack and is the part nearest to the enemy. The belly side faces up and to the left; the back faces down and to the right.

ABDOMEN: the SAME short, plump egg shape, same size and same number of stripes as in image 1. Not stretched, not a tail, not curled.

STINGER: exactly ONE dark sharp cone of the same size as in image 1, growing out of the center of the tip of the abdomen, right after the last stripe, pointing straight LEFT (very slightly down) at the enemy. It is the leftmost point of the whole drawing, with empty space around it.

HEAD: upright enough to look over its own belly at the enemy on the left; the face is right side up, in three-quarter view facing left, solid black oval eyes as in image 1, eyebrows slanted down, mouth open shouting. Both antennae swept back to the right.

LEGS: exactly SIX legs, all growing from the green fluffy chest (between the head and the abdomen) on the belly side, pointing up and to the left into empty space above the abdomen, in one row: small, BIG, small, BIG, small, BIG. Sturdy bean-shaped legs with an even thickness as in image 1, spread like the fingers of an open hand, with a clear empty gap between every two neighbouring legs. They do not cover the face, the abdomen or the stinger.

WINGS: the same wings as in image 1, attached to its back, spread out behind it toward the right and lower right, holding it in the air.

No effects, no speed lines, no white sticker border, no shadow, no ground, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）撲擊格後仰第二次（7 隻腳，接著改下一段）

```text
Image 1 is a battle sprite of a green-wind bee leaning back in the air and stabbing with its stinger toward the left. Image 2 is the same bee in its idle pose, showing the correct shape and size of its legs and stinger. Redraw image 1 with TWO small corrections:

CORRECTION 1, LEGS: in image 1 the legs run along the top of the striped abdomen on a strip of green fur. That is wrong. Remove that strip of green fur: the whole upper edge of the striped abdomen is bare, with the stripes reaching up to a clean dark outline. All SIX legs grow only from the fluffy green CHEST, the part between the abdomen and the face. Draw them close together in one compact row on the upper left side of the chest, directly in front of the face and below the chin, pointing up-left over the abdomen into empty space: small, BIG, small, BIG, small, BIG. They are about two thirds as large as in image 1, sturdy bean shapes with an even thickness like the legs in image 2 (no thin stems, no teardrops), fanned out like the fingers of an open hand with a small clear gap between neighbours. They do not cover the eyes or the mouth. Make the green chest slightly longer if needed so that all six fit. Exactly SIX legs, all countable.

CORRECTION 2, STINGER: make the stinger about one and a half times larger, one sharp dark cone growing straight out of the leftmost point of the rounded abdomen, pointing LEFT at the enemy, the leftmost point of the drawing.

KEEP EXACTLY as in image 1 everything else: the leaning-back pose and its angle, the angry face, both antennae swept back, the fur, the short plump striped abdomen, the wings, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）撲擊格沒有腳的底圖（現用，腳由程式畫）

```text
Image 1 is a battle sprite of a green-wind bee leaning back in the air and stabbing with its stinger toward the left. Redraw it with ONE change: remove ALL of its legs. The legs will be added later by hand as a separate layer.

RESULT: the bee has NO legs at all — no brown shapes anywhere except the stinger. Where the legs were, there is only the fluffy green CHEST between the chin and the striped abdomen. The chest is a rounded, bulging green fluffy shape with a scalloped fur edge, like a thick fluffy collar; its upper-left edge is a clean, unbroken dark outline that slopes from the chin down to the abdomen, clearly visible against empty space. No strip of green fur runs along the top of the striped abdomen: the abdomen's own upper edge is bare, with the stripes reaching the clean dark outline.

KEEP EXACTLY as in image 1 everything else: the leaning-back pose and its angle, the angry face with the open mouth, both antennae swept back, the fur of the head, the short plump striped abdomen, the big dark stinger pointing left, the wings, the colors, the thick dark-brown outlines, the flat soft shading, the size and proportions.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 香茅史萊姆（monster-1001）施法格（現用）

```text
Image 1 is a battle sprite of a lemongrass slime in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts with the LEMONGRASS LEAVES on its head: the jelly body leans forward to the left and is slightly squashed, and the whole bundle of long lemongrass blades is swung forward so that the tips of the blades point straight LEFT at the enemy, like a brush aimed at a target. The straw band stays at the base of the bundle. The body is one smooth rounded drop shape: NO arm, NO bump, NO tentacle sticking out.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); eyebrows slanted down, mouth open in a small shout.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 草帽菇（monster-1002）施法格（現用）

```text
Image 1 is a battle sprite of a straw-hat mushroom in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts by puffing out its CHEEKS, about to blow spores at the enemy: it stands with both feet planted, slightly crouched, its round body squashed a little lower and wider than in image 1, face turned to the LEFT. HAT RULE: the straw hat sits STRAIGHT and centered on its head exactly as in image 1: same shape, same size, same angle, the brim level and covering the head evenly on both sides, the red ribbon and bow in the same place. The hat is NOT tilted, NOT tipped forward and NOT slipping off. Both short arms are pressed back against the sides of the body, little fists clenched. NO arm is raised or stretched out.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); eyebrows slanted down, both cheeks puffed out very round, lips pursed into a small round O pointing left.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）施法格（現用）

```text
Image 1 is a battle sprite of a green-wind bee in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts with its WINGS: it hovers exactly as in image 1, but its four wings are raised high and spread wide open like a fan above its back, all four clearly visible with their swirl patterns, as if about to beat them and send a gust of wind to the left. Both antennae point forward to the left. The SIX legs stay exactly as in image 1, hanging down under the green chest (three big, three small, alternating); NO leg is stretched forward. The single stinger stays at the tip of the abdomen on the right.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); eyebrows slanted down, mouth open in a shout.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 草原飛兔（monster-1004）施法格（現用）

```text
Image 1 is a battle sprite of a meadow flying hare in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts with its long EARS: it crouches on all four paws like a real hare, both front paws on the ground, body low and tense, and both long ears are swung forward so that their tips point LEFT at the enemy. The leaf scarf flutters behind it to the right. NO paw is raised or stretched out.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); eyebrows slanted down, mouth open in a shout.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 泥蟾（monster-1006）施法格（現用）

```text
Image 1 is a battle sprite of a mud toad in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts with its THROAT and MOUTH: it sits like a real toad, both front feet planted flat on the ground, the pale throat sac blown up into one huge round balloon under its chin, the head lifted and the wide mouth just opening toward the LEFT, as if about to spit at the enemy. NO front foot is raised or stretched out.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); eyebrows slanted down, wide mouth slightly open.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 白沙蟹（monster-1007）施法格（現用）

```text
Image 1 is a battle sprite of a white-sand crab in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts with its MOUTH: it stands firmly on its legs with the front of its shell tilted up, so that the small round mouth faces the enemy on the LEFT, as if about to blow bubbles; the eye stalks lean forward to the left. Both claws are folded down in front of it, resting on the ground and closed: the BIG claw on the RIGHT side of the picture and the SMALL claw on the LEFT side, exactly as in image 1. NO claw is raised or stretched out. The spiral seashell and the seaweed stay on top of the shell.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); eyebrows slanted down, cheeks puffed, mouth a small round O.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 洞穴棕熊（monster-1009）施法格（現用）

```text
Image 1 is a battle sprite of a cave brown bear in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts with a ROAR: it stands upright on its hind legs, chest puffed out, both front legs hanging down and slightly back at its sides, and it stretches its neck and head forward to the LEFT, muzzle pointing at the enemy, mouth wide open in a mighty roar. NO paw is raised or stretched forward. The moss and pebbles on its shoulders stay.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); eyebrows slanted down, mouth open very wide with small rounded teeth.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 謎語貓（monster-1011）施法格（現用）

```text
Image 1 is a battle sprite of a riddle cat in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts with its question-mark TAIL: it stands low on its hind legs with both front paws held down against its body, and its long tail is raised high and arched forward over its head, so that the curled question-mark tip hangs in front of and above its face and points LEFT at the enemy, like a wand. The tail has the same length, thickness and pale tip as in image 1 and clearly starts at its back end on the right. The starry scarf stays. NO paw is raised or stretched out.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); one eyebrow raised, a sly closed smile.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 草帽菇（monster-1002）施法格第一次（帽子歪，不用）

```text
Image 1 is a battle sprite of a straw-hat mushroom in its idle pose, facing left. Image 2 is the portrait of the same monster, showing its design. Draw the SAME monster as in image 1, with the same art style, size, proportions, colors, outfit and line weight, in a NEW pose: casting a spell toward the enemy on the LEFT.

POSE: It casts with its STRAW HAT: it stands with both feet planted and bows its head forward so that the round crown of the straw hat is aimed at the LEFT, toward the enemy, as if about to puff spores out of it. The face is still visible under the brim, looking up at the enemy. Both short arms hang down close to the body. NO arm is raised or stretched out.

It is an animal-like monster, not a person: it must not gesture with a hand. The pose must look natural for its kind of body and clearly different from the idle pose.

FACE: the same simple solid black oval dot eyes as in image 1 (no eye whites, no irises, no pupils); eyebrows slanted down, cheeks puffed, mouth pressed shut.

The whole monster faces LEFT in three-quarter view, fully inside the image with a clear margin. Same rendering as image 1: thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone, muted matte colors.

Do NOT draw any magic effect, glow, bubbles, spores, wind lines, spit, dust or speed lines. No white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）倒下格趴著（現用，沒有腳的底圖，腳由程式畫）

```text
Image 1 is a finished row of five battle poses of the same green-wind bee; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
In image 1, pose 5 is only a rough guide: a plain copy of pose 1. Turn that copy into the bee knocked out on the ground, the right way up, NOT turned over, facing LEFT.
KEEP from the guide, unchanged: the head (same round shape, size, position over the chest, view, leafy tuft, cream face), the fluffy green chest, the round striped abdomen with its cream and green stripes and exactly ONE dark stinger at its tip pointing right. Do not make the head wider and do not make the body longer.
CHANGE only these things:
1. The body sinks down until the chin, the chest and the abdomen all rest flat on the ground.
2. The two curled antennae hang limp: the left one droops to the left in front of the head, the right one droops backward to the right over the top of the head. Neither covers an eye.
3. The same three wings as in the guide droop, folded down limp to the right over the back and the abdomen.
4. The face: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles. A wavy mouth BELOW the eyes, no eyebrows.
5. The legs: draw NO legs at all. The lower edge of the green chest is just clean fluffy fur on the ground; the legs are added later.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 綠風蜂（monster-1003）倒下格趴著第一次（頭被拉寬、腳 5 隻，不用）

```text
Image 1 is a finished row of five battle poses of the same green-wind bee; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: the bee is NOT turned over any more. It is the right way up, facing LEFT like in pose 1 (head on the left, striped abdomen on the right), and has dropped flat onto its belly on the ground, worn out: the chin rests on the ground at the left, the fluffy green chest and the striped abdomen lie on the ground behind it, sagging a little flatter than in pose 1. The head is the same round shape, size and three-quarter view as in pose 1, with the same leafy green tuft and cream face. The two curled antennae droop limply forward and down. The same wings as in pose 1 hang down limp and folded backward over the abdomen, wilted, NOT spread upward. The abdomen has the same cream and green stripes and exactly ONE dark stinger at its tip, pointing right along the ground.
Legs: exactly SIX short dark-brown bean-shaped legs as in pose 1, limp, lying sprawled on the ground in one row in front of the body, all growing from under the GREEN CHEST only, clear gaps between them, all six feet countable. No leg grows from the face or from the stripes.
Face, the right way up, where pose 1's face is: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles. A wavy mouth BELOW the eyes, no eyebrows.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 泥蟾（monster-1006）倒下格趴著（現用）

```text
Image 1 is a finished row of five battle poses of the same mud toad; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: the toad is NOT turned over any more. It is the right way up, facing LEFT like in pose 1, and has collapsed flat onto its belly like a melted pancake: the whole body is lower and wider than in pose 1, the chin and the pale throat rest squashed on the ground at the left, the back sags low. The head has the same shape, warts and three-quarter view as in pose 1, only lower. The purple-brown mud stays on the head and back exactly where it is in pose 1, and so does the little cluster of yellow warts on the back.
Legs: the legs gave way and lie sprawled flat on the ground: the near front leg stretched limply forward to the left with its webbed foot flat, the far front foot peeking out at the far left beside the chin, the near hind leg splayed out to the back right with its webbed foot flat. Exactly these THREE feet are visible, normal length, as in pose 1; the fourth is hidden behind the body, do not draw it. The belly is not shown.
Face, the right way up, where pose 1's face is: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles. The same two small nostrils between them, a wide wavy mouth BELOW the eyes along the upper edge of the pale throat, no eyebrows.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 白沙蟹（monster-1007）倒下格趴著（現用）

```text
Image 1 is a finished row of five battle poses of the same white sand crab; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: the crab is NOT turned over any more. It is the right way up, facing LEFT like in pose 1, the shell on top, and has collapsed flat onto its belly: the legs gave way, so the shell sits low, almost touching the ground, tilted a tiny bit, and the face rests with its chin on the ground under the front edge of the shell. The shell has the same shape, speckles and three-quarter view as in pose 1; the pink snail shell and the green seaweed on top are the same, the seaweed hanging limp down over the shell to the right.
Claws: the BIG claw is on the RIGHT side of the picture and the SMALL claw on the LEFT side, exactly as in pose 1, same size and shape as in pose 1; both lie limp and open flat on the ground in front, not covering the face.
Legs: exactly FOUR short jointed legs as in pose 1, two on the left and two on the right, sprawled out flat sideways on the ground, all four tips visible and separate.
Face, the right way up: the two short eye stalks stand where they are in pose 1 but lean limply outward, and the eyes on them: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles. A wavy mouth BELOW the eyes, no eyebrows.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 綠風蜂（monster-1003）立繪臉改奶油色（現用）

```text
Image 1 is a finished monster portrait of a green-wind bee. Image 2 is the battle sprite of the SAME bee; it only shows the correct color of the FACE. Redraw image 1 with ONE correction: the color of the face.

CORRECTION: in image 1 the area around the eyes and the mouth is green and only the chin is cream. That is wrong. As in image 2, the WHOLE FACE is pale cream: everything inside the ring of leafy green fur — around both eyes, between the eyes, around the mouth, both cheeks and the chin — is one continuous cream area, the same pale cream as the chin in image 1, reaching up to just under the green leafy fringe on the forehead. The green fringe on top, the green tufts on both sides of the face and the rest of the head stay green; where the cream meets the green on the far-right cheek it fades softly, as in image 2.

KEEP EXACTLY as in image 1 everything else: the eyes with their small highlights, the eyebrows, the smile, both curly antennae, the leafy green fur, the stripes, the four wings with their swirls, the six legs, the single stinger, the pose facing left, the size and the position in the image, all other shapes and colors, the clean dark ink outlines, the soft matte watercolor shading. Do not add anything. Background: fully transparent (PNG with a real alpha channel). No shadow, no ground, no scenery, no text. Aspect ratio 1:1.
```

### 草原飛兔（monster-1004）立繪鼻子（現用）

```text
Image 1 is a finished monster portrait of a meadow hopper rabbit. Redraw the SAME picture with ONE correction: the nose and the mouth.

CORRECTION: in image 1 the nose sticks out at the far left edge of the face, far away from the mouth. That is wrong. A rabbit's face in this three-quarter view: the small rounded triangular dusty-pink-brown nose sits BETWEEN the two eyes horizontally, a little below them, on the front of a small, softly rounded cream muzzle; a very short line goes down from the nose, and the mouth starts right there, directly under the nose — a small confident smile, one side a little higher. Nose, short line and mouth belong together as one little group, placed slightly left of the middle of the face because the head is turned to the left. The left outline of the face is now one smooth rounded cheek with NO nose on it.

KEEP EXACTLY as in image 1 everything else: both dark eyes with their highlights and their positions, the eyebrows, the head shape, the fur tuft on the forehead, both long ears, the tuft of grass, the leaf scarf, the cream chest, the paws, the feet, the white tail, the pose facing left, the size and the position in the image, all other shapes and colors, the clean dark ink outlines, the soft matte watercolor shading. Do not add anything. Background: fully transparent (PNG with a real alpha channel). No shadow, no ground, no scenery, no text. Aspect ratio 1:1.
```

### 草原飛兔（monster-1004）戰鬥圖鼻子（現用）

```text
Image 1 is a finished row of five battle poses of the same meadow hopper rabbit. Image 2 is its corrected portrait: look at where the NOSE and the MOUTH are there. Redraw the row of image 1 and change ONLY the nose and the mouth of the five faces.

CORRECTION: in poses 1, 2 and 3 of image 1 the nose sticks out at the far left edge of the face, away from the mouth; in poses 4 and 5 the nose is missing. In ALL FIVE poses draw the face as in image 2: a small rounded triangular dusty-pink-brown nose BETWEEN the two eyes horizontally, a little below them; a very short line goes down from it; the mouth starts right there, directly under the nose. Nose, short line and mouth are one little group. The nose has the same size, shape and color in every pose. The left outline of the face is one smooth rounded cheek with NO nose on it.

The mouths directly under that nose:
(1) idle: a small confident smile;
(2) attack: open in a shout;
(3) cast: open in a shout;
(4) hit: a short wavy mouth;
(5) defeated, lying on the ground: a short wavy mouth. The two eyes stay swirly: ONE spiral line winding outward from the center with an open end.
The nose tilts together with the head in every pose. Exactly one nose and one mouth per face.

KEEP EXACTLY as in image 1 everything else: the five poses, their order and positions, the eyes, the eyebrows, the head shapes, ears, tufts, grass, scarf, paws, tails, the colors, sizes, thick dark outlines, soft matte shading and the wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```
