# 精鍊石道具圖：樣張（2026-12-27）

使用者的要求：「先產幾張樣品」。使用者看過後選甲「天然原礦」，等級分四階、有名字的 11 種各有專屬造型；整批見最後一節。

- 工具：Codex（思考程度 low），一張 3×2 共 6 顆，透明背景。
- 6 顆：白、紅、藍 LV1；紅 LV10；黑暗、鳳凰。
- 魔石已經是切割過的寶石，所以精鍊石不畫成寶石，小圖才分得出來。
- 參考圖 1：神力秘藥（`8a7c67f6`）和攻擊魔石（`325dc0b1`）並排，只取畫法。乙另附參考圖 2：以前的鋼鐵精鍊石（`56102d85`）。
- 工作檔：`.design-work/work/refine-stones/`。`cut.py` 切成單顆、輸出 160×160（長邊 88% 置中）與 `preview.png`。

重跑（在工作檔資料夾，輸出檔名要換新的）：

```bash
S=../../../.claude/skills/ebo-character-art/scripts/codex_image.sh
zsh $S raw-A.png A.txt ref-style.png
zsh $S raw-B.png B.txt ref-style.png ref-slab.png
uv run -q --with pillow --with numpy --with scipy python cut.py
```

## 甲：天然原礦

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge. The cut gem in image 1 is a DIFFERENT kind of item: the new icons must not look like faceted jewels.
Create ONE sheet, landscape 3:2, on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly SIX separate icons in a grid of 3 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
All six are REFINING STONES: one chunky lump of raw coloured mineral ore, wider than tall, with a rugged irregular rock silhouette, a few broad chipped planes and a matte stony surface. The colour of the mineral fills the whole stone.
Top row, the plain low-grade stones, the very same rock shape three times in three colours:
1. WHITE: milky off-white quartz ore with cool grey shading, clearly white but readable on a cream background.
2. RED: brick-to-crimson red ore.
3. BLUE: clear royal blue ore.
Bottom row, the finer stones:
4. RED, HIGHEST GRADE: the same red ore as number 2, recognisably the same family and same rock body, but richer and more saturated, with three thick short crystal points grown out of its top and a few broad veins of gold running through the rock.
5. DARKNESS: a named special stone. Near-black obsidian ore with a deep violet inner sheen; its broken top opens like a crescent-shaped hollow showing violet inside.
6. PHOENIX: a named special stone. Warm orange-to-gold ore whose silhouette suggests a folded flame-like wing sweeping up on one side, with broad feather-shaped planes going from crimson at the base to bright gold at the tips. Still a stone, not a bird.

Rules: every icon is shown from the same three-quarter view, centred in its cell, similar size. They will be displayed as small as 40 pixels, so each one needs one simple bold silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. Outline thickness the same on all six. No text, letters or numbers, no frame, no hands, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.
```

## 乙：刻紋石磚

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge. Image 2 is an older icon of a refining stone from this game: keep its idea, a thick stone tablet with a glowing carved mark, but simpler and bolder.
Create ONE sheet, landscape 3:2, on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly SIX separate icons in a grid of 3 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
All six are REFINING STONES: one thick, sturdy hand-cut stone block like a whetstone, slightly tilted, with softly chipped corners and one large simple carved mark (a bold spiral) on its top face. The colour of the stone fills the whole block.
Top row, the plain low-grade stones, the very same block shape three times in three colours, the carved spiral only a darker groove:
1. WHITE: off-white marble with cool grey shading, clearly white but readable on a cream background.
2. RED: brick-to-crimson red stone.
3. BLUE: clear royal blue stone.
Bottom row, the finer stones:
4. RED, HIGHEST GRADE: the same red block as number 2, but polished and more saturated, with the spiral inlaid in bright gold and simple gold caps on the corners.
5. DARKNESS: a named special stone. Near-black block with a deep violet sheen; the carved mark is a bold crescent moon filled with bright violet.
6. PHOENIX: a named special stone. Warm orange-to-gold block, crimson at the base; the carved mark is one bold flame-like wing inlaid in bright gold, and the top edge of the block rises into a simple flame shape.

Rules: every icon is shown from the same three-quarter view, centred in its cell, similar size. They will be displayed as small as 40 pixels, so each one needs one simple bold silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. Outline thickness the same on all six. No text, letters or numbers, no frame, no hands, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.
```

## 整批 72 張（2026-12-27 使用者定案）

現用：已匯入 R2（清單 commit `fa05562c`），180 個道具，同階共用來源圖。備用：上面的樣張，乙「刻紋石磚」使用者沒選（2026-12-27）。

使用者的決定：「3 6 9 10 這樣分／一種就只要4張」「天然原礦吧，有名字的要有專屬造型」。

- 四階：1＝LV1～3、2＝LV4～6、3＝LV7～9、4＝LV10。階級靠輪廓分：基本色依序是沒有水晶、1 根、3 根、5 根加金脈；有名字的是專屬圖樣一階比一階大。只有第 4 階有金色。
- 每種一張 2×2。先產紅色，其他 17 種附兩張參考圖：圖 1＝上面的甲（`raw-A.png`），圖 2＝紅色那張。
- 工作檔：`.design-work/work/refine-stones/full/`。`specs.py` 產生提示詞、`run.sh` 補產還沒有的種類、`cut.py` 切圖與總覽。單顆是 `out/<鍵>-<階>.png`，道具 id 對照是 `map.json`。
- 基本色的鍵：`white` 白、`black` 黑、`blue` 藍、`green` 綠、`red` 紅、`yellow` 黃、`purple` 紫。

| 鍵 | 名稱 | 專屬圖樣 | 四階 |
|---|---|---|---|
| `white-sun` | 白陽 | a SUN: a round disc-shaped sun core set in the front of the rock with thick straight sun rays standing out of the top edge | 1 a rock with a small plain pale-yellow disc showing in its front, no rays; 2 the disc is bigger, with three short rays above; 3 a big disc with five long rays forming a half sunburst; 4 the full sunburst of seven rays, brightest, with broad gold edges on disc and rays |
| `fire-essence` | 火粹 | a single FLAME DROP: one smooth teardrop-shaped flame crystal standing upright in the split top of a dark rock | 1 a dark red-brown rock with one glowing orange crack; 2 a small flame drop peeks out of the split top; 3 a large upright flame drop held by two rock halves; 4 a tall triple-tongued flame drop, brightest, with broad gold veins on the rock |
| `azure` | 蔚藍 | a SKY: rounded cloud-like white lobes around a tall sky-blue crystal | 1 a pale sky-blue rock with one white cloud-like band; 2 one small sky-blue crystal rising from round white lobes; 3 a tall sky-blue crystal with two smaller ones, more white lobes; 4 a tall crystal spire ringed by white lobes, with broad gold edges |
| `sea-source` | 海源 | an OCEAN WAVE: the stone rises into a curling wave | 1 a teal rock with one low rounded swell; 2 the top lifts into a small curling wave; 3 a big curling wave with a white crest; 4 a towering double wave with white crests and broad gold edges, one round pearl under the curl |
| `venom` | 毒沉 | a POISON POOL: a bowl-like hollow full of thick toxic green ooze that drips over the rim | 1 a dark olive rock with a small shallow green puddle on top; 2 a deeper pool with one thick drip; 3 a brimming pool with three thick drips and two big round bubbles; 4 an overflowing pool with a tall round-bubble crown, brightest green, with broad gold veins on the rock |
| `red-lotus` | 紅蓮 | a LOTUS FLOWER: broad pointed stone petals opening from the rock | 1 a crimson rock shaped like a closed bud with two petal planes; 2 a half-open bud with three petals; 3 an open lotus with five broad petals; 4 a full double-layered lotus with a gold heart and broad gold petal edges |
| `spring-song` | 詠春 | a SPRING SPROUT: young green stone leaves and pink blossoms growing on the rock | 1 a pale green rock with one small folded leaf; 2 two leaves opening upward; 3 two big leaves with one large five-petal pink blossom; 4 a crown of leaves with three large pink blossoms, with broad gold edges |
| `heresy` | 非道 | THORNS: a sinister rock with curved horn-like spikes | 1 a dark maroon rock with one short blunt spike; 2 two short curved horns; 3 four long curved horns pointing in different directions; 4 a savage crown of long horns around a round blood-red core, with broad gold edges. No face, no eyes, no skull |
| `light` | 光明 | a HALO: a four-pointed star crystal with a ring | 1 a pearl-white rock with a small four-pointed star shape cut in its front; 2 a small four-pointed star crystal standing on top; 3 a large four-pointed star crystal; 4 a large radiant four-pointed star crystal inside one thick golden ring attached to the rock |
| `darkness` | 黑暗 | a CRESCENT MOON: the broken top of the rock opens like a crescent hollow showing violet inside, like the fifth stone in image 1 | 1 a black rock with a small violet notch in its top; 2 a clear crescent hollow with violet inside; 3 a deep crescent whose two tips rise into long points, vivid violet; 4 a great upright crescent moon of black stone lined with brightest violet, with broad gold edges |
| `phoenix` | 鳳凰 | a PHOENIX WING: broad feather-shaped planes sweeping up like a flame, like the sixth stone in image 1 | 1 a crimson-orange rock with two short feather planes on one side; 2 a small wing of four feathers; 3 a big swept-up wing exactly like image 1; 4 two great wings sweeping up on both sides around a golden core, broad gold edges. Still a stone, not a bird, no head |

### 紅（基本色範本）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 is an approved sheet of REFINING STONES from this game: copy its rendering exactly - dark-brown hand-inked outline of even weight, watercolor washes with a little paper grain, matte chipped raw ore, same three-quarter view.
Create ONE sheet, square 1:1, on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly FOUR separate icons in a grid of 2 columns by 2 rows, wide empty gaps, nothing overlapping or touching the sheet edge.
All four are the SAME kind of stone at four rising grades, recognisably one family: same main colour, same rock body, same viewing angle. The grade must be readable from the SILHOUETTE alone at 32 pixels: each grade is clearly taller and richer than the one before.
Order: grade 1 top left, grade 2 top right, grade 3 bottom left, grade 4 bottom right.
Colour: brick-to-crimson red.
Grade 1: the plain low lump of ore exactly like the second stone of image 1, wider than tall, no crystals.
Grade 2: the same lump with ONE short thick crystal point standing on its top.
Grade 3: the same lump, more saturated, with THREE tall thick crystal points on top, the middle one highest.
Grade 4: the same lump, richest colour, crowned by a big cluster of FIVE thick crystal points fanning out, and broad bright gold veins running through the rock.
Only grade 4 has gold metal on it; grades 1 to 3 have none.
Rules: each icon centred in its cell. They are displayed as small as 32 pixels, so use simple bold shapes, one clearly dominant colour, strong light-dark contrast and NO tiny details. No text, letters or numbers, no frame, no ground, no drop shadow, no glow, sparks or particles outside the object, no loose pieces, no watermark. The objects are fully opaque.
```

### 藍（其他基本色只換 Colour 那行）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 is an approved sheet of REFINING STONES from this game: copy its rendering exactly - dark-brown hand-inked outline of even weight, watercolor washes with a little paper grain, matte chipped raw ore, same three-quarter view. Image 2 is the finished red family: draw the very same four stones, same shapes, same crystals, same gold veins, same layout, and change only the mineral colour.
Create ONE sheet, square 1:1, on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly FOUR separate icons in a grid of 2 columns by 2 rows, wide empty gaps, nothing overlapping or touching the sheet edge.
All four are the SAME kind of stone at four rising grades, recognisably one family: same main colour, same rock body, same viewing angle. The grade must be readable from the SILHOUETTE alone at 32 pixels: each grade is clearly taller and richer than the one before.
Order: grade 1 top left, grade 2 top right, grade 3 bottom left, grade 4 bottom right.
Colour: clear royal blue.
Grade 1: the plain low lump of ore exactly like the second stone of image 1, wider than tall, no crystals.
Grade 2: the same lump with ONE short thick crystal point standing on its top.
Grade 3: the same lump, more saturated, with THREE tall thick crystal points on top, the middle one highest.
Grade 4: the same lump, richest colour, crowned by a big cluster of FIVE thick crystal points fanning out, and broad bright gold veins running through the rock.
Only grade 4 has gold metal on it; grades 1 to 3 have none.
Rules: each icon centred in its cell. They are displayed as small as 32 pixels, so use simple bold shapes, one clearly dominant colour, strong light-dark contrast and NO tiny details. No text, letters or numbers, no frame, no ground, no drop shadow, no glow, sparks or particles outside the object, no loose pieces, no watermark. The objects are fully opaque.
```

### 白陽（其他有名字的換 Colour、圖樣與四階）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 is an approved sheet of REFINING STONES from this game: copy its rendering exactly - dark-brown hand-inked outline of even weight, watercolor washes with a little paper grain, matte chipped raw ore, same three-quarter view. Image 2 is the finished plain red family: it shows how strongly the grade must grow from one icon to the next and how large the icons sit in the sheet. The new stone is a rarer special kind with its own shape, so do NOT copy its crystal points.
Create ONE sheet, square 1:1, on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly FOUR separate icons in a grid of 2 columns by 2 rows, wide empty gaps, nothing overlapping or touching the sheet edge.
All four are the SAME kind of stone at four rising grades, recognisably one family: same main colour, same rock body, same viewing angle. The grade must be readable from the SILHOUETTE alone at 32 pixels: each grade is clearly taller and richer than the one before.
Order: grade 1 top left, grade 2 top right, grade 3 bottom left, grade 4 bottom right.
Colour: ivory-white stone with pale sunny yellow.
This stone's own motif is a SUN: a round disc-shaped sun core set in the front of the rock with thick straight sun rays standing out of the top edge. It stays a chunky piece of raw ore carrying that motif, not a separate object.
Grades: 1 a rock with a small plain pale-yellow disc showing in its front, no rays; 2 the disc is bigger, with three short rays above; 3 a big disc with five long rays forming a half sunburst; 4 the full sunburst of seven rays, brightest, with broad gold edges on disc and rays.
Only grade 4 has gold metal on it; grades 1 to 3 have none.
Rules: each icon centred in its cell. They are displayed as small as 32 pixels, so use simple bold shapes, one clearly dominant colour, strong light-dark contrast and NO tiny details. No text, letters or numbers, no frame, no ground, no drop shadow, no glow, sparks or particles outside the object, no loose pieces, no watermark. The objects are fully opaque.
```
