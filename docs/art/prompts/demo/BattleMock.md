# 戰鬥畫面小樣：產圖提示詞

2026-12-11 戰鬥畫面試做（成品「EBO 戰鬥畫面小樣」，不在素材庫）。方向：Q 版小人橫向站位，
靠換姿勢加移動、縮放、彈跳來做動作，不做骨骼；命中感靠共用特效。

Gemini（agy）額度用完，這批由使用者用 Nano Banana 3 手動產。手寫，不由 `build-docs.py` 產生。

**2026-12-11 定：戰鬥用的角色、怪物、背景之後都用 Codex 產**（見下方「用 Codex 產」；其他職業從立繪產的流程與範本在 [BattleCodex.md](BattleCodex.md)）。
Nano Banana、Gemini 那兩組留著當比較紀錄，不再更新。

第一輪（板子「戰士對史萊姆」）是水彩背景前放小人；第二輪（板子「行進中遇敵」）改成剪紙感＋往前走的分層視差背景，
第一輪的水彩風姿勢表不用產，改產第二輪的剪紙風姿勢表。
第三輪（同日）使用者給了一張「Q 版貼紙風」的戰士參考圖，角色、怪物和背景都改成那個畫法：
**現在要產的只有文末「第三輪」那幾張**，第一、二輪的姿勢表與背景提示詞都作廢，留著當紀錄。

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

## 剪紙風戰士姿勢表（作廢，第三輪改貼紙風）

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

## 分層背景（每個地點 3 張；畫法第三輪改了，用第三輪的提示詞，這裡的版位規則照舊）

先產中央平原（地點 1）三張試效果；看過再照同一套提示詞產其他地點（換「場景」那段，參考圖換成那個地點現有的水彩背景）。

- 存檔：`.design-work/work/battlemock/nb/`，檔名 `bm-place01-far.png`、`bm-place01-mid.png`、`bm-place01-ground.png`
- 比例：三張都是 21:9（同一個比例，疊起來高度對齊）
- 參考圖：`.design-work/work/battlemock/bf/1.webp`（現有中央平原水彩背景，只參考景物與配色，畫法改剪紙）
- 左右無縫接續：圖會左右重複鋪。提示詞要求左右邊緣接得上，但模型做不到完美，匯入時再用工具處理接縫（線條對齊後直接相接），所以接縫附近不要放大物件。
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

---

# 第三輪：Q 版貼紙風（2026-12-11，現行）

使用者給了一張參考圖（我們的戰士畫成 Q 版貼紙，站在卡通地城背景前），說「類似這樣」。
參考圖存在 `.design-work/work/battlemock/nb/refs/ref-sticker-warrior.png`（使用者手上也有原檔）。

## 貼紙風的定義

- 約 2.5 頭身；粗深棕描邊（外輪廓更粗、內線細），平塗加一個柔和暗面，淡淡紙張顆粒，偏低彩度的暖色。
- 臉簡化：黑色橢圓點眼（沒有眼白、瞳孔）、小腮紅、小嘴；每一格都一樣，表情只靠眉毛、嘴型與符號（> <、漩渦眼）。
- 人物、怪物外圍一圈白色貼紙邊（die-cut sticker），腳下一塊橢圓影子。
  **兩者都不畫在圖上**：匯入時用工具加（見「後製」），所有角色和怪物的白邊才會一樣粗、格子之間不會黏在一起。
- 姿勢表、中景、地面條直接產透明背景（使用者的工具可以）；遠景不透明。
- 背景同樣是粗描邊卡通畫法、彩度更低；分開的物件（樹、石頭、草叢）外圈一道淡米白細邊，像一層層貼紙。背景的細邊畫在圖上。
- 角色面向右；怪物面向左。

## 參考圖怎麼附

| 圖 | 第 1 張 | 第 2 張 |
|---|---|---|
| 戰士姿勢表 | `ref-sticker-warrior.png`（角色＋畫風） | 不附 |
| 史萊姆姿勢表 | `ref-sticker-warrior.png`（只看畫風） | `ref-slime.png`（怪物設計） |
| 三層背景 | `ref-sticker-warrior.png`（只看畫法） | `ref-place01.webp`（中央平原的景物與配色） |

- 戰士不附現有立繪 `ref-warrior.png`：參考圖已經是同一個戰士的貼紙版，再附水彩立繪會把畫法拉回水彩、眼睛變回寫實。
  產出來的服裝細節跑掉（例如腰間短劍、皮包不見）才補附 `ref-warrior.png` 當第 2 張，並在提示詞第一句後加
  `Image 2 is the same warrior's full design — use it only for outfit details, not for the art style.`
- 解析度有 2K 就選 2K，每格才夠大。

## 用 Codex 產（2026-12-11 試產，同日定為預設工具）

使用者的 ChatGPT 訂閱登入的 `codex`（codex-cli 0.177.0；`codex features list` 有 `image_generation`）也能產這一組，提示詞與參考圖都照上面，不用改。
腳本在 `.design-work/work/battlemock/codex/gen.sh`：

```bash
zsh gen.sh bm-st-warrior-poses-codex codex-warrior.txt ref-sticker-warrior.png
zsh gen.sh bm-st-slime-poses-codex codex-slime.txt ref-sticker-warrior.png ref-slime.png
```

- 實際呼叫：提示詞（「用內建產圖工具產一張、不要寫程式畫、存成 <名>.png」＋提示詞全文）從 stdin 餵給
  `codex exec --json -C <資料夾> --image <參考圖>...`。不加 `-s`、不改設定檔。
- **坑：提示詞不要放在參數。** `--image` 一次吃多個值，放在後面的提示詞會被當成圖檔路徑；
  codex 沒拿到提示詞就印「Reading prompt from stdin...」，背景執行時 stdin 沒關、會一直等（第一次卡了 38 分鐘、CPU 0.25 秒）。
  腳本設了時限：總共 900 秒、或 `.jsonl` 300 秒沒長大就砍掉自己啟動的程序。
- 每張約 50～90 秒。原圖在 `~/.codex/generated_images/<thread id>/`，codex 會自己複製到指定檔名。
- `.err` 會有一段「This thread is configured to ask a human for approval」的警告：`codex exec` 是非互動的，警告可忽略，不要照它說的改 approval 設定。
- 產出：戰士 1914×822、史萊姆 1254×1254、背景 1915×821；透明圖是真 alpha，但不透明處只有 251～254，
  後製要把 ≥240 的拉到 255（`prep.py` 的 `alphaSnap`），不然角色會微微透出後面的背景。
- 戰士 10 格全部朝右，施法在第 3 格、行走只有一格，跟提示詞一致；後製用 `heroOrder` 重排成板子的 11 格。

## 第三輪第二版的修正（2026-12-11）

第一張戰士姿勢表（洋紅底舊提示詞，存成 `nb/bm-st-warrior-poses-try1.webp`）10 格都有、沒畫白邊與影子，但：

- 眼睛不一致：第 1、2、3、9、10 格是參考圖的黑色橢圓點眼，第 4、5、6、8 格變成有眼白、瞳孔、粗眉的動漫眼；第 6 格頭髮變尖。
  原因是格位描述裡的 determined face、shouting、hair blown upward 這類字眼。改法：提示詞加一段寫死的「臉部規則」，表情只用眉毛、嘴型、腮紅描述，
  頭髮改成「髮尖微微飄起、維持原本的蓬鬆形狀」。只有受擊的 > < 與倒下的漩渦眼是例外。
- 使用者的工具可以直接產透明背景，不用洋紅底：五段的背景句改成透明（遠景本來就不透明，不變）。
  產出若是畫出來的棋盤格或白底，退回舊寫法，把背景句換成
  `Background: perfectly flat solid magenta #FF00FF everywhere, one single color, no gradient, no floor, no shadow, no grid lines, no frame borders, no text, no numbers.`

## 能用程式做的動作不另外畫格（2026-12-11 定）

每個職業、每隻怪要產的格數只放「程式做不出來的姿勢」，其他靠位移、旋轉、縮放、白閃與特效：

- **行走**：一格。前傾後傾（約 ±3.5°，以腳底為軸）、每步上下起伏 4px、落地微壓扁，減速時幅度跟著收。原本的 A、B 兩格交替不用。
- **衝刺**：沿用舉劍格往前滑。**跳起、後退、擊退、震動、白閃、淡出**：程式做。
- **技能的「招式感」**：集氣格＋光環與技能名；物理技能、輔助技能都用同一格。
- **物理技能的刀光**也是零件組合（2026-12-11）：刀光形狀（斜劈、縱劈、橫掃、突刺、拳印；段數照技能效果）、命中（碎屑、火花、重擊＝地面裂開＋震動）、顏色（白、橘、金）、大小。
  斜劈、縱劈、橫掃共用第一輪的刀光圖（轉向、拉伸、染色）；突刺、拳印程式畫。MISS 時刀光淡一半、怪物往後跳開、跳 MISS。
- **法術本體**：程式畫，不產圖。每招的外觀是一組零件（送法：射過去／從天而降／地面竄出／目標身上；元素色：奧術、毒、冰、星光、火、雷、聖、暗，**暫定，實作技能時缺再補**；
  形狀：光球、星星、泡泡、雪花、火焰、閃電、刀刃、音符；命中：炸開（不規則星爆＋往外噴的光點，2026-12-11 取代像準星的環＋放射線）、碎裂、竄出；大小：小中大），
  技能內容檔指定零件即可，不逐招畫。畫法是柔光（2026-12-11 使用者定）：暈光＋元素色本體＋深色細邊＋亮芯，命中範圍約 32px×大小、0.32 秒收掉。
- 要畫格的只有姿勢明顯不同、程式做不出來的：待機、行走、舉劍、揮擊、集氣、施法、受擊、閃避、倒下、勝利，共 10 格。
- 輔助技能用集氣格、攻擊法術用施法格（2026-12-11 定案）。
- 拿法杖的職業同樣 10 格：舉劍、揮擊換成舉杖、揮杖（近身敲擊），施法格是法杖往前指、杖頭朝怪物；其他格照戰士。
- 怪物照史萊姆 4 格：待機、撲擊、受擊、倒下。

## 戰士姿勢表（必要）

> 2026-12-11 第二批：行走改成一格，原本的行走 B 換成施法格，仍是 5 × 2 共 10 格。
> 已產的兩組（使用者版、Gemini 版）沒有施法格，先用下方「施法格（補產單張）」補了一格，行走 A 留在一覽標「不用」。

> 2026-12-11 朝向修正：兩組產出的行走 A、B 與勝利格都朝左（照抄參考圖的朝向），小樣先在後製水平翻轉；
> 待機、受擊、閃避的臉偏左或正面，但劍朝向怪物，翻轉反而不自然，照原樣用。提示詞已補「參考圖朝左、要鏡像」那句與閃避的朝向。

- 檔名：`bm-st-warrior-poses.png`
- 比例：21:9，5 欄 × 2 列共 10 格
- 比第二輪多兩格：閃避（怪物 MISS 時用）、勝利（打倒怪物後用）——現在的小樣這兩個動作都有在播
- 第 3 格是施法（攻擊法術用；輔助技能用第 6 格集氣），行走只有第 2 格

```text
Use the attached image as the reference for BOTH the character and the art style: it is our warrior drawn as a chibi sticker. Draw a battle sprite sheet of this SAME warrior with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and sword.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the sword tip and the scarf ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view. The reference image faces slightly to the LEFT — mirror it: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the scarf trailing to the left behind him; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always exactly the reference's simple solid black oval dots — no eye whites, no irises, no pupils, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The hair keeps the reference's soft messy shape in every cell (never spiky), and the round face and head size stay the same in every cell.

Row 1:
(1) idle battle stance: sword held in both hands in front, pointing forward and up, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, sword resting on the shoulder like in the reference, scarf swaying behind to the left; small smile;
(3) casting a spell: the free arm stretched straight forward toward the right with the open palm facing the enemy, as if releasing magic from the hand; the other hand holds the sword low and slightly behind; feet planted wide, front knee slightly bent, scarf fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: sword raised high above the head with both hands, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, sword swung down and forward in a wide follow-through, front knee bent, scarf flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: fists clenched at the sides, chest out, sword held point-down in one hand, the scarf and the tips of the hair lift a little in an upward wind (the hair keeps its usual soft shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out; eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, sword raised defensively in front of him, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee and leaning on the sword planted in the ground, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, sword raised high in one hand, the other fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the reference's rendering — chibi cartoon, thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT, different from the reference: do NOT draw the white sticker border around the character and do NOT draw the oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

服裝細節跑掉時：補附 `ref-warrior.png` 當第 2 張，並在第一句後加
`Image 2 is the same warrior's full design — use it only for outfit details, not for the art style or the eyes.`

## 施法格（補產單張，給已產好的姿勢表）

- 檔名：`bm-st-warrior-cast-<組>.png`（`nb/` 下）；1:1、透明底
- 附圖：那一組的整張戰士姿勢表（`nb/refs/sheet-nb.png` 或 `sheet-gemini.png`），讓畫風、比例跟同組一致
- 2026-12-11 兩組都用 Gemini 產（`work/battlemock/gemini/gen.sh … cast.txt sheet-<組>.png`），一次就成：朝右、點眼、真透明；後製縮到跟待機格同高的 97%

```text
The attached image is our warrior's battle sprite sheet (a chibi sticker-style illustration). Draw ONE more pose of this SAME warrior, matching the sheet exactly: same chibi proportions (about 2.5 heads tall), same face, hair, outfit, colors, sword, line weight and rendering.

The pose: casting a spell. He faces RIGHT (the enemy is on the right), three-quarter side view, the face, chest and toes pointing toward the right edge of the image. His left arm is stretched straight forward toward the right with the open palm facing the enemy, as if releasing magic from the hand; the right hand holds the sword low and slightly behind him; feet planted wide, front knee slightly bent, the scarf fluttering back to the left.

FACE RULE: the eyes are exactly the sheet's simple solid black oval dots — no eye whites, no irises, no pupils. Show the expression only with eyebrows slanted down in focus and the mouth open in a short shout.

Do NOT draw any magic effect, glow, light, sparkles or magic circle — only the character. Do NOT draw a white sticker border and do NOT draw a shadow under the feet. Full body, head to boots fully visible, centered with a clear margin.

Background: fully transparent (PNG with a real alpha channel) — no color fill, no white, no checkerboard, no floor, no text. Aspect ratio 1:1.
```

拿法杖的職業：把 `His left arm is stretched … from the hand; the right hand holds the sword low and slightly behind him;` 換成
`He holds the staff in both hands and thrusts it straight forward toward the right, the staff head pointing at the enemy;`。

## 史萊姆姿勢表（必要）

- 檔名：`bm-st-slime-poses.png`
- 比例：1:1，2 × 2 共 4 格
- 待機以外三格是加分：程式已經會用擠壓、拉長做蓄力與撲擊；有受擊、倒下的表情會生動很多。
  之後大量做怪物時，每隻至少要待機一格，受擊、倒下看預算。

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a round green slime with a small two-leaf sprout on top, a lighter belly patch and a grumpy face. Redraw this SAME slime in the style of image 1 as a battle sprite sheet.

4 poses in a 2 × 2 grid. All cells are the same size, the slime is the same scale in every cell, the bottom of the slime rests on the same baseline in every cell, wide empty gaps between cells, every pose stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The only two exceptions are cell 3 (eyes squeezed shut, drawn as > <) and cell 4 (swirly eyes). The sprout, the belly patch and the body color stay the same in every cell.

(1) idle: sitting round and plump, sprout upright; eyebrows slanted down in a grumpy frown, small pouting mouth;
(2) attack: leaping forward to the left, body stretched long and leaning to the left, sprout bent back; eyebrows slanted down, mouth wide open;
(3) hit: squashed flat and wide, two or three small droplets flying off close to the body; eyes squeezed shut drawn as > <, wavy mouth;
(4) down: melted into a flat puddle, sprout drooping; swirly eyes, wavy mouth.

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat green colors with one soft shade tone and one small simple highlight (not glossy, not jelly-shiny), a faint paper grain, muted colors.

IMPORTANT: do NOT draw a white sticker border around the slime and do NOT draw a shadow under it — the dark-brown outline is the outermost edge of the slime (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the slime: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 1:1.
```

## 中央平原三層背景

構圖、版位與第二輪相同（地平線約 60%、山丘頂 65%～75%、地面條只占最下面 22%，左右無縫），只把畫法換成參考圖那種粗描邊卡通。
檔名改成 `bm-st-place01-far.png`、`bm-st-place01-mid.png`、`bm-st-place01-ground.png`，三張都是 21:9。

### 遠景（不透明）

```text
Image 1 is a rendering-style reference only — ignore its dungeon scene and its character. Image 2 shows the scenery and colors to draw (do not copy its watercolor painting style).
Draw a wide horizontally tiling far background layer for a side-scrolling 2D fantasy RPG. Scene: a light blue sky with two or three simple puffy clouds, and a range of distant soft blue-grey mountains along the horizon. The horizon sits at about 60% of the image height; below the mountains, fill the rest with a plain pale green field color.
The image must tile horizontally: the left edge continues seamlessly into the right edge, nothing large is cut by the left or right edge.
Style: the same rendering as image 1 — a hand-drawn cartoon game background with thick dark-brown outlines, flat colors with one soft shade, only a few simple detail lines, a faint paper grain, muted low-saturation colors and low contrast so characters stand out. No characters, no text. The whole image is opaque, no transparent areas. Aspect ratio 21:9.
```

### 中景（透明底）

```text
Image 1 is a rendering-style reference only — ignore its dungeon scene and its character. Image 2 shows the scenery and colors to draw (do not copy its watercolor painting style).
Draw a wide horizontally tiling middle layer for a side-scrolling 2D fantasy RPG. Scene: a band of gentle rolling green hills whose tops sit between 65% and 75% of the image height, with four or five small round trees standing on the hill tops, spread out; the hills fill everything below them down to the bottom edge. Everything above the hills is empty.
The image must tile horizontally: the left edge continues seamlessly into the right edge, no tree touches the left or right edge.
Style: the same rendering as image 1 — thick dark-brown outlines, flat colors with one soft shade, a few simple detail lines, a faint paper grain, muted low-saturation colors; each tree and the hill top edge have a thin pale cream outline outside the dark outline, like layered stickers. No characters, no text.
Background (the empty area above the hills): fully transparent (PNG with a real alpha channel) — no sky, no color fill, no white, no checkerboard pattern, no shadow. Aspect ratio 21:9.
```

### 地面條（透明底）

```text
Image 1 is a rendering-style reference only — ignore its dungeon scene and its character. Image 2 shows the colors to use (do not copy its watercolor painting style).
Draw a wide horizontally tiling ground strip for a side-scrolling 2D fantasy RPG. The strip occupies only the bottom 22% of the image: a grassy edge on top, a sandy dirt path running along the middle of the strip where characters walk, and more grass at the bottom, with a few small pebbles and tiny grass tufts scattered along it. Everything above the strip is empty.
The image must tile horizontally: the left edge continues seamlessly into the right edge.
Style: the same rendering as image 1 — thick dark-brown outlines, flat colors with one soft shade, a few simple detail lines, a faint paper grain, muted low-saturation colors; the top edge of the grass and each pebble have a thin pale cream outline, like layered stickers. No characters, no text.
Background (everything above the strip): fully transparent (PNG with a real alpha channel) — no sky, no color fill, no white, no checkerboard pattern, no shadow. Aspect ratio 21:9.
```

## 後製（圖回來之後由設計 session 做）

1. **驗收透明**（姿勢表、中景、地面條）：
   - 確認是真的 alpha，不是畫出來的棋盤格或白底（看圖層有沒有 alpha 通道、四角是不是 alpha 0）。
   - 疊在深色底上看邊緣：不能有白霧、白邊殘留或半透明殘渣；有的話把低 alpha 的淺色邊緣清掉。
   - 格子之間的空白區也要全透明，不能有零星雜點（切格靠空白區分開）。
   - 不合格就請使用者改用洋紅底版本重產，再用 `keyclean.py` 去背。
2. **眼睛驗收**：10 格逐格看，不是黑色橢圓點眼（受擊 > <、倒下漩渦眼除外）的格子要重產。
3. **切格**：姿勢表照 5 × 2（史萊姆 2 × 2）等分，再各格依不透明範圍裁切。
4. **對齊**：每格取最低的不透明列當腳底，全部對到同一條基準線；左右以身體中線對齊，攻擊、閃避這類身體前後移的格子另記位移。
5. **白貼紙邊**：alpha 膨脹後補掉小縫（手臂與身體間的小洞填平，像參考圖那樣），墊一層白（#FFFDF7），外緣加 1px 淡灰與一點落影。
   粗細以舞台上約 3px 為準：主角與怪物在畫面上的縮放不同，各自換算回原圖像素，畫面上才會一樣粗。
6. **腳下影子**：程式畫橢圓影子，不跟白邊一起烤進圖。
7. **圖上還是畫了白邊或影子**：白邊各格一樣粗、沒黏到鄰格就直接用，跳過第 5 步；粗細不一或黏到鄰格就重產，
   提示詞最後再加一句 `Again: no white outline and no shadow around the figures.`。
8. **背景**：遠景不透明；中景與地面條照第 1 步驗收；左右接縫把右端 260 px 的線條對齊左端後直接相接，不要交疊淡化（2026-12-24 改：淡化會讓山稜線留白痕、草叢有殘影）。做法在 `.design-work/work/battlemock/seamfix/`：`fix.py`（三層）→ `farpaint.py`（遠景接縫重畫）→ `ba.py`（前後對照），成品寬 1914～1915。檢查時把右端 400 px 接到左端 400 px 看，還要三層疊起來看。物件的米白細邊是畫在圖上的，保留。

## 不用產的（第三輪）

- 刀光、煙霧、跳字等特效同第一輪；法術特效（零件組合、被抵抗的光點、腳下魔法圈）程式畫、柔光；選用的打擊煙霧若要產，把畫風那句換成第三輪的貼紙風。
- 前景草叢同第二輪：程式畫，或從地面條切。
