# 刺客技能圖示（tier-two-assassin，2026-12-14）

- **工具與流程**：同騎士。`.design-work/work/skill-icons/codex/gen.sh skill-codex-assassin brief-assassin.txt`，純文字、2×2 一次產（約 50 秒，一次就用），`split-grid.py` 切開；原圖 `.design-work/raw/skill-codex-assassin.png`。
- **配色**：刺客戰鬥圖是深色衣服＋暗紫紅腰帶，底色用近黑到深酒紅，主體配血紅與冷銀白光；奧義照慣例加金光。
- **現用**：`.design-work/out/skill-codex/skill-731.png`、`skill-732.png`、`skill-733.png`、`skill-609.png`（約 582～584 的不透明方圖），匯入 `skills/<技能編號>`。素材庫在職業板（v569）。

| 技能 | 圖案 |
|---|---|
| skill-731 要害狙擊 | 短刀刺進紅色同心圓靶心，命中點白色爆光（瞄準要害、必定暴擊） |
| skill-732 煙霧彈 | 黑色煙霧彈炸開、灰紫濃煙，煙裡露出一截刀光（提高迴避） |
| skill-733 奇襲（被動） | 短刀從黑影裡刺出，刀尖繞一圈黃色暈眩星星（開場壓制、第一回合暈眩） |
| skill-609 致命暗殺（奧義） | 發紅光的短刀往下刺，背後血紅撕裂斬痕＋金光（暴擊後殘血直接擊倒） |

### 提示詞（Codex，原文：brief-assassin.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a near-black to deep plum-wine gradient background (the assassin color), with blood-crimson and cold silver-white light on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no skulls, no border, no frame, no text, no letters, no numbers.

Row 1:
1) a sharp steel dagger thrusting point-first to the right into the exact center of a glowing crimson target mark of thin concentric rings, a bright white critical-hit flash bursting at the point of impact
2) a small round black smoke bomb bursting open, thick rolling clouds of grey-violet smoke billowing out to both sides and swallowing the tile, a faint silver glint of a dagger half hidden in the smoke

Row 2:
1) a dagger lunging out of a pitch-black shadow toward the right, a bright yellow ring of small spinning stars (a dazed, stunned effect) circling at its tip
2) a dagger plunging straight down, its blade glowing blood crimson, a huge sharp crimson slash mark tearing across the tile behind it, radiant golden light rays bursting behind it
```

# 騎士技能圖示（tier-two-knight，2026-12-14）

- **工具與流程**：同劍士。`.design-work/work/skill-icons/codex/gen.sh skill-codex-knight brief-knight.txt`，純文字、2×2 一次產（約 2 分鐘，一次就用），`split-grid.py` 切開；原圖 `.design-work/raw/skill-codex-knight.png`。
- **配色**：騎士戰鬥圖是深藍罩袍＋白盾，底色用深藍到鋼藍、主體銀白與暖金光；跟劍士的紅橘、一階樂手的青綠、術士的紫藍分得開。
- **素材庫**：職業板（v570 補上，`patch-skill-icons-sw-kn.py`）。
- **現用**：`.design-work/out/skill-codex/skill-721.png`、`skill-722.png`、`skill-723.png`、`skill-606.png`（約 544～587 的不透明方圖），匯入 `skills/<技能編號>`。skill-606 已匯入；721～723 要等內容檔加進這三招才能匯入（`tools/assets` 會擋）。

| 技能 | 圖案 |
|---|---|
| skill-721 盾擊 | 深藍白鳶盾往右撞出，撞擊點金色爆光＋白色衝擊波（用盾撞擊） |
| skill-722 反擊 | 盾面擋下紅色攻擊，金色箭頭沿原路彎回去（反射傷害） |
| skill-723 凜然（被動） | 直立的劍＋銀藍光環，兩側斷掉的箭落下（降低對手命中與暴擊） |
| skill-606 聖盾（奧義） | 光做的金白聖盾＋十字光＋光罩＋背後金光（單次傷害上限） |

### 提示詞（Codex，原文：brief-knight.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a deep navy blue to steel blue gradient background (the knight color), with bright silver-white and warm gold light on the subjects. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no border, no frame, no text, no letters, no numbers.

Row 1:
1) a navy-and-white heater shield bashing forward to the right, its face slamming into the air with a bright gold impact burst and white shockwave rings bursting out from the point of impact, motion streaks behind the shield
2) a heater shield facing forward with a glowing orange-red strike hitting its face, and the strike bouncing straight back off it as a bright golden arrow-shaped light curving back the way it came, sparks at the point of contact

Row 2:
1) a tall straight longsword standing point-down, calm and upright, surrounded by a steady cold silver-blue aura like a halo of dignity, faint dim broken arrows falling harmlessly away at both sides
2) a large glowing golden-white holy shield made of light, a radiant cross of light on its face, a dome of shimmering holy light around it, radiant golden light rays bursting behind it
```

# 劍士技能圖示（tier-two-swordsman，2026-12-13）

- **工具與流程**：照一階 Codex 版。`.design-work/work/skill-icons/codex/gen.sh skill-codex-swordsman brief-swordsman.txt`，純文字、2×2 一次產，`split-grid.py` 切開；戰士線同色（深紅到橘）。
- **素材庫**：職業板（v570 補上，`patch-skill-icons-sw-kn.py`）；戰吼沒選的三張（`out/skill-codex/alt/`）沒放備用板。
- **現用**：`.design-work/out/skill-codex/skill-711.png`、`skill-712.png`、`skill-713.png`、`skill-605.png`（約 500～590 的不透明方圖），匯入 `skills/<技能編號>`（128×128，由 `tools/assets` 縮）。
- **戰吼另跑**：2×2 那張的戰吼畫了寫實的吼叫男人，跟其他圖示不搭，另跑一排三選一（`brief-swordsman-shout.txt`）取中間的號角；另兩格是直立的劍，會跟劍意撞。沒用的三張在 `out/skill-codex/alt/`。

| 技能 | 圖案 |
|---|---|
| skill-711 十字斬 | 兩道橘金斬光交叉成 X，中間的鋼甲裂開、碎片飛出（連斬＋降護甲） |
| skill-712 戰吼 | 銅號角吹出橘色聲波（提高物理傷害與命中） |
| skill-713 斬鐵 | 劍刃把厚鋼板劈成兩半，切口發亮（無視部分護甲） |
| skill-605 劍意（奧義） | 直立的劍纏著螺旋的橘金劍氣＋背後金光（奧義的金光照一階） |

### 提示詞（Codex，原文：brief-swordsman.txt）

```text
A sheet of 4 fantasy RPG skill icons for a mobile game, arranged in a grid of 2 columns and 2 rows, square 1:1 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a dark crimson red to deep orange gradient background (the warrior color). The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No border, no frame, no text, no letters, no numbers.

Row 1:
1) two huge glowing orange-gold sword slash arcs crossing each other in a big X, a dented steel armor plate cracking apart at the crossing point with metal shards flying out
2) a broadsword raised straight up, tip pointing to the sky, with bold bright orange shockwave arcs of a battle shout bursting out to both sides of it

Row 2:
1) a broadsword blade cutting cleanly through a thick steel plate, the plate split into two halves with a bright glowing orange-white cut line between them
2) a broadsword standing upright, wrapped in a swirling aura of glowing orange-gold sword energy that spirals around the blade, radiant golden light rays bursting behind it
```

### 提示詞（Codex，戰吼三選一：brief-swordsman-shout.txt，取第 2 格）

```text
A sheet of 3 fantasy RPG skill icons for a mobile game, arranged in one row of 3 columns, wide 16:9 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole row. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, every tile has a dark crimson red to deep orange gradient background (the warrior color). The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No people, no faces, no hands, no border, no frame, no text, no letters, no numbers.

1) a broadsword standing upright, tip pointing to the sky, with bold bright orange shockwave arcs of a battle shout bursting out to both sides of the blade, small embers flying
2) a curved bronze war horn blasting thick glowing orange sound waves out of its mouth toward the right
3) a glowing upward-pointing orange arrow of fiery energy rising behind a broadsword, sparks and embers swirling upward around them
```

# 一階職業技能圖示

## 定稿：Codex 版（2026-12-12）

使用者看了 grok 第二版的整頁試看後說「可以改用codex 產看看嗎？之後主要會用codex產」，對照後選 Codex 版（「用 codex 吧」）；放法定為圓角方框（「感覺圓角方框比較順眼，鐵壁的新圖ok」）。

- **現用**：`.design-work/out/skill-codex/skill-<技能編號>.png`（12 張，約 312～329 的不透明方圖），匯入 `skills/<技能編號>`（由 EBO-dev 用 `tools/assets` 做）。
- **工具**：Codex（`codex exec`，使用者的 ChatGPT 訂閱），`.design-work/work/skill-icons/codex/gen.sh skill-codex-v3 brief-v3.txt`，純文字、不附參考圖；12 格排成 3 欄 4 列一次產（畫風最一致），約 60 秒。`split-grid.py` 依白底切成 12 張。原圖 `.design-work/raw/skill-codex-v3.png`。
- **內容**：跟 grok 第二版相同（一職業一色；鐵壁是城牆；急影是光做的人影），提示詞見下。
- **設計稿**：新比例成品「EBO 設計」v193（1797019640-2c94）的 AdventureFit、CharacterFit、BagFit 換成圓角方框（主動米金 #D8BF8A、被動青綠 #5E9A86、奧義亮金 #F0C25A、底 #28190E），補丁 `.design-work/work/skill-icons/patch-frames.py`；板子上的舊技能還沒有圖，暫用這 12 張示意，奧義用對應職業的奧義圖；板子用的 128 webp 的 blob id 在 `work/skill-icons/board-blobs.json`。
- **備用**：grok 第二版（`out/skill-v2/`）——Codex 版較乾淨、縮小後先機與急影較清楚，且使用者之後主要用 Codex；其 blob id 在 `board-blobs-grok.json`（已上傳成品但沒用到）。第一版水彩物件（`out/skill-7*.png` 等）否決。

### 提示詞（Codex，原文：brief-v3.txt）

```text
A sheet of 12 fantasy RPG skill icons for a mobile game, arranged in a grid of 3 columns and 4 rows, portrait 2:3 image. Each icon is a full square tile painted edge to edge, separated from the others by wide plain pure white gaps (#FFFFFF), with a plain white margin around the whole grid. Style: polished hand-painted digital game skill-bar icons, bold saturated colors, glowing magical light effects, strong contrast, each tile has a dark gradient background in that row's color. The subject of each tile is large, bold and centered with nothing important near the corners, a simple strong silhouette that stays readable when shown at 40 pixels. No border, no frame, no text, no letters, no numbers.

Row 1, crimson red to orange background (warrior):
1) one huge glowing orange crescent slash arc cleaving diagonally, the edge of a heavy broadsword at its tip
2) a short thick bright sandstone castle wall with battlements, glowing warm orange along its edges, embers around it
3) a blazing red heart wrapped in roaring golden flames, radiant golden light rays bursting behind it

Row 2, deep violet to indigo background (sorcerer):
1) a glowing violet magic orb cracking apart and exploding outward with white-violet energy
2) a swirling violet vortex pulling glowing blue sparks into a bright center
3) a wide surge of violet and blue arcane energy rushing upward like a fountain, radiant golden light rays bursting behind it

Row 3, dark emerald green background (thief):
1) two bright green slash streaks crossing in a sharp X
2) a glowing green figure made of light dashing sideways with swooshing wind streaks
3) a bright green lightning bolt striking forward diagonally, radiant golden light rays bursting behind it

Row 4, deep teal to cyan background (bard):
1) glowing teal music notes rising from a warm healing light with a small white cross of light
2) bright cyan sound waves rippling outward in concentric rings from a glowing center
3) a ring of glowing teal music notes circling around a bright center, radiant golden light rays bursting behind it
```


2026-12-12 為 `tier-one-job-skills` 產的 12 張技能圖示（`skills/skill-701`～`708`、`skill-601`～`604`）。手寫，不由 `build-docs.py` 產生。


## 第二版：grok 滿版方圖、厚塗發光（2026-12-12，備用）

使用者否決第一版的水彩物件風格（「技能 icon 我想用類似這樣風格的」，附一張線上遊戲技能列圖示的參考圖；只參考風格，參考圖沒有送給產圖工具）。

- **工具**：grok，提示詞只有文字。腳本 `.design-work/work/skill-icons/gen-row.sh`：一張 16:9 並排 3 格、白底隔開，`split.py` 依白底切成方圖，存到 `.design-work/out/skill-v2/<技能>.png`（約 360×360，不透明）。不用洋紅底，因為術士的紫色會被當成背景吃掉。
- **顏色**：一個職業一個色——戰士紅橘、術士紫藍、盜賊綠、樂手青；每排是同職業的兩個技能＋奧義，所以同色畫在同一張圖裡。
- **奧義**：提示詞加 `with radiant golden light rays bursting behind it`。
- **放法**：使用者說形狀不必照參考圖（「不一定要方型，我只是想表示圖示的風格」），維持現在的圓框：方圖填滿圓框內圈（直徑為框的 74%），總覽 `sheet3.py` → `.design-work/shots/skill-icons-v2-round.png`。
- **整頁試看**：使用者要看圓角方框放進頁面的樣子。`swap.js` 注入 AdventureFit（戰鬥中、技能欄位）與 CharacterFit（技能頁）的本機預覽，把圓章換成新圖示與新技能名（說明文字仍是板子原有示意），圓框與方框各截一次；`compare.py` 取 390×780 外框並排 → `shots/skill-icons-adventure.png`、`shots/skill-icons-character.png`。只是設計稿，沒有改板子與程式。
- **總覽（方框對照）**：`sheet2.py` → `.design-work/shots/skill-icons-v2.png`，附兩種放法（A：填滿圓框內圈；B：圓角方框）的 2 倍與 48px 實際大小。
- **第一版的可讀性問題**：重斬與連擊縮小後很像，先機（沙漏＋短劍）糊掉，魔力奔流太窄。這一版改成用顏色加形狀區分：重斬是單道弧光，連擊是 X 字；先機改成閃電，魔力奔流改成橫向展開的能量。

| 技能 | 圖案 |
|---|---|
| skill-701 重斬 | 單道大弧光＋劍尖（紅橘） |
| skill-702 鐵壁 | 亮色砂岩城垛牆＋紅橘火光（使用者嫌圓盾太黑、提議牆壁，2026-12-12 另跑 `skill-v2-wall` 三選一取第一格；舊盾與另兩格在 `out/skill-v2/alt/`） |
| skill-601 不屈 | 火焰包著的紅心＋金光 |
| skill-703 魔力過載 | 爆裂的紫色魔力球 |
| skill-704 魔力吸收 | 往內捲的紫藍漩渦 |
| skill-602 魔力奔流 | 往上噴的紫藍能量＋金光 |
| skill-705 連擊 | 綠色 X 字斬痕 |
| skill-706 急影 | 光做的奔跑人影＋綠色風痕（第一次產的兜帽暗影在 48px 太暗，另跑一排 `skill-v2-thief2` 只取中間這格；舊的留在 `out/skill-v2/alt/`） |
| skill-603 先機 | 綠色閃電＋金光 |
| skill-707 祝福之曲 | 從治癒光升起的音符 |
| skill-708 迴響 | 往外擴散的青色聲波 |
| skill-604 合奏 | 圍成一圈的音符＋金光 |

### 提示詞（grok，原文）

#### skill-v2-warrior

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark crimson red to deep orange gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) one huge glowing orange crescent slash mark cleaving diagonally from top right to bottom left, with the edge of a heavy broadsword at its tip, 2) a sturdy round steel shield glowing with red-hot light along its rim, sparks bouncing off its face, 3) a blazing red heart wrapped in roaring golden flames with radiant golden light rays bursting behind it
```

#### skill-v2-sorcerer

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark deep violet to indigo blue gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) a glowing violet magic orb cracking apart and exploding outward with bright white-violet energy bursting from the cracks, 2) a swirling violet vortex spiral pulling glowing blue sparks inward into a bright center, 3) a wide towering surge of violet and blue arcane energy rushing upward like a fountain, with radiant golden light rays bursting behind it
```

#### skill-v2-thief

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark dark emerald green gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) two bright green slash streaks crossing each other in a sharp X, quick and thin, 2) a dark hooded figure dashing sideways leaving three fading green afterimages behind, 3) a bright green lightning bolt striking forward diagonally, with radiant golden light rays bursting behind it
```

#### skill-v2-bard

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark deep teal to cyan gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) glowing teal music notes rising from a soft warm healing light with a small white cross of light, 2) bright cyan sound waves rippling outward in concentric rings from a glowing center point, 3) a ring of glowing teal music notes circling together around a bright center, with radiant golden light rays bursting behind it
```

#### skill-v2-thief2（只用急影）

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark dark emerald green gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) two bright green slash streaks crossing each other in a sharp X, quick and thin, 2) a pair of bright glowing green wind streaks swooshing sideways around a fading glowing cyan-green silhouette of a dashing figure, the figure made of light rather than shadow, 3) a bright green lightning bolt striking forward diagonally, with radiant golden light rays bursting behind it
```

#### skill-v2-wall（只用第一格：鐵壁）

```text
Three square fantasy RPG skill icons in one horizontal row with wide plain white gaps between them, on a pure flat white background #FFFFFF. Each icon is a full square tile painted edge to edge, polished digital painting in the style of classic online game skill bar icons: bold saturated colors, glowing light effects, strong contrast, a dark bright crimson red to warm orange gradient background filling each tile. The main subject is large, bold and centered, with nothing important near the corners, a simple strong silhouette that stays readable when shown very small. No border, no frame, no text, no letters: 1) a short thick castle wall of big bright sandstone blocks with battlements on top, glowing with warm orange light along its edges, sparks bouncing off its face, 2) a solid wall of large glowing orange-gold stone bricks standing firm, bright warm light shining through the mortar seams, 3) a bright fortress wall section of pale stone blocks surrounded by a glowing orange-red protective aura, a few embers floating
```

## 第一版：水彩物件（否決）

- **工具**：grok `gen.sh … item`，一張圖並排 4 個再用 `--pieces 4` 切開，同一排畫風一致。三排：戰士＋術士、盜賊＋樂手、四個奧義。
- **去背**：三排都要加 `--all`（重斬的刀與弧光之間、迴響的鈴鐺吊環會包住洋紅；主體都沒有粉紫色）。
- **後製**：`.design-work/work/skill-icons/sheet.py` 把 `out/skill-*.png` 裁到圖案邊緣、長邊縮到 84（96 的 88%）置中，存成 `out/skill-*-96.png`，並做總覽圖 `shots/skill-icons-v1.png`（96 原尺寸、深底、放進主動／被動圓框的 2 倍與 1 倍）。匯入時用 `out/skill-*.png`（大圖），由 `tools/assets` 自己縮。
- **顯示大小**：遊戲裡畫在 48px 的圓框內、佔 60%，約 29px，所以提示詞要求「粗輪廓、單一大形狀」。
- **奧義的區別**：圖案後面加一圈實心金色放射光芒（寫明 opaque painted rays, not a soft glow，避免半透明光暈去背後偏紫）。

| 技能 | 圖案 |
|---|---|
| skill-701 重斬 | 大劍往下斬＋月牙弧光 |
| skill-702 鐵壁 | 鉚釘圓鐵盾 |
| skill-703 魔力過載 | 裂開的藍水晶噴出橘色火焰 |
| skill-704 魔力吸收 | 藍色氣旋往內捲進水晶 |
| skill-705 連擊 | 兩把交叉短劍＋白色速度線 |
| skill-706 急影 | 帶翅膀的綠皮靴 |
| skill-707 祝福之曲 | 兩個音符＋紅心＋小葉子 |
| skill-708 迴響 | 銅手鈴＋兩側聲波 |
| skill-601 不屈 | 裂開的紅心綁上金帶 |
| skill-602 魔力奔流 | 藍水晶法杖＋往上捲的魔力水流 |
| skill-603 先機 | 沙漏＋斜穿的短劍 |
| skill-604 合奏 | 魯特琴與長笛交叉＋音符 |

## 提示詞（grok，原文）

### skill-row-a

```text
Four fantasy RPG skill icons in one horizontal row, evenly spaced with wide clear gaps between them, all the same size, each one a single bold simple chunky shape that stays readable when shown very small, thick dark ink outlines, no frames, no borders: 1) a heavy broad greatsword swinging diagonally downward with a thick pale crescent slash arc behind its blade, 2) a heavy round iron tower shield with big rivets and a thick steel rim, slightly dented, 3) a cracked deep blue magic crystal bursting apart with bold orange flames shooting out of the cracks, 4) a blue mana crystal with three thick blue wisps spiraling inward into it hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, flat front view, centered, the object fills about 80 percent of the frame, on a solid flat magenta background #FF00FF, no text, no letters, no drop shadow
```

### skill-row-b

```text
Four fantasy RPG skill icons in one horizontal row, evenly spaced with wide clear gaps between them, all the same size, each one a single bold simple chunky shape that stays readable when shown very small, thick dark ink outlines, no frames, no borders: 1) two short daggers crossed in an X with two thick white motion streaks, 2) a green leather boot with a small white wing on its heel, 3) two eighth music notes beside a small soft red heart, with a few tiny green leaves, 4) a brass hand bell with three thick curved sound ripple arcs on each side hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, flat front view, centered, the object fills about 80 percent of the frame, on a solid flat magenta background #FF00FF, no text, no letters, no drop shadow
```

### skill-row-c

```text
Four fantasy RPG ultimate skill icons in one horizontal row, evenly spaced with wide clear gaps between them, all the same size, each one a single bold simple chunky shape that stays readable when shown very small, thick dark ink outlines, no frames, no borders. Each icon has a bold solid golden yellow starburst of sharp radiating rays painted directly behind its object, opaque painted rays, not a soft glow: 1) a cracked red heart bound together with a golden band, 2) a wizard staff topped with a blue crystal, a rushing torrent of blue mana spiraling up around it, 3) a brass hourglass with a dagger crossing it diagonally, 4) a wooden lute crossed with a silver flute, three music notes around them hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture, warm muted palette, flat front view, centered, the object fills about 80 percent of the frame, on a solid flat magenta background #FF00FF, no text, no letters, no drop shadow
```
