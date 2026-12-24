# 蠻荒邊境 40 隻新怪物：立繪與戰鬥圖（Codex，2026-12-25 起）

清單、屬性、定位與技能在變更 `wild-frontier-monsters` 的 `design.md`。畫風、規格沿用前兩個大區，見 [MonsterCentral.md](MonsterCentral.md)、[MonsterRest.md](MonsterRest.md) 與 [MonsterMagic.md](MonsterMagic.md)。分四批：迷霧森林、無淵洞窟、冷峰寒地、星落河谷；每批先給使用者看立繪，認可才產五格。使用者的方向：「到這個地區後感覺可以讓出現的生物是比較高等的感覺」。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物」頁，一個地點一塊板子（`AssetsJMonster9` 起；產生器 `.design-work/work/assetlib/monster/build.py mist`）。
- 狀態：四個地點 40 隻都定案（使用者 2026-12-25；星落河谷立繪「用這組」、五格「可以」）。
- 造型是 Claude 照名字、屬性、定位想的。

## 做法

工作檔在 `.design-work/work/monsters-wild/`。

1. 造型寫在 `specs.py`、五格動作寫在 `poses_<地點>.py`，`make.py` 套進中央大陸的範本，產生 `prompts/`。下面的動作文字是照定案的樣子更新過的。
2. `portraits.sh <編號…>` 產立繪，`sheets.sh <編號…>` 產五格；四條線並行，已有的檔案不會覆蓋。
3. 換格與統一大小、線條：`swap1.py`（迷霧森林）、`swap2.py`（無淵洞窟）、`swap3.py`～`swap5.py`（冷峰寒地）、`swap6.py`～`swap7.py`（星落河谷）；後製：`post.py`；暈眼還是圈圈的才跑 `eyes.py`（迷霧森林只有 1092，1088 用 `eyes88.py`；無淵洞窟是 1094、1096、1100；冷峰寒地是 1104、1106、1108、1110，1106、1113 再跑 `ghosteyes.py`；星落河谷是 1114、1117、1119，1120、1122 用 `goldeyes.py`）。

## 修過的地方

| 編號 | 問題 | 怎麼修 |
|---|---|---|
| monster-1084 霧隱靈狐 | 倒下沒有鼻子，臉變成圓的正面 | 倒下重畫，附待機與舊的倒下（`1084-down`） |
| monster-1085 風鈴花仙 | 施法、受擊的翅膀超過 2 片，受擊只有 2 朵花 | 兩格重畫（`1085-cast`、`1085-hit`） |
| monster-1086 林梢風刃獵手 | 施法弓橫舉頭上、腳離地 | 施法重畫（`1086-cast`） |
| monster-1087 古城守護像 | 劍換手：待機、施法在右邊，其他在左邊；倒下沒有石頭鼻子 | 只寫「劍換邊」改原圖沒有用；改用立繪當構圖、撲擊格當畫法重畫（`1087-cast-b`），待機再從施法改（`1087-idle-c`）；倒下補鼻子（`1087-down`） |
| monster-1090 幻夢蝶后 | 使用者：「我想讓立繪就沒有尖鼻子，所以動作也不用有了」 | 重畫後只取臉貼回原圖（`1090-portrait`、`1090-idle`、`1090-att`、`1090-cast`；`nose2.py`、`pmerge.py`），鼻子統一成一小條短線 |
| monster-1090 幻夢蝶后 | 使用者：「蝶后受擊的翅膀位子不太對」 | 右邊兩片翅膀畫到身體前面、從腰長出來；重畫，寫明四片都在身體後面、從兩片肩胛骨中間長出（`1090-hit`） |
| monster-1091 幻境吟遊者 | 使用者：「吟遊者受擊和倒下的鼻子不見了」 | 受擊只取臉貼回（`1091-hit`）；倒下整格重畫 |
| monster-1092 霧林鹿王 | 使用者：「鹿王倒下的頭變的很大」 | 倒下重畫；第一次身體太長，第二次寫明「又短又厚、跟待機一樣」（`1092-down2`） |
| monster-1093 霧織魔女 | 使用者：「霧織魔女受擊時，頭有點歪沒有對準身體」 | 受擊重畫，寫明裙襬、腰、胸、脖子、頭在同一條斜線上（`1093-hit`） |
| 1085、1086、1090、1091、1093 | 使用者：「讓倒下的動作變成是躺的，不要趴著」→「方向都水平左右置換一下」 | 把待機轉 90 度當圖 1（比例底稿）重畫（`<編號>-lie`），再用程式左右翻轉：頭在右、腳在左 |
| monster-1094 妖魔戰士 | 受擊、倒下沒有鼻子 | 兩格重畫，附待機（`1094-hit`、`1094-down`） |
| monster-1095 妖魔薩滿 | 使用者：「蕯滿倒下的手還握著杖，就不用握了」 | 倒下重畫，杖平放在身前（`1095-down`） |
| monster-1097 毒沼蟾王 | 使用者：「毒沼蟾王的大小都不太一樣」；眼睛跟立繪不同；施法只有一邊臉頰鼓成球 | 先改待機的眼睛（`1097-idle`），其他四格附新待機重畫；換格時用王冠面積、頭寬對齊大小，施法膚色照待機校過 |
| monster-1099 熔岩巨像 | 受擊、倒下沒有鼻子，倒下的頭變成光滑的一塊；受擊只看得到一個火山口 | 兩格重畫，附待機的頭（`1099-hit`、`1099-down`） |
| monster-1101 亡靈騎士長 | 待機、撲擊、施法的眼窩沒有藍光 | 程式補（`swap2.py`） |
| monster-1103 無淵伯爵 | 受擊、倒下沒有鼻子，其他三格很淡 | 程式照立繪補鼻線（`swap2.py`） |
| 1094、1096、1100 | 倒下的眼睛是圈圈 | `eyes.py` 改成螺旋，1094、1100 的位置手動指定（`eyes_manual.py`） |
| monster-1098 瘴氣怨靈 | 施法時香爐換到左邊的手 | 不改；使用者：「瘴氣怨靈我覺得施法換隻手好像還好」 |
| monster-1104 苔原霜狼 | 使用者：「狼倒下的腳應該都要朝前，他前肢有一隻是朝後面的」→「狼倒下多了一個前肢(後面的)，前面的手跟辮子混在一起了」 | 倒下重畫兩次（`1104-down`、`1104-downb`） |
| monster-1104 苔原霜狼 | 使用者：「狼的受擊看能不能參考霧隱靈狐，後來覺得被打到站起來喜感有點太重了，狼蠻帥的說」 | 受擊重畫，附霧隱靈狐的受擊、只取姿勢：四腳著地往後縮（`1104-hitc`） |
| monster-1105 霜原蠻族戰士 | 使用者：「蠻族戰士倒下的斧頭變形了」；斧柄長短不一 | 撲擊、施法、受擊、倒下重畫（`1105-att`、`1105-cast`、`1105-hit`、`1105-down`） |
| monster-1105 霜原蠻族戰士 | 使用者：「戰士撲擊的時候，棍子應該在身上，另外倒下時，那個斧會不會讓他感覺浮在空中？」 | 撲擊的斧柄改到身體後面（`1105-attb`）；倒下用程式把斧頭放平、刃朝上放在腳邊（`swap4.py`） |
| monster-1106 凍土怨靈 | 使用者：「凍土怨靈沒有眼珠好像比較好」 | 立繪重畫（`1106-portrait`）；五格的眼睛 Codex 一直畫成黑的，用程式改成發光（`ghosteyes.py`） |
| monster-1107 冰甲巨熊 | 使用者：「熊倒下的頭感覺變的有點大」 | 直接請 Codex 縮小會縮過頭（`1107-down`、`1107-downb` 沒用）；先用程式拼出要的大小當底稿（`bearmock.py`），再請它照同樣大小重畫（`1107-downc`） |
| monster-1109 暴雪獅鷲 | 使用者：「獅鳩獸的翅膀有點怪」 | 立繪重畫，兩片翅膀從脖子後面的背上長出（`1109-portrait`） |
| monster-1109 暴雪獅鷲 | 使用者：「獅鳩撲隻的腳爪也的數量也有點問題」；施法多出第三片翅膀 | 撲擊重畫（`1109-att`）；施法重畫線條變粗，改用程式擦掉（`wing3.py`） |
| monster-1109 暴雪獅鷲 | 使用者：「獅鳩受擊的翅膀應該要像待機或撲擊那樣，現在看起來是同一隻翅膀又長翅膀」 | 受擊重畫（`1109-hitc`），程式把遠側翅膀往後移（`farwing.py`），再請 Codex 描乾淨（`1109-hite`） |
| monster-1109 暴雪獅鷲 | 使用者：「倒下的頭的比例變的比較怪，嘴巴變很小」 | 倒下重畫（`1109-downc`），使用者選第一張：「獅鳩倒下用這張比較好，腳的位子是對的，而且眼睛是螺旋的也沒錯」 |
| monster-1110 霜巨人 | 木棒長短不一 | 撲擊、施法、受擊、倒下重畫，木棒跟待機一樣長（`1110-att`、`1110-cast`、`1110-hit`、`1110-down`） |
| monster-1112 冰峰飛龍 | 使用者：「冰霜巨龍想要有手的」→ 選「丙」 | 立繪重畫三版，用坐著、最厚重的那版（`1112-portrait`；`1112-portrait-v1-unused` 沒用） |
| monster-1112 冰峰飛龍 | 受擊、倒下的嘴很亂；使用者：「我覺得巨龍閉嘴時沒有牙齒就好」 | 兩格重畫（`1112-hit`、`1112-down`），再用程式擦掉閉嘴時的尖牙（`swap4.py`）；立繪閉嘴有露尖牙，照現狀定案 |
| 1104、1108、1110、1113 | 倒下的眼睛是圈圈 | `eyes.py`；1113 用 `ghosteyes.py` |
| monster-1115 觀星賢者 | 立繪產出來面向右 | 用程式左右翻 |
| monster-1116 隕火亞龍、1118 銀砂蟹將、1122 星晶獸王 | 使用者：「隕火亞龍背上有點像腫榴／星晶獸王想要再華麗一點／蟹將整體看起來小怪，可以換一個版本」 | 各重產甲、乙兩版立繪（`alt/`），使用者選亞龍甲、蟹將甲、獸王乙：「用這組」 |
| monster-1118 銀砂蟹將 | 受擊的眼睛是張開的 | 重畫成 > <（`1118-hita`） |
| monster-1119 蘆澤水母后 | 倒下的臉歪掉、觸手只看得到 3 條 | 倒下重畫（`1119-downa`） |
| monster-1119 蘆澤水母后 | 使用者：「水母撲擊的動作有點怪，好像不應該用腳」 | 撲擊改成用手掌打、觸手往後飄（`1119-atka`；`1119-atkb` 沒用） |
| monster-1120 吞河巨鯰 | 施法多一片鰭、嘟嘴；受擊身體變圓 | 以待機為底重畫（`1120-casta`、`1120-hita`），線條用程式加粗 |
| 1114、1120、1121、1122 | 立繪是金色眼睛、戰鬥圖是黑色，在深色臉上看不清楚；使用者同意改，並指定加上水靈 | 程式改成金色（`goldeyes.py`） |
| monster-1117 銀鱗河妖 | 使用者：「河妖施法動作武器變形」→「河妖施法的武器還是變形的」 | 第一次改成舉前臂，刀變成細長鐮刀（`1117-casta`、`1117-castb`，沒用）；第二次以待機為底、只換手勢，刀照抄（`1117-castc`；`1117-castd` 沒用） |
| monster-1122 星晶獸王 | 使用者：「獸王撲擊右邊的前肢沒有連著身體，施法多了一隻腳」 | 撲擊重畫（`1122-atka`）；施法重畫（`1122-casta`，後來換掉） |
| monster-1122 星晶獸王 | 使用者：「獸王施法想換個動作，咆哮可能會好點」→「嘴和牙都變的有點太大，毛色是不是有點不一樣」 | 施法改成四腳站穩咆哮（`1122-roarb`；`1122-roara` 脖子太長沒用），再把嘴和牙縮小（`1122-roarc`），顏色用程式校到待機格（`swap7.py`） |
| monster-1123 墜星河神 | 倒下旁邊的星星被切到受擊那格 | 程式重排五格間距 |
| 1114、1117、1119、1120、1122 | 倒下的眼睛是圈圈 | `eyes.py`；1120、1122 用 `goldeyes.py` |

學到的：

- 人型倒下一律躺著：背貼地、臉朝上、頭在右。只附直立的待機，會畫成頭小身長；把待機轉 90 度當比例底稿才對。
- 武器在哪隻手，改原圖時 Codex 會照原圖留著；要換手就拿拿對手的那張（立繪）當構圖。
- 有翅膀的，五格都要寫明翅膀在身體後面、從哪裡長出來、幾片。
- 只改臉的小地方：請 Codex 重畫整張，再用程式對齊、只取那一塊貼回，其他不變。
- 線條要加粗時，在原始大圖上加粗再縮小；縮小後才加粗，深色的地方會出現顆粒。
- 跨格對齊大小，用每格都有、形狀固定的零件當尺（王冠、胸口的爐口），比用整隻的高寬準。
- 四腳的怪受擊不要用後腳站起來，看起來好笑；四腳著地、往後縮比較帥。
- 頭或武器的大小不對，用文字請 Codex 放大縮小很難準：先用程式拼一張大小正確的底稿，再請它「照同樣大小重畫」。
- 參考圖對大小的影響很大；要借別隻的動作，寫明只取姿勢。
- 躺著的人旁邊放武器，要跟身體在同一條地面線上，不然身體會像浮著。
- 武器寫「握在中間，下半截在同一條直線上繼續」，不然柄會變短或歪掉。
- 武器形狀跑掉時，拿形狀正確的那格（通常是待機）當要改的底圖，只換手勢，刀就會照抄；拿錯的那格當底圖會一直錯。
- 重畫單格後要量毛色：Codex 常畫得更藍、更鮮豔；各部位的顏色中位數校到待機格就一致。
- 請它「張大嘴」會誇張過頭，寫清楚跟哪一格的嘴、牙一樣大。

## 待機高與離地高度（輸出像素，戰士 280；舞台上乘 0.5）

| 編號 | 怪物 | 待機高 | hover |
|---|---|---|---|
| monster-1084 | 霧隱靈狐 | 215 |  |
| monster-1085 | 風鈴花仙 | 235 | 40 |
| monster-1086 | 林梢風刃獵手 | 285 |  |
| monster-1087 | 古城守護像 | 325 |  |
| monster-1088 | 藤纏騎士 | 305 |  |
| monster-1089 | 噬魂妖花 | 290 |  |
| monster-1090 | 幻夢蝶后 | 305 | 40 |
| monster-1091 | 幻境吟遊者 | 285 |  |
| monster-1092 | 霧林鹿王 | 345 |  |
| monster-1093 | 霧織魔女 | 335 | 30 |
| monster-1094 | 妖魔戰士 | 335 |  |
| monster-1095 | 妖魔薩滿 | 310 |  |
| monster-1096 | 骸甲巨蟲 | 290 |  |
| monster-1097 | 毒沼蟾王 | 290 |  |
| monster-1098 | 瘴氣怨靈 | 325 | 40 |
| monster-1099 | 熔岩巨像 | 390 |  |
| monster-1100 | 深淵魔爪 | 300 |  |
| monster-1101 | 亡靈騎士長 | 385 |  |
| monster-1102 | 獻祭大祭司 | 355 |  |
| monster-1103 | 無淵伯爵 | 365 |  |
| monster-1104 | 苔原霜狼 | 285 |  |
| monster-1105 | 霜原蠻族戰士 | 325 |  |
| monster-1106 | 凍土怨靈 | 325 | 40 |
| monster-1107 | 冰甲巨熊 | 370 |  |
| monster-1108 | 冰晶魔像 | 345 |  |
| monster-1109 | 暴雪獅鷲 | 335 |  |
| monster-1110 | 霜巨人 | 400 |  |
| monster-1111 | 霜衣巫女 | 330 |  |
| monster-1112 | 冰峰飛龍 | 390 |  |
| monster-1113 | 冰峰雷獸 | 380 |  |
| monster-1114 | 隕星魔像 | 345 |  |
| monster-1115 | 觀星賢者 | 315 |  |
| monster-1116 | 隕火亞龍 | 280 |  |
| monster-1117 | 銀鱗河妖 | 315 |  |
| monster-1118 | 銀砂蟹將 | 310 |  |
| monster-1119 | 蘆澤水母后 | 330 | 35 |
| monster-1120 | 吞河巨鯰 | 280 |  |
| monster-1121 | 星輝水靈 | 310 | 45 |
| monster-1122 | 星晶獸王 | 325 |  |
| monster-1123 | 墜星河神 | 400 |  |

## 範本

實際送出的全文＝範本填入下面各隻的欄位。

### 立繪（填 `name`、`design`）

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a {name}, {design}

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 戰鬥圖（填 `short`、`hands`、`poses`）

`hands` 前面都先加這段共用規則：

```text
POSE RULES, for every cell: arms, legs and vines keep the same length as in image 2; accessories (hats, helmets, scarves) keep the same angle as in cell 1 unless a cell says otherwise; every facial feature of image 2 (both eyes, mouth, and nose, nose hole, beard or fangs if it has them) is drawn in ALL five cells, including cells 4 and 5; hands, horns, wings and tails keep the same shape and number as in image 2; the attack must clearly show which body part or weapon strikes.
```

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: {short}. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. {hands}

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

{poses}

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

## 迷霧森林（`AssetsJMonster9`）

### 霧隱靈狐（monster-1084）

```text
name: MIST-HIDDEN SPIRIT FOX
design: an elegant, wise spirit fox standing on FOUR slim legs with dark-gray paws, all four visible and clearly separated, body in a side view facing left, head in a three-quarter view. Smooth silver-white fur shading to soft misty blue-gray on the legs and back. Its main feature: EXACTLY THREE big, long, fluffy tails fanned out behind it at the right, clearly separated by gaps, each tail one simple smooth shape whose tip turns into a soft curl like a wisp of mist. Large pointed ears with blue-gray tips, a slim pointed muzzle with a small dark nose, narrow small dark eyes, slanted eyebrows, a knowing little smile. One simple teal teardrop mark on the forehead and a thin braided dark-teal cord with one small silver bell around the neck. Graceful, clever, noble. No fire, no wings, not a wolf.
short: an elegant silver-white fox with misty blue-gray back and dark-gray legs, large pointed ears with blue-gray tips, a slim muzzle with a small dark nose, one teal teardrop mark on the forehead, a braided dark-teal cord with one silver bell, and exactly three long fluffy tails whose tips curl like mist
hands: FOX RULE, for every cell: exactly FOUR legs of the same length and thickness, all visible and clearly separated in cells 1 to 4; exactly THREE tails of the same size, all growing from the same point at the rump at the right; one bell; one teardrop mark. 
(1) idle: standing on four legs facing left, the three tails fanned out behind it; knowing look, eyebrows slanted down, mouth closed;
(2) attack: leaping forward to the left, both front legs stretched out toward the hero, claws out, the pads of the nearer front paw visible, hind legs pushing off, the three tails streaming behind to the right; eyebrows slanted down, mouth open with two small fangs;
(3) cast: standing on four legs with its head raised high, howling softly upward, the three tails raised up high and spread like a fan behind its body, fur on the neck standing up; eyebrows slanted down, mouth a small round O;
(4) hit: pushed back to the right, front legs braced, head turned away and lowered, ears flat, the tails swung forward; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground, legs limp to the sides, chin on the ground at the left, the face looks at the viewer, right side up, the nose clearly visible, ears drooping, the three tails lying limp on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 風鈴花仙（monster-1085）

```text
name: BELLFLOWER FAIRY
design: a graceful flower fairy lady floating in the air, big head and small slender body, an adult in miniature. Her main feature: she wears ONE big upside-down violet-blue BELLFLOWER as a hat, its five pointed petal tips curling outward around her head like a brim, with a short green stem curl on top. Smooth, long, pale-lilac hair in one thick braid over the shoulder, pointed ears, a gentle but firm face with small dark eyes, slanted eyebrows, a visible small nose. A modest, high-necked, long-sleeved, ankle-length gown shaped like a second long bellflower, violet-blue fading to white at the scalloped hem, with a green leaf collar; small bare feet. On her back EXACTLY TWO long, narrow, pale-green leaf-shaped wings, one on each side. In the hand nearer to the left edge of the image she holds one arched green flower stem from which exactly three small violet bell blossoms hang. No flower crown, no pink.
short: a flower fairy with a big upside-down violet-blue bellflower as a hat with a curled green stem on top, a long pale-lilac braid over the shoulder, pointed ears, a green leaf collar, a long violet-blue bellflower gown fading to white at the scalloped hem, two narrow pale-green leaf wings, bare feet, and one arched green stem with exactly three small violet bell blossoms in her hand
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. FAIRY RULE, for every cell: exactly two arms of normal length and two wings of the same size; the hand on the LEFT side of the picture ALWAYS holds the flower stem, always with exactly three bells; the flower hat always stays on her head. In cells 1 to 4 she floats in the air. 
(1) idle: floating upright, the flower stem held in front of her at the left, the other arm at her side; calm look, eyebrows slanted down, mouth closed;
(2) attack: flying forward to the left, the arm with the flower stem stretched out and whipping the three bells at the hero on the left, the other arm back, gown and braid trailing to the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, the flower stem raised high above her head so that the three bells ring, the other hand open at chest height, wings spread wide; eyebrows slanted down, mouth open singing;
(4) hit: knocked back to the right, body bent backward, arms flung forward, the braid flying to the left; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on the BACK on the ground, belly and face up, the big head at the RIGHT, feet or hem at the LEFT, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground, palm up, the other arm on the belly; same big head and short body as in cell 1; the flower hat still on her head, the wings limp, the flower stem lying on the ground in front of her; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 林梢風刃獵手（monster-1086）

```text
name: TREETOP WIND-BLADE HUNTER
design: a tall, lean, agile male ELF hunter with a big head and slender body, standing lightly with one foot forward, facing left. Long pointed ears, sharp handsome face with small dark eyes, slanted eyebrows, a visible nose, a cool look; pale ash-blond hair tied back in a short tail, one thin green face-paint stripe on each cheek. In the hand nearer to the left edge of the image he holds upright ONE large BOW whose two limbs are curved, simple, silver steel BLADES joined by a dark wooden grip, with ONE straight thin string. A short, pointed, layered cape made of a few large leaf-shaped pieces in deep green and yellow-green, blown to the right, a fitted dark-green leather tunic with long sleeves and bronze buckles, one bronze leaf-shaped shoulder guard, brown gloves, trousers and high soft boots. A slim quiver at the back of his hip with exactly three white-feathered arrows. The other hand rests on the quiver. No hood, no mask, no horse.
short: a lean elf hunter with long pointed ears, pale ash-blond hair in a short tail, a thin green stripe on the cheek, a dark-green leather tunic with bronze buckles, a bronze leaf shoulder guard, a short layered leaf cape in green and yellow-green, brown gloves, trousers and high boots, a quiver with exactly three white-feathered arrows at the hip and one large bow whose two limbs are curved silver blades with a wooden grip
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. HUNTER RULE, for every cell: exactly two arms of normal length and two legs; ONE bow, the same size and shape in every cell, both blade limbs symmetrical, with one thin string attached at both tips; the hand on the LEFT side of the picture ALWAYS holds the bow by its grip. 
(1) idle: standing with legs apart, the bow held upright at the left with a nearly straight arm, the other hand on the quiver; cool look, eyebrows slanted down, mouth closed;
(2) attack: in a wide stance aiming at the hero on the left, the bow upright at the left at the end of a straight arm, ONE straight arrow on the string pointing left, the other hand pulling the string back to his cheek so that the string forms a clean V; eyebrows slanted down, mouth open;
(3) cast: standing firmly with both feet flat on the ground, the bow arm raised diagonally up to the left, the bow kept upright, the other hand open in front of his chest, the leaf cape blown up high as if by strong wind; eyebrows slanted down, mouth open in a shout;
(4) hit: knocked back to the right on one leg, body bent backward, the bow arm flung out to the left, the other arm thrown back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on the BACK on the ground, belly and face up, the big head at the RIGHT, feet or hem at the LEFT, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground, palm up, the other arm on the belly; same big head and short body as in cell 1; the bow lying flat on the ground in front of him, not in his hand; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 古城守護像（monster-1087）

```text
name: GUARDIAN STATUE OF THE OLD CITY
design: a huge, ancient, living stone statue of a royal guardian of a lost forest city, heavy and broad, standing on two short thick stone legs. Body of weathered gray-green stone made of a few large rounded blocks, with patches of soft moss on the shoulders. A big square stone head with a tall carved stone crown-helmet that has one round dull-gold sun disk at the front, a solemn carved face: a straight stone nose, a closed straight mouth, two small dark eyes under a heavy stone brow. A broad stone collar with simple carved lines, a carved stone kilt, wide stone shoulder blocks. The arm nearer to the left edge of the image holds ONE broad, short, straight STONE SWORD with its tip resting on the ground in front of it; the other arm hangs with a big square fist. One small crack on the chest, one thin green ivy branch over one shoulder. Dignified, patient, immovable. No bell, no roof, no shield, no wings, not an animal.
short: a huge living stone guardian statue of weathered gray-green stone with moss patches, a big square stone head with a tall carved crown with one round gold sun disk, a straight stone nose, a straight mouth, a broad carved collar, a carved stone kilt with a belt, one crack on the chest, a small ivy vine on the shoulder at the right, thick arms and legs and one broad short straight stone sword
hands: STATUE RULE, for every cell: the same big square head with the same stone nose, crown and sun disk; exactly two thick arms and two short legs; ONE stone sword, a completely straight rigid blade of the same size in every cell, ALWAYS in the fist on the LEFT side of the picture; the ivy on the shoulder at the right. The stone body is rigid. 
(1) idle: standing upright, the sword held point down in front of it at the left, the other fist hanging; solemn look, eyebrows slanted down, mouth closed;
(2) attack: stepping forward to the left and chopping the stone sword from above down at the hero on the left, the blade in front of it at the left, not covering its face, the other fist pulled back; eyebrows slanted down, mouth open;
(3) cast: standing with legs apart like a wall, the sword planted straight into the ground in front of it, the free arm crossed in front of its chest with a clenched fist, chest out; eyebrows slanted down, teeth clenched;
(4) hit: the whole statue tilts backward to the right on one foot, arms flung forward, two small stone chips falling off the shoulder; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: the statue has collapsed into a wide low heap of its own large rounded stone blocks on the ground; on top of the heap, upright, sits the big square head with the crown, a little askew but the face right side up and with its stone nose; the stone sword lies flat on the ground at the left in front of the heap, one stone fist lies at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 藤纏騎士（monster-1088）

```text
name: VINE-BOUND KNIGHT
design: a cursed knight whose old, empty suit of full plate armor is held together and moved by living VINES. Big rounded closed helmet with one dark horizontal eye opening in which two small yellow-green glowing eyes with a stern slant can be seen, and instead of a plume one curling green vine with two leaves grows out of the top of the helmet. Heavy, dull bronze-green steel armor with a few simple rust patches, broad round shoulder plates, thick legs. A few THICK dark-green vines, drawn as simple smooth ropes, wind once around the chest, once around each arm and once around one leg, with a few large leaves and a few big simple thorns. A torn moss-green half-cape at the back. In the hand nearer to the left edge of the image it holds ONE long straight broad steel SWORD upright, a completely straight blade, with one vine winding around the grip. The other hand is a clenched gauntlet. Grim, strong, loyal. No shield, no crystals, no skull, no flowers.
short: a suit of dull bronze-green full plate armor with rust patches, a round closed helmet with one dark horizontal eye opening with two yellow-green glowing eyes and one curling vine with two leaves on top, thick dark-green vines with a few leaves and thorns wound around the chest, arms and one leg, a torn moss-green half-cape and one long straight broad steel sword
hands: KNIGHT RULE, for every cell: exactly two arms and two legs; the helmet keeps the same shape, size and the same eye opening as in cell 1; it has no mouth and no nose; the eyes are two small glowing yellow-green slanted eyes inside the dark opening, the same in cells 1 to 3. ONE sword, a completely straight rigid blade, the same length and width in every cell, ALWAYS in the gauntlet on the LEFT side of the picture. 
(1) idle: standing with legs apart, the sword held upright at the left, the other gauntlet a clenched fist;
(2) attack: lunging forward to the left and swinging the sword down at the hero on the left with an outstretched arm, the straight blade pointing to the left, the other arm back, the cape flying to the right;
(3) cast: standing with legs apart, the sword raised straight up above the helmet, the other fist clenched at chest height, the vine on the helmet and the vine ends on its arms rearing up like snakes;
(4) hit: knocked back to the right on one leg, upper body bent backward, sword arm flung out to the left, the other arm thrown back; inside the dark opening the eyes are two yellow-green > <;
(5) down: collapsed onto both knees and slumped forward, sitting on its heels, arms hanging limply to the ground, the helmet sunk forward onto the chest but the eye opening still faces the viewer, the vine on the helmet wilted, the sword lying flat on the ground in front of it; inside the dark opening each eye is ONE single open yellow-green spiral line winding outward like a snail shell (not closed rings);
```

### 噬魂妖花（monster-1089）

```text
name: SOUL-DEVOURING FLOWER
design: a big, greedy, man-sized carnivorous flower monster. On top ONE huge round blossom, its head: six broad, thick, rounded petals in deep wine-purple with a few simple pale spots, around a round yellow-green face with small dark eyes, sharply slanted eyebrows and a very wide grinning mouth with a few big blunt ivory teeth and a dark-pink tongue. The head sits on ONE thick, slightly curved green stem as the body, with a collar of pointed green leaves under the head. TWO long leaf arms, one on each side, each one a thick green vine ending in a big jagged leaf shaped like a hand. At the bottom a wide foot of FOUR thick, curling brown-green roots standing on the ground. One small faint pale-blue wisp, like a tiny captured soul, sits between two petals. Bold, simple and readable. No thorns on the face, no pumpkin, no human body.
short: a big carnivorous flower with six broad wine-purple petals with a few pale spots around a round yellow-green face with a wide grinning mouth with a few big blunt teeth and a pink tongue, one thick green stem with a collar of pointed leaves, two leaf arms with jagged leaf hands, four thick curling brown-green roots as feet and one small pale-blue wisp between two petals at the upper right
hands: FLOWER RULE, for every cell: exactly six petals of the same size around the face, the face the same size and round in every cell, it has no nose; one stem of the same length and thickness; exactly two leaf arms; exactly four roots; the wisp stays between the same two petals. 
(1) idle: standing on its roots, leaf hands at its sides; greedy grin, eyebrows slanted down;
(2) attack: the stem bends forward to the left and the huge blossom head lunges at the hero on the left, biting with the mouth wide open, teeth visible, both leaf hands stretched back; eyebrows slanted down;
(3) cast: standing upright, all six petals spread wide open, cheeks blown up big and round, blowing out to the left through a small round pursed mouth, both leaf hands raised high; eyebrows slanted down;
(4) hit: knocked back, the stem bent to the right, head tilted back, petals ruffled, leaf hands flung up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: wilted: the stem bent over in one arch to the left so that the blossom head rests on the ground, the face looks at the viewer, right side up, petals drooping, both leaf hands limp on the ground, the roots still standing at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 幻夢蝶后（monster-1090）

```text
name: DREAM BUTTERFLY QUEEN
design: a majestic butterfly queen floating in the air, big head and small elegant adult female body. Her main feature: EXACTLY FOUR very large butterfly WINGS, a big upper pair and a smaller lower pair, spread symmetrically, in deep rose-magenta fading to warm orange with a dark plum edge, and ONE big round cream eye-spot on each upper wing; simple smooth shapes, very few lines. Two long curved plum antennae with round tips rise from her forehead above a small golden crown with three points. Dark plum-purple hair pinned up in a big smooth bun, a proud face with small dark eyes, slanted eyebrows, a very small soft button nose drawn only as a tiny short line (not pointed, nothing sticking out of the face), a haughty little smile. A thick cream-white fluffy moth-like fur collar. A modest, high-necked, long-sleeved, floor-length dark plum gown with orange hem that tapers to a point below; no feet visible. One hand is raised elegantly with the palm up, the other lies on her chest. No wand, no flowers, no leaves.
short: a proud butterfly queen with exactly four large wings in rose-magenta fading to orange with a dark plum edge and one round cream eye-spot on each upper wing, two long curved plum antennae with round tips, a small golden crown with three points, dark plum hair in a big smooth bun, pointed ears, a thick cream fluffy collar and a long high-necked dark-plum gown with orange hem that tapers to a point
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. QUEEN RULE, for every cell: exactly FOUR wings, a big upper pair and a smaller lower pair, with the same colors and one round cream spot on each upper wing; two antennae; two arms of normal length, no weapon; no feet visible. The wings in cell 1 are half folded so that the cell stays compact. In cells 1 to 4 she floats in the air. 
(1) idle: floating upright, wings half spread, one hand raised elegantly with the palm up at the left, the other on her chest; haughty look, eyebrows slanted down, mouth closed;
(2) attack: swooping forward to the left, body slanted, one arm stretched out toward the hero on the left with fingers spread, the other arm back, wings swept back behind her to the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, all four wings spread as wide as possible and shown from the front, both arms spread to the sides with the palms up, chin raised; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, body bent backward, arms and wings flung forward, crown tilted; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying face-down flat on the belly on the ground, head at the left and turned so that the face looks at the viewer, right side up, cheek and chin on the ground, the nose clearly visible, the gown stretched out to the right, the wings lying limp and folded low over her back, antennae drooping; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 幻境吟遊者（monster-1091）

```text
name: MINSTREL OF THE ILLUSORY REALM
design: a mysterious, otherworldly wandering minstrel, a slender adult man with a big head, standing relaxed, facing left. Smooth shoulder-length midnight-blue hair with one silver streak, pale skin, small dark eyes, slightly slanted eyebrows, a visible nose, a calm, secretive smile. A wide flat soft beret-like hat in dusky teal with ONE long curved silver feather sweeping to the right. A long, elegant, knee-length coat, its one half dusky teal and its other half pale silver-gray, with big simple star-shaped silver buttons, a high collar, a wide wine-red scarf whose end floats to the right, dark trousers, soft pointed boots. With the arm nearer to the left edge of the image he holds a small golden HARP shaped like a crescent moon with exactly five straight strings against his chest, the other hand touches the strings. Dreamy, polite, a little dangerous. No lute, no mask, no wings, no music notes.
short: a slender minstrel with shoulder-length midnight-blue hair with one silver streak, a wide flat teal beret with one long curved silver feather, a knee-length coat half teal and half silver-gray with star-shaped silver buttons and a high collar, a long wine-red scarf, dark trousers, pointed boots and a small golden harp shaped like a crescent moon
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. MINSTREL RULE, for every cell: exactly two arms of normal length and two legs; the beret with one feather always on his head; ONE harp of the same size and crescent shape in every cell, always held by the hand on the LEFT side of the picture; the coat half toward the left is teal, the half toward the right is silver-gray. 
(1) idle: standing relaxed, the harp held against his chest at the left, the other hand on the strings; secretive smile, eyebrows slanted down, mouth closed;
(2) attack: stepping forward to the left, holding the harp out toward the hero on the left with a stretched arm, the other hand sweeping back after striking the strings hard; eyebrows slanted down, mouth open;
(3) cast: standing upright, the harp raised to shoulder height at the left, the other hand raised high above his head with open fingers after a chord, scarf floating; eyebrows slanted down, mouth open singing;
(4) hit: knocked back to the right on one leg, body bent backward, the harp arm flung out to the left, the other arm thrown back, the feather bent; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on the BACK on the ground, belly and face up, the big head at the RIGHT, feet or hem at the LEFT, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground, palm up, the other arm on the belly; same big head and short body as in cell 1; the beret still on his head, the harp lying flat on the ground in front of him, not in his hand; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 霧林鹿王（monster-1092）

```text
name: STAG KING OF THE MISTY FOREST
design: a huge, mighty, old stag king, heavy and broad like a big elk, standing on FOUR strong legs with big dark hooves, all four visible and clearly separated, body in a side view facing left, head held high in a three-quarter view. Dark chestnut-brown coat, a very thick, shaggy cream-gray mane covering the neck and chest, cream belly and short tail. Its main feature: two enormous, broad, BROWN WOODEN ANTLERS like old tree branches, symmetrical, each with four thick rounded points, with a little green moss hanging from them and two small leaves. A long noble face with a big dark nose, small dark eyes, heavy slanted eyebrows, a short cream beard under the chin. Between the antlers a simple old golden circlet with one green stone, and one simple golden chest ornament on a leather band. Old, proud, commanding. No ice, no blue, no flowers, no saddle, not slender.
short: a huge stag king with a dark chestnut-brown coat, a very thick shaggy cream-gray mane on neck and chest, a short cream beard, a big dark nose, two enormous branching brown wooden antlers with a little hanging green moss and small leaves, a golden circlet with one green stone, a leather chest band with one round golden medal, a short cream tail and big dark hooves
hands: STAG RULE, for every cell: exactly FOUR strong legs of the same thickness, all visible and clearly separated in cells 1 to 4; the head keeps the same shape, size and the same big dark nose in every cell; two symmetrical antlers of the same size and the same number of points in every cell; the body has the same size in every cell. 
(1) idle: standing on four legs facing left, head held high; commanding look, eyebrows slanted down, mouth closed;
(2) attack: charging forward to the left, head lowered so that both antlers point at the hero on the left, front legs reaching forward, hind legs pushing off, the face still visible under the antlers; eyebrows slanted down, mouth open;
(3) cast: standing with all four legs firmly planted, head raised high and thrown back a little, bellowing upward to the left, the mane standing up; eyebrows slanted down, mouth wide open;
(4) hit: pushed back to the right, front legs braced, head turned away and tilted back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground, all four legs folded limply beside the body, neck sunk down to the left, chin on the ground, the face looks at the viewer, right side up, the nose clearly visible, the antlers pointing up; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 霧織魔女（monster-1093）

```text
name: MIST-WEAVING WITCH
design: a rare and powerful witch who weaves the mist into cloth, richer and more precious than any ordinary enemy, floating slightly above the ground, a tall, elegant adult woman with a big head. Very long, straight, silver-white hair that falls down to her knees and turns into two soft curls like mist at the ends, a pale, beautiful, cold face with small dark eyes, slanted eyebrows, a visible nose, a faint smile. On her head a tall silver headdress shaped like two crossed crescent-shaped weaving shuttles with one round pale-aqua gem, and a short translucent-looking veil behind the head. A modest, high-necked, floor-length, very wide gown in deep sea-blue with silver embroidered hem and very wide long sleeves, over it a big shawl of woven pale-gray MIST, drawn as ONE broad smooth ribbon that swings around her in one simple curve. In the hand nearer to the left edge of the image she holds upright ONE long silver SPINDLE, a straight rod with one round spool of glowing pale-aqua thread. The other hand draws one thread from it. Regal, mysterious, dangerous. No pointed hat, no broom, no wand, no web, no spider.
short: a regal witch with very long straight silver-white hair ending in two mist-like curls, a tall silver headdress of two crossed crescent shuttles with one pale-aqua gem, a short pale veil, a wide floor-length high-necked deep sea-blue gown with a silver moon-pattern hem and wide sleeves, one broad smooth ribbon of pale-gray mist around her and one long silver spindle with a round spool of pale-aqua thread
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. WITCH RULE, for every cell: exactly two arms of normal length; no feet visible; the headdress always on her head; ONE mist ribbon as one smooth simple band; ONE spindle, a completely straight rigid rod with one round spool, the same size in every cell, ALWAYS in the hand on the RIGHT side of the picture; at most one thin thread. In cells 1 to 4 she floats slightly above the ground. 
(1) idle: floating upright, the spindle held upright at the right, the other hand at the left drawing one thread from it; faint cold smile, eyebrows slanted down, mouth closed;
(2) attack: gliding forward to the left, the free hand at the left thrust out with the palm toward the hero, the end of the mist ribbon shooting forward to the left beside this arm like a blade, the spindle held back at the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, the spindle raised high above her head at the right, the free arm spread to the left with the palm up, the mist ribbon swirling in one big loop around her, hair floating up; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, body bent backward, both arms flung out, hair flying to the left; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying face-down flat on the belly on the ground, head at the left and turned so that the face looks at the viewer, right side up, cheek and chin on the ground, the nose clearly visible, the gown stretched out to the right, the hair spread on the ground, the mist ribbon lying limp over her back, the spindle lying flat on the ground in front of her; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

## 無淵洞窟（`AssetsJMonster10`）

### 妖魔戰士（monster-1094）

```text
name: FIEND WARRIOR
design: a proud, disciplined warrior of an underground fiend tribe, broad and muscular with a big head, standing upright with legs apart, facing left. Smooth dusky slate-blue skin, two short thick dark horns curving up from the forehead, long pointed ears, a strong face with small dark eyes, heavy slanted eyebrows, a clearly visible broad flat nose, a stern closed mouth with two small lower tusks. Thick black hair tied in one high topknot with a bronze ring. Simple armor: one big rounded bronze shoulder plate on the shoulder at the left, a wide leather chest strap, a broad bronze belt with one round buckle, a dark-red knee-length cloth skirt, bronze wrist guards, wrapped boots. In the hand nearer to the left edge of the image he holds ONE big broad CLEAVER sword, a simple straight dark-steel blade with a square tip and a short grip, pointing up. The other hand is a fist at his side. Noble savage, a soldier with rank. No green skin, no wings, no tail, no helmet, no bones.
short: a broad muscular fiend warrior with smooth dusky slate-blue skin, two short thick dark horns, long pointed ears, a broad flat nose, two small lower tusks, a black topknot with a bronze ring, one big round bronze shoulder plate on the shoulder at the RIGHT, a leather chest strap, a bronze belt, a dark-red cloth skirt, bronze wrist guards, wrapped boots and one big straight cleaver sword with a square tip
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. WARRIOR RULE, for every cell: exactly two arms of normal length and two legs; ONE cleaver, a completely straight rigid blade with a square tip, the same size in every cell; the hand on the LEFT side of the picture ALWAYS holds it by the grip; the bronze shoulder plate always on the shoulder at the RIGHT. 
(1) idle: standing with legs apart, the cleaver held upright at the left, the other hand a fist at his side; stern look, eyebrows slanted down, mouth closed with the two tusks showing;
(2) attack: a big lunge to the left, the cleaver swung down in front of him, its blade pointing down to the left toward the hero, the other fist pulled back; eyebrows slanted down, mouth open;
(3) cast: standing firmly with both feet on the ground, the cleaver raised straight up above his head, the other fist clenched in front of his chest; eyebrows slanted down, mouth wide open in a war cry;
(4) hit: knocked back to the right on one leg, body bent backward, the cleaver arm flung out to the left, the other arm thrown back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the cleaver lies flat on the ground in front of him, not in his hand; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 妖魔薩滿（monster-1095）

```text
name: FIEND SHAMAN
design: an old, wise shaman of an underground fiend tribe, thin and slightly stooped with a big head, facing left. Smooth dusky slate-blue skin, long pointed ears, a wrinkled clever face with small dark eyes, bushy white slanted eyebrows, a clearly visible large hooked nose, a long white braided beard with one bronze ring. On his head he wears the smooth pale skull of a horned beast as a hood, with exactly two long curved horns, his face completely free below it. A long, wide, ankle-length robe of dark rust-red cloth with a simple zigzag border, a shaggy dark-brown fur collar, one necklace of three big round amber beads, bare feet. In the hand nearer to the left edge of the image he holds upright ONE tall, completely straight wooden STAFF whose top is a simple bronze bowl with one orange flame in it. The other hand is raised with the palm open. Old, mysterious, respected. No green skin, no wings, no feathers, no goblin.
short: an old stooped fiend shaman with dusky slate-blue skin, long pointed ears, bushy white eyebrows, a large hooked nose, a long white braided beard with one bronze ring, a pale horned beast skull with two long curved horns worn as a hood, a dark-brown fur collar, a necklace of three big amber beads, a long wide dark rust-red robe with one zigzag border at the hem, bare feet and one tall straight wooden staff with a bronze bowl holding one orange flame
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. SHAMAN RULE, for every cell: exactly two arms of normal length; ONE staff, a completely straight rigid pole, the same length in every cell, with the bronze bowl and the flame on top; the hand on the LEFT side of the picture ALWAYS holds it; the skull hood with its two horns always stays on his head and never covers his face. 
(1) idle: standing slightly stooped, the staff upright on the ground at the left, the other hand raised with the palm open; clever look, eyebrows slanted down, mouth closed;
(2) attack: leaning forward to the left, thrusting the staff with its burning bowl toward the hero on the left, the pole one straight diagonal line, the other arm back; eyebrows slanted down, mouth open;
(3) cast: standing upright, the staff raised high at the left with the flame in the bowl grown twice as big, the other arm raised to the right with the open palm up, calling the beasts; eyebrows slanted down, mouth wide open chanting;
(4) hit: knocked back to the right, body bent backward, the staff arm flung out to the left with the staff tilted, the other arm thrown back, the beard flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the skull hood still on his head, the staff lies free and flat on the ground in front of him with the flame out, nobody holds it, the arm on that side limp with the open palm up; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 骸甲巨蟲（monster-1096）

```text
name: BONE-ARMORED GIANT WORM-BEAST
design: a huge, massive, ancient underground insect grub, heavy like a bull, the thick round body lying on the ground at the right with the front part raised up high, facing left. The soft body is dusty mauve-brown. Its main feature: its whole back is covered by EXACTLY FOUR large, smooth, overlapping BONE-WHITE armor plates, one behind the other from the neck to the tail, each one simple rounded shape, the last one ending in one blunt spike. The big round head is protected by a smooth bone-white helmet plate with one short thick horn on the forehead; below it a clear face with two small dark eyes, heavy slanted eyebrows, two small nostrils and a wide mouth with two short thick mandibles at its corners. EXACTLY TWO strong, short, thick front arms, each ending in one single broad curved bone scythe-claw, one on each side of the chest. No other legs at all. Solid, patient, unstoppable. No wings, no antennae, no fire, no slime, no human skull.
short: a huge heavy underground grub-beast with a soft dusty mauve-brown body, exactly four large smooth overlapping bone-white armor plates on the back, the last one with a blunt spike, a bone-white helmet plate with one short thick horn on the forehead, a round face with two small dark eyes, two small nostrils, two short thick mandibles at the corners of the wide mouth, and exactly two short thick front arms each ending in one single curved bone claw
hands: GRUB RULE, for every cell: the same helmet plate with ONE horn, exactly FOUR white plates on the back, exactly TWO front arms with ONE curved claw each and no other legs; the tail with its spike at the right. The body keeps the same length and thickness; it never coils. The face keeps the same size, with two nostrils in every cell. 
(1) idle: the thick body lying on the ground at the right, the front part raised up, both claws held in front of the chest; grim look, eyebrows slanted down, mouth closed;
(2) attack: the raised front part lunging forward and down to the left, both arms stretched out toward the hero, both claws striking; the rear body stays on the ground at the right; eyebrows slanted down, mouth open with the mandibles spread;
(3) cast: the front part raised up as high as possible, both claws spread wide to the left and right, roaring at the ceiling, the white plates standing slightly apart; eyebrows slanted down, mouth wide open;
(4) hit: the front part thrown back to the right, both arms flung up, head turned away; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: collapsed flat on its belly on the ground, the head at the LEFT with the chin on the ground, the face looking at the viewer, right side up, both arms limp on the ground in front, the four white plates on top of the back, the tail at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 毒沼蟾王（monster-1097）

```text
name: TOAD KING OF THE POISON SWAMP
design: a huge, fat, majestic old toad king sitting upright on his haunches like on a throne, facing left. Smooth deep plum-purple skin with a few big round dull-yellow warts on the back, a pale yellow-green belly, and ONE enormous, smooth, round THROAT SAC in bright poisonous yellow-green below his chin. A very wide mouth in a haughty, slightly downturned smile, two small nostrils, two big raised eyes with small dark pupils and heavy half-closed eyelids, slanted eyebrows. On his head a simple old crown of dull gold with three points and one round green stone. Over his back a short heavy royal cloak made of ONE big dark-green lotus leaf with a scalloped edge, fastened with one gold brooch. Two short thick front legs planted on the ground in front of him, two big folded hind legs at the sides, webbed toes. Rich, lazy, dangerous, a ruler. No brown skin, no mud, no sceptre, no tongue, no flies, no lily flower.
short: a huge fat majestic toad king with smooth deep plum-purple skin, a few round dull-yellow warts on the back, a pale yellow-green belly, a very wide mouth, two small nostrils, two big round pale-yellow eyeballs with one solid dark pupil each and heavy slanted purple eyelids, a big round throat sac in bright yellow-green, a gold crown with three round-tipped points and one green stone, and a short dark-green lotus-leaf cloak on the back with one gold brooch
hands: TOAD RULE, for every cell: exactly two front legs and two big folded hind legs with webbed toes, all of normal length; the crown always stays on the head; the leaf cloak always on the back; two nostrils in every cell; the throat sac always in the same bright yellow-green. 
(1) idle: sitting upright on his haunches, front legs planted on the ground, the throat sac half inflated like a ball; haughty look, eyebrows slanted down, wide mouth closed;
(2) attack: leaping forward to the left with his whole fat body, front legs stretched out toward the hero, hind legs pushed out behind, the throat sac small and flat; eyebrows slanted down, mouth open;
(3) cast: sitting upright, leaning a little forward to the left, the throat sac inflated to its biggest size, the mouth a small round O on the lips (not a tube), both cheeks only slightly puffed, breathing out ONE big smooth curled cloud of yellow-green and violet poison mist to the left; eyebrows slanted down, mouth a round O;
(4) hit: thrown back to the right onto his haunches, front legs lifted from the ground, the throat sac small and flat; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: collapsed flat on his belly on the ground like a pancake, all four legs limp to the sides, chin on the ground, the face at the LEFT looking at the viewer, right side up, the crown tilted, the throat sac empty; the two big eyes are pale yellow and in each one is ONE single open dark spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 瘴氣怨靈（monster-1098）

```text
name: MIASMA WRAITH
design: an elegant and sinister spirit floating in the air, the ghost of an old plague healer, facing left. Its main feature: a smooth ivory-white bird-like MASK with ONE long, thick, downward-curving BEAK pointing to the left, two round dark eye holes with a small glowing yellow-green light in each, and slanted dark eyebrow ridges carved into the mask. A wide, flat-brimmed dark hat, a heavy dark-olive hooded shoulder cape with one bronze clasp, a long, narrow, dark gray-violet coat with wide sleeves, long thin pale-gray hands with four fingers. The coat has no legs below; it dissolves into ONE thick, smooth, curled tail of poisonous yellow-green and violet MIST that points to the right. In the hand nearer to the left edge of the image it holds ONE small round bronze CENSER hanging on a short chain, with one small curl of green vapor. Quiet, sad, venomous. No scythe, no wings, no feathers, no skull, no candles, no legs.
short: a floating ghost of an old plague healer with a smooth ivory-white bird-like mask with ONE long thick downward-curving beak, two round dark eye holes with a small glowing yellow-green light in each, slanted dark eyebrow ridges carved into the mask, a wide flat-brimmed dark violet hat with an olive band and one small twig of olive leaves, a dark-olive hooded shoulder cape with one bronze clasp, a dark gray-violet coat with wide sleeves, thin pale-gray hands, a lower body that dissolves into ONE thick curled tail of yellow-green and violet mist, and one small round bronze censer on a short chain with one curl of green vapor
hands: WRAITH RULE, for every cell: the mask keeps the same shape and the same long beak pointing left; the eyebrow ridges ALWAYS slant down toward the beak so that it looks angry and cold, never sad; the hat always stays on the head; exactly two arms of normal length; ONE censer, in the hand on the RIGHT side of the picture (in the cast cell the user accepted it in the other hand); no legs, always ONE single mist tail. In cells 1 to 4 it floats in the air. 
(1) idle: floating upright, the censer hanging from the hand at the right, the other hand half raised; cold angry look;
(2) attack: rushing forward to the left, the empty hand at the left stretched out with spread fingers toward the hero, the censer hand swung back to the right, coat and mist tail trailing to the right; angry look;
(3) cast: floating upright, the censer raised high, ONE big smooth band of yellow-green and violet mist flowing out of it in a wide curve around the body toward the left, the other hand open in front of the chest; the lights in the eye holes brighter;
(4) hit: knocked back to the right, body bent backward, both arms thrown up, the hat slipping a little but still on the head; inside the dark eye holes the light is drawn as > <;
(5) down: knocked out, lying flat on the BACK on the ground: the masked head with the hat at the RIGHT end, the beak pointing up and a little to the left, the limp mist tail at the LEFT end, the mask turned a little toward the viewer, one arm limp on the ground, the other on the belly, the censer lying on the ground in front of it without vapor; same big head and short body as in cell 1; in each dark eye hole ONE single open yellow-green spiral line winding outward like a snail shell (not closed rings);
```

### 熔岩巨像（monster-1099）

```text
name: LAVA COLOSSUS
design: a gigantic, ancient colossus of dark volcanic rock, extremely broad and heavy, much wider at the shoulders than at the legs, standing on two short thick legs, facing left. The body consists of a few big, smooth, rounded blocks of charcoal-gray basalt; between the blocks glow a few simple, wide, bright-orange LAVA seams. Its main feature: the two huge shoulders are shaped like two small VOLCANO craters with glowing orange lava inside, and in the middle of the chest is one round glowing orange furnace opening. A small, wide, low head sits deep between the shoulders: a heavy stone brow, two small glowing yellow eyes, a clearly visible square blocky stone nose, a wide stone jaw with a straight mouth. Two very long, very thick arms ending in enormous square fists that almost touch the ground. Slow, proud, primeval. No crown, no weapon, no crystals, no moss, no horns, no smoke, no flames around the body.
short: a gigantic very broad lava colossus made of a few big smooth rounded blocks of charcoal-gray basalt with simple wide glowing orange lava seams between them, two huge shoulders shaped like volcano craters with orange lava inside, one round glowing orange furnace opening in the middle of the chest, a small low wide head between the shoulders with a heavy stone brow, two small glowing yellow eyes, a square blocky stone nose and a wide jaw, two very long thick arms with enormous square fists and two short thick legs
hands: COLOSSUS RULE, for every cell: the same small head with the same square stone nose, exactly two crater shoulders, one round furnace in the chest, exactly two arms with huge fists of the same size and two short legs. The stone is rigid. No weapon. 
(1) idle: standing, both huge fists hanging almost to the ground; grim look, brow slanted down, mouth a straight line;
(2) attack: a heavy step to the left, one enormous fist punched forward to the left toward the hero, the arm straight, the other fist pulled back; brow slanted down, mouth open;
(3) cast: standing with legs apart, both fists pressed together in front of the belly, head raised, breathing out ONE broad smooth stream of orange lava fire to the left from the open mouth, the craters and the chest furnace glowing brightest yellow; brow slanted down;
(4) hit: knocked back to the right on one leg, body leaning backward, both arms flung out to the sides and up so that both shoulder craters stay visible, a few small stone pieces breaking off; eyes squeezed shut drawn as > <, wavy mouth, stone nose visible;
(5) down: broken apart into a heap of dark basalt blocks lying on the ground, one crater shoulder block on each side, one fist in front, the lava seams dark red and almost cooled; exactly the same head as in cell 1 (wide square shape, stone brow, square nose) lies whole on top in the middle of the heap, right side up, looking at the viewer, with its square stone nose; two eyes, each ONE single open yellow spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 深淵魔爪（monster-1100）

```text
name: CLAW OF THE ABYSS
design: a powerful, sleek predator demon from the deepest crevice, standing half crouched on two strong bent hind legs, facing left. Smooth short dark indigo-black fur, a lighter violet-gray chest and belly, a long mane-like crest of dark-violet fur from the head down the neck. A panther-like big head with a short broad muzzle, a clearly visible dull-pink nose, two small fierce amber eyes, slanted eyebrows, two pointed ears and two short backward-curving bone-colored horns, a closed mouth with two small fangs. Its main feature: two very long muscular arms ending in ENORMOUS, oversized CLAW HANDS, each with exactly THREE long, thick, curved, shiny bone-ivory claws, much bigger than its feet; both hands held ready in front of it. One long tail with a simple pointed tuft, curved up at the right. Bronze-red simple stripe marks on the arms. Cunning, silent, noble. No wings, no armor, no weapon, no spikes, not a wolf, not a dragon.
short: a sleek panther-like predator demon with short indigo-black fur, a violet-gray chest and belly, a mane-like crest of dark-violet fur, pointed ears, two short backward-curving bone-colored horns, a short broad muzzle with a dull-pink nose, two small amber eyes, two small fangs, two very long muscular arms with bronze-red stripes ending in enormous claw hands with exactly three long thick curved ivory claws each, two strong bent hind legs and one long tail with a violet tuft
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. CLAW BEAST RULE, for every cell: exactly two arms and two legs and one tail; each hand has exactly THREE big ivory claws, the same size in every cell; two horns, two ears; the pink nose in the middle under the eyes in every cell. 
(1) idle: half crouched on two bent legs, both claw hands held ready in front, tail curved up at the right; cunning look, eyebrows slanted down, mouth closed with two fangs;
(2) attack: leaping forward to the left, one arm stretched out and slashing down at the hero with its three claws, the other claw hand pulled back beside the head, both legs pushing off, tail streaming to the right; eyebrows slanted down, mouth open with fangs;
(3) cast: standing upright on two legs, both claw hands raised high and spread to the left and right, claws pointing up, chest out, roaring; the mane standing up; eyebrows slanted down, mouth wide open;
(4) hit: knocked back to the right on one leg, body bent backward, both arms flung to the left, tail swung forward; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: collapsed flat on its belly on the ground, the head at the LEFT with the chin on the ground, the face looking at the viewer, right side up, both big claw hands limp on the ground in front of it, legs stretched out to the right, the tail limp on the ground; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 亡靈騎士長（monster-1101）

```text
name: UNDEAD KNIGHT COMMANDER
design: a tall, stately undead knight commander, broad and upright with a big head, standing firmly, facing left. His head is a smooth, clean, ivory-white SKULL with a dark nose hole, two dark eye sockets with a small glowing pale-blue light in each, heavy slanted bone brows and a square jaw with one simple row of teeth. He wears an open dark-steel helmet with two big, smooth, symmetrical horns curving upward and one short faded-crimson plume; the face is completely free. Heavy, simple, blackened plate armor with dull-gold edges: big rounded shoulder plates, a breastplate with one plain gold diamond shape, gauntlets, plate skirt, armored boots. A long, heavy, faded-crimson cape with a torn lower edge hangs behind him to the right. In the hand nearer to the left edge of the image he holds upright ONE long, completely straight, broad GREATSWORD with a dark blade, a pale-blue edge and a gold cross guard. The other hand is a fist at his side. Commanding, honorable, terrifying. No shield, no horse, no vines, no flames, no blood.
short: a stately undead knight commander with a smooth ivory-white skull face with a dark nose hole, dark eye sockets with a small glowing pale-blue light in each, slanted bone brows and one simple row of teeth, an open dark-steel helmet with two big ivory horns curving up and one short faded-crimson plume, heavy blackened plate armor with dull-gold edges and one gold diamond on the breastplate, a long torn faded-crimson cape and one long broad straight greatsword with a dark blade, a pale-blue edge and a gold cross guard
hands: COMMANDER RULE, for every cell: the same skull face with the dark nose hole; the helmet with its two symmetrical horns and plume always stays on; exactly two arms of normal length and two legs; ONE greatsword, a completely straight rigid blade, the same length and width in every cell; the hand on the LEFT side of the picture ALWAYS holds it by the grip. 
(1) idle: standing upright, the greatsword held upright at the left, the other hand a fist at his side, the cape behind him; commanding look, brows slanted down, teeth closed;
(2) attack: a big lunge to the left, the greatsword slashed down in front of him, the blade pointing down to the left toward the hero, the other fist pulled back, the cape flying to the right; brows slanted down, jaw open;
(3) cast: standing firmly with legs apart, the greatsword raised straight up above his head, its edge glowing brighter pale blue, the other fist in front of the breastplate, the cape blown up; brows slanted down, jaw open in a command;
(4) hit: knocked back to the right on one leg, body bent backward, the sword arm flung out to the left, the other arm thrown back; the lights in the dark sockets drawn as pale-blue > <, teeth in a wavy line;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the dark nose hole visible, one arm limp on the ground with the palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the helmet still on, the cape lies flat under him, the greatsword lies flat on the ground in front of him, not in his hand; in each dark eye socket ONE single open pale-blue spiral line winding outward like a snail shell (not closed rings), wavy teeth;
```

### 獻祭大祭司（monster-1102）

```text
name: HIGH PRIEST OF THE OFFERING
design: a tall, thin, imposing high priest of a forgotten underground cult, big head, standing upright, facing left. Ash-gray skin, a long gaunt old face with small dark eyes, thin slanted black eyebrows, a clearly visible long straight nose, a thin cold smile, a narrow pointed black beard. On his head a very tall, stiff, dark-crimson HEADDRESS shaped like one upright flame with a broad gold band and one round orange gem. A long, heavy, floor-length robe in black with a broad dark-crimson center panel and simple gold borders, very wide sleeves, a stiff high gold-edged collar, a gold belt cord. The hand nearer to the left edge of the image holds in front of him, on the open palm, ONE wide shallow golden OFFERING BOWL in which one big smooth orange flame burns. The other hand is raised with two fingers pointing up. Solemn, fanatic, powerful. No staff, no dagger, no book, no cross, no star symbols, no skull, no horns, no blood.
short: a tall imposing high priest with ash-gray skin, a gaunt old face with a long straight nose, thin slanted black eyebrows, a narrow pointed black beard, a tall dark-crimson flame-shaped headdress with a gold band and one round orange gem, a long floor-length black robe with a broad dark-crimson center panel, gold borders, very wide sleeves, a stiff high collar and a gold belt cord, and one wide shallow golden bowl with one big orange flame
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. PRIEST RULE, for every cell: exactly two arms of normal length; ONE golden bowl, the same size in every cell, ALWAYS carried on the hand on the LEFT side of the picture; the tall headdress always stays on his head; the feet are hidden by the robe. 
(1) idle: standing upright, the bowl with the flame on the open palm at the left, the other hand raised with two fingers up; cold thin smile, eyebrows slanted down;
(2) attack: leaning forward to the left, the arm with the bowl stretched out toward the hero so that the flame shoots forward to the left out of the bowl, the other arm back, the sleeves flying; eyebrows slanted down, mouth open;
(3) cast: standing upright, the bowl lifted high at the left, above it ONE big round smooth orange fireball, the other arm raised to the right with the open hand up; eyebrows slanted down, mouth wide open chanting;
(4) hit: knocked back to the right, body bent backward, the arm with the bowl flung out to the left, the flame small, the other arm thrown back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the headdress still on his head, the bowl lies tipped over on the ground in front of him with the flame out, no feet visible; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 無淵伯爵（monster-1103）

```text
name: COUNT OF THE ABYSS
design: a rare and very powerful vampire count, richer and more precious than any ordinary enemy, a tall, slim, elegant adult man with a big head, standing with perfect posture, facing left. Smooth jet-black hair combed straight back with a pointed hairline, very pale skin, long pointed ears, a handsome sharp face with small dark-red eyes, slanted eyebrows, a clearly visible narrow nose, a haughty smile showing two small white FANGS. His main feature: a huge, heavy, floor-length CAPE, black outside and bright wine-red inside, with a very high stiff collar behind his head and a lower edge cut into five big smooth points like bat wings, spread wide to the right. A dark-plum, gold-embroidered long tailcoat, a white frilled neckcloth with one oval ruby in a gold frame, a gold chain, black trousers, high polished black boots. White gloves are missing: his bare pale hands have long pointed dark nails; the hand nearer to the left edge of the image is raised gracefully with the palm up, the other rests on his chest. Aristocratic, seductive, deadly. No weapon, no hat, no wings, no blood, no cane, no beard.
short: an elegant vampire count with jet-black hair combed straight back with a pointed hairline, very pale skin, long pointed ears, a sharp handsome face with a narrow nose, small dark-red eyes and two small white fangs, a huge heavy cape, black outside and bright wine-red inside, with a very high stiff collar and a lower edge of five big points like bat wings, a dark-plum gold-embroidered long tailcoat, a white frilled neckcloth with one oval ruby, a gold chain, black trousers and high black boots, bare pale hands with long dark nails
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. COUNT RULE, for every cell: exactly two arms of normal length and two legs; the cape with its high collar grows from the shoulders behind the body in every cell; no weapon. 
(1) idle: standing with perfect posture, the hand at the left raised gracefully with the palm up, the other hand on his chest, the cape falling behind him; haughty smile with two fangs, eyebrows slanted down;
(2) attack: leaping forward to the left at the hero to BITE: the whole body stretched forward, both arms reaching out to the left with the nails like claws, the head in front with the mouth wide open showing two long white fangs, the cape spread out behind him like two bat wings; eyebrows slanted down;
(3) cast: standing upright, both arms spread wide holding the cape open on both sides like big bat wings so that the wine-red inside shows, chin raised; haughty open-mouthed smile with two fangs, eyebrows slanted down;
(4) hit: knocked back to the right on one leg, body bent backward, one arm in front of the chest, the other thrown back, the cape flying to the left; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the cape lies flat on the ground spread out under him with the wine-red inside visible; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

## 冷峰寒地（`AssetsJMonster11`）

### 苔原霜狼（monster-1104）

```text
name: TUNDRA FROST WOLF
design: a noble, intelligent leader wolf of the frozen tundra, big and long-legged, standing proudly on four straight legs with the head held high, facing left. Thick, smooth silver-white fur with a pale ice-blue back and a dark blue-gray mask-like marking around the eyes and on the forehead; a very full, thick white mane around neck and chest like a royal collar. A big head with two upright pointed ears with dark tips, a broad muzzle, a clearly visible dark-blue nose, two pale-amber eyes with small dark pupils, slanted eyebrows, a closed mouth. Its main feature: ONE long thick braid of white mane at the side of the neck, tied with one small bronze ring, and a short crest of exactly THREE smooth pale-blue ice crystals on top of the shoulders. One very big bushy tail pointing to the right, white with an ice-blue tip. Exactly four legs, big broad paws. Fast, wise, dignified. Not hungry, not skinny, no scars, no drool, no wings, no armor, no horns, no snow on the ground.
short: a noble big wolf with thick silver-white fur, a pale ice-blue back, a dark blue-gray mask marking around the eyes, upright pointed ears with dark tips, a dark-blue nose, a very full thick white mane, ONE long white braid with a bronze ring at the side of the neck, exactly three pale-blue ice crystals on top of the shoulders and one very big bushy white tail with an ice-blue tip
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. WOLF RULE, for every cell: exactly four legs of the same normal length and thickness, one tail, one braid with ring, exactly THREE ice crystals on the shoulders, two ears; the dark-blue nose at the tip of the muzzle in every cell. 
(1) idle: standing proudly on four straight legs, head held high, tail raised at the right; calm stern look, eyebrows slanted down, mouth closed;
(2) attack: leaping forward to the left, both front legs stretched out toward the hero, both hind legs pushed out behind to the right, tail streaming; eyebrows slanted down, mouth open with fangs, biting;
(3) cast: standing firmly on four legs, head thrown back and up, howling at the sky with the mouth a round open O, eyes closed as two calm lines, the mane blown up, the three crystals glowing brighter;
(4) hit: staying on all four legs and shoved back to the right: both front legs braced stiffly forward to the left, the body pulled back and low, the ears flat, the tail up; eyes squeezed shut drawn as > <, mouth a short closed line, nose visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, all four legs limp and stretched on the ground to the sides, the tail limp on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 霜原蠻族戰士（monster-1105）

```text
name: BARBARIAN WARRIOR OF THE FROST PLAINS
design: a proud adult human warrior of a northern tribe, very broad and strong with a big head, standing firmly with legs apart, facing left. Fair, weathered skin with a rosy nose, a long, thick, copper-red beard in two braids with bronze rings, long copper-red hair, heavy slanted eyebrows, small dark eyes, a clearly visible big rounded nose. On his head a simple round steel helmet with a nose-free front and a broad white fur edge. One blue war-paint stripe across each cheek. A huge, shaggy, white-gray FUR CLOAK over the shoulders, a dark-teal quilted tunic, a wide leather belt with one round bronze buckle, thick brown trousers, high fur boots tied with straps, bare strong arms with leather wrist guards. In the hand nearer to the left edge of the image he holds upright ONE big battle AXE: a completely straight wooden shaft and ONE single broad steel blade pointing to the left. The other hand is a fist at his side. Honorable, hardy, a chieftain. No horns on the helmet, no shield, no blood, no skull.
short: a very broad adult barbarian warrior with fair rosy skin, a big rounded nose, a thick copper-red beard in two braids with bronze rings, long copper-red hair, a round steel helmet with a white fur edge, one blue war-paint stripe on each cheek, a huge shaggy white-gray fur cloak, a dark-teal quilted tunic, a belt with a round bronze buckle, brown trousers, high fur boots, bare strong arms with leather wrist guards and one big battle axe with a straight wooden shaft and ONE broad steel blade
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. BARBARIAN RULE, for every cell: exactly two arms of normal length and two legs; ONE axe with a completely straight rigid shaft and one single blade, the same length and size in every cell; the hand on the LEFT side of the picture ALWAYS holds it; both beard braids and the helmet in every cell; no horns. 
(1) idle: standing with legs apart, the axe held upright at the left, the other hand a fist at his side; stern look, eyebrows slanted down, mouth closed;
(2) attack: a big lunge to the left, the axe swung down in front of him, the shaft one straight diagonal line that runs BEHIND his body, the blade at the lower left toward the hero, the other fist pulled back, the cloak flying to the right; eyebrows slanted down, mouth open;
(3) cast: standing firmly with both feet on the ground, the axe raised straight up above his head, the other fist beating on his chest; eyebrows slanted down, mouth wide open in a war cry;
(4) hit: knocked back to the right on one leg, body bent backward, the axe arm flung out to the left, the other arm thrown back, braids flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the helmet still on, the fur cloak flat under him, the axe lies free and flat on the same ground line, its blade up beside the feet, nobody holds it; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 凍土怨靈（monster-1106）

```text
name: WRAITH OF THE FROZEN GROUND
design: the ghost of a noblewoman who was frozen in the tundra long ago, floating in the air, facing left. Her main feature: her whole front is enclosed in a smooth, thick, rounded shell of pale-blue ICE like a corset armor, one simple big piece from the chest to the hips. A pale blue-white face, slim and cold, with two plain, empty, evenly glowing ice-white eyes without pupils, slanted eyebrows, a clearly visible small nose, a straight closed mouth. Long, smooth, straight silver-blue hair floating to the right, covered by a long thin torn dark-indigo VEIL held by one simple silver headband. A long dark-indigo old-fashioned dress with wide torn sleeves, the skirt has no legs below and dissolves into ONE thick, smooth, curled tail of white-blue frost mist pointing to the right. Two slim pale hands with five fingers, the hand nearer to the left edge of the image stretched forward with the palm up, the other hand at her chest. Silent, bitter, aristocratic. No wings, no crown, no weapon, no mask, no bones, no legs, no candle.
short: a floating ghost lady with a pale blue-white face, plain empty evenly glowing ice-white eyes WITHOUT pupils, slanted eyebrows, a small nose, long straight silver-blue hair flowing to the right, a long torn dark-indigo veil with a silver headband, a dark-indigo dress with wide torn sleeves, one smooth rounded pale-blue ice corset from chest to hips, slim pale hands and a lower body that dissolves into ONE thick curled white-blue mist tail
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. GHOST RULE, for every cell: exactly two arms of normal length; the smooth ice corset always in one piece on the front; no legs, always ONE single mist tail; open eyes are plain glowing white shapes WITHOUT any pupil. In cells 1 to 4 she floats in the air. 
(1) idle: floating upright, the hand at the left stretched forward with the palm up, the other hand at her chest; cold look, mouth closed;
(2) attack: rushing forward to the left, both arms stretched out toward the hero with spread fingers, hair, veil and mist tail streaming to the right; angry look, mouth open;
(3) cast: floating upright, one hand holding the veil aside, bending slightly forward and breathing out from the round open mouth ONE big smooth curled cloud of white and pale-blue frost breath to the left;
(4) hit: knocked back to the right, body bent backward, both arms thrown up, veil and hair flying to the left; eyes squeezed shut drawn as dark > <, wavy mouth, nose visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the veil and hair flat on the ground under her head, the limp mist tail at the LEFT end; each eye is ONE single open light-blue spiral line with a dark-blue outline winding outward like a snail shell (not closed rings), wavy mouth;
```

### 冰甲巨熊（monster-1107）

```text
name: ICE-ARMORED GIANT BEAR
design: a gigantic, ancient polar bear, enormously heavy and wide, standing upright on two short thick hind legs, facing left. Smooth thick cream-white fur with soft blue-gray shadows. Its main feature: natural ARMOR of smooth, thick, clear-blue ICE: ONE big rounded plate on each shoulder, one broad rounded breastplate on the chest, and one simple forehead plate with a blunt ridge. A big broad head with two small round ears, a wide pale muzzle, a clearly visible big black-blue nose, two small dark eyes, heavy slanted eyebrows, a closed mouth with two short lower fangs. Two very thick long arms hanging forward, each big paw with four short dark-blue claws. A short round tail. Mighty, calm, invincible. No brown fur, no human clothes, no belt, no weapon, no spikes, no icicles hanging, no snow.
short: a gigantic heavy polar bear with thick cream-white fur, natural armor of smooth clear-blue ice (one big rounded plate on each shoulder, one broad breastplate on the chest, one forehead plate with a blunt ridge), two small round ears, a wide pale muzzle, a big black-blue nose, two short lower fangs, two very thick arms with dark-blue claws, two short thick legs and a short round tail
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. BEAR RULE, for every cell: exactly two arms and two legs of the same thickness; exactly TWO shoulder plates, ONE breastplate and ONE forehead plate of smooth blue ice, always on; the big dark nose at the tip of the muzzle in every cell. 
(1) idle: standing upright on two legs, both arms hanging forward; grim look, eyebrows slanted down, mouth closed;
(2) attack: a heavy lunge to the left, one big paw swiping down toward the hero with its claws, the other arm pulled back; eyebrows slanted down, mouth open with fangs;
(3) cast: standing upright, chest pushed out, both arms spread wide and raised to the left and right, roaring; the ice plates shining brighter; eyebrows slanted down, mouth wide open;
(4) hit: knocked back to the right on one leg, body leaning backward, both arms flung up; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, the breastplate hidden under the body, both shoulder plates and the forehead plate visible, both arms limp on the ground in front, the hind legs at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 冰晶魔像（monster-1108）

```text
name: ICE CRYSTAL GOLEM GUARDIAN
design: an elegant magical guardian golem built long ago by mages, tall and broad-shouldered with a narrow waist, standing upright, facing left. The body is made of a few big, clear, smoothly faceted blocks of translucent aqua-blue ICE held together by polished SILVER joints: silver rings at the neck, shoulders, elbows, waist and knees. The head is ONE tall hexagonal ice crystal with a pointed top, set in a simple silver helmet frame; on its front a clear face: two glowing white eyes with small dark-blue pupils, slanted silver eyebrows, a clearly visible small wedge-shaped silver nose, a straight mouth line. In the middle of the chest behind clear ice shines ONE round white-blue magic core in a silver ring. Two strong arms with big blocky ice hands with four fingers, two solid legs with silver feet. Behind the shoulders exactly TWO tall upright ice crystals, one on each side, like a collar. Precise, silent, magical. No rock, no moss, no fur, no snowman, no weapon, no spikes all over, no purple.
short: an elegant guardian golem of big clear aqua-blue ice crystal blocks joined by silver rings at neck, shoulders, elbows, waist and knees, a tall pointed hexagonal crystal head in a silver helmet frame with slanted silver eyebrows and a small silver wedge nose, one round glowing white-blue core in a silver ring in the chest, big blocky ice fists, silver feet and exactly two tall upright ice crystals behind the shoulders
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. ICE GOLEM RULE, for every cell: few, big, simple facets, the same blocks as in cell 1; exactly two arms and two legs, exactly TWO tall crystals behind the shoulders, one round core in the chest; the ice is rigid and never bends. No weapon. 
(1) idle: standing upright, both fists at the sides; stern look, silver eyebrows slanted down, mouth a straight line;
(2) attack: a big step to the left, one fist punched straight forward to the left toward the hero, the other fist pulled back; eyebrows slanted down, mouth open;
(3) cast: standing firmly, both open hands held out to the left and right at chest height, the core in the chest shining very bright white with one simple round halo, the two tall crystals glowing; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right on one leg, body leaning backward, both arms flung up, two small ice splinters breaking off; eyes squeezed shut drawn as > <, wavy mouth, silver nose visible;
(5) down: broken apart into a low heap of the same big aqua-blue ice blocks and silver rings lying on the ground, the two tall crystals lying at the sides, the core dark; exactly the same head as in cell 1 with its silver frame, eyebrows and silver nose lies whole on top in the middle of the heap, right side up, looking at the viewer; two eyes, each ONE single open dark-blue spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 暴雪獅鷲（monster-1109）

```text
name: BLIZZARD GRIFFIN
design: a majestic griffin of the snowy mountains, standing proudly on four legs, facing left. The front half is a huge white eagle: a big noble head with smooth white feathers, a short swept-back feather crest with steel-blue tips, a big strong hooked golden beak with one visible nostril, two fierce golden eyes with small dark pupils, heavy slanted brows, a thick white feathered chest, two strong golden front legs with four dark talons each. The back half is a strong lion with smooth pale silver-gray fur, two hind legs with big round paws and one long tail with a steel-blue tuft. EXACTLY TWO big WINGS growing from the top of the back directly behind the neck, a matching pair raised and half open in the same way: the near wing completely visible, the far wing mostly hidden behind the head and the near wing, only its upper part showing behind the crest, white with one broad band of steel-blue at the feather tips, made of a few big smooth feathers. Around the neck a simple old silver collar with one blue stone. Noble, sharp-eyed, a king of the sky. No rider, no saddle, no armor, no horns, no extra wings, no snow.
short: a majestic griffin: the front half a huge white eagle with a big golden hooked beak with one nostril, fierce golden eyes, a swept-back crest with steel-blue tips, a thick white feathered chest and two golden front legs with dark talons; the back half a lion with smooth pale-gray fur, two hind legs with round paws and one long tail with a steel-blue tuft; exactly two big white wings with steel-blue tips; a silver collar with one blue stone
hands: GRIFFIN RULE, for every cell: each golden front foot shows THREE dark talons side by side; the same head and beak size; exactly two golden bird front legs and two gray lion hind legs of normal length; EXACTLY TWO wings, a matching pair, both growing from the top of the back directly behind the neck; the near wing lies in front of the lion back and is completely visible, the far wing is BEHIND the head and body and only partly visible; one tail; the collar in every cell. The beak keeps its nostril in every cell. 
(1) idle: standing proudly on four legs, both wings half raised pointing up to the right; fierce look, brows slanted down, beak closed;
(2) attack: pouncing forward to the left, both golden front legs stretched out toward the hero with open talons, hind legs pushing off from the ground, both wings raised high behind; brows slanted down, beak wide open;
(3) cast: standing upright on four legs, chest out, both wings spread wide open and raised to their full size, one to the upper left behind the head and one to the upper right, screeching with the beak wide open; brows slanted down;
(4) hit: pushed back to the right, reared up on the hind legs, front legs lifted and bent, both wings thrown up like in cell 1: the near wing in front, the far wing rising from behind the crest, a few loose white feathers in the air; eyes squeezed shut drawn as > <, beak half open;
(5) down: collapsed flat on the belly on the ground, right side up, the head at the LEFT with the beak on the ground, the face looking at the viewer, same head size as in cell 1, both wings folded limp and flat over the back, one golden front foot stretched out in front of the beak and the other beside the chest, the tail limp at the right; the head seen from the side in the same shape as in cell 1; each eye is ONE single open dark spiral line winding outward like a snail shell (not closed rings), beak slightly open;
```

### 霜巨人（monster-1110）

```text
name: FROST GIANT
design: a colossal, ancient giant of the blizzard mountain, living flesh and not stone, extremely tall and massive with a huge belly, very broad sloping shoulders and long heavy arms, standing on two short thick legs, facing left. Smooth pale glacier-blue skin. A big head low between the shoulders with a bald top, small round ears, a heavy brow with thick frosty-white eyebrows, small dark-blue eyes, a clearly visible very big round nose, and his main feature: an ENORMOUS, thick, frosty-white BEARD that covers his chest and ends in a few big smooth frozen points like icicles. He wears only one simple brown-gray mammoth-fur garment over one shoulder with a thick rope belt, fur wraps around the lower legs, bare big feet. In the hand nearer to the left edge of the image he holds ONE gigantic simple CLUB: a straight thick tree trunk whose upper end is frozen inside one big rounded block of blue ice, resting upright beside him. The other hand hangs as a fist. Slow, old, unstoppable. No horns, no helmet, no crown, no crystals growing on the body, no axe.
short: a colossal frost giant of living flesh with smooth pale glacier-blue skin, a huge belly, a bald big head low between broad shoulders, thick frosty-white eyebrows, a very big round nose, an enormous frosty-white beard ending in a few smooth frozen points, a gray-brown shaggy fur garment over the shoulder at the RIGHT with a thick rope belt, fur wraps around the lower legs, bare big feet and one gigantic straight tree-trunk club whose upper end is frozen in one big block of blue ice
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. GIANT RULE, for every cell: exactly two thick arms of normal length and two short legs; ONE club, a completely straight rigid trunk with the ice block on its top end, the same size in every cell; the hand on the LEFT side of the picture ALWAYS holds it; the beard and the fur always the same. 
(1) idle: standing, the club upright on the ground at the left, the other arm hanging with a fist; grim look, eyebrows slanted down;
(2) attack: a heavy step to the left, the club smashed down in front of him, one straight diagonal line with the ice block at the lower left toward the hero, the other arm swung back; eyebrows slanted down, mouth open;
(3) cast: standing with legs apart, gathering strength: the club lifted high above his head with the ice block on top glowing brighter, the other fist clenched beside his chest, the chest swollen; eyebrows slanted down, teeth clenched;
(4) hit: knocked back to the right on one leg, body leaning backward, the club arm flung out to the left, the other arm thrown back, the beard flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the beard lies on his chest, the big belly up, the club lies free and flat on the ground in front of him, nobody holds it; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 霜衣巫女（monster-1111）

```text
name: SHRINE MAIDEN IN FROST ROBES
design: a graceful, powerful adult priestess of the ice mountain, a tall slim woman with a big head, standing upright, facing left. Very pale skin, a calm, cold, beautiful face with ice-blue eyes with small dark pupils, slanted thin eyebrows, a clearly visible small nose, a small closed mouth. Very long, straight, snow-white hair tied low at the back with one wide pale-blue ribbon, straight bangs. On her head a simple silver headband with ONE upright six-pointed ice-crystal ornament. A layered floor-length ceremonial robe: a white wide-sleeved upper robe with pale-blue frost borders, a long deep-blue pleated skirt, a broad silver-gray sash, one short translucent ice-blue shawl over the shoulders. In the hand nearer to the left edge of the image she holds upright ONE completely straight, slim silver ritual STAFF with one simple ring at the top from which exactly THREE small round ice bells hang. The other hand is raised at chest height with the open palm up. Solemn, distant, sacred. No hat, no veil, no wings, no fox, no mask, no animal ears, no fan, no snowflakes in the air.
short: a tall graceful priestess with pale skin, very long straight snow-white hair with straight bangs tied low with a pale-blue ribbon, a silver headband with one upright six-pointed ice crystal, a white wide-sleeved robe with pale-blue frost borders, a short translucent ice-blue shawl, a silver-gray sash, a long deep-blue pleated skirt and one straight slim silver staff with one ring at the top and exactly three small round bells
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. PRIESTESS RULE, for every cell: exactly two arms of normal length; ONE staff, a completely straight rigid thin pole of the same length in every cell with one ring and THREE bells on top; the hand on the RIGHT side of the picture ALWAYS holds it; the headband with its crystal in every cell; the feet are hidden by the skirt. 
(1) idle: standing upright, the staff upright on the ground at the right, the hand at the left raised with the open palm up; cold calm look, eyebrows slanted down, mouth closed;
(2) attack: leaning forward to the left, the empty hand at the left thrust out toward the hero with the open palm and spread fingers, the staff held back at the right, sleeves and hair flying to the right; eyebrows slanted down, mouth open;
(3) cast: standing upright, the staff raised high at the right with the bells ringing, the open hand at the left lifted, above its palm ONE big simple six-pointed ice crystal star; eyebrows slanted down, mouth open chanting;
(4) hit: knocked back to the right, body bent backward, the empty arm at the left thrown up, the staff arm flung out to the right with the staff tilted, hair flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the long white hair flat on the ground under her head, the headband still on, the staff lies free and flat on the ground in front of her, nobody holds it, no feet visible; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 冰峰飛龍（monster-1112）

```text
name: GREAT DRAGON OF THE ICE PEAK
design: a mighty, ancient, full-grown ice dragon, the lord of the highest ice peak: massive, broad and heavy like a fortress, not slim, sitting upright and proud on two thick, powerful hind legs with big clawed feet, facing left. A big head on a SHORT, very thick, strong neck; a huge deep chest and a big solid belly. EXACTLY TWO sturdy dragon FORELEGS used as arms: short, thick, scaly reptile limbs growing from the broad shoulders, each ending in a big heavy paw-like claw hand with four thick ice-white claws, both held calmly in front of the chest; they are animal limbs, not human arms, without human muscles. EXACTLY TWO huge bat-like WINGS growing from the upper back behind the shoulders, raised and half open like a royal cloak, a matching pair: thick dark-blue wing bones, three broad membrane sections in pale ice-blue. Smooth deep sapphire-blue scales drawn as simple flat color, a pale silver-white throat and belly with a few broad smooth plates. A noble broad head with a strong square snout, two clearly visible nostrils, two pale-yellow eyes with small dark pupils, heavy slanted brows, a closed mouth with two fangs, a short beard of exactly THREE smooth ice spikes under the chin and EXACTLY TWO big thick ice-white horns sweeping backward like a crown. One row of a few big rounded ice-crystal plates down the back, one thick heavy tail curled around to the right with a cluster of blue ice at its end. Regal, wise, overwhelming. In all: two arms, two legs, two wings, one tail. No fire, no lava, no feathers, no rider, no armor, no chubby baby shape, no thin neck, no thin limbs.
short: a mighty heavy ice dragon with a big broad head, a strong snout with two nostrils, two fangs, a short beard of exactly three pale-blue ice spikes under the chin, two big thick ice-white horns, a short thick neck, medium sapphire-blue scales, a silver-white throat and big belly with broad plates, two sturdy scaly forelegs used as arms with big clawed paws, two very thick hind legs, two bat-like wings with dark-blue bones and pale ice-blue membranes, ice-crystal plates down the back and one thick tail ending in a cluster of blue ice crystals
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. DRAGON RULE, for every cell: exactly two arms, two legs, one tail and EXACTLY TWO wings, a matching pair of the same size, both growing from the upper back BEHIND the shoulders, always behind the body; two horns, two nostrils and the same three ice spikes under the chin in every cell; the neck stays short and thick, the body equally heavy. 
(1) idle: sitting upright on the thick hind legs, both paws held in front of the belly, wings half open behind; proud look, eyebrows slanted down, mouth closed with two fangs;
(2) attack: lunging forward to the left with the heavy body, one big clawed paw striking out toward the hero, the other paw pulled back, wings raised behind, tail to the right; eyebrows slanted down, mouth open with fangs;
(3) cast: sitting upright, chest swollen, wings spread wide on both sides, breathing out of the wide open mouth ONE big smooth stream of white and pale-blue frost breath to the left; eyebrows slanted down;
(4) hit: thrown back to the right, leaning backward on the hind legs, both arms lifted, wings flung up behind; eyes squeezed shut drawn as > <, wavy mouth, both nostrils visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, both wings folded limp and flat over the back, all four limbs limp on the ground, the tail limp on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 冰峰雷獸（monster-1113）

```text
name: THUNDER BEAST OF THE ICE PEAK
design: a rare and very powerful sacred beast, richer and more precious than any ordinary enemy, a huge, heroic, muscular beast between a lion and a mountain ram, standing on four strong legs with the chest pushed out, facing left. Smooth, short, pearl-white fur with a deep navy-blue face, navy-blue lower legs and dark cloven hooves. Its main feature: an ENORMOUS, thick, swirling MANE like a storm cloud in deep indigo and violet-blue with bright golden tips. Exactly TWO massive golden HORNS that curve back, down and forward around the ears, each with one simple glowing yellow lightning-shaped line. A noble lion-like face with a broad muzzle, a clearly visible broad golden-brown nose, two glowing golden eyes with small dark pupils, heavy slanted golden eyebrows, a closed mouth with two fangs. On each shoulder and each thigh ONE simple bold golden lightning mark. A gold neck ring with one round sapphire. One long tail to the right ending in a big cloud-like indigo tuft with golden tips. Divine, proud, terrifying. Exactly four legs. No wings, no rider, no lightning in the air, no snow, no armor plates.
short: a sacred thunder beast between a lion and a ram: short pearl-white fur, a deep navy-blue lion face with a broad golden-brown nose, golden eyes, slanted golden eyebrows and two fangs, an enormous swirling indigo-violet mane with golden tips, exactly two massive curled golden horns with one yellow lightning line each, navy lower legs with dark cloven hooves, one simple golden lightning mark on the shoulder and one on the thigh, a gold neck ring with one round sapphire and one tail with a big cloud-like indigo tuft with golden tips
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. THUNDER BEAST RULE, for every cell: exactly four legs of normal length with hooves, exactly TWO golden horns of the same size, one mane, one tail; the lightning marks on shoulder and thigh; the golden-brown nose in the middle of the face in every cell. 
(1) idle: standing on four strong legs, chest out, tail raised at the right; proud look, eyebrows slanted down, mouth closed with two fangs;
(2) attack: charging forward to the left with the head lowered, both golden horns pointing at the hero, front legs stretched forward, hind legs pushing off, mane and tail streaming to the right; eyebrows slanted down, mouth open;
(3) cast: reared up on the two hind legs, front hooves lifted, roaring upward, the mane blown up big, horns and lightning marks glowing bright yellow, exactly two short simple yellow lightning bolts beside the horns; eyebrows slanted down, mouth wide open;
(4) hit: pushed back to the right on bent legs, front legs lifted from the ground, head turned away; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, all four legs limp on the ground, both horns visible, the mane spread flat around the head, the tail limp on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

## 星落河谷（`AssetsJMonster12`）

### 隕星魔像（monster-1114）

```text
name: FALLEN-STAR GOLEM
design: a powerful golem that rose from a fallen meteorite, top-heavy, standing upright on two short solid legs, facing left. The body is made of a few big, smooth, rounded plates of dark midnight-blue star IRON with a soft metallic sheen and a few simple gold seams. The head is ONE round cratered meteor ball with three simple craters, set directly on the shoulders, and behind it streams ONE thick, simple comet tail of golden-orange fire to the right. On the front of the head a clear face: two glowing golden eyes with small dark pupils, heavy slanted brow ridges, a clearly visible small blocky nose, a straight mouth line. Its main feature: two enormous round meteorite FISTS, both the same size, cratered, with red-hot glowing knuckles, on two strong arms. On the chest ONE simple gold four-pointed star. Heavy, cosmic, dangerous. No volcano openings, no lava cracks all over, no crystals, no moss, no ice, no weapon, no silver rings, no stars in the air.
short: a top-heavy golem of smooth dark midnight-blue star iron plates with thin gold seams, a round cratered meteor ball as its head with golden eyes, heavy brow ridges and a small blocky nose, ONE thick comet tail of golden-orange fire streaming from the back of the head to the right, two equally enormous round cratered meteorite fists with red-hot knuckles, ONE gold four-pointed star on the chest and two short solid legs
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. STAR GOLEM RULE, for every cell: exactly two arms of the same normal length, both ending in a big round cratered fist of the SAME size with red-hot knuckles; two legs; the head is a rigid ball; the gold star on the chest; one fire tail behind the head in cells 1 to 4. No weapon. 
(1) idle: standing upright, both fists hanging at the sides; stern look, mouth a straight line;
(2) attack: a big step to the left, one fist punched straight forward to the left toward the hero, the other fist pulled back, the fire tail streaming to the right; eyebrows slanted down, mouth open;
(3) cast: standing firmly with both feet on the ground, both fists raised up at the left and right of the head, the knuckles and the gold star on the chest glowing very bright, the fire tail burning bigger; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right on one leg, body leaning backward, both arms flung up, two small iron splinters breaking off; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: broken apart into a low heap of the same dark-blue iron plates lying on the ground, the two round fists lying at the left and right with dark cooled knuckles, the plate with the gold star in front; exactly the same round head as in cell 1 lies whole on top in the middle of the heap, right side up, looking at the viewer, its brow ridges and nose visible, only a small wisp of smoke instead of the fire; two eyes, each ONE single open golden-yellow spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 觀星賢者（monster-1115）

```text
name: STARGAZER SAGE
design: a wise, dignified old astronomer, an adult human man, slender and upright with a big head, standing, facing left. Dark brown skin, a noble face with a clearly visible long straight nose, small dark eyes, thick slanted white eyebrows, a short, neat, rounded white beard, a closed mouth. On his head a big, round, smooth, wrapped deep-blue TURBAN with ONE gold crescent-shaped brooch in front. A long floor-length midnight-blue robe with a broad gold border and only a few big simple gold four-pointed stars on the lower part, over it a wide sand-colored sleeveless coat, a broad gold sash. In the hand nearer to the left edge of the image he holds up ONE golden ARMILLARY SPHERE: two simple crossed gold rings around one small blue ball on a short handle. In the other arm he holds ONE big thick closed dark-red BOOK with gold corners against his side. Calm, learned, powerful. No pointed wizard hat, no staff, no crystal ball, no wings, no telescope, no glasses, no letters or text.
short: a dignified old astronomer with dark brown skin, a long straight nose, thick white eyebrows and a short rounded white beard, a big round wrapped deep-blue turban with a gold crescent brooch, a wide sand-colored coat over a floor-length midnight-blue robe with gold border and a few gold four-pointed stars, a broad gold sash, ONE golden armillary sphere on a short handle and ONE thick dark-red book with gold corners
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. SAGE RULE, for every cell: exactly two arms of normal length; the hand on the LEFT side of the picture ALWAYS holds the armillary sphere (two crossed gold rings around one blue ball, always the same size), the arm on the RIGHT side of the picture ALWAYS holds the one red book; turban with crescent in every cell; no staff, no wizard hat. 
(1) idle: standing upright, the armillary sphere held up at the left, the closed book under the other arm; calm stern look, eyebrows slanted down, mouth closed;
(2) attack: a big step to the left, the arm with the armillary sphere thrust straight forward to the left toward the hero, the book held back at the right, coat flying to the right; eyebrows slanted down, mouth open;
(3) cast: standing upright, the book open in the hand at the right with its blank pages facing up and glowing softly gold, the armillary sphere raised high at the left and shining; eyebrows slanted down, mouth open chanting;
(4) hit: knocked back to the right, body leaning backward, the sphere arm flung out to the left, the other arm pressing the closed book to his side, coat flying; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the turban still on, the armillary sphere and the closed book lie free on the same ground line beside the feet at the left, nobody holds them; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 隕火亞龍（monster-1116）

```text
name: METEOR-FIRE DRAKE
design: a proud, long, muscular wingless drake, a lesser dragon that walks low on FOUR strong legs like a giant monitor lizard, standing, facing left. Smooth dark plum-purple scales drawn as simple flat color, a pale golden-cream throat and belly with a few broad plates. A long, strong, angular head with two clearly visible nostrils, two golden eyes with small dark pupils, heavy slanted brows, a closed mouth, EXACTLY TWO straight golden horns pointing backward. A strong neck of medium length held raised in a curve. Its main feature: along the spine from the neck to the tail ONE row of exactly SIX tall, flat, smooth, pointed back PLATES like sails or blades of star iron, dark charcoal at the base and glowing golden-orange toward their tips, the biggest in the middle of the back. The back itself is smooth. On the forehead ONE small golden four-pointed star mark. One long thick tail to the right ending in ONE simple golden-orange flame. Four thick legs, each with three golden claws. Fierce, ancient, burning. In all: four legs, one tail, two horns, NO wings. Not standing upright, not a baby, not chubby, not red, no round stones, no lumps, no bumps, no warts, no lava cracks on the body, no fire around the body.
short: a long muscular wingless drake on four strong legs with smooth dark plum-purple scales, a cream-golden throat and belly, a long angular head with two nostrils, golden eyes, two straight golden horns pointing backward, ONE small golden four-pointed star on the forehead, one row of exactly six tall pointed back plates, dark at the base and glowing golden-orange at the tips, golden claws and one long tail ending in ONE golden-orange flame
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. DRAKE RULE, for every cell: exactly four legs of normal length, one tail with one flame, two horns, NO wings, exactly SIX back plates in one row along the spine with the biggest in the middle; the same long head with two nostrils in every cell; it never stands upright. 
(1) idle: standing on four legs, neck raised in a curve, tail raised at the right; proud look, eyebrows slanted down, mouth closed without teeth;
(2) attack: lunging forward to the left, neck stretched out, both front legs reaching forward with claws, hind legs pushing off from the ground, tail streaming to the right; eyebrows slanted down, mouth open with fangs, biting;
(3) cast: standing firmly on all four legs, neck stretched forward, breathing out of the wide open mouth ONE big smooth stream of golden-orange fire to the left, the back plates glowing brighter; eyebrows slanted down;
(4) hit: staying on all four legs and shoved back to the right: both front legs braced stiffly forward to the left, the body pulled back and low, the neck pulled back; eyes squeezed shut drawn as > <, mouth a short wavy line, both nostrils visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, both horns and the forehead star visible, all four legs limp on the ground, the six back plates upright along the back but dark without glow, the tail limp on the ground at the right with a tiny flame; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 銀鱗河妖（monster-1117）

```text
name: SILVER-SCALED RIVER WARRIOR
design: a fast, elegant fish-woman warrior of the river, an adult, slim and athletic with a big head, standing lightly on two legs with bent knees, ready to dash, facing left. Smooth pale silver-blue skin, a sharp, clever face with a clearly visible small straight nose, two violet eyes with small dark pupils, slanted eyebrows, a small closed mouth. EXACTLY TWO big fan-shaped fin ears in coral-pink, short, smooth, swept-back silver-white hair with one coral-pink fin crest from the forehead to the neck. She wears a high-necked sleeveless armor dress to the knees made of big, smooth, rounded, shining SILVER fish scales in only a few rows, a dark-navy sash, dark-navy leggings. Her main feature: on the outside of each forearm ONE big curved silver FIN BLADE like a sickle pointing backward, two in all, both the same size. Two hands with five fingers, bare finned feet. Quick, proud, dangerous. She has two legs, NO fish tail. No weapon in the hands, no trident, no shell, no seaweed, no starfish, no water splashes, no bare belly.
short: a slim athletic fish-woman warrior with pale silver-blue skin, violet eyes, a small nose, two big fan-shaped coral-pink fin ears, short swept-back silver-white hair with one coral-pink fin crest, a high-necked sleeveless knee-length dress of big shining silver fish scales, a dark-navy sash, dark-navy leggings, bare feet and on the outside of each forearm ONE big curved silver fin blade like a sickle
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. FISH WARRIOR RULE, for every cell: exactly two arms and two legs of normal length and thickness; exactly TWO fin blades, one fixed on the outside of each forearm pointing backward, both the same size, never held in the hands; two fin ears and one fin crest in every cell; NO fish tail. 
(1) idle: standing lightly with bent knees, arms a little spread, blades visible; sharp look, eyebrows slanted down, mouth closed;
(2) attack: a fast lunge to the left, one forearm slashing forward toward the hero with its fin blade in front, the other arm pulled back, sash flying to the right; eyebrows slanted down, mouth open;
(3) cast: standing upright on both feet, arms low and spread to the sides, both open palms turned up at hip height as if lifting water, both blades exactly as in cell 1, eyebrows slanted down, eyes open, mouth open;
(4) hit: knocked back to the right on one leg, body bent backward, both arms flung out, sash flying; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; dressed exactly as in cell 1, fin ears and crest visible, the two blades still fixed on the forearms and lying flat; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 銀砂蟹將（monster-1118）

```text
name: SILVER-SAND CRAB GENERAL
design: a mighty crab general, clearly a real CRAB at first sight, standing high and proud on its legs, facing left. One very WIDE, low, smooth, oval, polished SILVER carapace with a wavy front edge and two short blunt points at its left and right ends, a pale sand-colored underside. EXACTLY TWO dark eyes with heavy slanted brow ridges on two short thick eye stalks at the front edge of the carapace, and between and below them a clear stern face with a small wedge-shaped nose and a straight mouth. EXACTLY TWO thick jointed arms with ONE enormous rounded silver PINCER each, both the same size, raised in front like two shields, clearly open pincers with two fingers, the finger tips dark blue. EXACTLY FOUR strong, jointed, pointed walking legs, two at the left and two at the right, silver with dark-blue tips. General's decoration: on top of the carapace a gold crest ornament like a crescent moon with ONE tall crimson plume, a broad gold rim along the edge of the carapace, and a short crimson cape hanging down behind. Loyal, immovable, commanding. In all: two pincers, four legs, two eyes. Not a turtle, not a golem, no human body, no fur, no shell on the head, no seaweed, no sword, no orange or brown color.
short: a crab general: a real crab with one very wide, low, oval, polished silver-gray carapace with a wavy gold rim, a cream face and belly, two dark eyes with slanted brow ridges on two short thick stalks, a small wedge nose, two thick arms with gold rings and ONE enormous rounded silver pincer each with dark-blue finger tips, exactly four jointed silver legs with dark-blue tips, on top a gold crescent-moon crest with ONE tall crimson plume, a gold chain with a small crimson banner with a crescent on the belly and a short crimson cape behind
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. CRAB RULE, for every cell: exactly TWO pincers of the same size, one at the left and one at the right, on two arms of normal length; exactly FOUR walking legs, two at each side; two eye stalks; crescent crest with one plume; the body is hard and never bends. 
(1) idle: standing high on the four legs, both open pincers raised at the left and right; stern look, brow ridges slanted down, mouth a straight line;
(2) attack: leaning forward to the left, the pincer at the left thrust straight forward toward the hero, wide open, the other pincer pulled back at the right, cape flying to the right; eyebrows slanted down, mouth open;
(3) cast: a guarding stance: standing firmly on the four legs, both closed pincers held close together in front of the lower body like two big shields, the eyes and face visible above them, the gold rim and crescent shining bright; brow ridges slanted down, mouth closed grimly;
(4) hit: shoved back to the right, the whole crab tilted backward, the two legs at the left lifted from the ground, both pincers flung up, the plume flying; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: sunk flat on its belly on the ground, right side up and not turned over, the four legs limp and bent out to the sides, both pincers lying limp on the ground at the left and right, the eye stalks hanging a little to the sides, the crescent crest still on with the plume drooping, the cape flat on the ground behind; same size of carapace and eyes as in cell 1; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 蘆澤水母后（monster-1119）

```text
name: JELLYFISH QUEEN OF THE REED MARSH
design: an elegant, cold, dangerous jellyfish QUEEN, an adult lady floating in the air, facing left. Her main feature: her hair and hat are ONE huge, smooth, domed jellyfish BELL in coral-pink fading to cream at the wavy edge, sitting on her head like a wide royal bonnet, with exactly five big round yellow-green poison spots and a small natural crown of three short points on top. Below it a pale rose face with a clearly visible small nose, two yellow-green eyes with small dark pupils, slanted thin eyebrows, a small closed mouth. A slim upper body in a high-necked smooth dark-magenta bodice with long narrow sleeves, one gold brooch, two slim hands with five fingers, one hand raised with the palm up toward the left. From the waist down no legs but ONE wide, layered, frilly cream-and-pink jellyfish skirt, and below it EXACTLY FOUR long, thick, smooth, ribbon-like coral-pink TENTACLES, clearly separated, their yellow-green tips curling to the right. Regal, graceful, poisonous. No legs, no feet, no wings, no fish tail, no snakes, no long hair, no purple toad, no weapon, no bubbles, no reeds in the air.
short: a jellyfish queen floating in the air: on her head like a wide royal bonnet ONE huge smooth coral-pink domed jellyfish bell with a wavy cream edge, five round yellow-green spots and a small gold three-pointed crown on top; a pale rose face with a small nose and yellow-green eyes, a slim upper body in a high-necked dark-magenta bodice with long sleeves and a gold-green brooch, a wide layered frilly cream-and-pink jellyfish skirt and below it exactly four long ribbon-like coral-pink tentacles with yellow-green tips
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. JELLYFISH QUEEN RULE, for every cell: exactly two slim arms with hands, EXACTLY FOUR tentacles, all growing from under the skirt, clearly separated, all of the same thickness; the big bell with crown always on the head; no legs. In cells 1 to 4 she floats in the air. 
(1) idle: floating upright, one hand at the left raised with the palm up, the other hand at her side, the four tentacles hanging down; cold look, eyebrows slanted down, mouth closed;
(2) attack: gliding forward to the left with the upper body leaning forward, one arm stretched straight to the left in a palm strike with the open hand, the other arm swung back, all four tentacles streaming backward to the lower right; eyebrows slanted down, mouth open;
(3) cast: floating upright, both arms raised to the left and right with open palms, all four tentacles spread out like a fan and curling upward at their ends, the yellow-green spots glowing bright; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, body bent backward, both arms thrown up, bell and tentacles swinging to the left; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the big bell still on her head flat at the RIGHT end, the skirt flat, the four limp tentacles stretched out on the ground at the LEFT end; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 吞河巨鯰（monster-1120）

```text
name: RIVER-SWALLOWING GIANT CATFISH
design: a colossal, ancient catfish, the old lord of the river, immensely fat and heavy, resting on its belly with the front part of the body raised, facing left. A gigantic broad flat head that is half of the whole body, an enormously WIDE closed mouth from one side to the other with thick pale lips, two small wise golden eyes with small dark pupils far apart, heavy slanted brow ridges, two clearly visible round nostrils above the mouth. EXACTLY TWO long, thin, smooth whiskers that taper to a point, one on each side of the mouth, bending outward and down, each with one simple gold ring in the middle. Smooth wet skin in dark slate-green with a few big round lighter spots on the back, a huge round swollen cream-colored belly. Two big thick rounded front fins on which it props itself up, one low rounded back fin, one short thick tail with a big rounded tail fin raised at the right. Slow, greedy, immense. In all: two whiskers, two front fins, one tail. No legs, no arms, no hands, no teeth, no beard, no crown, no moss, no scales, no water.
short: a colossal fat catfish with dark slate-green skin and a few lighter round spots, a gigantic broad flat head with an enormously wide mouth with thick pale lips, two golden eyes far apart with heavy slanted brow ridges, two round nostrils, exactly two long thin tapering whiskers with one gold ring each, a huge cream belly, two big thick rounded front fins, one low back fin and one short thick tail with a big rounded tail fin raised at the right
hands: CATFISH RULE, for every cell: the same gigantic wide head and the same body size as in cell 1; exactly TWO thin tapering whiskers, one growing from each side of the mouth, each with one gold ring, they are never arms or hands; exactly TWO front fins; one tail; both nostrils visible in every cell; no teeth, no legs, no water drops. 
(1) idle: resting on its belly, propped up on both front fins, tail raised at the right; grim look, mouth closed in one wide line;
(2) attack: throwing the whole heavy body forward to the left, front part low, the gigantic mouth wide open like a cave to swallow the hero, dark-red inside with a big pale tongue, whiskers and tail streaming to the right; brow ridges slanted down;
(3) cast: the same low long body as in cell 1, propped up on both front fins, the head raised a little, both whiskers raised in the air with shining gold rings; brow ridges slanted down, the wide mouth half open in a deep roar;
(4) hit: shoved back to the right, the same low long body as in cell 1, both front fins braced stiffly forward to the left on the ground, whiskers flying up; eyes squeezed shut drawn as > <, one long wavy mouth, both nostrils visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, not turned over, the body flat and slack, both front fins limp on the ground, both whiskers limp on the ground, the tail fin limp on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 星輝水靈（monster-1121）

```text
name: STARLIGHT WATER SPIRIT
design: a graceful, mysterious spirit made of clear river water that has caught the night sky, floating in the air, facing left. One smooth, slender body shaped like a tall upside-down water DROP: a big round head flows without a neck into a narrower body that ends below in ONE pointed curled tip toward the right. The outside is a thin rim of clear pale-aqua water; the inside is a soft deep-violet to rose-pink night-sky gradient with only six small simple golden dots like stars. On the head ONE long smooth water ribbon flows back to the right like hair. A clear, simple face: two glowing pale-gold eyes with small dark pupils, slanted thin eyebrows, a clearly visible tiny nose, a small closed mouth. In the chest ONE bright golden four-pointed STAR core. EXACTLY TWO slim smooth water arms with simple hands with four fingers, and ONE thin golden ring floating level around the waist. Silent, wise, beautiful. No legs, no hair strands, no seaweed, no lily pad, no stones, no cloud, no wings, no fish tail, no splashes, no stars in the air.
short: a floating spirit of clear water shaped like a tall upside-down drop: a big round head flowing without a neck into a narrower body that ends in ONE pointed tip curling to the right, a thin rim of clear pale-aqua water around a deep-violet to rose-pink night-sky inside with six small golden dots, one long pale-aqua water ribbon flowing back from the head to the right, two big pale-gold eyes, a tiny nose, ONE golden four-pointed star in the chest, two slim pale-aqua water arms with four-fingered hands and ONE thin golden ring around the waist
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. WATER SPIRIT RULE, for every cell: exactly two slim arms of normal length; ONE body with ONE pointed tip, no legs; one head ribbon; one golden star in the chest; ONE golden ring around the waist. In cells 1 to 4 it floats in the air. 
(1) idle: floating upright, one hand at the left held out with the palm up, the other arm at the side; calm look, eyebrows slanted down, mouth closed;
(2) attack: shooting forward to the left, both arms stretched out toward the hero with spread fingers, head ribbon and body tip streaming to the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, both hands held in front of the chest with the palms facing each other around one bright small ball of golden starlight, the star in the chest shining very bright; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, body bent backward, both arms thrown up, the ribbon flying to the left; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: sunk to the ground and lying on its back, slack and a little flattened but still in the same drop shape: the big round head at the RIGHT end, the pointed tip at the LEFT end, the face turned toward the viewer, one arm limp on the ground, the other on the body, the star in the chest dim, the golden ring lying around the waist, the ribbon flat on the ground; each eye is ONE single open pale-gold spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 星晶獸王（monster-1122）

```text
name: KING OF THE STAR-CRYSTAL BEASTS
design: a kingly, powerful SABER-TOOTHED giant cat, big and muscular with a deep chest and strong high shoulders, standing on four strong legs with the head held high, facing left. Smooth, short, dark midnight-teal fur with a pale silver-gray muzzle, chest and belly, NO mane. A broad cat head with two rounded ears, a clearly visible broad rose-colored nose, two bright yellow eyes with small dark pupils, heavy slanted eyebrows, a closed mouth with EXACTLY TWO long, curved, white saber fangs pointing down. Its main feature: royal regalia grown from STAR CRYSTAL and gold: a golden diadem on the forehead with exactly THREE tall pale-gold crystals and one round violet gem in the middle; a broad golden breast collar with one big violet star-shaped gem and three hanging gold points; on each front shoulder ONE big pauldron of layered faceted pale-gold crystals; golden rings above all four paws and big golden crystal CLAWS, four on each paw. Behind the shoulders a long, smooth, flowing royal MANTLE of deep violet night-sky fur with a golden edge and only a few small golden stars lies over the back. One long tail to the right with one golden ring and ONE big golden crystal star at its end. Richer and more precious than an ordinary enemy, a royal beast, but still with big, clear, simple shapes.  In all: four legs, one tail. No mane, no stripes, no spots, no horns, no wings, no rider, no saddle, no lightning, no fire, no stars in the air.
short: a kingly saber-toothed giant cat with dark midnight-teal fur, pale silver-gray muzzle, chest and belly, a broad rose-colored nose, yellow eyes, two long white saber fangs, a golden diadem with exactly three tall pale-gold crystals and one round violet gem, a broad golden breast band with ONE big violet star gem and small gold pendants, one layered pale-gold crystal pauldron on each front shoulder, a deep-violet mantle with golden edge and a few golden stars over the back, golden rings above the paws, golden crystal claws and one tail with one gold ring and ONE golden crystal star at its end
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. BEAST KING RULE, for every cell: exactly four legs of the same normal length and thickness, one tail with the golden star, two saber fangs, diadem with THREE crystals, breast band with the violet star gem, pauldrons and the violet mantle in every cell; the broad rose nose in the middle of the face in every cell. 
(1) idle: standing proudly on four legs, head held high, tail raised at the right; stern look, eyebrows slanted down, mouth closed with two saber fangs;
(2) attack: pouncing forward to the left, both front paws stretched out toward the hero with spread golden crystal claws, hind legs pushing off, mantle and tail streaming to the right; eyebrows slanted down, mouth open with both fangs;
(3) cast: roaring, standing firmly on all four legs exactly as in cell 1, head pushed a little forward, the crystals of the diadem shining; eyebrows slanted down, mouth open only a little wider than in cell 2, both fangs as short as in cell 1;
(4) hit: staying on all four legs and shoved back to the right: both front legs braced stiffly forward to the left, the body pulled back and low, the ears flat, the mantle flying up; eyes squeezed shut drawn as > <, mouth a short wavy line with both saber fangs, nose visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, both saber fangs visible, the diadem still on, all four legs limp on the ground stretched forward and to the sides, the mantle flat over the back, the tail limp on the ground at the right with its star; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 墜星河神（monster-1123）

```text
name: RIVER GOD OF THE FALLEN STAR
design: a rare, divine boss, much richer and more majestic than any ordinary enemy: the ancient GOD of the river of stars, a tall, broad-shouldered, powerful adult man with a big head, standing upright, facing left. Smooth deep-bronze skin, a noble, stern, ageless face with a clearly visible strong straight nose, two glowing pale-blue eyes with small dark pupils, heavy slanted eyebrows, a closed mouth. His main feature: his enormous HAIR and long full BEARD are a flowing RIVER: thick, smooth, simple waves of deep indigo-blue water with a few small golden star dots and pale-aqua wave edges, streaming far to the right behind him like a royal cloak down to the ground. On his head a golden CROWN: one broad ring with exactly FIVE upright star-shaped points, the middle one the biggest with one round sapphire. A long, heavy, layered white-and-gold robe over one shoulder, the strong other shoulder and arm bare, a broad gold belt with one big round sapphire, broad gold bracelets; the hem of the robe ends in simple curling waves on the ground that hide the feet. The hand nearer to the left edge of the image is raised with the palm up, and just above it glows ONE big golden FALLEN STAR, a simple five-pointed star with one short tail of light. The other hand is a fist at his side. Divine, overwhelming, eternal. No trident, no staff, no weapon, no fish tail, no wings, no horns, no shells, no seaweed, no turtle, no letters or text.
short: a majestic river god: a tall broad-shouldered man with deep-bronze skin, a strong straight nose, pale-blue eyes, dark slanted eyebrows, enormous hair and a long full beard of flowing deep-blue river water with pale-aqua wave edges and tiny golden stars streaming to the right behind him like a cloak down to the ground, a golden crown with exactly five star points and one sapphire, a white-and-gold robe over one shoulder, one bare shoulder, a broad gold belt with ONE big round sapphire, gold bracelets, the hem ending in curling waves that hide the feet, and ONE big golden five-pointed star floating above one hand
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. RIVER GOD RULE, for every cell: exactly two strong arms of normal length; ONE golden star, always near the hand on the LEFT side of the picture; crown with five stars, beard and long water hair in every cell; feet never visible; no weapon. 
(1) idle: standing upright, the hand at the left raised with the palm up and the star floating just above it, the other hand a fist at his side; stern look, eyebrows slanted down, mouth closed in the beard;
(2) attack: a powerful lunge to the left, the arm at the left thrust straight forward toward the hero, the golden star flying in front of the open palm, the other fist pulled back, hair streaming to the right; eyebrows slanted down, mouth open;
(3) cast: standing upright, the arm at the left raised straight up, high above the hand the golden star grown to twice its size and shining very bright, the other arm spread out to the right with the open palm, the water hair rising in big waves; eyebrows slanted down, mouth wide open;
(4) hit: knocked back to the right, body leaning backward, both arms thrown up, the star knocked away to the upper left, hair and beard flying; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the crown still on, the beard on his chest, the water hair spread flat on the ground under his head and back, the wave hem at the LEFT end, the golden star lies dim on the same ground line beside the hem; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

## 修圖提示詞

### 1084-down

```text
Image 1 is the finished idle battle sprite of a three-tailed spirit fox. Image 2 is its knocked-out pose, but the head is wrong there: the muzzle and the nose are missing. Redraw image 2 with the correct head.
Pose: exactly as in image 2: lying flat on its belly on the ground, legs limp, the three tails lying limp at the right, both ears drooping to the sides. The HEAD is the head of image 1: the same size, the same slim pointed fox MUZZLE pointing to the left, in the same three-quarter view, with the small dark-gray NOSE at its tip clearly visible, the chin resting on the ground, the fluffy white cheeks, the teal teardrop mark on the forehead. each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, a small wavy mouth; the mouth is under the muzzle. The braided dark-teal cord with the silver bell is around the neck.
Exactly four legs and exactly three tails.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1085-cast

```text
Image 1 is one battle sprite of a flower fairy casting a spell. Image 2 is her idle pose. Redraw image 1 with only one correction: she has EXACTLY TWO wings. Image 1 wrongly shows four. Draw only ONE narrow pale-green leaf wing on the left side and ONE on the right side, both of the same length as in image 2, raised and spread to the sides behind her shoulders. No leaf wings below them.
Everything else stays exactly as in image 1: the pose, the raised arm with the arched green stem and exactly three violet bell blossoms, the other hand on her chest, the face, the flower hat, the braid, the gown and the bare feet.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1085-down

```text
Image 1 is the finished idle battle sprite of a small flower fairy. Draw the same character in a new pose: KNOCKED OUT, LYING ON THE BACK on the ground.

Pose: seen from the side at ground level. The body lies stretched out horizontally on its BACK, belly and chest facing UP, the back on the ground. The HEAD is at the LEFT end of the picture, the back of the head rests on the ground, the feet or the hem are at the RIGHT end. The face points UP and is turned a little toward the viewer, so the whole face can be seen in a three-quarter view: because the head is lying down, the face is rotated a quarter turn, the forehead and top of the head point to the LEFT and the chin points to the RIGHT toward the chest. each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, a small wavy mouth. The small nose is visible, as in image 1. One arm lies limply on the ground beside the body toward the viewer, palm up, the other arm rests on the belly. NOT lying on the belly, NOT sitting, NOT propped up, the chin does not touch the ground.
The big violet-blue bellflower hat stays on her head, its green stem curl pointing to the left. The long pale-lilac braid lies on the ground. The gown lies flat along her legs, two small bare feet at the right. EXACTLY TWO narrow pale-green leaf wings lie flat on the ground under her back. The arched green flower stem with exactly THREE violet bell blossoms lies on the ground in front of her.
The same head size, the same body length and the same arm and leg length as in image 1, only laid down. Exactly two arms.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1085-hit

```text
Image 1 is one battle sprite of a flower fairy being hit. Image 2 is her idle pose. Redraw image 1 with two corrections. First: she has EXACTLY TWO wings of the same length as in image 2, one behind her at the left and one at the right, no more leaves. Second: the arched green flower stem has EXACTLY THREE violet bell blossoms hanging from it, clearly separated, as in image 2; one hand holds the stem, the other arm is flung out to the left with an open hand.
Everything else stays as in image 1: knocked back to the right, body bent backward, eyes squeezed shut drawn as > <, wavy mouth, small nose, flower hat, braid, gown, bare feet.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1085-lie

```text
Draw a battle sprite: a flower fairy, KNOCKED OUT, LYING ON THE BACK on the ground, head at the left, feet or hem at the right.

Image 1 is the PROPORTION TEMPLATE: the finished sprite of this character simply turned by 90 degrees. Keep its proportions EXACTLY: the BIG chibi head has the same size, the body has the same width and the same SHORT length, arms and legs have the same length and thickness. The head with its hair or hat takes up about 40 percent of the whole length, as in image 1. Do NOT stretch the body, do NOT make it slimmer, do NOT shrink the head.
Image 2 only shows the idea of the pose (its proportions are WRONG: head too small, body too long and too thin).

Change image 1 only so that the character really lies limp on the ground: the back rests on the ground along one straight horizontal line, belly up, the front of the body turned a little toward the viewer; hair, cape, wings and cloth lie flat on the ground because of gravity; one arm lies limp on the ground on the viewer's side, palm up, the other arm rests on the belly. The face is rotated with the head, forehead to the left, chin to the right, seen in a three-quarter view: each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, both the same size; a small wavy mouth; the small nose clearly visible in the middle of the face.
The character has: flower hat, green leaf collar, braid, bellflower gown, two small bare feet; EXACTLY TWO narrow pale-green leaf wings, lying flat on the ground under her; the arched green stem with exactly THREE violet bells lies on the ground in front of her, not in her hand. Exactly two arms.

Same drawing style, colors, soft matte watercolor shading and the same THICK dark outline as in image 1. Fully transparent background (PNG with a real alpha channel), everything inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1086-cast

```text
Image 1 is the finished idle battle sprite of an elf hunter. Draw the same elf in a new pose: calling the wind.
Pose: he stands firmly with BOTH FEET FLAT ON THE GROUND, legs apart. The arm on the LEFT side of the picture is raised diagonally up to the left and holds the bow by its wooden grip; the bow stays UPRIGHT (vertical), exactly as in image 1, only higher, its lower tip at the height of his chest, beside his head and not in front of his face. The other hand is held open in front of his chest. The leaf cape is blown up high to the right by strong wind. Eyebrows slanted down, mouth open in a shout, eyes simple solid black ovals as in image 1.
The bow has the same size and shape as in image 1: two silver blade limbs, wooden grip, one straight thin string. Same head size, face, small nose, pointed ears, green stripes, body size, arm length and clothing as in image 1. Exactly two arms and two legs.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1086-down

```text
Image 1 is the finished idle battle sprite of a lean elf hunter. Draw the same character in a new pose: KNOCKED OUT, LYING ON THE BACK on the ground.

Pose: seen from the side at ground level. The body lies stretched out horizontally on its BACK, belly and chest facing UP, the back on the ground. The HEAD is at the LEFT end of the picture, the back of the head rests on the ground, the feet or the hem are at the RIGHT end. The face points UP and is turned a little toward the viewer, so the whole face can be seen in a three-quarter view: because the head is lying down, the face is rotated a quarter turn, the forehead and top of the head point to the LEFT and the chin points to the RIGHT toward the chest. each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, a small wavy mouth. The small nose is visible, as in image 1. One arm lies limply on the ground beside the body toward the viewer, palm up, the other arm rests on the belly. NOT lying on the belly, NOT sitting, NOT propped up, the chin does not touch the ground.
Two legs in brown boots stretched out to the right, one knee slightly bent. The leaf cape lies flat under him on the ground. The bow with its two silver blade limbs, wooden grip and one straight string lies flat on the ground in front of him, not in his hand. The quiver with three white-feathered arrows at his hip.
The same head size, the same body length and the same arm and leg length as in image 1, only laid down. Exactly two arms.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1086-lie

```text
Draw a battle sprite: a elf hunter, KNOCKED OUT, LYING ON THE BACK on the ground, head at the left, feet or hem at the right.

Image 1 is the PROPORTION TEMPLATE: the finished sprite of this character simply turned by 90 degrees. Keep its proportions EXACTLY: the BIG chibi head has the same size, the body has the same width and the same SHORT length, arms and legs have the same length and thickness. The head with its hair or hat takes up about 40 percent of the whole length, as in image 1. Do NOT stretch the body, do NOT make it slimmer, do NOT shrink the head.
Image 2 only shows the idea of the pose (its proportions are WRONG: head too small, body too long and too thin).

Change image 1 only so that the character really lies limp on the ground: the back rests on the ground along one straight horizontal line, belly up, the front of the body turned a little toward the viewer; hair, cape, wings and cloth lie flat on the ground because of gravity; one arm lies limp on the ground on the viewer's side, palm up, the other arm rests on the belly. The face is rotated with the head, forehead to the left, chin to the right, seen in a three-quarter view: each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, both the same size; a small wavy mouth; the small nose clearly visible in the middle of the face.
The character has: ash-blond hair with the short tail, pointed ear, green cheek stripes, tunic, leaf shoulder guard, leaf cape lying flat under him, quiver with three white-feathered arrows, two legs in brown boots, one knee slightly bent; the bow (two silver blade limbs, wooden grip, one straight string) lies flat on the ground in front of him, not in his hand. Exactly two arms.

Same drawing style, colors, soft matte watercolor shading and the same THICK dark outline as in image 1. Fully transparent background (PNG with a real alpha channel), everything inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1087-cast-b

```text
Draw a battle sprite.
Image 1 is the design of a living stone guardian statue: use its arms, its sword and its composition. Image 2 is the same statue as an attacking battle sprite: use its rendering — the thick dark outline, the simplified chibi proportions (bigger head, shorter body), the colors, the size of the head, crown, ivy and hands.
Pose: taking a firm stand like a wall, facing left in a three-quarter view, legs wide apart, both feet flat on the ground, chest out. The fist on the LEFT side of the picture holds the hilt of the stone sword, which is planted point down in front of the leg on the LEFT, exactly where it is in image 1, one completely straight short broad blade as in image 2. The arm on the RIGHT side of the picture is bent and laid across the chest, ending in a big EMPTY clenched fist in front of the chest. Nothing in this fist.
Face: eyebrows slanted down, two simple small solid black eyes, the straight blocky stone nose, clenched teeth showing. The green ivy vine is on the shoulder at the RIGHT.
Fully transparent background (PNG with a real alpha channel), the whole statue inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1087-cast

```text
Image 1 is one battle sprite of a living stone guardian statue taking a firm stand. Image 2 is its original design. Redraw image 1 with only one correction: the stone sword is in the wrong hand. It must be in the SAME hand as in image 2 (the design): the fist on the LEFT side of the picture, the side of the enemy. The sword is planted point down in the ground in front of the leg at the left, one completely straight short broad blade, held by its hilt. The other arm, at the RIGHT, is crossed in front of the chest with a clenched empty fist.
Everything else stays exactly as in image 1: the same big square head, crown with the gold sun disk, stone nose, eyes, slanted eyebrows, clenched teeth, ivy on the shoulder at the RIGHT, moss, belt, kilt, legs, size and proportions.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1087-down

```text
Image 1 is a battle sprite of a stone guardian statue that has collapsed into a heap. Image 2 is its idle pose. Redraw image 1 with only one correction: the straight blocky STONE NOSE is missing. Add the same long rectangular stone nose as in image 2, coming down from the stone brow in the middle between the two eyes, and the heavy stone brow above the eyes.
Everything else stays exactly as in image 1: the heap of stones, the sword on the ground at the left, the fist at the right, the ivy, the head with the crown and the gold sun disk, its size and tilt, the two spiral eyes (each ONE single open spiral line winding outward like a snail shell, not closed rings) and the wavy mouth.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1087-idle-b

```text
Draw a battle sprite.
Image 1 is the design of a living stone guardian statue: use its arms, its sword and its composition. Image 2 is the same statue as an attacking battle sprite: use its rendering — the thick dark outline, the simplified chibi proportions (bigger head, shorter body), the colors, the size of the head, crown, ivy and hands.
Pose: standing upright facing left in a three-quarter view, both feet flat on the ground, legs a little apart. Exactly as in image 1, the fist on the LEFT side of the picture holds the hilt of the stone sword, which stands point down in front of the leg on the LEFT, one completely straight short broad blade as in image 2. The arm on the RIGHT side of the picture hangs down with a big EMPTY fist. Nothing in the right fist.
Face: solemn, eyebrows slanted down, two simple small solid black eyes, the straight blocky stone nose, a straight closed mouth. The green ivy vine is on the shoulder at the RIGHT, the crack on the chest.
Fully transparent background (PNG with a real alpha channel), the whole statue inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1087-idle-c

```text
Image 1 is one battle sprite of a living stone guardian statue. Redraw it with only ONE change: the arm on the RIGHT side of the picture is no longer bent across the chest. It hangs straight down at the side of the body, thick and heavy, ending in a big EMPTY fist at the height of the kilt. The chest with its small crack is now fully visible. The mouth is a straight closed mouth, calm and solemn.
Everything else stays exactly as in image 1: the head, crown with the gold sun disk, stone nose, eyes, eyebrows, ivy on the shoulder at the right, moss, belt, kilt, legs and feet, body width, and the fist on the LEFT holding the stone sword point down in front of the leg on the left.
Exactly the same dark outline thickness as in image 1, colors and soft matte shading. Fully transparent background (PNG with a real alpha channel), the whole statue inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1087-idle

```text
Image 1 is one battle sprite of a living stone guardian statue. Image 2 is its original design. Redraw image 1 with only one correction: the stone sword is in the wrong hand. It must be in the SAME hand as in image 2 (the design): the fist on the LEFT side of the picture, the side of the enemy. The sword stands point down on the ground in front of the leg at the left, one completely straight short broad blade, held by its hilt. The other arm, at the right, hangs down with an empty big fist.
Everything else stays exactly as in image 1: the same big square head, crown with the gold sun disk, stone nose, small dark eyes, straight mouth, ivy on the shoulder at the RIGHT, moss, belt, kilt, legs, size and proportions.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1090-att

```text
Image 1 is one battle sprite of a butterfly queen (attacking). Redraw it with only ONE change: her nose. It is pointed and sticks out of the face; make it a very small soft button nose, drawn only as a tiny short line in the middle of the face, and the outline of the face at the left becomes one smooth, soft, rounded line from the forehead over the cheek to the chin, with nothing sticking out.
Everything else stays exactly as in image 1: pose, position, size, eyes, eyebrows, mouth, pointed ear, hair bun, crown, antennae, collar, gown, hands and wings.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1090-cast

```text
Image 1 is one battle sprite of a butterfly queen (casting). Redraw it with only ONE change: her nose. It is pointed and sticks out of the face; make it a very small soft button nose, drawn only as a tiny short line in the middle of the face, and the outline of the face at the left becomes one smooth, soft, rounded line from the forehead over the cheek to the chin, with nothing sticking out.
Everything else stays exactly as in image 1: pose, position, size, eyes, eyebrows, mouth, pointed ear, hair bun, crown, antennae, collar, gown, hands and wings.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1090-down

```text
Image 1 is the finished idle battle sprite of a butterfly queen. Draw the same character in a new pose: KNOCKED OUT, LYING ON THE BACK on the ground.

Pose: seen from the side at ground level. The body lies stretched out horizontally on its BACK, belly and chest facing UP, the back on the ground. The HEAD is at the LEFT end of the picture, the back of the head rests on the ground, the feet or the hem are at the RIGHT end. The face points UP and is turned a little toward the viewer, so the whole face can be seen in a three-quarter view: because the head is lying down, the face is rotated a quarter turn, the forehead and top of the head point to the LEFT and the chin points to the RIGHT toward the chest. each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, a small wavy mouth. Her nose is only a very small soft bump in the middle of the face, NOT pointed and not sticking out. One arm lies limply on the ground beside the body toward the viewer, palm up, the other arm rests on the belly. NOT lying on the belly, NOT sitting, NOT propped up, the chin does not touch the ground.
The golden crown stays on her head, the two plum antennae droop limply to the left. The gown lies flat along her legs and tapers to a point at the right, no feet visible. EXACTLY FOUR wings lie flat on the ground, spread out under her body: they are visible behind and in front of her as low flat shapes with the round cream spots. The fluffy cream collar around her neck.
The same head size, the same body length and the same arm and leg length as in image 1, only laid down. Exactly two arms.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1090-hit

```text
Image 1 is the finished idle battle sprite of a butterfly queen. Image 2 is her pose when she is hit; there the WINGS are wrong: the two wings at the right are drawn in front of her body and grow out of her waist and legs. Redraw image 2 with correct wings.

WINGS, most important: EXACTLY FOUR wings, all of them BEHIND the body, as in image 1. All four grow from ONE place on her upper back, between the shoulder blades, behind the fluffy collar. The body, both arms, both hands, both sleeves, the collar and the gown are completely in front of the wings; no wing covers any part of the body, arms, collar or head. One big upper wing with one round cream spot and one smaller lower wing stick out at the LEFT of the body, the same pair sticks out at the RIGHT. Same size, shape and colors as in image 1. Because of the blow the wings are tilted together with the body and shaken a little upward.

Pose as in image 2: knocked back, the body leaning backward to the right in one smooth line, the head on the neck, both hands raised in front of the chest with the sleeves with orange trim clearly visible, eyes squeezed shut drawn as > <, a wavy mouth, a very small soft button nose drawn only as a tiny short line, no pointed nose. The gown tapers to one point below, no feet. Crown on the head, two antennae.
Same head size, body size and proportions as in image 1. Exactly two arms.

Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1090-idle

```text
Image 1 is one battle sprite of a butterfly queen (idle). Redraw it with only ONE change: her nose. It is pointed and sticks out of the face; make it a very small soft button nose, drawn only as a tiny short line in the middle of the face, and the outline of the face at the left becomes one smooth, soft, rounded line from the forehead over the cheek to the chin, with nothing sticking out.
Everything else stays exactly as in image 1: pose, position, size, eyes, eyebrows, mouth, pointed ear, hair bun, crown, antennae, collar, gown, hands and wings.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1090-lie

```text
Draw a battle sprite: a butterfly queen, KNOCKED OUT, LYING ON THE BACK on the ground, head at the left, feet or hem at the right.

Image 1 is the PROPORTION TEMPLATE: the finished sprite of this character simply turned by 90 degrees. Keep its proportions EXACTLY: the BIG chibi head has the same size, the body has the same width and the same SHORT length, arms and legs have the same length and thickness. The head with its hair or hat takes up about 40 percent of the whole length, as in image 1. Do NOT stretch the body, do NOT make it slimmer, do NOT shrink the head.
Image 2 only shows the idea of the pose (its proportions are WRONG: head too small, body too long and too thin).

Change image 1 only so that the character really lies limp on the ground: the back rests on the ground along one straight horizontal line, belly up, the front of the body turned a little toward the viewer; hair, cape, wings and cloth lie flat on the ground because of gravity; one arm lies limp on the ground on the viewer's side, palm up, the other arm rests on the belly. The face is rotated with the head, forehead to the left, chin to the right, seen in a three-quarter view: each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, both the same size; a small wavy mouth; the nose, which is only a tiny soft bump, never pointed (the pointed nose of image 1 is a mistake) clearly visible in the middle of the face.
The character has: crown, two drooping antennae, hair bun, fluffy collar, dark-plum gown with orange hem ending in a point; EXACTLY FOUR wings lying flat on the ground under her, visible behind and in front of her, with one round cream spot on each upper wing. Exactly two arms.

Same drawing style, colors, soft matte watercolor shading and the same THICK dark outline as in image 1. Fully transparent background (PNG with a real alpha channel), everything inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1090-portrait

```text
Image 1 is the portrait of a butterfly queen. Redraw it with only ONE change: her nose. It is long, pointed and sticks out of the face; make it a very small, soft, rounded button nose, drawn only as a tiny short line in the middle of the face, and the outline of the face at the left becomes one smooth, soft, rounded line from the forehead over the cheek to the chin, with nothing sticking out. The face looks pretty, elegant and proud.
Everything else stays exactly as in image 1: position, size, pose, eyes, eyebrows, little smile, ears, hair bun, crown, antennae, collar, gown, hands and all four wings with their pattern.
Keep the same drawing style, thin clean ink lines, colors and matte watercolor shading. Fully transparent background (PNG with a real alpha channel), the whole figure inside the picture, no text, no shadow. Aspect ratio 1:1.
```

### 1091-down

```text
Image 1 is the finished idle battle sprite of a slender minstrel. Draw the same character in a new pose: KNOCKED OUT, LYING ON THE BACK on the ground.

Pose: seen from the side at ground level. The body lies stretched out horizontally on its BACK, belly and chest facing UP, the back on the ground. The HEAD is at the LEFT end of the picture, the back of the head rests on the ground, the feet or the hem are at the RIGHT end. The face points UP and is turned a little toward the viewer, so the whole face can be seen in a three-quarter view: because the head is lying down, the face is rotated a quarter turn, the forehead and top of the head point to the LEFT and the chin points to the RIGHT toward the chest. each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, a small wavy mouth. His slender pointed nose is clearly visible and sticks out of the face, the same size and shape as in image 1. One arm lies limply on the ground beside the body toward the viewer, palm up, the other arm rests on the belly. NOT lying on the belly, NOT sitting, NOT propped up, the chin does not touch the ground.
The teal beret with the silver feather stays on his head at the left. Two legs in dark trousers and pointed boots stretched out to the right, one knee slightly bent. The coat half teal and half silver-gray, the wine-red scarf lies on the ground. The golden crescent-moon harp lies flat on the ground in front of him, not in his hand.
The same head size, the same body length and the same arm and leg length as in image 1, only laid down. Exactly two arms.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1091-hit

```text
Image 1 is one battle sprite of a slender minstrel being hit. Image 2 is his idle pose. Redraw image 1 with only ONE change: his nose is missing. Add his slender pointed nose from image 2: the same size and shape, sticking out of the face to the left between the eyes and the mouth.
Everything else stays exactly as in image 1: pose, position, size, eyes squeezed shut drawn as > <, wavy mouth, hair with one silver streak, beret with the bent feather, harp, coat, scarf and boots.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1091-lie

```text
Draw a battle sprite: a minstrel, KNOCKED OUT, LYING ON THE BACK on the ground, head at the left, feet or hem at the right.

Image 1 is the PROPORTION TEMPLATE: the finished sprite of this character simply turned by 90 degrees. Keep its proportions EXACTLY: the BIG chibi head has the same size, the body has the same width and the same SHORT length, arms and legs have the same length and thickness. The head with its hair or hat takes up about 40 percent of the whole length, as in image 1. Do NOT stretch the body, do NOT make it slimmer, do NOT shrink the head.
Image 2 only shows the idea of the pose (its proportions are WRONG: head too small, body too long and too thin).

Change image 1 only so that the character really lies limp on the ground: the back rests on the ground along one straight horizontal line, belly up, the front of the body turned a little toward the viewer; hair, cape, wings and cloth lie flat on the ground because of gravity; one arm lies limp on the ground on the viewer's side, palm up, the other arm rests on the belly. The face is rotated with the head, forehead to the left, chin to the right, seen in a three-quarter view: each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, both the same size; a small wavy mouth; the slender pointed nose, sticking out like in image 1 clearly visible in the middle of the face.
The character has: teal beret with the silver feather, midnight-blue hair with one silver streak, coat half teal and half silver-gray with star buttons, wine-red scarf, two legs in dark trousers and pointed boots; the golden crescent harp lies flat on the ground in front of him, not in his hand. Exactly two arms.

Same drawing style, colors, soft matte watercolor shading and the same THICK dark outline as in image 1. Fully transparent background (PNG with a real alpha channel), everything inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1092-down

```text
Image 1 is the finished idle battle sprite of a stag king. Image 2 is an older version of his knocked-out pose: there the head is much too big. Redraw the knocked-out pose with the correct proportions of image 1.
Pose: lying flat on his belly on the ground, body in a side view, all four legs folded limply beside the body, the neck with the thick cream mane sunk down to the left, the chin on the ground, the face right side up and looking at the viewer in a three-quarter view. each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, a small wavy mouth. The big dark nose clearly visible, the short cream beard.
PROPORTIONS, very important: the HEAD, muzzle, nose, circlet and antlers have EXACTLY the same size compared to the body as in image 1. The body is long and big: seen from the side the brown body with the rump and the cream tail stretches far out to the right behind the mane, clearly longer than the head. The golden medal on its leather band is visible on the chest. Two symmetrical brown wooden antlers with green moss and small leaves, the same number of points as in image 1.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1092-down2

```text
Image 1 is the finished idle battle sprite of a stag king. Image 2 is an older version of his knocked-out pose: there the head is much too big. Redraw the knocked-out pose with the correct proportions of image 1.
Pose: lying flat on his belly on the ground, body in a side view, all four legs folded limply beside the body, the neck with the thick cream mane sunk down to the left, the chin on the ground, the face right side up and looking at the viewer in a three-quarter view. each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, a small wavy mouth. The big dark nose clearly visible, the short cream beard.
PROPORTIONS, very important: the HEAD, muzzle, nose, circlet and antlers have EXACTLY the same size compared to the body as in image 1, clearly smaller than in image 2. The body is the same short, heavy, compact, high-backed body as in image 1, only lowered to the ground: a big round barrel-shaped trunk with a high rounded back, NOT stretched, not long. The body behind the mane is only about as long as the mane is wide, then the round rump with the cream tail. The whole creature is about as wide as image 1 is high. The golden medal on its leather band is visible on the chest. Two symmetrical brown wooden antlers with green moss and small leaves, the same number of points as in image 1.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1093-down

```text
Image 1 is the finished idle battle sprite of a regal mist-weaving witch. Draw the same character in a new pose: KNOCKED OUT, LYING ON THE BACK on the ground.

Pose: seen from the side at ground level. The body lies stretched out horizontally on its BACK, belly and chest facing UP, the back on the ground. The HEAD is at the LEFT end of the picture, the back of the head rests on the ground, the feet or the hem are at the RIGHT end. The face points UP and is turned a little toward the viewer, so the whole face can be seen in a three-quarter view: because the head is lying down, the face is rotated a quarter turn, the forehead and top of the head point to the LEFT and the chin points to the RIGHT toward the chest. each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, a small wavy mouth. The small nose is visible, as in image 1. One arm lies limply on the ground beside the body toward the viewer, palm up, the other arm rests on the belly. NOT lying on the belly, NOT sitting, NOT propped up, the chin does not touch the ground.
The tall silver headdress with the aqua gem stays on her head and points to the left. The very long silver-white hair is spread out flat on the ground. The wide deep-blue gown lies flat along her legs with its moon-pattern hem at the right, no feet visible. The gray mist ribbon lies limply across her belly and on the ground as one smooth band. The straight silver spindle with its aqua spool lies flat on the ground in front of her, not in her hand.
The same head size, the same body length and the same arm and leg length as in image 1, only laid down. Exactly two arms.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1093-hit

```text
Image 1 is one battle sprite of a mist-weaving witch being hit; the head is wrong there: it is shifted too far to the right and does not sit on the neck. Image 2 is her idle pose. Redraw image 1 with a correct body line.
Pose: knocked back, the whole body leaning backward to the right in ONE smooth line: hem at the lower left, waist, chest, neck and head all lie on this same slanted line, about 20 degrees from vertical. The neck comes out of the middle of the collar and the head sits exactly on the neck, tilted by the same angle as the body. The tall silver headdress sits straight on top of the head. The arm at the left is flung out to the left with an open hand, the hand on the RIGHT side of the picture holds the straight silver spindle with the aqua spool. The long hair flies to the left, the gray mist ribbon swings around the gown as one smooth band. Eyes squeezed shut drawn as > <, wavy mouth, the small nose visible.
Same head size, face, body size and clothing as in image 2. Exactly two arms.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1093-lie

```text
Draw a battle sprite: a mist-weaving witch, KNOCKED OUT, LYING ON THE BACK on the ground, head at the left, feet or hem at the right.

Image 1 is the PROPORTION TEMPLATE: the finished sprite of this character simply turned by 90 degrees. Keep its proportions EXACTLY: the BIG chibi head has the same size, the body has the same width and the same SHORT length, arms and legs have the same length and thickness. The head with its hair or hat takes up about 40 percent of the whole length, as in image 1. Do NOT stretch the body, do NOT make it slimmer, do NOT shrink the head.
Image 2 only shows the idea of the pose (its proportions are WRONG: head too small, body too long and too thin).

Change image 1 only so that the character really lies limp on the ground: the back rests on the ground along one straight horizontal line, belly up, the front of the body turned a little toward the viewer; hair, cape, wings and cloth lie flat on the ground because of gravity; one arm lies limp on the ground on the viewer's side, palm up, the other arm rests on the belly. The face is rotated with the head, forehead to the left, chin to the right, seen in a three-quarter view: each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the skin with no colored disc behind it, both the same size; a small wavy mouth; the small nose clearly visible in the middle of the face.
The character has: tall silver headdress with the aqua gem, long silver-white hair spread on the ground, deep-blue gown with the moon-pattern hem, the gray mist ribbon as one smooth band lying across her; the straight silver spindle with the aqua spool lies flat on the ground in front of her, not in her hand. Exactly two arms.

Same drawing style, colors, soft matte watercolor shading and the same THICK dark outline as in image 1. Fully transparent background (PNG with a real alpha channel), everything inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1094-down

```text
Image 1 is one battle sprite of a fiend warrior knocked out, lying on his back, head at the right. Image 2 is his idle pose. Redraw image 1 with only ONE change: his nose is missing. Add the broad flat round slate-blue nose of image 2, the same size and shape, with its short dark outline and soft shading, in the middle of the face between the two eyes and the mouth, rotated together with the lying face.
Everything else stays exactly as in image 1: pose, position, size, the two spiral eyes (each ONE single open spiral line like a snail shell, drawn directly on the face), wavy mouth, two tusks, horns, ear, topknot, armor, skirt, boots, the cleaver on the ground.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1094-hit

```text
Image 1 is one battle sprite of a fiend warrior being hit. Image 2 is his idle pose. Redraw image 1 with only ONE change: his nose is missing. Add the broad flat round slate-blue nose of image 2, the same size and shape, with its short dark outline and soft shading, in the middle of the face between the two eyes and directly above the mouth.
Everything else stays exactly as in image 1: pose, position, size, eyes squeezed shut drawn as > <, wavy mouth, two tusks, horns, ears, topknot, cleaver, armor, skirt, boots.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1095-down

```text
Image 1 is one battle sprite of an old fiend shaman knocked out, lying on his back, head at the right. Redraw image 1 with only ONE change: his hand must no longer hold the staff. The staff lies free on the ground in front of him, one completely straight horizontal pole with the empty bronze bowl at its right end, nobody touches it, a small gap between the staff and his body. The arm on the viewer's side lies limp on the ground beside his body, the open empty hand with the palm up, clearly above and behind the staff, not on it.
Everything else stays exactly as in image 1: the face with its hooked nose, eye and mouth, skull hood with two horns, ear, beard, beads, fur collar, robe with zigzag border, the other hand on the belly, both bare feet, size and proportions.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1097-attack

```text
Image 1 is the finished idle battle sprite of a toad king: it decides everything about the character - the size of the head compared to the body, the fat round body, the thick short legs, the crown and its size, the two nostrils, colors, line thickness. Image 2 is an older drawing used ONLY as an idea for the pose; its eyes and its proportions are wrong, do not copy them.
Draw the toad king of image 1 in a new pose: attacking: leaping forward to the left with his whole fat body, both front legs stretched out to the left toward the hero, hind legs pushed out behind to the right, the wide mouth open, the throat sac small and flat. The eyes are the same as in image 1: two big round PALE-YELLOW eyeballs with one solid dark pupil each and a heavy slanted purple eyelid.
The head is exactly as big and as wide as in image 1, the body exactly as fat, the crown the same size compared to the head. The same plum-purple skin, dull-yellow warts, pale yellow-green belly, dark-green leaf cloak on the back, yellow-green throat sac.
Exactly two front legs and two hind legs, all of normal length. Same drawing style, soft matte watercolor shading and the same dark outline thickness as image 1. Fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1097-cast

```text
Image 1 is the finished idle battle sprite of a toad king: it decides everything about the character - the size of the head compared to the body, the fat round body, the thick short legs, the crown and its size, the two nostrils, colors, line thickness. Image 2 is an older drawing used ONLY as an idea for the pose; its eyes and its proportions are wrong, do not copy them.
Draw the toad king of image 1 in a new pose: casting: sitting upright on his haunches exactly as in image 1, front legs planted on the ground, the throat sac blown up to its biggest size like a balloon under the chin, the wide mouth opened a little at the front left in a small round O on the lips - NOT a tube, NOT a pipe - and BOTH cheeks slightly and equally puffed, no separate ball on the cheek; ONE big smooth curled cloud of yellow-green and violet poison mist flows out of the mouth to the left. The eyes are the same as in image 1: two big round PALE-YELLOW eyeballs with one solid dark pupil each and a heavy slanted purple eyelid.
The head is exactly as big and as wide as in image 1, the body exactly as fat, the crown the same size compared to the head. The same plum-purple skin, dull-yellow warts, pale yellow-green belly, dark-green leaf cloak on the back, yellow-green throat sac.
Exactly two front legs and two hind legs, all of normal length. Same drawing style, soft matte watercolor shading and the same dark outline thickness as image 1. Fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1097-down

```text
Image 1 is the finished idle battle sprite of a toad king: it decides everything about the character - the size of the head compared to the body, the fat round body, the thick short legs, the crown and its size, the two nostrils, colors, line thickness. Image 2 is an older drawing used ONLY as an idea for the pose; its eyes and its proportions are wrong, do not copy them.
Draw the toad king of image 1 in a new pose: knocked out: collapsed flat on his belly on the ground, all four legs limp to the sides, chin on the ground, the face at the left looking at the viewer, right side up, the crown tilted on the head, the throat sac empty. The same two big round pale-yellow eyeballs as in image 1, now wide open without eyelids and without pupils; in each one ONE single open dark spiral line winding outward like a snail shell (not closed rings). Wavy mouth, both nostrils visible.
The head is exactly as big and as wide as in image 1, the body exactly as fat, the crown the same size compared to the head. The same plum-purple skin, dull-yellow warts, pale yellow-green belly, dark-green leaf cloak on the back, yellow-green throat sac.
Exactly two front legs and two hind legs, all of normal length. Same drawing style, soft matte watercolor shading and the same dark outline thickness as image 1. Fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1097-hit

```text
Image 1 is the finished idle battle sprite of a toad king: it decides everything about the character - the size of the head compared to the body, the fat round body, the thick short legs, the crown and its size, the two nostrils, colors, line thickness. Image 2 is an older drawing used ONLY as an idea for the pose; its eyes and its proportions are wrong, do not copy them.
Draw the toad king of image 1 in a new pose: being hit: thrown back to the right onto his haunches, body tilted backward, both front legs lifted from the ground, the throat sac small and flat, the crown tilted. Two eyes squeezed shut drawn as > <, wavy mouth, both nostrils visible.
The head is exactly as big and as wide as in image 1, the body exactly as fat, the crown the same size compared to the head. The same plum-purple skin, dull-yellow warts, pale yellow-green belly, dark-green leaf cloak on the back, yellow-green throat sac.
Exactly two front legs and two hind legs, all of normal length. Same drawing style, soft matte watercolor shading and the same dark outline thickness as image 1. Fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1097-idle

```text
Image 1 is one battle sprite of a toad king. Image 2 is its portrait. Redraw image 1 with only ONE change: the eyes. In image 1 they are plain black ovals; they must look like in image 2: two big round PALE-YELLOW eyeballs with a dark outline, each with one simple solid dark oval pupil looking to the left, and a heavy plum-purple eyelid slanting down toward the middle that covers the upper part. No white highlights.
Everything else stays exactly as in image 1: pose, position, size, crown, two nostrils, wide closed mouth, throat sac, warts, leaf cloak with the gold brooch, legs and toes.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1099-down

```text
Image 1 is one battle sprite of a lava colossus that has collapsed into a heap of basalt blocks. Image 2 is its idle pose. Redraw image 1 with only ONE change: the head. Now it is a plain smooth egg-shaped stone; it must be exactly the head of image 2: the same size and wide square shape, the heavy stone brow, the square blocky STONE NOSE in the middle of the face, the wide square jaw, in the same three-quarter view, resting whole and right side up on the heap between the two crater shoulders. Under the brow two eyes, each ONE single open pale-yellow spiral line winding outward like a snail shell (not closed rings); a wavy mouth under the nose.
Everything else stays exactly as in image 1: the heap of blocks, two craters with orange lava, the round furnace, two fists, dark-red seams, size.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1099-hit

```text
Image 1 is one battle sprite of a lava colossus being hit. Image 2 is its idle pose. Redraw image 1 with two corrections. First: the head must be the head of image 2: the same size, heavy stone brow and the same square blocky STONE NOSE in the middle of the face between the eyes and the mouth; eyes squeezed shut drawn as > <, wavy mouth. Second: BOTH shoulders must show their volcano crater with glowing orange lava, one crater at the left and one at the right of the head, the same size as in image 2; for this both arms are flung out to the sides and up, away from the shoulders, so that no fist and no arm covers a crater.
Everything else as in image 1: knocked back to the right, standing on one leg, the other foot lifted, the round glowing furnace in the chest, orange lava seams, two huge fists of the same size as in image 2, a few small stone pieces breaking off.
Same body size and proportions as in image 2.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1104-down

```text
Image 1 is a finished battle sprite of a wolf, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the front legs. BOTH front legs lie flat and limp on the ground stretched FORWARD to the LEFT, side by side, their paws pointing to the left: one paw in front of the chin, the other beside the cheek nearer to the viewer. No front leg points backward. The hind legs: the thigh is folded beside the hip at the right and the hind paw also points forward to the LEFT, flat on the ground. EXACTLY four legs at most, no leg stretched to the right. The chin rests on the ground, the braid with its ring lies beside the neck.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1104-downb

```text
Image 1 is a finished battle sprite of a wolf, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the front legs and the braid. At the left there are two paws on top of each other, that is one leg too many: the wolf has EXACTLY TWO front legs. The far front leg: ONE single leg with one paw, stretched forward to the left on the ground beside the muzzle. The near front leg: ONE single leg, clearly growing from the shoulder under the neck fur, lying on the ground in front of the chest and pointing forward to the left, with one round paw below the cheek. So exactly TWO front paws are visible in all. The white braid with its bronze ring is clearly separate from the near leg: it hangs from the neck fur behind the cheek and lies above and behind the near leg on the chest fur, it never touches or merges with the paw. The hind leg stays as it is.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1104-hitc

```text
Image 1 is the finished idle battle sprite of a noble frost wolf. Image 2 is another animal, a fox being hit: use image 2 ONLY for the body pose. Draw the wolf of image 1 being hit, in the pose of image 2: it stays on ALL FOUR legs, facing left, and is shoved back to the right: both front legs braced stiffly forward to the left with the paws digging into the ground, the body pulled back and low, the shoulders lowered, hind legs bent, the head lowered and turned slightly away, both ears laid flat back, the one big bushy tail swept up behind it at the right. It still looks strong and cool, not funny: eyebrows slanted down, eyes squeezed shut drawn as > <, teeth clenched with a short tense mouth line. It does NOT stand up on its hind legs, no lifted paws.
Exactly like in image 1: thick silver-white mane, dark blue-gray mask, dark-blue nose, one long white braid with a bronze ring hanging at the side of the neck, EXACTLY THREE pale-blue ice crystals on the shoulders, ice-blue back, one tail with an ice-blue tip, exactly four white legs of normal length. The same head size and body size as in image 1. Nothing of the fox: no bell, no cord, no teardrop mark, no gray legs, only ONE tail.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1105-att

```text
Image 1 is a finished battle sprite of a barbarian warrior, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the weapon has the wrong length. The axe is ALWAYS the long battle axe of image 2 (the standing pose): from the top of its steel blade to the end of the wooden shaft it is as long as the fighter is tall up to his eyebrows. One completely straight, rigid wooden shaft of even thickness with a plain cut end, and at its other end ONE broad steel blade with a curved edge like in image 2, fixed with two steel rings. He grips the shaft in its MIDDLE with the same hand: the front half with the blade points to the lower left as in image 1, the back half of the shaft runs on in the same straight line past his fist to the upper right, in front of his belly.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1105-attb

```text
Image 1 is a finished battle sprite of a barbarian warrior, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the back half of the axe shaft. Behind his fist the shaft now runs across the front of his body between the braids. Instead the shaft runs BEHIND his body: his fist at the left holds the axe on the far side of his body, and from the fist on the straight shaft is completely hidden behind his belly, chest, beard, braids and arm. Only its plain end may stick out a little behind the shoulder or cloak at the upper right, in exactly the same straight line. Tunic, belt with buckle, beard and both braids are complete and in front, nothing crosses them.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1105-attc

```text
Image 1 is a finished battle sprite of a barbarian warrior, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the back half of the axe shaft. Behind his fist the straight shaft runs diagonally across the FRONT of his body and lies ON TOP of everything: on top of the beard, on top of BOTH braids, on top of the tunic, the belt and the cloak. No braid, no ring and no hair covers the shaft, it is visible without interruption from the fist to its plain end.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1105-cast

```text
Image 1 is a finished battle sprite of a barbarian warrior, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the weapon has the wrong length. The axe is ALWAYS the long battle axe of image 2 (the standing pose): from the top of its steel blade to the end of the wooden shaft it is as long as the fighter is tall up to his eyebrows. One completely straight, rigid wooden shaft of even thickness with a plain cut end, and at its other end ONE broad steel blade with a curved edge like in image 2, fixed with two steel rings. He holds it up with the same hand, gripping the shaft in its MIDDLE: the blade is high above his head as in image 1, the lower half of the shaft runs on in the same straight line below his fist, down beside his body to the height of his belt.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1105-down

```text
Image 1 is a finished battle sprite of a barbarian warrior, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the axe on the ground is deformed: its blade is bent like a knife. Draw the axe new. The axe is ALWAYS the long battle axe of image 2 (the standing pose): from the top of its steel blade to the end of the wooden shaft it is as long as the fighter is tall up to his eyebrows. One completely straight, rigid wooden shaft of even thickness with a plain cut end, and at its other end ONE broad steel blade with a curved edge like in image 2, fixed with two steel rings. It lies flat on the ground in front of him, the straight shaft horizontal, the steel blade at the left end seen from the side in its full broad shape as in image 2 with the curved cutting edge pointing down to the lower left. Nobody holds it.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1105-hit

```text
Image 1 is a finished battle sprite of a barbarian warrior, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the weapon has the wrong length. The axe is ALWAYS the long battle axe of image 2 (the standing pose): from the top of its steel blade to the end of the wooden shaft it is as long as the fighter is tall up to his eyebrows. One completely straight, rigid wooden shaft of even thickness with a plain cut end, and at its other end ONE broad steel blade with a curved edge like in image 2, fixed with two steel rings. He grips the shaft in its MIDDLE with the same hand: the blade is up as in image 1, the lower half of the shaft runs on in the same straight line below his fist, down to the height of his raised boot, on the left side of the leg.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1106-portrait

```text
The image is the portrait of a frozen ghost lady. Redraw it with only ONE change: the EYES. They have NO pupils and NO iris at all: each eye is one plain, empty, evenly glowing pale ice-white shape, the same outline, size and place as now, with a soft light-blue glow around it. Nothing dark inside the eyes.
Everything else stays exactly as in the image: slanted eyebrows, nose, mouth, hair, veil, headband, dress, ice corset, both hands, mist tail, pose, size.
Same drawing style, colors, thin dark ink outlines and soft matte watercolor shading as in the image. Square picture, fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow.
```

### 1107-down

```text
Image 1 is a finished battle sprite of an ice-armored polar bear, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the head is too big. Draw the head clearly smaller, about four fifths of its present size, exactly as big compared to the body, the arms and the shoulder plates as the head in image 2, with the same muzzle, nose, ears and blue ice forehead plate. The chin still rests on the ground at the left and the smaller head joins naturally to a thick furry neck and the shoulders.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1107-downb

```text
Image 1 is a finished battle sprite of an ice-armored polar bear lying on the ground, its head is a bit too big. Image 2 is a second try in which the head became much too small. Draw the bear of image 1 again and change ONLY the head size: the head is slightly smaller than in image 1, about 85 percent of its width and height, exactly halfway between image 1 and image 2 or a little bigger. Broad muzzle, big dark nose, two round ears, the blue ice forehead plate and the spiral eyes like in image 1, all in proportion to the head. The chin rests on the ground at the left, the head joins naturally to a thick furry neck and the armored shoulders.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1107-downc

```text
Image 1 is a rough collage of an ice-armored polar bear lying knocked out on the ground: the head was cut out and pasted on, so its edge toward the neck, back and arm is not clean. Image 2 is the same bear in the standing pose. Redraw image 1 as ONE clean finished drawing. Keep the head EXACTLY as big as it is in image 1 and in the same place, do not make it smaller or bigger: broad muzzle, big dark nose, two round ears, blue ice forehead plate, two spiral eyes, wavy mouth. Behind the head the thick cream neck fur and the armored back join it naturally with clean outlines, no cut edges, no doubled lines, no leftover pieces.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1109-att

```text
Image 1 is a finished battle sprite of a griffin, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the two golden bird front feet are wrong. Each front foot must look like in image 2: EXACTLY THREE thick golden front toes side by side, each ending in ONE dark curved talon, so three talons on the near foot and three talons on the far foot, six in all, all clearly visible and separate, plus one small golden back toe without a dark talon. In this pounce both feet reach forward to the left with the toes spread open and the talons pointing forward and down. No toe is bent back, no twisted or merged toes.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1109-cast

```text
Image 1 is a finished battle sprite of a griffin, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: it wrongly has three wings. It must have EXACTLY TWO wings: one big wing spread to the upper left behind the head and one big wing spread to the upper right. Remove the third, small wing piece that sticks out behind the crest between the two; there is only empty transparent background there, and the feathers of the crest stay complete.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1109-downc

```text
Image 1 is the finished idle battle sprite of a griffin, image 2 shows the same griffin knocked out on the ground, but there the head is drawn wrong: the face is too wide, the beak much too small. Draw the griffin knocked out in the body pose of image 2: collapsed flat on its belly on the ground, right side up, both wings folded limp over the back, both golden front feet with three dark talons each limp on the ground, the gray lion hind leg folded, the tail limp at the right, the silver collar with the blue stone around the neck partly visible.
The HEAD is exactly the head of image 1, same side view facing left, same size compared to the body, same proportions: the BIG golden hooked beak takes up the whole left third of the head, with one nostril, its tip and the chin rest on the ground; the crest with blue tips lies limp to the right. The beak is slightly open. Like in image 1 the near eye sits right behind and above the corner of the beak: it is ONE single open dark spiral line winding outward like a snail shell (not closed rings), as big as a coin, with a slanted brow above it. The far eye is hidden behind the beak, only its brow edge may be visible as in image 1. No second full eye.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1109-hitb

```text
Image 1 is a finished battle sprite of a griffin, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the wings. It must have EXACTLY TWO wings. The near wing, the big one at the right, stays exactly as it is. Behind the crest there are now two separate wing pieces, that looks like a third wing: draw there only ONE far wing, one single compact shape like the far wing in image 2, its feathers all joined together side by side, growing from the back behind the neck right next to the near wing and parallel to it, partly hidden by the near wing. Between the crest and this far wing there is a clear gap of empty transparent background; no blue feather piece sticks out directly behind the crest.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1109-hitc

```text
Image 1 is a finished battle sprite of a griffin being hit, image 2 is the same griffin in the attack pose. Draw image 1 again and change ONLY the wings: now the far wing looks as if it grows out of the near wing. Copy the arrangement of the two wings from image 2: EXACTLY TWO separate wings, both raised steeply. The NEAR wing grows from the shoulder in front, completely visible. The FAR wing grows from the other shoulder on the far side of the neck, so it rises directly BEHIND THE HEAD: its lower part is hidden behind the head and the crest, its blue-tipped feathers stick out above the crest, to the LEFT of the near wing, as in image 2, and it is clearly a second wing of the same size with its own rounded feather tips. The far wing never starts at the feathers of the near wing. No third wing piece anywhere.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1109-hite

```text
Image 1 is a rough collage of a battle sprite of a griffin being hit: the far wing behind the head was cut out and moved, so the outlines of the crest and the wing edges near it are angular and uneven. Image 2 is the same griffin in the standing pose. Redraw image 1 as ONE clean finished drawing: smooth, even dark outlines around the crest feathers and both wings. Keep both wings exactly where they are in image 1, the same size and the same number of feathers: the near wing in front, the far wing rising from behind the crest, its base simply hidden behind the crest and the near wing; in the narrow gap between the back of the head and the near wing there is only quiet light-gray shaded feather, no blue pieces, no extra feathers. Also the golden front foot at the left shows THREE dark talons side by side like the feet in image 2.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1109-portrait

```text
The image is the portrait of a griffin. Redraw it with only ONE change: the WINGS. They look wrong now: the two wings sit one above the other like a stack and the front one seems to grow out of the chest.
Correct wings, exactly two, a natural matching pair of an eagle: both grow from the top of the back, directly behind the neck at the shoulder blades, left and right of the spine. Both are raised and half open in the same way, tips pointing up and to the right. The NEAR wing is completely visible: a strong rounded shoulder joint at the back, a clear upper arm edge rising up, then one row of short white covert feathers and one row of a few long broad flight feathers that fan out evenly from the arm edge, white with steel-blue tips. The FAR wing is the same shape and size, mostly hidden behind the near wing and the head; only its upper part shows further LEFT and a little higher, behind the neck, parallel to the near wing. No wing part appears below the near wing or behind the lion back.
Everything else stays exactly as in the image: head, beak, eyes, crest, collar, chest, golden front legs, lion hind body, tail, pose, size.
Same drawing style, colors, thin dark ink outlines and soft matte watercolor shading as in the image. Square picture, fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow.
```

### 1110-att

```text
Image 1 is a finished battle sprite of a frost giant, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the weapon is too short. The club is ALWAYS the long club of image 2 (the standing pose): from the top of the ice block to the end of the trunk it is as long as the giant is tall. One completely straight, rigid thick tree trunk of even thickness with a plain cut end, and at its other end ONE big block of blue ice of the same size as in image 2. He grips the trunk in its MIDDLE with the same hand: the ice block is at the lower left as in image 1, the back half of the trunk runs on in the same straight line past his fist to the upper right, in front of his body.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1110-cast

```text
Image 1 is a finished battle sprite of a frost giant, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the weapon is too short. The club is ALWAYS the long club of image 2 (the standing pose): from the top of the ice block to the end of the trunk it is as long as the giant is tall. One completely straight, rigid thick tree trunk of even thickness with a plain cut end, and at its other end ONE big block of blue ice of the same size as in image 2. He holds it up with the same hand, gripping the trunk in its MIDDLE: the ice block is high above as in image 1, the lower half of the trunk runs on in the same straight line below his fist, down beside his body to the height of his belt. No glow or halo around the ice block, a clean dark outline.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1110-down

```text
Image 1 is a finished battle sprite of a frost giant, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the club on the ground is too short. The club is ALWAYS the long club of image 2 (the standing pose): from the top of the ice block to the end of the trunk it is as long as the giant is tall. One completely straight, rigid thick tree trunk of even thickness with a plain cut end, and at its other end ONE big block of blue ice of the same size as in image 2. It lies flat on the ground in front of him, completely horizontal, the ice block at the left end below his feet as in image 1, the straight trunk running to the right until below his open hand. Nobody holds it.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1110-hit

```text
Image 1 is a finished battle sprite of a frost giant, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the weapon is too short. The club is ALWAYS the long club of image 2 (the standing pose): from the top of the ice block to the end of the trunk it is as long as the giant is tall. One completely straight, rigid thick tree trunk of even thickness with a plain cut end, and at its other end ONE big block of blue ice of the same size as in image 2. The arm with the club is still flung out to the left, but he grips the trunk in its MIDDLE and it is tilted steeply upward: the ice block is at the upper left, the lower half of the trunk runs on in the same straight line below his fist to the lower right, in front of his raised leg.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1112-down

```text
Image 1 is a finished battle sprite of an ice dragon, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the mouth is messy. The mouth is one clean, simple, closed wavy line along the snout, drawn with the same dark outline as the rest, with exactly TWO small clean white fangs pointing down like in image 2. No jagged scribbles, no row of tiny teeth, no smeared spots.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1112-hit

```text
Image 1 is a finished battle sprite of an ice dragon, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the mouth is messy. The mouth is one clean, simple, closed wavy line along the snout, drawn with the same dark outline as the rest, with exactly TWO small clean white fangs pointing down like in image 2. No jagged scribbles, no row of tiny teeth, no smeared spots.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1112-portrait-v1-unused

```text
The image is the portrait of an ice wyvern. Redraw it with only ONE change: it is now a full DRAGON WITH ARMS. Add EXACTLY TWO strong, muscular front ARMS of normal length, growing from the shoulders at the sides of the chest, clearly in front of and separate from the wings: sapphire-blue scales, a visible elbow, and big hands with four fingers with short ice-white claws. The arm nearer to the left edge of the image is bent and held forward with the open clawed hand, the other arm is bent in front of the belly with the hand half closed. The two wings now grow from the upper BACK behind the shoulders, behind the arms, same shape, size and colors as before. The chest and shoulders become a little broader so that the arms fit naturally.
In all: two arms, two legs, two wings, one tail. Everything else stays as in the image: head, horns, eyes, two nostrils, fangs, long neck with back plates, silver belly plates, two standing legs, tail with the ice blade, colors.
Same drawing style, colors, thin dark ink outlines and soft matte watercolor shading as in the image. Square picture, fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow.
```

### 1112-portrait

```text
Image 1 is the first design of an ICE DRAGON, image 2 a second try. Draw a NEW portrait of this dragon that lies between the two: as powerful and solid as image 2, but athletic and majestic, NOT fat, no big round belly.
Pose: standing upright and proud on two strong, thick hind legs with big clawed feet, the body slightly turned, facing left.
Head like in image 1: long noble head with a strong snout, two clearly visible nostrils, pale-yellow eyes with small dark pupils, heavy slanted brows, closed mouth with two fangs, exactly two long ice-white horns sweeping backward. NO spikes, NO beard, nothing under the chin.
Neck of medium length, thick and strong, curved. Broad deep chest, a firm waist, silver-white throat and belly with a few broad smooth plates.
EXACTLY TWO dragon forelegs used as arms, growing naturally from the shoulders at the sides of the chest: scaly, strong, tapering reptile limbs of medium length with a clear elbow, each with a big clawed hand with four ice-white claws; the one nearer to the left edge of the image is raised a little forward with the claws open, the other is held bent beside the chest. No human muscles, no biceps.
EXACTLY TWO big bat-like wings, a matching pair, growing from the upper back behind the shoulders, raised high and half open: dark-blue wing bones, three broad pale ice-blue membrane sections each.
One row of a few big smooth ice-blue plates down the back of the neck and the back, one thick strong tail curved to the right that ends in ONE cluster of three blue ice crystals.
Color: deep sapphire-blue scales like in image 1, flat and simple.
In all: two arms, two legs, two wings, one tail. Big head, clear simple shapes.
Same drawing style as both images: thin dark ink outlines, soft matte watercolor shading. Square picture, fully transparent background (PNG with a real alpha channel), the whole figure inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow.
```

### 1117-casta

```text
Image 1 is the finished idle battle sprite of a slim fish-woman warrior. Image 2 is an older drawing of her casting pose: take from it only the angry face with the open mouth and the upright stance on both feet. Draw the warrior of image 1 casting a spell. Pose: standing upright on both feet, both elbows bent, both forearms raised upright in front of the body at the left and right of the chest, fists closed at shoulder height, like a fighter calling up power; both blades stand out to the outer left and the outer right of the forearms and shine. WEAPON RULE: each forearm wears one silver bracer near the wrist exactly as in image 1, and from the OUTER side of that bracer grows ONE curved silver blade with exactly the same sickle shape, size and width as in image 1, its broad root fixed on the bracer and its sharp tip pointing back toward the elbow side and outward. The blades never grow from the shoulders, the back or the hands and do not look like wings. Exactly two blades, both bracers visible.
Keep the same head size, body proportions, face, clothes, details, drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1117-castb

```text
Image 1 is the finished idle battle sprite of a slim fish-woman warrior. Image 2 is an older drawing of her casting pose: take from it only the angry face with the open mouth and the upright stance on both feet. Draw the warrior of image 1 casting a spell. Pose: standing upright on both feet, one arm stretched forward to the left at shoulder height with the open palm toward the enemy, its blade on top of the forearm, the other arm bent with the fist at the hip and its blade pointing back to the right. WEAPON RULE: each forearm wears one silver bracer near the wrist exactly as in image 1, and from the OUTER side of that bracer grows ONE curved silver blade with exactly the same sickle shape, size and width as in image 1, its broad root fixed on the bracer and its sharp tip pointing back toward the elbow side and outward. The blades never grow from the shoulders, the back or the hands and do not look like wings. Exactly two blades, both bracers visible.
Keep the same head size, body proportions, face, clothes, details, drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1117-castc

```text
Image 1 is the finished idle battle sprite of a slim fish-woman warrior. Image 2 is the same warrior attacking: take from it only the angry face with the open mouth. Draw image 1 again as her casting pose. THE WEAPONS MUST STAY EXACTLY AS IN IMAGE 1: on the outer side of each forearm one wide, flat, silver crescent fin blade; it is widest in the middle where it touches the bracer, one sharp point reaches up beside the upper arm and the longer sharp point sweeps down and outward past the wrist. Copy this broad crescent shape, the size, the width, the two-tone gray shading and the way it sits on the bracer from image 1. It is not a thin hook, not a sickle on a stick, and does not start from a narrow root. CHANGE ONLY: the mouth is open and calling, she stands upright on both feet with the legs a little apart, and both forearms are turned so that the open palms point up at hip height at the left and the right, fingers spread, as if lifting water. The arms stay low and spread to the sides nearly as in image 1, so both blades are seen from the same side as in image 1.
Keep the same head size, body proportions, clothes, details, drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1117-castd

```text
Image 1 is the finished idle battle sprite of a slim fish-woman warrior. Image 2 is the same warrior attacking: take from it only the angry face with the open mouth. Draw image 1 again as her casting pose. THE WEAPONS MUST STAY EXACTLY AS IN IMAGE 1: on the outer side of each forearm one wide, flat, silver crescent fin blade; it is widest in the middle where it touches the bracer, one sharp point reaches up beside the upper arm and the longer sharp point sweeps down and outward past the wrist. Copy this broad crescent shape, the size, the width, the two-tone gray shading and the way it sits on the bracer from image 1. It is not a thin hook, not a sickle on a stick, and does not start from a narrow root. CHANGE ONLY: the mouth is open and calling, and both arms are lifted sideways, stretched out to the left and to the right at shoulder height with open hands. Each whole arm is simply rotated up at the shoulder together with its bracer and its blade, so each blade now lies along the upper side of the forearm with the same broad crescent shape.
Keep the same head size, body proportions, clothes, details, drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1118-hita

```text
Image 1 is a finished battle sprite of a crab general, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the eyes. It is being hit, so both eyes are squeezed tightly SHUT: on each cream eye stalk, where the open black eye is now, there is only one bold dark chevron line, > on the left eye and < on the right eye, both the same size and thickness. No black pupils. The slanted silver brow ridges stay.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1119-atka

```text
Image 1 is the finished idle battle sprite of a jellyfish queen floating in the air. Image 2 is an older attack drawing of the same character: take from it only the angry face with the open mouth. Draw the queen of image 1 attacking the enemy at the left WITH HER HAND, not with her tentacles. Pose: the upper body leans forward to the left in a fast gliding lunge, the arm nearer to the enemy is stretched straight forward to the left in a palm strike with the open hand, the other arm is swung back to the right. All FOUR tentacles hang from under the skirt and stream backward to the lower right behind her, side by side, clearly separated, all the same thickness, with curled yellow-green tips; NO tentacle points to the left. Exactly two arms of normal length with small hands.
Keep the same head size, body proportions, face, clothes, details, drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1119-atkb

```text
Image 1 is the finished idle battle sprite of a jellyfish queen floating in the air. Image 2 is an older attack drawing of the same character: take from it only the angry face with the open mouth. Draw the queen of image 1 attacking the enemy at the left WITH HER HAND, not with her tentacles. Pose: the whole body glides forward to the left, slanted, the head in front at the upper left; both arms are stretched forward to the left at chest height, both open palms pushing at the enemy. All FOUR tentacles hang from under the skirt and stream backward to the lower right behind her, side by side, clearly separated, all the same thickness, with curled yellow-green tips; NO tentacle points to the left. Exactly two arms of normal length with small hands.
Keep the same head size, body proportions, face, clothes, details, drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1119-downa

```text
Image 1 is a finished battle sprite of a jellyfish queen lying knocked out on her back, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the face and the tentacles. The face is messy. Draw the same pretty round face as in image 2, only turned with the lying head, the top of the head and the crown pointing to the right, the chin pointing to the left toward the body: two thin eyebrows, two eyes of the same size side by side, each ONE single open dark spiral line winding outward like a snail shell, below them exactly in the middle one tiny small nose, and below the nose, nearer to the chin, one short wavy mouth, all in one straight line of the face. And show all FOUR tentacles, clearly separated, lying side by side on the ground at the left, each with a curled yellow-green tip.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1120-casta

```text
Image 1 is the finished idle battle sprite of a colossal fat catfish. Image 2 is an older drawing of the same catfish casting a spell; its body shape is wrong, use it only as a hint. Draw the catfish of image 1 casting a spell. It is exactly the same animal as in image 1: the same low, long, heavy body lying on its belly, the same gigantic broad flat head as wide as in image 1, the same enormously WIDE mouth with thick pale lips from one side of the head to the other, the same two round nostrils, the same heavy brow ridges, the same back fin and the same raised tail fin at the right. It has EXACTLY TWO big front fins, one at the left and one at the right, and no other fin at the bottom. EXACTLY TWO thin tapering whiskers with one gold ring each, growing from the two corners of the mouth. The body never becomes a round ball. Pose: propped up on both front fins, the front part of the body and the head raised a little higher than in image 1, both whiskers lifted up in the air in wide elegant curves, their gold rings shining bright; the wide mouth half open in a deep rumbling roar, dark-red inside, no teeth; brow ridges slanted down, eyes open.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1120-hita

```text
Image 1 is the finished idle battle sprite of a colossal fat catfish. Image 2 is an older drawing of the same catfish being hit; its body shape is wrong, use it only as a hint. Draw the catfish of image 1 being hit. It is exactly the same animal as in image 1: the same low, long, heavy body lying on its belly, the same gigantic broad flat head as wide as in image 1, the same enormously WIDE mouth with thick pale lips from one side of the head to the other, the same two round nostrils, the same heavy brow ridges, the same back fin and the same raised tail fin at the right. It has EXACTLY TWO big front fins, one at the left and one at the right, and no other fin at the bottom. EXACTLY TWO thin tapering whiskers with one gold ring each, growing from the two corners of the mouth. The body never becomes a round ball. Pose: shoved back to the right, the head tilted up and back a little, both front fins braced stiffly forward to the left on the ground, both whiskers flung up into the air; eyes squeezed shut drawn as > <, the wide mouth one long closed wavy line with thick lips.
Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1122-atka

```text
Image 1 is a finished battle sprite of a kingly saber-toothed giant cat pouncing to the left, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the front leg nearer to the viewer (the lower one). Now it is a loose piece that ends in front of the golden breast band. Draw it as one real, strong, complete front leg: the upper leg comes out from directly under the big golden crystal pauldron on the shoulder, continues without any gap in dark-teal fur forward to the left, in front of the breast band, bends slightly at the elbow, has one golden ring above the paw and ends in the paw with its golden claws stretched toward the enemy. The far front leg behind it also has one golden ring above its paw and comes out from the chest behind the breast band. Both front legs have the same thickness and length.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1122-casta

```text
Image 1 is a finished battle sprite of a kingly saber-toothed giant cat casting a spell, image 2 is the same character in the standing pose. Draw image 1 again and change ONLY this: the legs. The animal now has five legs, one too many. It must have EXACTLY FOUR: ONE front leg, the one at the left, is raised high with the glowing golden claws, growing from the left shoulder; so there is NO standing leg below it: remove the standing leg at the far left with its golden ring and paw completely, and draw the pale silver-gray chest and belly and the empty transparent background there. The animal stands on only three legs: the other front leg in the middle under the golden pauldron, and the two hind legs further back at the right. The raised leg has one golden ring above the paw.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1122-roara

```text
Image 1 is the finished idle battle sprite of a kingly saber-toothed giant cat. Image 2 shows the same animal with its mouth open: take from it only how the open mouth, the tongue and the two fangs are drawn. Draw the animal of image 1 letting out a mighty ROAR as its magic. It stands firmly on ALL FOUR legs, exactly the same four legs, golden rings and paws on the ground as in image 1, no paw raised. The head is lifted and stretched up and forward to the upper left, the throat visible, roaring into the sky; the chest is pushed out. The mouth is torn open as wide as possible, much wider than in image 2, dark-red inside with a pink tongue, both long white saber fangs growing down from the upper jaw at the left and right of the mouth, two small lower fangs. The rose nose stays above the mouth, the golden eyes are open and angry with slanted dark brows. The fur of the cheeks and neck bristles. The three crystals of the diadem, the violet star gem and both crystal pauldrons shine a little brighter. Tail raised with its golden star. No sound waves, no light rays, no extra effects.
Keep the same head size, body proportions, clothes, details, drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1122-roarb

```text
Image 1 is the finished idle battle sprite of a kingly saber-toothed giant cat. Image 2 shows the same animal with its mouth open: take from it only how the open mouth, the tongue and the two fangs are drawn. Draw the animal of image 1 letting out a mighty ROAR as its magic. It stands firmly on ALL FOUR legs, exactly the same four legs, golden rings and paws on the ground as in image 1, no paw raised. The head is pushed forward to the left toward the enemy and a little lower than in image 1, the shoulders are raised, the ears are laid back. The mouth is torn open as wide as possible, much wider than in image 2, dark-red inside with a pink tongue, both long white saber fangs growing down from the upper jaw at the left and right of the mouth, two small lower fangs. The rose nose stays above the mouth, the golden eyes are open and angry with slanted dark brows. The fur of the cheeks and neck bristles. The three crystals of the diadem, the violet star gem and both crystal pauldrons shine a little brighter. Tail raised with its golden star. No sound waves, no light rays, no extra effects.
Keep the same head size, body proportions, clothes, details, drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### 1122-roarc

```text
Image 1 is a battle sprite of a kingly saber-toothed giant cat roaring, image 2 is the same animal in the standing pose. Draw image 1 again and change ONLY the head: the mouth and the fangs are far too big. The mouth is open in a roar but only about HALF as tall as in image 1: the lower jaw sits higher, the chin ends clearly above the golden breast band, and the pale silver-gray chest fur is visible below it. The two saber fangs are exactly as short and as slim as in image 2, not longer and not thicker. The muzzle, the rose nose, the eyes and the round head have the same size and shape as in image 2, the cheek and neck fur is smooth and short as in image 2 with only a few small bristling tufts. The whole fur has exactly the same dark midnight-teal color as in image 2, not grayer and not bluer.
Everything else stays exactly as in image 1: the same pose, the same view, the same face, the same head size and body proportions, the same clothes and details. Keep the same drawing style, colors, soft matte watercolor shading and the same dark outline thickness compared to the body as in image 1. Fully transparent background (PNG with a real alpha channel), the whole figure and all its things inside the picture with an empty margin on all sides, one single figure, no text, no ground, no shadow, no white border.
```

### jobs-r2

```text
1105-att fix/1105-c1.png fix/1105-c0.png
1105-cast fix/1105-c2.png fix/1105-c0.png
1105-hit fix/1105-c3.png fix/1105-c0.png
1105-down fix/1105-c4.png fix/1105-c0.png
1110-att fix/1110-c1.png fix/1110-c0.png
1110-cast fix/1110-c2.png fix/1110-c0.png
1110-hit fix/1110-c3.png fix/1110-c0.png
1110-down fix/1110-c4.png fix/1110-c0.png
1109-cast fix/1109-c2.png fix/1109-c0.png
1112-hit fix/1112-c3.png fix/1112-c0.png
1112-down fix/1112-c4.png fix/1112-c0.png
1107-down fix/1107-c4.png fix/1107-c0.png
1104-down fix/1104-c4.png fix/1104-c0.png
```

### jobs-r2b

```text
1109-att fix/1109-c1.png fix/1109-c0.png
```

### jobs-r2c

```text
1107-downb fix/1107-c4.png fix/1107-down1.png
```

### jobs-r2d

```text
1107-downc fix/1107-mock.png fix/1107-c0.png
```

### jobs-r3

```text
1109-hitb fix/1109-h3.png fix/1109-c0.png
1104-downb fix/1104-d3.png fix/1104-c0.png
1105-attb fix/1105-a3.png fix/1105-c0.png
1105-attc fix/1105-a3.png fix/1105-c0.png
```

### jobs-r4

```text
1109-hitc fix/1109-h4.png fix/1109-a4.png
1109-downc fix/1109-c0.png fix/1109-d4.png
1104-hitc fix/1104-c0.png fix/1084-h4.png
```

### jobs-r4b

```text
1109-hite fix/1109-hitd.png fix/1109-c0.png
```

### jobs-s1

```text
1118-hita fix/1118-c3.png fix/1118-c0.png
1119-downa fix/1119-c4.png fix/1119-c0.png
1120-casta fix/1120-c0.png fix/1120-c2.png
1120-hita fix/1120-c0.png fix/1120-c3.png
```

### jobs-s2

```text
1119-atka fix/1119-c0.png fix/1119-c1.png
1119-atkb fix/1119-c0.png fix/1119-c1.png
1122-atka fix/1122-c1.png fix/1122-c0.png
1122-casta fix/1122-c2.png fix/1122-c0.png
1117-casta fix/1117-c0.png fix/1117-c2.png
1117-castb fix/1117-c0.png fix/1117-c2.png
```

### jobs-s3

```text
1122-roara fix/1122-c0.png fix/1122-c1.png
1122-roarb fix/1122-c0.png fix/1122-c1.png
1117-castc fix/1117-c0.png fix/1117-c1.png
1117-castd fix/1117-c0.png fix/1117-c1.png
```

### jobs-s4

```text
1122-roarc fix/1122-roarb1.png fix/1122-c0.png
```
