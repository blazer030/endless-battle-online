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
