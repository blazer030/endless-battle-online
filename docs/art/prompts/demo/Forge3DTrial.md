# 鐵舖櫃檯立體感試做：產圖提示詞

2026-12-11 試做「鐵舖櫃檯」兩種做法（A 重畫、B three.js）時用到的圖。成品是「鐵舖櫃檯立體感試做」，與素材庫分開，所以這裡另外記一份，不由 `build-docs.py` 產生。工作檔在 `.design-work/work/forge3d/`。

## Gemini（agy）：A 版，已產

`{共用畫風}`：

```text
Hand-painted ink-and-watercolor illustration in exactly the same style as the reference images: warm sepia palette, inked outlines, watercolor washes on paper texture, cozy fantasy game art, not photorealistic, not 3D render.
```

### 斜俯視櫃檯 `a-counter`（3:4）

- 參考圖：現在鐵舖畫面的截圖（`ref-current.png`），以及鐵舖背景（`ref-workshop.png`）。

```text
{共用畫風} A heavy wooden blacksmith shop counter seen from the customer's side and from above, looking down at about 40 degrees, so the flat counter top clearly recedes in perspective: the wood planks run away from the viewer and converge toward the back; the far back edge of the counter is a dark wooden rail at the very top of the image. At the bottom of the image is the near FRONT EDGE of the counter: a thick rounded oak lip with an iron strap and rivets running across the full width, and below it a thin band of the counter's darker front panel. The counter top is completely EMPTY: no books, no tools, no papers, no objects at all. Dark worn oak with scratches and soot, the same wood colors as the counter in the first reference. Portrait 3:4 image, the counter fills the whole frame edge to edge. No people, no text, no frame or border.
```

### 四分之三視角帳簿 `a-book-refine`（1:1）

- 參考圖：精鍊帳簿封面（`ref-ledger-refine.png`）、`ref-current.png`。

```text
{共用畫風} The SAME ledger book as the first reference image, closed and lying flat on a table, seen from the front and above at about 40 degrees and turned slightly to the left (three-quarter view), so the cover is foreshortened and the book's THICKNESS is clearly visible: along the bottom the cream page edges (many fine stacked paper lines) between the leather front and back covers, and a narrow strip of the right side page edges. Keep the cover design, colors, metal corner caps, clasp and emblem exactly as in the reference, only seen in perspective. The book alone, centered, on a solid flat pure magenta #FF00FF background. No cast shadow, no table, no other objects, no text.
```

### 四分之三視角帳簿 `a2-book-socket`、`a2-book-synthesis`（1:1，第二輪）

- 第一輪用上一段的提示詞產鑲嵌與合成，結果角度跟精鍊那本對不齊。第二輪改拿精鍊那本當角度參考。
- 參考圖：該本封面（`ref-ledger-socket.png` 或 `ref-ledger-synthesis.png`）、精鍊的四分之三圖（`ref-angle.png`）。

```text
{共用畫風} The SAME ledger book as the first reference image (keep its cover color, emblem, clasp, metal corner caps exactly), drawn closed and lying flat, seen from EXACTLY the same viewing angle, rotation, perspective, proportions and thickness as the book in the second reference image: spine on the left, foreshortened cover, cream page edges visible along the bottom and a narrow strip along the right side. Only the cover design changes to match the first reference. The book alone, centered, on a solid flat pure magenta #FF00FF background. No cast shadow, no table, no other objects, no text.
```

## Nano Banana 3（使用者在 Gemini 網頁版產）：B 版的貼圖（作廢）

- 2026-12-11 使用者看過第一輪後兩個都否決（物件醜、不像櫃檯、動起來假、方向不對都有），這份清單沒產，留作紀錄。

- B 的書頁側邊、書脊目前是程式畫的，桌面是同一張木紋重複鋪。這幾張圖換掉這三樣。
- 參考圖都在 `.design-work/work/forge3d/nb/refs/`。產好的圖存到 `.design-work/work/forge3d/nb/`，用下面寫的檔名。洋紅底由我這邊去背，不用自己去。

### 俯視桌面 `nb-table-top.png`（3:4，必要）

- 參考圖：`ref-counter-current.png`（現在的櫃檯顏色）、`ref-wood.png`（現在的木紋）。

```text
Using the attached images as the style and color reference, paint the empty top surface of a heavy blacksmith shop counter seen from directly above: perfectly top-down, orthographic, no perspective, no vanishing point. Wide dark oak planks run horizontally from the left edge to the right edge of the image, about six planks stacked from top to bottom with thin dark gaps between them, iron nail heads near the plank ends, worn scratches, soot smudges, a few small burn marks and faded ring stains. Every plank has its own grain and wear, so nothing repeats. Same dark worn oak colors as the counter in the first reference. Hand-painted ink-and-watercolor illustration: inked outlines with visible pen strokes, transparent watercolor washes, paper texture, warm sepia palette, cozy fantasy game art, not photorealistic, not a 3D render. Flat even lighting with no light direction: no cast shadows, no highlights, no vignette. The wood fills the whole frame edge to edge. No border, no objects, no text. Portrait 3:4.
```

### 書頁側邊 `nb-page-edge.png`（21:9，必要）

- 參考圖：`ref-book-angle.png`（下緣那排紙邊的畫法）。

```text
Using the attached book as the style reference, paint a straight-on close-up of the page edges of a thick old ledger: the side of the closed stack of paper, seen exactly face-on with no perspective. Hundreds of thin cream and ivory sheets, drawn as fine horizontal ink lines running from the left edge to the right edge of the image, slightly uneven and wavy, a few sheets sticking out a little. Warm brown age stains and grime, darker toward the top and bottom edges, lighter in the middle. Hand-painted ink-and-watercolor illustration: inked outlines with visible pen strokes, transparent watercolor washes, paper texture, warm sepia palette, not photorealistic, not a 3D render. Flat even lighting, no shadows. The paper edges fill the whole frame edge to edge. No book covers, no background, no border, no text. Wide 21:9.
```

### 三本書脊 `nb-spines.png`（9:16，必要）

- 參考圖依序附四張：`ref-ledger-refine.png`、`ref-ledger-socket.png`、`ref-ledger-synthesis.png`、`ref-book-angle.png`（書脊在左側，有交叉縫線）。
- 三本混在一起畫不好時，改成一本一張，各附該本封面與 `ref-book-angle.png`。檔名用 `nb-spine-refine.png`、`nb-spine-socket.png`、`nb-spine-synthesis.png`。

```text
Using the attached ledger books as the reference, paint the SPINES of the three ledgers, each seen straight-on with no perspective, standing side by side as three tall narrow vertical bands with clear magenta gaps between them. From left to right: the brown leather ledger (first reference), the teal leather ledger (second reference), the red leather ledger (third reference). Match each one's leather color, wear and stains, and draw the spine like the left side of the book in the fourth reference: worn rounded leather with crossed stitching and raised horizontal bands, metal caps wrapping the top and bottom ends. Each spine fills the image from top to bottom and is about one eighth as wide as it is tall. No titles, no letters on the spines. Hand-painted ink-and-watercolor illustration: inked outlines with visible pen strokes, transparent watercolor washes, paper texture, not photorealistic, not a 3D render. Flat even lighting, no cast shadow. On a solid flat pure magenta #FF00FF background, one single color with no gradient. No text. Portrait 9:16.
```

### 高解析封面 `nb-cover-refine.png`、`nb-cover-socket.png`、`nb-cover-synthesis.png`（3:4，可選）

- 書在 B 版翻開時會飛到整個螢幕，現在的封面寬只有約 500 px，放大會糊。
- 一本一張，參考圖附該本封面（`ref-ledger-*.png`）。

```text
Redraw the attached ledger book cover at high resolution with exactly the same design: same leather color, emblem, clasp, metal corner caps, stains and wear, same proportions, flat front view with no perspective. Keep the hand-painted ink-and-watercolor look of the reference, with crisp ink lines and visible paper texture. Do not add details, and do not make it more polished, glossy or 3D. The cover alone, centered, filling about 90 percent of the frame, on a solid flat pure magenta #FF00FF background, one single color with no gradient. No shadow, no text. Portrait 3:4, highest resolution.
```

## 第二輪：站在櫃檯前（2026-12-11）

使用者要的是「更像在商店裡，只是視角固定在櫃檯前面」。成品加了一塊 Stand 板，兩個構圖方案。

### grok 構圖草圖（agy 額度用完時改用）

`r2g-s1`（9:16，方案一）：

```text
First-person view of a customer standing right in front of a heavy dark oak shop counter, eye level of a standing adult looking slightly down. The counter runs across the full width of the image; its thick rounded near front edge is at the very bottom of the image and its flat empty top recedes in perspective, filling the lower third of the image, completely empty with no objects on it. Behind the counter, the inside of a small cozy medieval fantasy blacksmith shop seen at eye level: from left to right, a timber post and a plain plaster wall, a wall rack with hammers and tongs hanging, an anvil on a tree stump, and on the right a stone forge with a glowing orange fire and a water barrel; warm firelight; the upper part of the back wall is fairly plain timber and plaster. Nobody behind the counter. hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, no people, no text
```

`r2g-s2`（9:16，方案二）：

```text
First-person view of a customer standing very close to a heavy dark oak shop counter, looking down at it, the counter top fills the lower 45 percent of the image in strong perspective; its thick rounded near front edge is at the very bottom of the image. On the right half of the counter top stands an empty low wooden book rack with a slanted backboard, about knee high, made to hold three large books standing upright side by side; the rest of the counter top is empty. Behind the counter, the inside of a small cozy medieval fantasy blacksmith shop seen at eye level: (同上) Nobody behind the counter. hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, no people, no text
```

### Nano Banana 3：正式圖（使用者選定方案後只產那個方案的）

- 參考圖都在 `.design-work/work/forge3d/nb2/refs/`，產好的圖存到 `.design-work/work/forge3d/nb2/`。
- 洛岡直接畫進場景（他在畫面上本來就不動），帳簿另外產成洋紅底的單張，才能拿起來。

#### 方案一場景 `nb2-s1-scene.png`（9:16）

參考圖依序：`ref-layout-s1.png`（構圖）、`ref-workshop.png`（畫風）、`ref-smith.png`（洛岡）。

```text
Use the first image as the exact composition and camera reference: keep the same first-person view of a customer standing right in front of the shop counter, the same counter shape, size, perspective and position, and the same shop layout behind it (tool rack on the left wall, anvil on a tree stump, stone forge with a glowing fire on the right, water barrel). Repaint the whole scene at high quality in the style of the second image: hand-drawn ink linework with visible pen strokes, transparent watercolor washes on paper texture, warm sepia palette, soft warm firelight, cozy fantasy game art, not photorealistic, not a 3D render. Add the blacksmith from the third image behind the counter, a little left of center, visible from the waist up, both hands resting on the far edge of the counter, facing the viewer with a calm friendly look; the counter hides everything below his waist. Keep his face, short grey hair, grey beard, cream shirt with rolled sleeves and rust-brown leather apron exactly as in the reference; the top of his head is at about one quarter of the image height from the top. The counter top stays completely empty, with no objects at all. Keep the upper right part of the back wall plain, with nothing important there. Portrait 9:16, the scene fills the whole frame edge to edge. No text, no letters, no frame or border.
```

#### 方案一帳簿 `nb2-s1-book-refine.png`、`nb2-s1-book-socket.png`、`nb2-s1-book-synthesis.png`（1:1）

一本一張。參考圖依序：產好的 `nb2-s1-scene.png`（角度與光線）、該本封面 `ref-ledger-*.png`。

```text
Paint the SAME ledger book as the second image, closed and lying flat on the counter top of the first image, seen from exactly the angle and distance at which the middle of that counter top is seen, with the same warm firelight. Keep the cover design, colors, metal corner caps, clasp and emblem exactly as in the second image, only seen in perspective, with the book's thickness and cream page edges visible along the near side. Same hand-drawn ink and watercolor style as the first image. The book alone, centered, on a solid flat pure magenta #FF00FF background, one single color with no gradient. No cast shadow, no counter, no other objects, no text.
```

#### 方案二場景 `nb2-s2-scene.png`（9:16）

參考圖依序：`ref-layout-s2.png`（構圖）、`ref-workshop.png`（畫風）、`ref-smith.png`（洛岡）。

```text
Use the first image as the exact composition and camera reference: keep the same close first-person view looking down at the shop counter that runs diagonally away to the back left, the same counter shape, size, perspective and position, the small wooden book rack on the right part of the counter, and the same shop layout behind it (tools hanging on the wall, anvil on a tree stump, stone forge with a glowing fire, water barrel). Repaint the whole scene at high quality in the style of the second image: hand-drawn ink linework with visible pen strokes, transparent watercolor washes on paper texture, warm sepia palette, soft warm firelight, cozy fantasy game art, not photorealistic, not a 3D render. Add the blacksmith from the third image behind the counter on the left side, visible from the chest up, leaning slightly forward with both hands on the counter, facing the viewer with a calm friendly look; the counter hides everything below his waist. Keep his face, short grey hair, grey beard, cream shirt with rolled sleeves and rust-brown leather apron exactly as in the reference. The book rack stays EMPTY and the rest of the counter top is empty. Keep the upper right part of the back wall plain, with nothing important there. Portrait 9:16, the scene fills the whole frame edge to edge. No text, no letters, no frame or border.
```

#### 方案二帳簿 `nb2-s2-book-refine.png`、`nb2-s2-book-socket.png`、`nb2-s2-book-synthesis.png`（2:3）

一本一張。參考圖依序：產好的 `nb2-s2-scene.png`（角度與光線）、該本封面 `ref-ledger-*.png`。

```text
Paint the SAME ledger book as the second image, closed and standing upright in one slot of the wooden book rack in the first image, seen from exactly the viewing angle of that rack, so its front cover faces toward the viewer's left and is turned about 50 degrees away, with the spine and a little of the page edges visible. Keep the cover design, colors, metal corner caps, clasp and emblem exactly as in the second image, only seen in perspective, with the same warm firelight. Same hand-drawn ink and watercolor style as the first image. The book alone, on a solid flat pure magenta #FF00FF background, one single color with no gradient. No rack, no cast shadow, no other objects, no text.
```
