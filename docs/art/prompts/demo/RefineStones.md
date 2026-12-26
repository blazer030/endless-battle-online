# 精鍊石道具圖：樣張（2026-12-27）

使用者的要求：「先產幾張樣品」。等級要不要分外觀、有名字的 11 種要不要更高級，都還沒決定。這批只看方向，沒有匯入。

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
