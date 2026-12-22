# 中央大陸新怪物：Codex 風格樣本（2026-12-22）

使用者原話：「先用 CODEX 產其中一隻的 立繪和戰鬥圖，看一下風格沒什麼太大問題」。
只產一隻當樣本，沒有匯入 R2，也沒改內容清單。手寫。

## 挑哪隻

草地哥布林（monster-1005，中央平原綠風草地、白沙海灣，物理、地屬性）。
主 session 建議香茅史萊姆（monster-1001），我換成哥布林，原因：

- 現有的史萊姆立繪和史萊姆戰鬥圖都已經有了，再產一隻史萊姆看不出新東西。
- 43 隻新怪大多有四肢、衣物或武器（熊、骷髏兵、騎士、蛇女），哥布林比較能看出 Codex 處理這類細節的樣子。

## 做法

1. 立繪：Codex 一張 1:1、透明背景。
   - 圖 1：術士（男）水彩立繪 `job-7-male.webp`，只看畫風。
   - 圖 2：冒險示意怪物 `adv-monster-proxy.png`，只看構圖。
2. 戰鬥圖：Codex 一排 5 格（待機、撲擊、施法、受擊、倒下），朝左。
   - 圖 1：戰士貼紙圖 `ref-sticker-warrior.png`，看畫風。
   - 圖 2：第 1 步的立繪，看造型。
   - 圖 3：通用怪物 5 格 `bm-st-monster-generic-codex.png`，看排法。
   - 5 格照 BattleCodex.md「怪物」段，比照通用怪物。
3. 後製：`.design-work/work/monsters-trial/post.py`。
   - 立繪套 `monsters` 內容圖規格：540×540、縮到 513×486 以內、腳底 y=529。
   - 戰鬥圖用 `sticker/prep.py` 的 `sheet()` 切格、對齊腳底、加白貼紙邊。
   - 待機高 250（戰士 280、史萊姆 200），是我的判斷。

兩張都一次就產成（立繪 90 秒、戰鬥圖 80 秒）。
檔案都在 `.design-work/work/monsters-trial/`：

- `mon1005-*-codex.png`：Codex 原圖。
- `monster-1005-*`：後製後的成品。
- `compare-*.png`：對照圖。

## 第 1 步：立繪（原文）

```text
Image 1 is the ART STYLE reference only (not the character): hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture showing through, gentle light and shadow, muted natural palette. Image 2 only shows how a monster picture in this game is framed (one creature, full body, turned to the left) — use only its framing, not its design and not its rendering.

Draw a NEW monster in exactly the art style of image 1 — same line weight, same watercolor washes, same level of detail, not more polished, digital or saturated than image 1:
a GRASSLAND GOBLIN, a small mischievous goblin that lives in windy green meadows. Short and stocky, a big round head (about one third of its height), moss-green skin, two long pointed ears that droop slightly at the tips, small round dark eyes, a long pointy nose, a wide grin showing two small lower fangs. It wears a patched brown leather vest over a bare chest, a skirt made of tied bundles of long meadow grass, a rope belt with a small leather pouch, and bare three-toed feet. A few tufts of grass are tucked behind one ear. It holds a short knobby wooden club with a lump of grey stone bound to its head with rope, resting on its shoulder. Cheeky and a little dangerous, but cute, not scary or gory.

Full body, from the tips of the ears down to the soles of both feet fully inside the image. Body turned to the LEFT in a three-quarter side view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the soles of the feet on a line about 2% above the bottom edge, the creature about 85% of the image height.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

## 第 2 步：戰鬥圖 5 格（原文）

棍子寫成跟立繪同一隻手（畫面左側那隻）。以前的經驗是：參考圖的武器在哪隻手，就會把結果拉回那隻手。

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a grassland goblin with moss-green skin, long pointed ears, a patched brown leather vest, a skirt of tied meadow-grass bundles, a rope belt with a small pouch, bare three-toed feet and a short knobby wooden club with a grey stone bound to its head. Redraw this SAME goblin in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Proportions like image 1: chibi, a big round head, about 2.5 heads tall. Keep the outfit, colors, ears and club of image 2, but simplify the details to the level of image 1.

5 poses in ONE row of 5 cells. All cells are the same size, the goblin is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, every pose (including the club and the ear tips) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view.

CLUB RULE: the club is always held in the same hand as in image 2 — the hand on the LEFT side of its body in the picture (closer to the hero) — gripped by the wooden handle with the fist wrapped fully around it; the stone head is the end away from the fist. The other hand (on the right side of the body in the picture) is empty, a hand with five fingers.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The only two exceptions are cell 4 (eyes squeezed shut, drawn as > <) and cell 5 (swirly eyes).

(1) idle: standing with knees a little bent, the club held in the hand on the left side of the picture and resting back over its shoulder like in image 2, the empty hand in a loose fist at its side; a cheeky grin showing two small lower fangs;
(2) attack: lunging forward to the left with a big step, the club (same hand) swung over and down in front of it toward the left, the stone head lowest and furthest left at the end of the swing; the empty hand thrown back behind it; eyebrows slanted down, mouth wide open shouting;
(3) cast: standing firm, the club (same hand) lowered at its side with the stone head resting near the ground; the empty hand raised up high above its head, palm open, five fingers spread, as if calling out a spell; eyebrows slanted down, mouth open — do NOT draw any magic effect or glow, only the goblin;
(4) hit: knocked back to the right, leaning back with one foot lifted, the club still in the same hand, flung out; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its back on the ground, head toward the left, the club dropped on the ground beside it (not in its hand); swirly eyes, wavy mouth.

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the goblin and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the goblin: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

## 呼叫

```bash
cd .design-work/work/battlemock/codex
zsh gen.sh mon1005-portrait-codex ../../monsters-trial/m1005-portrait.txt ../jobs/portraits/job-7-male.webp ../../../out/adv-monster-proxy.png
zsh gen.sh mon1005-sheet-codex ../../monsters-trial/m1005-sheet.txt ref-sticker-warrior.png ../../monsters-trial/mon1005-portrait-codex.png ./bm-st-monster-generic-codex.png
cd ../../monsters-trial && uv run -q --with pillow --with numpy --with scipy python post.py
```

## 第二輪（2026-12-22，使用者看過第一版之後）

使用者說：「戰鬥圖還行，但我立繪比較想要接近這樣的卡通風格」，附的圖是素材庫的草原史萊姆（Gemini 那張光滑賽璐璐）。
使用者另外說：「施法動作應該要手往前，倒下倒錯地方(但這個可以程式轉是還好)」。

- 第一版的水彩立繪留檔：`monster-1005-portrait-540-watercolor.png`，沒採用。
- 立繪重產成卡通風，一次就成（90 秒）。
  - 圖 1：使用者貼的史萊姆 `ref-slime-user.png`，看畫風。
  - 圖 2：第一版水彩立繪，看造型。
  - 成品 `mon1005-portrait2-codex.png`。
- 施法格只重產這一格（附整排戰鬥圖），手往前伸、棍子垂在腿邊，一次就成（80 秒）。
  - 換進原本那排時，縮到待機高的 0.97。
  - 棍子換到另一隻手了：要讓往前伸的那隻手是空的。
- 倒下格在 `post.py` 左右翻轉，改成頭朝後倒，沒有重產。
- 其他三格不動。

### 卡通風立繪（原文）

```text
Image 1 is the ART STYLE reference only (not the character): a cute cartoon RPG monster picture with a bold, smooth dark outline, clean glossy cel shading with soft gradients, crisp white specular highlights, rounded simple shapes, and simple solid black dot eyes with one tiny white highlight. Ignore its background. Image 2 is the monster design — keep its design (who it is, its outfit, colors and club), but NOT its watercolor rendering and NOT its level of detail.

Redraw the SAME GRASSLAND GOBLIN from image 2 in exactly the art style of image 1: moss-green skin, two long pointed ears, a long pointy nose, a wide grin with two small lower fangs, a patched brown leather vest, a skirt of tied meadow-grass bundles, a rope belt with a small leather pouch, bare three-toed feet, and a short wooden club with a grey stone bound to its head with rope, resting on its shoulder in the same hand as in image 2. A small tuft of grass behind one ear.

Make it as cute and rounded as image 1: a big round head (about 40% of its height), a short plump body, short limbs, soft rounded shapes everywhere. The eyes are simple solid black dots with one tiny white highlight like image 1 — no eye whites, no irises. Simplify the details to the level of image 1: the skin, hair and grass skirt are smooth shapes with a few clean shading tones and glossy highlights — no fur strands, no hatching, no fine texture lines. No watercolor, no paper texture, no sketchy lines.

Full body, from the tips of the ears down to the soles of both feet fully inside the image. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the soles of the feet on a line about 2% above the bottom edge, the creature about 85% of the image height.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 施法格（原文）

```text
Image 1 is the battle sprite sheet of this exact goblin (5 poses in one row, a chibi sticker style). Draw ONE new pose of the SAME goblin, in exactly the same art style, proportions, outfit, colors, ears, face and club as image 1, at the same size as the goblin in image 1: casting a spell at the hero.

The goblin faces LEFT (the hero is on the left), three-quarter view, standing firm with feet apart. One arm is thrust straight FORWARD toward the left at chest height, the arm fully extended in front of the body, the open palm facing the hero with five fingers spread — this forward hand is the most important part of the pose and must clearly point at the left edge of the image. The other hand holds the club lowered down by its leg, the stone head near the ground, the fist wrapped fully around the wooden handle. Eyebrows slanted down, mouth open as if shouting a spell; the eyes are simple solid black oval dots exactly like image 1.

Do NOT raise any hand above the head. Do NOT draw any magic effect, glow, sparkle, dust or speed lines — only the goblin.

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do NOT draw a white sticker border and do NOT draw a shadow under the goblin. No scenery.

Background: fully transparent (PNG with a real alpha channel) — no color fill, no white, no checkerboard pattern, no floor, no frame, no text. Aspect ratio 1:1.
```

```bash
cd .design-work/work/battlemock/codex
zsh gen.sh mon1005-portrait2-codex ../../monsters-trial/m1005-portrait-cartoon.txt ../../monsters-trial/ref-slime-user.png ../../monsters-trial/mon1005-portrait-codex.png
zsh gen.sh mon1005-cast-codex ../../monsters-trial/m1005-cast.txt ../../monsters-trial/mon1005-sheet-codex.png
```

## 第三輪（2026-12-22）：霧面、參考職業立繪

使用者看第二版後問：「不是要讓他這麼光滑，還是應該拿職業的立繪圖作參考？」

- 第一版其實已經拿職業立繪（術士男）當畫風參考，結果毛髮、草裙的細節太多、偏粗糙。
- 這版改成附三張參考圖，一次就成（80 秒）：
  - 圖 1：二階馴獸師（男）立繪 `tier2-portraits/raw2/m-tamer.png`，看畫法：乾淨墨線、淡淡的水彩陰影、霧面。
  - 圖 2：史萊姆，只看簡化程度，不看亮面。
  - 圖 3：第二版，看造型與姿勢。
- 提示詞寫明：不要塑膠反光、白色高光、亮邊，也不要毛的紋理和排線。
- 結果：造型跟第二版一樣圓潤，表面改成霧面、顏色偏淡。
- 三版並排：`compare-portrait-3ways.png`（`cmp3.py` 產生）。

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is the monster design — keep who it is, its outfit, colors, pose and club.

Draw the SAME GRASSLAND GOBLIN as image 3, rendered like image 1: moss-green skin, two long pointed ears, a long pointy nose, a wide grin with two small lower fangs, small dark eyes, a patched brown leather vest, a skirt of tied meadow-grass bundles, a rope belt with a small leather pouch, bare three-toed feet, a short wooden club with a grey stone bound to its head with rope resting on its shoulder in the same hand as image 3, a small tuft of grass behind one ear.

Keep it cute and rounded like image 3 (a big round head, short plump body), but the surface must be MATTE like image 1: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly like image 1, with only a few subtle lighter areas. Keep the details simple: smooth skin, a few clean strands of hair, grass blades drawn as simple shapes — no fur texture, no hatching, no sketchy scratchy lines.

Full body, from the tips of the ears down to the soles of both feet fully inside the image. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the soles of the feet on a line about 2% above the bottom edge, the creature about 85% of the image height.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

```bash
cd .design-work/work/battlemock/codex
zsh gen.sh mon1005-portrait3-codex ../../monsters-trial/m1005-portrait-jobstyle.txt ../../tier2-portraits/raw2/m-tamer.png ../../monsters-trial/ref-slime-user.png ../../monsters-trial/mon1005-portrait2-codex.png
```

## 定案（2026-12-22）

使用者選第 3 版。之後的怪物立繪都照第三輪的寫法產：
- 參考圖 1：職業立繪，看畫法。
- 參考圖 2：史萊姆，只看簡化程度。
- 參考圖 3：造型圖。新怪物沒有造型圖時，用文字描述造型。
- 表面霧面，不要反光、白色高光，也不要毛的紋理與排線。

戰鬥圖照第一輪的 5 格寫法；施法格要寫明手往前伸。倒下格要頭朝後（朝右）倒，畫反了就在後製翻轉。

- 樣本立繪：`.design-work/work/monsters-trial/monster-1005-portrait-540.png`，第 3 版。
- 前兩版留檔：`-watercolor`、`-glossy`。
