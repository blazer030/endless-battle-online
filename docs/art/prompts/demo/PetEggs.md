# 寵物蛋道具圖（2026-12-28）

使用者要求「趁空檔讓design 出每個地區的蛋的圖好了」，整批看過後「我覺得ok」。

- 現用：21 顆，一個地點一顆，道具編號 `region-egg-<地點編號>`。沒有備用圖，每張都只產一次。
- 工具：Codex（思考程度 low），直接出透明底。
- 造型：21 顆同一個蛋形，每顆一個主色、一種蛋殼花紋、一個會改變輪廓的當地特徵，參考各地點的戰鬥背景與怪物。
- 定案時知道、沒有改的：天空之城、靜止之城顏色偏淺，在淺色格子上較不顯眼；上面有葉子、皇冠、鹿角、錶環、犄角的（1、7、8、19、21）縮進格子後蛋身小一點。
- 參考圖：圖 1＝`ref-style.png`（同精鍊石、魔石）；B、C、D 三張另附圖 2＝`raw-A.png`，蛋形與筆觸才會一致。
- 工作檔：`.design-work/work/eggs/`。`specs.py` 是設計與提示詞、`cut.py` 切圖與檢查；成品 `out/region-egg-<編號>.png`（原尺寸）、`out160/region-egg-<編號>.png`（160×160，長邊 88%）、`overview.png`。

重跑（在工作檔資料夾，輸出檔名要換新的）：

```bash
S=../../../.claude/skills/ebo-character-art/scripts/codex_image.sh
python3 specs.py
zsh $S raw-A.png A.txt ref-style.png
print -l B C D | xargs -P3 -I{} zsh $S raw-{}.png {}.txt ref-style.png raw-A.png
uv run -q --with pillow --with numpy --with scipy python cut.py
```

## A：中央平原、王者之路、星落河谷、水晶之間、冷峰寒地、日沒碉堡（`raw-A.png`）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.

Create ONE wide landscape sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 6 separate icons in a grid of 3 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Every icon is one PET EGG that hatches a monster of one region. All eggs have exactly the same body: the same plump upright egg, a little wider at the bottom, same size, same angle, seen straight from the front, whole and unhatched. What differs is the shell colour, ONE bold shell pattern and ONE regional feature.
In order, left to right, top to bottom:
1. GREEN MEADOW. Fresh grass-green shell with large paler leaf-shaped spots; two broad young leaves sprout from the very top.
2. ROAD OF KINGS. Royal blue shell with one bold gold diamond pattern row; a chunky gold crown sits on the top.
3. VALLEY OF FALLEN STARS. Deep indigo-violet night-sky shell with one large golden comet star whose tail sweeps in a curve round the shell, plus three small stars.
4. CRYSTAL HALL. The whole egg is cut from one icy pink-to-lilac crystal: large flat facets, sharp facet edges, still a clear egg outline; opaque.
5. FROZEN PEAKS. Light ice-blue shell; a thick cap of white snow covers the top and hangs down in three pointed icicles.
6. SUNSET FORTRESS. Gunmetal grey riveted steel shell with one large brass cogwheel on the front whose centre is a glowing orange lens; the cog slightly overlaps the outline on the right.

Rules: they will be displayed as small as 32 pixels, so each egg needs one clearly dominant colour, a big simple pattern, strong light-dark contrast and NO tiny details. The egg body must stay the main thing: added parts (leaves, wings, crown and so on) are small and hug the egg, at most a quarter of its height. Outline thickness the same on all icons. No nest, no face or mouth, no legs, no text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## B：試鍊洞窟、黑暗沼澤、迷霧森林、古代遺跡、久遠戰場、幻獸森林（`raw-B.png`）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is an approved sheet of six pet eggs from this same set: copy their egg shape, size in the cell, outline weight, viewing angle, lighting and amount of detail exactly. Do NOT repeat any of those six designs.
Create ONE wide landscape sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 6 separate icons in a grid of 3 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Every icon is one PET EGG that hatches a monster of one region. All eggs have exactly the same body: the same plump upright egg, a little wider at the bottom, same size, same angle, seen straight from the front, whole and unhatched. What differs is the shell colour, ONE bold shell pattern and ONE regional feature.
In order, left to right, top to bottom:
1. LANTERN-LIT MINE CAVE. Warm brown rough rock shell with a few big chipped planes; one cluster of chunky pink and sky-blue crystals grows from the lower right side.
2. DARK SWAMP. Murky dark olive shell; thick glossy purple slime is poured over the top and runs down in three fat drips.
3. MISTY FAIRY FOREST. Pale lavender shell with wide white curling mist swirls; a pair of small rounded butterfly wings in mint green sits on the left and right side.
4. ANCIENT RUINS. Pale grey weathered stone shell with one wide carved band of simple square spirals round the middle; a green ivy vine with a few big leaves drapes diagonally across it.
5. OLD BATTLEFIELD. Rusty burnt-orange shell held by two dark iron bands with big rivets; a small torn orange-red pennant on a short broken pole sticks out at the upper right.
6. ENCHANTED BEAST FOREST. Deep teal shell with big round pale-yellow glowing spots; a pair of short thick golden-brown deer antlers grows from the top.

Rules: they will be displayed as small as 32 pixels, so each egg needs one clearly dominant colour, a big simple pattern, strong light-dark contrast and NO tiny details. The egg body must stay the main thing: added parts (leaves, wings, crown and so on) are small and hug the egg, at most a quarter of its height. Outline thickness the same on all icons. No nest, no face or mouth, no legs, no text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## C：灼熱荒漠、無淵洞窟、天空之城、失落古船、最果之島、廢棄洞窟（`raw-C.png`）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is an approved sheet of six pet eggs from this same set: copy their egg shape, size in the cell, outline weight, viewing angle, lighting and amount of detail exactly. Do NOT repeat any of those six designs.
Create ONE wide landscape sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 6 separate icons in a grid of 3 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Every icon is one PET EGG that hatches a monster of one region. All eggs have exactly the same body: the same plump upright egg, a little wider at the bottom, same size, same angle, seen straight from the front, whole and unhatched. What differs is the shell colour, ONE bold shell pattern and ONE regional feature.
In order, left to right, top to bottom:
1. SCORCHING DESERT. Golden sand-yellow shell with bold wavy dune stripes in darker ochre; a round turquoise sun-disc jewel in a gold ring on the front.
2. BOTTOMLESS ABYSS CAVE. Near-black purple rock shell split by jagged bright acid-green glowing cracks; short thick dark stone spikes jut out around the lower half.
3. CITY IN THE SKY. Clean white shell with a gold band round the middle; a pair of white feathered wings folded at the left and right side; a puff of white-blue cloud round the bottom.
4. LOST ANCIENT SHIP. Shell of dark navy weathered ship planks with a few pale round barnacles; a thick tan rope is wound round the middle and holds one iron anchor on the front.
5. FARTHEST TROPICAL ISLAND. Upper half warm coral-orange, lower half bright turquoise sea with one bold white foam wave line between them; two green palm fronds arch from the top.
6. ABANDONED LABORATORY CAVE. Sickly pale yellow-green shell with one big darker patch sewn on with thick black stitches, and a strip of off-white bandage wound diagonally.

Rules: they will be displayed as small as 32 pixels, so each egg needs one clearly dominant colour, a big simple pattern, strong light-dark contrast and NO tiny details. The egg body must stay the main thing: added parts (leaves, wings, crown and so on) are small and hug the egg, at most a quarter of its height. Outline thickness the same on all icons. No nest, no face or mouth, no legs, no text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## D：靜止之城、黑曜神廟、血之魔域（`raw-D.png`）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is an approved sheet of six pet eggs from this same set: copy their egg shape, size in the cell, outline weight, viewing angle, lighting and amount of detail exactly. Do NOT repeat any of those six designs.
Create ONE wide landscape sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 3 separate icons in a grid of 3 columns by 1 row, generous empty gaps, nothing overlapping or touching the sheet edge.
Every icon is one PET EGG that hatches a monster of one region. All eggs have exactly the same body: the same plump upright egg, a little wider at the bottom, same size, same angle, seen straight from the front, whole and unhatched. What differs is the shell colour, ONE bold shell pattern and ONE regional feature.
In order, left to right, top to bottom:
1. CITY WHERE TIME STOPPED. Dusty ivory shell; the front is a large round clock face with only four plain hour marks and two bold black hands, in a tarnished dark-bronze ring; a small bronze ring handle on top, like a pocket watch.
2. OBSIDIAN TEMPLE. Glossy black volcanic glass shell with big conchoidal chips; one large calm violet eye, half open, on the front; two small violet flames lick up from the lower sides.
3. BLOOD REALM. Deep crimson shell with darker red thorn-like jagged pattern from below; a pair of small black-red bat wings at the sides and two short black horns on top.

Rules: they will be displayed as small as 32 pixels, so each egg needs one clearly dominant colour, a big simple pattern, strong light-dark contrast and NO tiny details. The egg body must stay the main thing: added parts (leaves, wings, crown and so on) are small and hug the egg, at most a quarter of its height. Outline thickness the same on all icons. No nest, no face or mouth, no legs, no text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```
