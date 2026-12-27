# 魔石道具圖（2026-12-27）

使用者的決定：先看甲「切割寶石」、乙「鑲座寶石」，要求「鑲座寶石，用成差不多圓試試」→ 丙「圓形鑲座」；鑲到裝備上「原本的空孔還是在，疊在上面的感覺看看」→「幾乎蓋滿可以，那就用這種方式好了」；「不分級的一起做」；整批看過後「定案」。

- 現用（已匯入 R2，清單 commit `c8d4612a`）：九種 × 五級各一張（45 張）＋頂級六顆，共 51 張。備用：甲、乙的樣張（使用者選了丙，2026-12-27）。
- 工具：Codex（思考程度 low），直接出透明底。
- 五級：鐵框素圓、銅、銀、銀加金圈、全金加四顆小寶石；LV1 沒有圖樣，只靠顏色分種類。
- 鑲在裝備上：空孔圖在底，魔石圖疊在正中，魔石直徑是孔圖的 104%。線上的圖匯入時裁過透明邊、魔石幾乎佔滿 160×160，直接用這個比例；工作檔 `full/out/` 的原檔魔石只佔 88%。
- 定案時知道、沒有改的：力量、智力、敏捷、精神的 LV3 與 LV4 縮小後很像；敏捷像月桂葉、物理攻擊像鋸片、物理護甲不太像盾。
- 參考圖：圖 1＝`ref-style.png`（同精鍊石），圖 2＝九種那張 `raw-C.png`，圖 3＝五級那張 `raw-C5.png`。
- 工作檔：`.design-work/work/magic-stones/`。樣張 `cut.py`；整批 `full/run.sh`（已有的不重產）、`full/cut.py`（切圖與 `overview.png`）；成品 `full/out/<stone.kind>-<級>.png`、`full/out/item-<編號>.png`，道具對照 `full/map.json`。

重跑（在工作檔資料夾，輸出檔名要換新的）：

```bash
S=../../../.claude/skills/ebo-character-art/scripts/codex_image.sh
zsh $S raw-C.png C.txt ref-style.png
zsh $S raw-C5.png C5.txt ref-style.png raw-C.png
zsh full/run.sh
uv run -q --with pillow --with numpy --with scipy python full/cut.py
```

## 九種（LV3，`raw-C.png`）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Create ONE square sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly NINE separate icons in a grid of 3 columns by 3 rows, all about the same size, generous empty gaps, nothing overlapping or touching the sheet edge.
All nine are MAGIC STONES made as round inlay jewels, like thick coins or brooches that fit into a round socket: one large ROUND smooth-cut gem in the centre, held in a thick silver metal ring. The overall outline of every icon is CLOSE TO A CIRCLE, as wide as it is tall, all nine the same diameter. The gem is the same round gem in all nine and fills about two thirds of the width; only its colour changes. Each kind has its own simple bold motif that is part of the ring itself: it hugs the ring and sticks out of the circle only a little, never as long thin parts:
Row 1:
1. STRENGTH: crimson red gem; two thick bull horns curve up along the ring and nearly meet at the top.
2. INTELLIGENCE: royal blue gem; the lower part of the ring is an open book whose two pages curve around the gem.
3. AGILITY: emerald green gem; two folded feathered wings wrap around the left and right of the gem and form the ring.
Row 2:
4. SPIRIT: golden yellow gem; the ring is a big crescent moon, thick at the bottom, its two tips closing at the top.
5. PHYSICAL ATTACK: vivid orange gem; the ring is edged with eight short broad blade points like a round saw.
6. MAGIC ATTACK: deep violet gem; a ring with four broad star points at top, bottom, left and right.
Row 3:
7. PHYSICAL ARMOR: steel grey gem; a very thick plated round shield rim with four big rivets.
8. MAGIC ARMOR: turquoise gem; two slim concentric rings with a clear gap between them, joined by four round knobs.
9. LIFE: rose pink gem; the ring is a plump rounded heart, almost as round as a circle, with a small notch at the top.

Rules: every icon is seen straight from the front, upright, centred in its cell. They will be displayed as small as 32 pixels, so each one needs one simple bold silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. Outline thickness the same on all icons. No text, letters or numbers, no frame around the icons, no hands, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## 五級：力量、物理護甲（`raw-C5.png`）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is the finished sheet of nine magic stones from this set: copy its design language and drawing exactly.
Create ONE wide landscape sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly TEN separate icons in a grid of 5 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Top row: the first stone of image 2 (red, STRENGTH) in five grades, from the lowest on the left to the highest on the right. Bottom row: the seventh stone of image 2 (steel grey, PHYSICAL ARMOR) in the same five grades. Within a row every stone keeps the same silhouette idea and the same colour family, and the grade must be readable at a glance:
The round gem keeps its colour and size ratio, and the outline stays CLOSE TO A CIRCLE in every grade; the metal grows with the grade. Neighbouring grades must look clearly different.
Grade 1: a smaller round gem in a thin plain dark iron ring, no motif yet.
Grade 2: a warm bronze ring with a small simple version of the motif.
Grade 3: a silver ring with the full motif, exactly like image 2.
Grade 4: a thick silver ring with the full motif, a wide bright gold inner band around the gem.
Grade 5: everything in bright gold with the boldest motif, and four small round gems of the same colour set into the ring.

Rules: every icon is seen straight from the front, upright, centred in its cell. They will be displayed as small as 32 pixels, so each one needs one simple bold silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. Outline thickness the same on all icons. No text, letters or numbers, no frame around the icons, no hands, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## 五級：智力、敏捷（其他種類同一段，只換列的說明；全文在 `full/s*.txt`）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is the finished sheet of nine magic stones from this set (numbered left to right, top to bottom). Image 3 is the finished grade sheet of two of them, in five grades from left to right. Copy their design language, drawing and grade system exactly.
Create ONE wide landscape sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 10 separate icons in a grid of 5 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Top row: stone number 2 of image 2. INTELLIGENCE: royal blue gem; the lower part of the ring is an open book whose two pages curve around the gem.
Bottom row: stone number 3 of image 2. AGILITY: emerald green gem; two folded feathered wings wrap around the left and right of the gem and form the ring.
Each row shows that one stone in five grades, lowest on the left, highest on the right. The gem keeps its colour, and the outline stays CLOSE TO A CIRCLE in every grade. Neighbouring grades must look clearly different, and the grade system is exactly the one in image 3:
Grade 1: a smaller round gem in a thin plain dark iron ring, no motif yet.
Grade 2: a warm bronze ring with a small simple version of the motif.
Grade 3: a silver ring with the full motif, exactly like image 2.
Grade 4: the same silver ring and full motif, with a wide bright gold inner band around the gem.
Grade 5: everything in bright gold with the boldest motif, and four small round gems of the same colour set into the ring.

Rules: every icon is seen straight from the front, upright, centred in its cell. They will be displayed as small as 32 pixels, so each one needs one simple bold silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. Outline thickness the same on all icons. No text, letters or numbers, no frame around the icons, no hands, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## 頂級六顆（`full/raw-top.png`）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is a finished sheet of nine magic stones from this set: thick round inlay jewels. Image 3 shows how the ordinary stones grow in grade. Copy their drawing exactly.
Create ONE landscape 3:2 sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly SIX separate icons in a grid of 3 columns by 2 rows, all the same diameter, generous empty gaps, nothing overlapping or touching the sheet edge.
All six are LEGENDARY NAMED MAGIC STONES, a class above the golden stones of image 3. Same construction: one large ROUND gem in the centre inside a thick ring, the overall outline CLOSE TO A CIRCLE so it fits a round socket. But each one is unique, its gem has two colours or a simple bold mark inside, and its ring has its own bold motif that hugs the circle. They must not look like any stone in image 2 or image 3:
Row 1:
1. OVERLORD: a dark blood-red gem fading to black at the rim; the ring is a massive golden lion mane with a small simple lion face at the top.
2. DRAGON GOD: an amber gem with one dark vertical slit like a dragon's eye; the ring is a thick dark-green scaled dragon coiled once around the gem, head resting at the top left.
3. SINKING MOON: a midnight-blue gem with one big pale crescent moon low inside it; the ring is dark blue steel, its lower half shaped as two broad rolling waves.
Row 2:
4. DEMON KING: a black gem with a glowing crimson core; the ring is black metal with two folded bat wings wrapped around the sides and two short horns at the top.
5. STARDUST: a gem blending from deep indigo to pink, with three big simple white-gold stars inside; the ring is pale gold with five short broad star points.
6. ROYAL: a pearly white gem with a light blue shimmer; the ring is polished gold lined with deep royal-red enamel, a simple three-pointed crown forming its top.

Rules: every icon is seen straight from the front, upright, centred in its cell. They will be displayed as small as 32 pixels, so each one needs one simple bold silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. Outline thickness the same on all icons. No text, letters or numbers, no frame around the icons, no hands, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## 備用：甲 切割寶石

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Create ONE square sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly NINE separate icons in a grid of 3 columns by 3 rows, all about the same size, generous empty gaps, nothing overlapping or touching the sheet edge.
All nine are MAGIC STONES: loose, polished, faceted jewels with no metal setting. A few large clean facets each, clear bright highlight on one upper facet. Every stone has its own cut and its own colour:
Row 1:
1. STRENGTH: crimson red, a broad heavy square cut with clipped corners.
2. INTELLIGENCE: royal blue, a tall upright hexagonal cut, pointed at top and bottom.
3. AGILITY: emerald green, a slim leaf-shaped marquise cut leaning slightly to the right.
Row 2:
4. SPIRIT: golden yellow, a smooth teardrop cut with the point up.
5. PHYSICAL ATTACK: vivid orange, a sharp spearhead-shaped kite cut pointing up, wide shoulders.
6. MAGIC ATTACK: deep violet, a bold four-pointed star cut.
Row 3:
7. PHYSICAL ARMOR: steel grey, a sturdy heater-shield-shaped cut.
8. MAGIC ARMOR: turquoise, a round cut with a ring of large facets around a flat round centre.
9. LIFE: rose pink, a plump heart cut.

Rules: every icon is seen straight from the front, upright, centred in its cell. They will be displayed as small as 32 pixels, so each one needs one simple bold silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. Outline thickness the same on all icons. No text, letters or numbers, no frame around the icons, no hands, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.
```

## 備用：乙 鑲座寶石

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Create ONE square sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly NINE separate icons in a grid of 3 columns by 3 rows, all about the same size, generous empty gaps, nothing overlapping or touching the sheet edge.
All nine are MAGIC STONES made as inlay jewels: one large smooth-cut oval gem held in a thick, simple silver metal setting. The gem is the same oval in all nine and only its colour changes; the SETTING has a different bold silhouette for each kind. The gem always fills most of the icon:
Row 1:
1. STRENGTH: crimson red gem, two thick curved bull horns rising from the setting.
2. INTELLIGENCE: royal blue gem, the setting opens at the bottom like the two spread pages of a book.
3. AGILITY: emerald green gem, one simple feathered wing on each side.
Row 2:
4. SPIRIT: golden yellow gem, lying in a big upturned crescent moon.
5. PHYSICAL ATTACK: vivid orange gem, two short thick crossed sword blades behind it.
6. MAGIC ATTACK: deep violet gem, a bold four-pointed star behind it.
Row 3:
7. PHYSICAL ARMOR: steel grey gem, set in the middle of a sturdy shield.
8. MAGIC ARMOR: turquoise gem, inside a thick round ring with four short knobs.
9. LIFE: rose pink gem, set in a plump heart.

Rules: every icon is seen straight from the front, upright, centred in its cell. They will be displayed as small as 32 pixels, so each one needs one simple bold silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. Outline thickness the same on all icons. No text, letters or numbers, no frame around the icons, no hands, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.
```

其他三張的列說明：

- `Top row: stone number 4 of image 2. SPIRIT: golden yellow gem; the ring is a big crescent moon, thick at the bottom, its two tips closing at the top.`
- `Bottom row: stone number 5 of image 2. PHYSICAL ATTACK: vivid orange gem; the ring is edged with short broad curved blade points.`
- `Top row: stone number 6 of image 2. MAGIC ATTACK: deep violet gem; a ring with four broad star points at top, bottom, left and right.`
- `Bottom row: stone number 8 of image 2. MAGIC ARMOR: turquoise gem; two slim concentric rings with a clear gap between them, joined by four round knobs.`
- `The row: stone number 9 of image 2. LIFE: rose pink gem; the ring is a plump rounded heart, almost as round as a circle, with a small notch at the top.`
