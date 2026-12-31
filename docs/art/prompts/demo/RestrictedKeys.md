# 禁區鑰匙與稀有怪素材道具圖（2026-12-31）

使用者要求「可以用那個地區的稀有怪的掉落物合成」「然後專屬素材和鑰匙也可以先出圖」，看過直立版後「定案並上傳」。

| 地點 | 素材（稀有怪） | 鑰匙 |
|---|---|---|
| 廢棄洞窟 | `item-3441` 零號核心（零號實驗體 1183） | `item-1338` 洞窟鑰匙 |
| 日沒碉堡 | `item-3442` 守備官徽印（末代守備官 1193） | `item-1339` 日末鑰匙 |
| 靜止之城 | `item-3443` 停擺的秒針（最後一刻 1203） | `item-1405` 靜止鑰匙 |
| 黑曜神廟 | `item-3444` 無名神殘片（無名神的半身 1211） | `item-1522` 黑曜鑰匙 |

- 工具：Codex（思考程度 low），直接出透明底。
- 造型：素材取自怪物立繪上的東西；鑰匙沿用同一個地點素材的顏色與材質，四把同樣的柄、同樣的齒，靠頭的形狀分辨。
- 備用：鑰匙第一版是斜的（`raw-K.png`、`v1-diagonal/`），2026-12-31 使用者改成直立：「鑰匙我想做成直的就好，日末鑰匙上方也要是正的」。
- 定案時知道、沒有改的：停擺的秒針有點像短劍；靜止鑰匙顏色偏淡，在小格子裡較不顯眼。
- 參考圖：圖 1＝`ref-style.png`（同精鍊石、魔石、寵物蛋）；素材的圖 2＝四隻怪的立繪並排（`monsters.png`）；鑰匙第一版的圖 2＝`raw-M.png`，直立版的圖 2＝`raw-K.png`。
- 工作檔：`.design-work/work/keys/`。`specs.py` 是提示詞、`cut.py` 切圖與檢查；成品 `out/<道具編號>.png`（原尺寸）、`out160/<道具編號>.png`（160×160，長邊 88%）、`overview.png`。

重跑（在工作檔資料夾，輸出檔名要換新的）：

```bash
S=../../../.claude/skills/ebo-character-art/scripts/codex_image.sh
zsh $S raw-M.png M.txt ref-style.png monsters.png
zsh $S raw-K.png K.txt ref-style.png raw-M.png        # 斜的那版；提示詞是 specs.py 的 K_DIAGONAL
zsh $S raw-K2.png K2.txt ref-style.png raw-K.png      # 直立版
uv run -q --with pillow --with numpy --with scipy python cut.py
```

## 素材（`raw-M.png`，現用）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 shows four bosses of this game, from left to right A, B, C, D. Use it only for the colours, materials and emblem of the trophy each one leaves behind; do NOT draw the bosses.

Create ONE square sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 4 separate icons in a grid of 2 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Every icon is ONE trophy taken from one boss, seen from the front. In order, left to right, top to bottom:
1. From boss A, the CORE OF NUMBER ZERO: one big round orb of glowing lime-green liquid, held inside a thick upright oval ring of pewter-grey metal with four big rivets, like the ring behind boss A; two chunky pale sea-green crystal shards grow from the lower part of the ring.
2. From boss B, the CASTELLAN'S BADGE: a heavy brass half sun, a half disc with exactly five short broad rays standing on a thick straight bar, glowing sunset-orange in the middle, mounted on a small indigo-blue iron shield; one short brick-red cloth ribbon with two tails hangs below.
3. From boss C, the STOPPED SECOND HAND: one single large clock hand of antique silver, placed diagonally with its tip at the upper right: a broad, chunky, long leaf-shaped blade like one ray of the crown of boss C, a round hub, and a short tail with a ring; a pale violet light fills a long slot in the blade; a wisp of smoky slate-blue cloth is wound once round the hub.
4. From boss D, the SHARD OF THE NAMELESS GOD: one big, jagged, upright shard of matte black obsidian with a few large charcoal facets, broken off below; in its middle ONE vertical, open, amber-gold eye; two or three bold old-gold cracks run out from the eye.

Rules: they will be displayed as small as 32 pixels, so each icon needs a bold chunky silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. All four have the same visual size and the same outline thickness. No characters, no hands, no text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## 鑰匙，直立版（`raw-K2.png`，現用）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is a sheet of four finished keys of this same set, drawn at a diagonal angle: 1 top left, 2 top right, 3 bottom left, 4 bottom right. Redraw the SAME four keys, with the same design, colours, materials, outline weight and lighting, but standing perfectly UPRIGHT.

Create ONE square sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 4 separate icons in a grid of 2 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Every key is seen straight from the front and stands exactly vertical: the big head at the top, the straight vertical shaft in the middle, the bit at the bottom. The centre of the head, the collar and the shaft lie on ONE vertical line. All four keys have exactly the same height, the same shaft and the same bit: two broad square teeth pointing to the RIGHT. Keep them stout: a short thick shaft, and a big head that takes up about half of the whole height. In order, left to right, top to bottom:
1. CAVE KEY: pewter-grey; a round riveted ring holding the glowing lime-green orb, upright and symmetrical, one pale sea-green crystal at the lower left and one at the lower right of the ring; off-white linen bandage wound round the shaft.
2. SUNSET KEY: indigo-blue iron with brass edges; the head is the fan-shaped brass half sun, perfectly level and left-right symmetrical: its flat base is exactly horizontal and sits centred on top of the shaft, the middle one of its five rays points straight up, sunset-orange centre; a brick-red cloth tied round the collar, one short tail on each side.
3. STILL KEY: antique silver; the head is the round ivory clock face with only four plain hour marks exactly at top, right, bottom and left, and the same two dark hands; the pale violet gem in the collar, centred.
4. OBSIDIAN KEY: matte black obsidian with old-gold cracks; the head is the pointed faceted obsidian piece with its tip pointing straight up and ONE exactly vertical amber-gold eye in its centre; old-gold collar.

Rules: they will be displayed as small as 32 pixels, so each icon needs a bold chunky silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. All four have the same visual size and the same outline thickness. No characters, no hands, no text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

## 鑰匙，斜的那版（`raw-K.png`，直立版的參考圖）

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is an approved sheet of four trophies from this same set: 1 top left, 2 top right, 3 bottom left, 4 bottom right. Copy their colours, materials, outline weight, lighting and amount of detail exactly. Do NOT repeat the trophies themselves; draw the keys that are forged from them.

Create ONE square sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 4 separate icons in a grid of 2 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Every icon is ONE old, chunky door key that opens one sealed region. All four keys are clearly one set with exactly the same build: the same size and the same diagonal angle, the big head at the upper left and the bit at the lower right, a short thick round shaft with one collar under the head, and the same simple bit with two broad square teeth pointing to the lower left. What differs is the material colour and the shape of the big head, which takes up almost half of the key. In order, left to right, top to bottom:
1. CAVE KEY, abandoned alchemists' laboratory, made from trophy 1: pewter-grey metal; the head is an oval ring with big rivets holding a glowing lime-green orb; a strip of off-white linen bandage wound round the shaft.
2. SUNSET KEY, fallen fortress, made from trophy 2: indigo-blue iron with brass edges; the head is a brass half sun with exactly five short broad rays, a glowing sunset-orange centre; the collar is wrapped in brick-red cloth.
3. STILL KEY, city where time stopped, made from trophy 3: antique silver; the head is a round ivory clock face in a silver ring with only four plain hour marks and two bold dark hands; a small pale violet gem in the collar.
4. OBSIDIAN KEY, temple of the nameless god, made from trophy 4: matte black obsidian with old-gold cracks; the head is a pointed, faceted, almond-shaped piece of obsidian with ONE vertical amber-gold eye in it.

Rules: they will be displayed as small as 32 pixels, so each icon needs a bold chunky silhouette, one clearly dominant colour, strong light-dark contrast and NO tiny details. All four have the same visual size and the same outline thickness. No characters, no hands, no text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```
