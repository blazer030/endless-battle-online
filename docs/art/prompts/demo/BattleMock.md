# 戰鬥畫面小樣：產圖提示詞

2026-12-11 戰鬥畫面試做（成品「EBO 戰鬥畫面小樣」，不在素材庫）。方向：Q 版小人橫向站位，
靠換姿勢加移動、縮放、彈跳來做動作，不做骨骼；命中感靠共用特效。

Gemini（agy）額度用完，這批由使用者用 Nano Banana 3 手動產。手寫，不由 `build-docs.py` 產生。

第一輪（板子「戰士對史萊姆」）是水彩背景前放小人；第二輪（板子「行進中遇敵」）改成剪紙感＋往前走的分層視差背景，
第一輪的水彩風姿勢表不用產，改產第二輪的剪紙風姿勢表。

- 存檔位置：`.design-work/work/battlemock/nb/`
- 參考圖：`.design-work/work/battlemock/nb/refs/`
  - `ref-warrior.png`：戰士立繪（角色設計）
  - `ref-sprite.png`：現有 15 格戰鬥精靈圖挑出的 6 格，排成 3×2（比例與排法）

## EBO 的 Q 版畫風

- 約 2.5 頭身，頭大、身體短。
- 深棕墨線，外輪廓稍粗；水彩感的平塗，一個亮面一個暗面；顏色偏柔和，跟立繪、戰鬥背景同一套。
- 圖上不畫白邊：白邊在匯入時用工具加（膨脹 alpha 後墊一層米白），所有角色和怪物一致。
- 一律面向右（敵人在右邊）；怪物面向左。

## 戰士姿勢表（作廢，2026-12-11 第二輪改成剪紙風，見下方「剪紙風戰士姿勢表」）

- 檔名：`bm-warrior-poses.png`
- 比例：3:2
- 參考圖：`ref-warrior.png`（第 1 張）、`ref-sprite.png`（第 2 張）
- 六格：待機、舉劍、揮下、技能蓄力、受擊、倒地

```text
Using the two attached images as references — image 1 is the character design (a young male warrior), image 2 shows the chibi battle-sprite proportions and layout we already use — draw a battle sprite sheet of the SAME warrior as a chibi character, about 2.5 heads tall.

6 poses arranged in a 3-column × 2-row grid. Every cell is the same size, the character is the same scale in every cell, the feet rest on the same baseline inside each cell, wide empty gaps between cells, nothing crosses into another cell. All poses face RIGHT (the enemy is to the right), side three-quarter view.

Row 1:
(1) idle battle stance, sword held low and ready, knees slightly bent;
(2) wind-up, sword raised high over the head with both hands, body leaning back;
(3) strike, lunging forward with the sword swung down and forward in a wide follow-through, front knee bent, red scarf trailing behind.

Row 2:
(4) skill power-up, fists clenched at the sides, chest out, shouting with mouth open, scarf and hair blown upward, sword held point-down in one hand;
(5) hit, recoiling backward, eyes squeezed shut, head tilted back, arms flung out;
(6) down, knocked out, collapsed on one knee leaning on the sword, head hanging.

Character: short messy dark teal-green hair, amber eyes, red scarf, steel breastplate and pauldrons, dark blue tunic, brown leather belts, gloves and boots, a plain steel longsword — match image 1 exactly.

Style: hand-drawn ink linework with a clean dark-brown outline, slightly bolder on the outer silhouette; soft watercolor cel shading with one light tone and one shadow tone; muted natural colors; gentle paper texture. Same rendering as image 2, not more glossy or saturated. No white outline around the figure.

Background: perfectly flat solid magenta #FF00FF everywhere, one single color, no gradient, no ground, no cast shadow, no grid lines, no text, no numbers. Aspect ratio 3:2.
```

## 打擊煙霧（選用）

程式畫的圓形煙霧已經能用；想要更像手繪、有墨線的煙再產這張。

- 檔名：`bm-impact-smoke.png`
- 比例：1:1
- 參考圖：不用

```text
A sprite sheet of 4 frames of a cartoon impact smoke puff for a 2D fantasy RPG battle, arranged in a 2 × 2 grid with wide empty gaps, read left to right then top to bottom:
(1) a small tight burst of 3–4 round puffs;
(2) a full cloud of 6–8 overlapping round puffs bursting outward;
(3) the cloud breaking apart into separate puffs drifting outward;
(4) a few small fading wisps.
The puffs are creamy off-white with a soft pale warm-grey shadow on the lower side and a thin dark-brown ink outline, hand-drawn watercolor feel matching a picture-book RPG. The same center point in every frame.
Background: perfectly flat solid magenta #FF00FF, no gradient, no text, no shadow. Aspect ratio 1:1.
```

## 不用產的

- 刀光：現有 4 格斬擊（素材庫 `/_blob/bc56b6252c073355f20faef320b1d4b7`），技能時用程式染成橘紅、放大。
- 技能光環、火星、暴擊爆光、果凍碎屑、跳字、白閃、震動、壓暗：程式畫。
- 地面條：21 張戰鬥背景下半部都是空地，直接用。
- 史萊姆：現有怪物圖已經是粗墨線，照用。

---

# 第二輪：剪紙感＋行進分層背景（2026-12-11）

使用者：「有點想有點剪紙感，然後背景他是有兩層，會一直往前走，背景會有前後的移動速度會有點不同會有滾動視差的感覺」。

## 剪紙風的定義

- 每個形狀像一片剪下來的色紙：平塗，最多一個淡淡的暗面，不要水彩暈染與漸層。
- 深棕粗輪廓；分開的物件（樹、石頭、草叢）外圈一圈米白紙邊。
- 疊在一起的紙片之間有柔和的落影；整體有一點紙纖維紋理。
- 顏色偏柔和的繪本色，跟現有立繪的角色設計對得上，但畫法改成剪紙。
- 人物、怪物的米白邊與落影在匯入時用工具加（圖上不畫白邊，去背才乾淨）；背景物件的紙邊畫在圖上。

## 剪紙風戰士姿勢表（必要）

- 檔名：`bm-pc-warrior-poses.png`
- 比例：16:9
- 參考圖：`ref-warrior.png`（第 1 張）、`ref-sprite.png`（第 2 張，只看比例與排法）
- 八格：待機、走路 A、走路 B、舉劍、揮下、技能蓄力、受擊、倒地

```text
Using the two attached images as references — image 1 is the character design (a young male warrior), image 2 only shows the chibi proportions and the sheet layout — draw a battle sprite sheet of the SAME warrior as a chibi character, about 2.5 heads tall, in a flat PAPER-CUT craft style.

8 poses arranged in a 4-column × 2-row grid. Every cell is the same size, the character is the same scale in every cell, the feet rest on the same baseline inside each cell, wide empty gaps between cells, nothing crosses into another cell. All poses face RIGHT (the enemy is to the right), side three-quarter view.

Row 1:
(1) idle battle stance, sword held low and ready, knees slightly bent;
(2) walking, left foot forward, right foot back, sword resting on the shoulder;
(3) walking, the other step: right foot forward, left foot back, sword resting on the shoulder;
(4) wind-up, sword raised high over the head with both hands, body leaning back.

Row 2:
(5) strike, lunging forward with the sword swung down and forward in a wide follow-through, front knee bent, red scarf trailing behind;
(6) skill power-up, fists clenched at the sides, chest out, shouting with mouth open, scarf and hair blown upward, sword held point-down in one hand;
(7) hit, recoiling backward, eyes squeezed shut, head tilted back, arms flung out;
(8) down, knocked out, collapsed on one knee leaning on the sword, head hanging.

Character: short messy dark teal-green hair, amber eyes, red scarf, steel breastplate and pauldrons, dark blue tunic, brown leather belts, gloves and boots, a plain steel longsword — match image 1 exactly.

Style: flat paper-cut illustration — every part looks like a piece of cut colored paper with clean edges; flat colors with at most one soft shadow tone, no watercolor washes, no gradients, no glossy highlights; a bold clean dark-brown outline around the whole figure and thinner dark-brown lines inside; a faint paper fiber texture; warm muted storybook colors. No white outline around the figure.

Background: perfectly flat solid magenta #FF00FF everywhere, one single color, no gradient, no ground, no cast shadow, no grid lines, no text, no numbers. Aspect ratio 16:9.
```

## 分層背景（每個地點 3 張）

先產中央平原（地點 1）三張試效果；看過再照同一套提示詞產其他地點（換「場景」那段，參考圖換成那個地點現有的水彩背景）。

- 存檔：`.design-work/work/battlemock/nb/`，檔名 `bm-place01-far.png`、`bm-place01-mid.png`、`bm-place01-ground.png`
- 比例：三張都是 21:9（同一個比例，疊起來高度對齊）
- 參考圖：`.design-work/work/battlemock/bf/1.webp`（現有中央平原水彩背景，只參考景物與配色，畫法改剪紙）
- 左右無縫接續：圖會左右重複鋪。提示詞要求左右邊緣接得上，但模型做不到完美，匯入時再用工具處理接縫（兩端交疊淡化），所以接縫附近不要放大物件。
- 三張的高度位置要對得上：遠景地平線約在圖高 60%；中景的山丘頂約在 65%～75%；地面條只占最下面 22%。

### 遠景（不透明）

```text
A wide horizontally tiling background layer for a side-scrolling 2D fantasy RPG, in a flat PAPER-CUT craft style, based on the attached picture's scenery and colors (do not copy its watercolor painting style). Scene: a light blue sky with two or three simple paper-cut clouds, and a range of distant soft blue-grey mountains along the horizon. The horizon sits at about 60% of the image height; below the mountains, fill the rest with a plain pale green field color.
The image must tile horizontally: the left edge continues seamlessly into the right edge, nothing large is cut by the left or right edge.
Style: every shape is a flat piece of cut colored paper with clean edges, flat colors with at most one soft shade, a bold dark-brown outline along the top edge of each paper layer, a soft drop shadow where one paper layer overlaps another, a faint paper fiber texture, warm muted storybook colors, low contrast so characters stand out. No characters, no text. Aspect ratio 21:9.
```

### 中景（洋紅底，去背）

```text
A wide horizontally tiling middle layer for a side-scrolling 2D fantasy RPG, in a flat PAPER-CUT craft style, based on the attached picture's scenery and colors (do not copy its watercolor painting style). Scene: a band of gentle rolling green hills whose tops sit between 65% and 75% of the image height, with four or five small round paper-cut trees standing on the hill tops, spread out; the hills fill everything below them to the bottom edge. Everything above the hills is empty.
The image must tile horizontally: the left edge continues seamlessly into the right edge, no tree touches the left or right edge.
Style: every shape is a flat piece of cut colored paper with clean edges, flat colors with at most one soft shade, a bold dark-brown outline, a thin cream paper edge around each tree, a faint paper fiber texture, warm muted storybook colors. No characters, no text.
Background (the empty area above the hills): perfectly flat solid magenta #FF00FF, one single color, no gradient, no shadow. Aspect ratio 21:9.
```

### 地面條（洋紅底，去背）

```text
A wide horizontally tiling ground strip for a side-scrolling 2D fantasy RPG, in a flat PAPER-CUT craft style, based on the attached picture's colors (do not copy its watercolor painting style). The strip occupies only the bottom 22% of the image: a grassy edge on top, a sandy dirt path running along the middle of the strip where characters walk, and more grass at the bottom, with a few small pebbles and tiny grass tufts scattered along it. Everything above the strip is empty.
The image must tile horizontally: the left edge continues seamlessly into the right edge.
Style: flat pieces of cut colored paper with clean edges, flat colors, a bold dark-brown outline along the top edge of each paper layer, a soft drop shadow where layers overlap, a faint paper fiber texture, warm muted storybook colors. No characters, no text.
Background (everything above the strip): perfectly flat solid magenta #FF00FF, one single color, no gradient, no shadow. Aspect ratio 21:9.
```

## 不用產的（第二輪）

- 前景草叢（從腳前經過的那層）：程式畫，或從地面條切幾叢出來；同一個地形可以共用。
- 刀光、煙霧、跳字等特效同第一輪。
