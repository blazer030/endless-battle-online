# 蠻荒邊境 40 隻新怪物：立繪與戰鬥圖（Codex，2026-12-25 起）

清單、屬性、定位與技能在變更 `wild-frontier-monsters` 的 `design.md`。畫風、規格沿用前兩個大區，見 [MonsterCentral.md](MonsterCentral.md)、[MonsterRest.md](MonsterRest.md) 與 [MonsterMagic.md](MonsterMagic.md)。分四批：迷霧森林、無淵洞窟、冷峰寒地、星落河谷；每批先給使用者看立繪，認可才產五格。使用者的方向：「到這個地區後感覺可以讓出現的生物是比較高等的感覺」。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物」頁，一個地點一塊板子（`AssetsJMonster9` 起；產生器 `.design-work/work/assetlib/monster/build.py mist`）。
- 狀態：迷霧森林、無淵洞窟各 10 隻 2026-12-25 定案（使用者：「可以，定案」）。冷峰寒地、星落河谷還沒做完。
- 造型是 Claude 照名字、屬性、定位想的。

## 做法

工作檔在 `.design-work/work/monsters-wild/`。

1. 造型寫在 `specs.py`、五格動作寫在 `poses_<地點>.py`，`make.py` 套進中央大陸的範本，產生 `prompts/`。下面的動作文字是照定案的樣子更新過的。
2. `portraits.sh <編號…>` 產立繪，`sheets.sh <編號…>` 產五格；四條線並行，已有的檔案不會覆蓋。
3. 換格與統一大小、線條：`swap1.py`（迷霧森林）、`swap2.py`（無淵洞窟）；後製：`post.py`；暈眼還是圈圈的才跑 `eyes.py`（迷霧森林只有 1092，1088 用 `eyes88.py`；無淵洞窟是 1094、1096、1100）。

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

學到的：

- 人型倒下一律躺著：背貼地、臉朝上、頭在右。只附直立的待機，會畫成頭小身長；把待機轉 90 度當比例底稿才對。
- 武器在哪隻手，改原圖時 Codex 會照原圖留著；要換手就拿拿對手的那張（立繪）當構圖。
- 有翅膀的，五格都要寫明翅膀在身體後面、從哪裡長出來、幾片。
- 只改臉的小地方：請 Codex 重畫整張，再用程式對齊、只取那一塊貼回，其他不變。
- 線條要加粗時，在原始大圖上加粗再縮小；縮小後才加粗，深色的地方會出現顆粒。
- 跨格對齊大小，用每格都有、形狀固定的零件當尺（王冠、胸口的爐口），比用整隻的高寬準。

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
