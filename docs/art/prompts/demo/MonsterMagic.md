# 魔法王國 40 隻新怪物：立繪與戰鬥圖（Codex，2026-12-24 起）

清單、屬性、定位與技能在變更 `magic-kingdom-monsters` 的 `design.md`。畫風、規格沿用中央大陸，見 [MonsterCentral.md](MonsterCentral.md) 與 [MonsterRest.md](MonsterRest.md)。分四批：試鍊洞窟、幻獸森林、天空之城、最果之島；每批先給使用者看立繪，認可才產五格。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物」頁，一個地點一塊板子（`AssetsJMonster5` 起；產生器 `.design-work/work/assetlib/monster/build.py cave`）。
- 狀態：試鍊洞窟（含燈影蝙蝠翅膀統一成兩片）、幻獸森林、天空之城各 10 隻，2026-12-24 使用者定案。最果之島立繪進行中。都還沒匯入 R2，也沒動內容清單。
- 造型是 Claude 照名字、屬性、定位想的。

## 做法

工作檔在 `.design-work/work/monsters-magic/`。

1. 造型寫在 `specs.py`、五格動作寫在 `poses_<地點>.py`，`make.py` 套進中央大陸的範本，產生 `prompts/`。
2. `portraits.sh <編號…>` 產立繪，`sheets.sh <編號…>` 產五格；四條線並行，已有的檔案不會覆蓋。
3. `post.py` 後製 → `eyes.py` 把暈眼畫成螺旋（1045 不跑）。
4. 只換一格：`merge.py <編號> <第幾格> <新圖>`，其他格的像素不變；線條太細用 `thick.py` 補到跟同一隻一樣粗。

## 修過的地方

| 編號 | 問題 | 怎麼修 |
|---|---|---|
| monster-1044 燈影蝙蝠 | 使用者：倒下的鼻子不見；重畫後「變形的有點多」（耳朵）；翅膀「小怪一點點」「右邊翅膀的位置長出來的地方不對，而且也是都還撐開著」；拼貼底稿的版本「不行，用重繪的」 | 不附倒下底稿、整格重畫四張（`1044-new-a`、`1044-new-b`），使用者選 b 的第一張；翅膀骨架使用者畫紅線，把紅線畫在底圖上請 Codex 照著換成骨頭（`1044-red`），採用 |
| monster-1044 燈影蝙蝠 | 使用者：立繪的翅膀分成 3 片，只有施法做到這樣，不如都改成 2 片 | 立繪與施法格改成一根指骨、兩片（`1044-portrait-2panel`、`1044-cast-2panel`）；施法只取翅膀，臉和身體用原圖 |
| monster-1045 提燈侏儒 | 使用者：倒下的鼻子不見了 | 待機的頭貼到坐倒的身體當底稿，Codex 只收邊、換暈眼（`1045-down-g`）；線條太粗，請 Codex 整排重畫細一點（`1045-line`）再用程式補到一樣粗；不跑 `eyes.py`（會擦到眉毛） |
| monster-1048 礦坑蜥蜴 | 使用者：撲擊尾巴的鎬變形；只改文字重畫「沒有改變」 | 把待機的鎬轉 45 度貼到往前甩的尾巴上當底稿（`1048-g2`） |
| monster-1050 地道腐屍 | 使用者：施法的動作想換一個 | 一次出四個姿勢（`1050-cast4`），選兩手前伸的夢遊姿勢；線條補粗 |
| monster-1052 試鍊石牛 | 使用者：倒下的鼻孔不見、鼻環跑到嘴巴、腳怪；只改文字重畫「整個頭都不一樣了」 | 身體碎成石塊（`1052-crumble`），再把待機的整顆頭貼上去當底稿（`1052-g2`） |
| monster-1054 迷途幼獸 | 使用者：受擊和倒下的鼻子不見了 | 用程式把待機的鼻子貼到這兩格 |
| monster-1060 草原白虎 | 使用者：「撲擊好像感覺變小隻」 | 頭一樣大，是身體太薄、腿太小；請 Codex 重畫撲擊，身體跟待機一樣厚（`1060-attack`） |
| monster-1060 草原白虎 | 使用者：「爪子有點變型」→「手是反過來的，從這邊應該要看的到腳掌」→「伸出來的那隻手感覺比另外一隻手細很多」，貼補處「線不是直的，也有一些黑色的污點」 | 前掌先照待機重畫（`1060-paws`），再改成露出肉球（`1060-palm`），最後整格重畫、前腿加粗（`1060-arm`，第 1 張），不貼補、不用 `thick.py`；整格換用 `setcell.py` |
| monster-1065 城門衛士 | 使用者：「門衛立繪的槌子就變形了沒注意到，所以待機的也是變形的，然後撲擊的手的位子有點怪」 | 先重畫立繪的鎚（`1065-portrait-mace`），再拿新立繪當參考重畫待機（`1065-idle`）與撲擊（`1065-attack`，盾、鎚各固定一手） |
| monster-1067 巡城武者 | 使用者：「施法和倒下的鼻子不見了」 | 整格重畫，只加鼻子（`1067-cast-nose`、`1067-down-nose`），附待機格當參考 |
| monster-1068 鐘樓石像 | 使用者：「受擊的時候，左手的位子跑太遠了」；倒下少鼻子，使用者同意補 | 受擊重畫，兩手各在自己那一側（`1068-hit`）；倒下重畫加鼻子（`1068-down-nose`） |
| monster-1068 鐘樓石像 | 使用者：「鐘樓石像是鏤空的」；整格重畫、縮小鐘之後使用者說「不要改鐘的大小，原本的比較剛好，就是一些黑色的區塊稍微有鏤空就好」 | 不重畫，用 `carve.py` 把原圖鐘後面的黑色區塊挖成透明、留描邊；白邊版用 `hollow.py rim` 讓拱門不被填白 |
| monster-1073 六翼使者 | 受擊、倒下只看得到四片翅膀，使用者同意換 | 兩格重畫成六片都看得到（`1073-hit-wings`、`1073-down-wings`） |

學到的：

- 只用文字說「頭跟第 1 格一樣」，Codex 還是會重想一個頭。要保住頭、武器的形狀，把待機格的那一塊貼到底稿上，提示詞寫「這部分已經對了，照描」。
- 姿勢本身不對（翅膀怎麼收、從哪裡長）時，拼貼壓扁的零件會很怪，要整格重畫，一次出幾張給使用者挑。
- 骨架方向說不清楚時，請使用者在圖上畫線最快：線直接畫進底圖，提示詞說明每條線是哪根骨頭、從哪一點出發。
- 翅膀的片數、骨頭數要寫進立繪造型，立繪定案時就跟五格對一次。
- 四腳獸撲擊抬起的前掌，朝畫面這一側是掌心，要看得到肉球；兩隻前腿一樣粗。這兩點直接寫進撲擊的提示詞。
- 同一格修第二次以上，就請 Codex 整格重畫一張乾淨的，不要再貼補；貼補加上程式補粗線條，會留下黑點和不平的線。
- 撲擊看起來變小，先量身體厚度和腿，不是頭。
- 立繪的武器先檢查握柄是不是一條直線，立繪歪了五格會跟著歪。
- 立繪有鏤空的地方，五格的提示詞要寫明那裡是全透明；白邊程式會把封閉的洞填白，要另外留空。
- 使用者要的是小修時，先用程式只改那一塊，不要整格重畫順便改別的。

## 待機高與離地高度（輸出像素，戰士 280；舞台上乘 0.5）

| 編號 | 怪物 | 待機高 | hover |
|---|---|---|---|
| monster-1044 | 燈影蝙蝠 | 165 | 80 |
| monster-1045 | 提燈侏儒 | 205 |  |
| monster-1046 | 書頁怪 | 185 | 40 |
| monster-1047 | 晶礦石人 | 250 |  |
| monster-1048 | 礦坑蜥蜴 | 150 |  |
| monster-1049 | 擬態寶箱 | 195 |  |
| monster-1050 | 地道腐屍 | 265 |  |
| monster-1051 | 空洞魔女 | 265 |  |
| monster-1052 | 試鍊石牛 | 245 |  |
| monster-1053 | 喚獸師 | 290 |  |
| monster-1054 | 迷途幼獸 | 150 |  |
| monster-1055 | 長腿走鳥 | 265 |  |
| monster-1056 | 苔背土獸 | 195 |  |
| monster-1057 | 焰鬃獸 | 235 |  |
| monster-1058 | 霜角鹿 | 275 |  |
| monster-1059 | 雷羽鳥 | 190 | 80 |
| monster-1060 | 草原白虎 | 225 |  |
| monster-1061 | 花冠精靈 | 225 | 40 |
| monster-1062 | 食夢獸 | 200 |  |
| monster-1063 | 月光獨角獸 | 310 |  |
| monster-1064 | 雲端哨鳥 | 180 | 80 |
| monster-1065 | 城門衛士 | 275 |  |
| monster-1066 | 浮雲精 | 190 | 50 |
| monster-1067 | 巡城武者 | 275 |  |
| monster-1068 | 鐘樓石像 | 290 |  |
| monster-1069 | 見習天使 | 215 | 30 |
| monster-1070 | 持槍天使 | 290 |  |
| monster-1071 | 聖堂怨靈 | 265 | 40 |
| monster-1072 | 殿堂審判者 | 305 |  |
| monster-1073 | 六翼使者 | 335 | 30 |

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

## 試鍊洞窟（`AssetsJMonster5`）

### 燈影蝙蝠（monster-1044）

```text
name: LANTERN-SHADOW BAT
design: a slim, quick little cave bat flying in the air. It has a small round head with a short pointed snout and two tall narrow pointed ears, a slender charcoal-gray body, clearly smaller than the head-and-ears, and two LONG narrow wings, one on each side, each nearly twice as long as the body. The wing membranes look like the paper of an old lantern: warm amber-yellow paper with a few thin dark ribs, darker orange at the lower edge. A small red paper-lantern tassel hangs at the end of its short thin tail. Two tiny feet. A soft cream ruff of fur around the neck. Mischievous sly smile with one tiny fang. Fast and light, the opposite of a plump round bat.
short: a slim charcoal-gray cave bat with tall narrow pointed ears, a pointed snout, a cream fur ruff, two long narrow wings with amber lantern-paper membranes and dark ribs, two tiny feet and a short thin tail with a small red paper lantern tassel at its end
hands: WING RULE, for every cell: exactly TWO wings of the same size and length, attached at the shoulders behind the ruff, each with the same three amber panels. One tail with ONE red lantern tassel in every cell. It flies: in cells 1 to 4 the body hovers at about the same height.
(1) idle: hovering, both wings spread half open, tail and lantern hanging down behind; a sly closed-mouth smile with one tiny fang;
(2) attack: diving at the hero on the left, head first, the whole body stretched out in a slanting line, both wings swept back behind it, tail and lantern trailing behind to the right; mouth wide open to bite, two small fangs, eyebrows slanted down;
(3) cast: hovering upright with the chest pushed out, both wings raised high and spread wide open like a glowing paper lantern, mouth open as if shrieking, eyebrows slanted down;
(4) hit: knocked backward to the right, body tilted back, both wings flung forward to the left, ears blown forward, lantern swinging; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground, head toward the left with the chin on the ground, right side up, ears drooping, both wings spread limply on the ground on either side, tail and lantern lying behind it on the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 提燈侏儒（monster-1045）

```text
name: LANTERN GNOME
design: a tiny stocky cave gnome with a big head, no beard: a large round potato nose, bushy gray eyebrows, big round ears and a grumpy pout. A tall, soft, drooping pointed felt cap in faded teal with a patch, a thick mustard-yellow scarf, a dark brown padded coat down to the knees with one big button, fingerless mittens and heavy round boots. With the hand nearer to the left edge of the image he holds up a big old iron-and-glass lantern, almost as big as his head, by its ring; a small warm flame burns inside. The other hand is a fist at his hip. Colors: teal, mustard, dark brown, warm lantern light.
short: a tiny stocky beardless gnome with a large potato nose, bushy gray eyebrows, big ears, a drooping teal felt cap with one brown patch, a mustard scarf, a dark brown coat with one big button, brown fingerless mittens, brown boots and a big iron lantern with a flame inside
hands: LANTERN RULE, for every cell: exactly ONE lantern, the same size in every cell. In cells 1 to 4 he holds it by its ring in the hand on the LEFT side of the picture (the hand nearer to the hero); the other hand is always empty. The potato nose is drawn in every cell.
(1) idle: standing, lantern held up at chest height in front of him, the other fist at his hip; grumpy closed mouth;
(2) attack: a big step to the left, swinging the lantern forward at the hero with a straight arm, the lantern flying out in front of him to the left, the other arm swung back; eyebrows slanted down, mouth open;
(3) cast: standing upright on both feet, holding the lantern high above his head with a straight arm, the flame inside burning taller, the other hand shielding his eyes; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, leaning backward on one heel, the lantern swinging at arm's length, cap flying up at the tip; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: sitting collapsed on the ground on his bottom with his legs stretched out to the left, shoulders slumped, cap slipped down to his eyebrows, arms limp, the lantern lying on its side on the ground next to him on the left with a tiny flame; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 書頁怪（monster-1046）

```text
name: OLD BOOK CREATURE
design: a living old magic book hovering in the air: ONE thick closed book standing upright, seen from the front cover in a three-quarter view, with the edges of many yellowed pages visible on one side. The cover is worn deep-green leather with four simple brass corners. Its simple face is directly on the front cover: two small dark eyes, slanted eyebrows and a small crooked mouth. A few pages stick out untidily from between the covers, and two loose curled pages, one on each side, flap like little wings. A long dark-red ribbon bookmark hangs from the bottom like a tail. There is no text, no letters and no symbol on the cover or pages. No arms, no legs.
short: a living thick old book with a deep-green leather cover, four brass corners, a simple face on the front cover, yellowed page edges on the right side, two loose curled pages like little wings, one on each side, a few loose sheets on top and a dark-red ribbon bookmark hanging down like a tail
hands: BOOK RULE, for every cell: ONE book with four brass corners on the front cover, TWO page wings (one on each side) and ONE red ribbon. The face is always on the front cover. No text and no letters anywhere. No arms, no legs. It floats in cells 1 to 4.
(1) idle: hovering upright, page wings spread to both sides, ribbon curling down; eyebrows slanted down, small crooked mouth;
(2) attack: lunging at the hero on the left, the whole book tilted forward to the left with its top edge leading to ram with the brass corner, both page wings swept back, ribbon streaming behind to the right; eyebrows slanted down, mouth open;
(3) cast: hovering upright, the front cover opened a little like a door toward the left so that a thick fan of yellowed pages bursts out and flutters on the right side, both page wings raised high, the face on the cover still fully visible, mouth open as if chanting, eyebrows slanted down;
(4) hit: knocked back to the right, the book tilted backward, a few pages sticking out crookedly, page wings flung forward to the left; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: the closed book lying on the ground, leaning back at a low angle with its back on the ground and its front cover with the face turned up toward the viewer, the face right side up, page wings limp on the ground on both sides, ribbon lying on the ground on the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 晶礦石人（monster-1047）

```text
name: CRYSTAL-ORE ROCK MAN
design: a heavy rock creature whose head and body are ONE single big round boulder, like a giant egg, warm brown-gray ore rock with only a few large flat facets. Its simple grumpy face sits in the upper half of the boulder: two small dark eyes under a heavy stone brow and a short straight mouth. A crown-like cluster of five short thick amber-yellow crystals grows on top like a tuft of hair, and two smaller amber crystals stick out of its shoulder at the back. Two thick short stone arms with big round three-fingered fists, and two very short stumpy stone feet. Sturdy, slow and stubborn. No gorilla shape, no blue, no ice.
short: a heavy egg-shaped brown-gray boulder that is head and body in one, with a grumpy face under a heavy stone brow, a crown of FIVE amber crystals on top, two small amber crystals on its back shoulder, two thick short stone arms with round fists and two stumpy stone feet
hands: ROCK RULE, for every cell except cell 5: one single egg-shaped boulder of the same size, exactly FIVE amber crystals on top and TWO small ones on the back shoulder at the right, two short thick arms of the same length, two stumpy feet.
(1) idle: standing squarely, both fists hanging at its sides; eyebrows slanted down, short straight mouth;
(2) attack: leaning forward to the left and punching straight at the hero with the fist on the left side of the picture, the other fist pulled back, one foot stepping forward; eyebrows slanted down, mouth open;
(3) cast: standing firmly with both feet wide, both fists pressed together on the ground in front of it, the crown of amber crystals on top grown twice as tall; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, the whole boulder tilted backward on one foot, both arms flung forward to the left; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: crumbled — a low heap of brown-gray rock pieces on the ground; the biggest piece in the middle is the upper half of the boulder with the face, sitting upright, the five amber crystals still on top; the two fists and the two feet lie as separate loose rocks to the left and the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 礦坑蜥蜴（monster-1048）

```text
name: MINE PIT LIZARD
design: a long, low, lean lizard crawling on FOUR short bent legs with round toes, its belly close to the ground, its body stretched out horizontally. A flat wedge-shaped head with a wide mouth, small dark eyes and a stubby snout. Its skin is dusty ochre-yellow with broad dark coal-gray bands across the back, a pale cream belly, and a few smudges of coal dust. A row of small blunt gray stone bumps runs along its spine. Its thick tail curves up behind it, and the tip of the tail is a gray stone in the shape of a pickaxe head with two points. Sneaky and aggressive, a greedy little grin with two tiny teeth. No fire.
short: a long low lizard with dusty ochre-yellow skin, broad dark coal-gray bands, a cream belly, a flat wedge-shaped head with a wide grin and two tiny teeth, small gray stone bumps along its spine and a thick tail whose tip is a gray stone pickaxe head with two points
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. TAIL RULE, for every cell: one thick banded tail starting at the rear end on the right, always the same length and thickness, with ONE stone pickaxe head at its tip.
(1) idle: crouching low on four legs, tail curved up behind it; a greedy grin with two tiny teeth, eyebrows slanted down;
(2) attack: standing on four legs, the front of the body pressed low, the tail whipped up and over its back in a big arc so that the pickaxe head strikes down in front of its head on the left; eyebrows slanted down, mouth open;
(3) cast: standing on four legs with straight front legs, chest up, head raised, the throat puffed up like a big round cream-colored balloon, the pickaxe tail raised straight up behind it; eyebrows slanted down, mouth open;
(4) hit: pushed back to the right, the front half of the body thrown up with both front legs off the ground, the hind legs still on the ground, the tail curled down behind; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: exhausted, lying flat on its belly on the ground facing left, right side up, chin on the ground, all four legs spread out limply to the sides, the tail lying flat on the ground behind it to the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 擬態寶箱（monster-1049）

```text
name: MIMIC TREASURE CHEST
design: a living treasure chest: a squat, wide wooden chest with a rounded lid, dark reddish-brown planks, thick dull iron bands and brass corner fittings. The lid is open by about a third, and the opening is its huge mouth: a row of big simple blunt ivory teeth along the edge of the lid and along the edge of the box, dark inside, with one thick dusty-pink tongue lolling out over the front to the left. Two small dark eyes with slanted eyebrows sit on the front of the lid, on the wood, on either side of a brass keyhole plate that looks like a nose. A few gold coins and one pearl string peek out of the mouth. Four short stubby clawed wooden feet at the corners. Greedy and smug.
short: a living treasure chest of reddish-brown planks with dull iron bands and brass corners, two small dark eyes and a brass keyhole plate like a nose on the front of the lid, big blunt ivory teeth along both edges of its mouth, a thick dusty-pink tongue, gold coins and one pearl string inside, four short brown clawed feet
hands: CHEST RULE, for every cell: the chest keeps the same size and box shape; only the lid opens and closes. The eyes and the brass keyhole nose are always on the front of the lid. ONE tongue, FOUR short feet. The teeth are attached to the edges of the lid and the box. Coins stay inside the mouth.
(1) idle: standing on its four feet, lid open by about a third, tongue lolling out to the left; eyebrows slanted down, smug;
(2) attack: leaping forward to the left, tilted forward, the lid thrown wide open to bite the hero, all teeth showing, tongue streaming back, front feet off the ground; eyebrows slanted down;
(3) cast: crouching low and pressed to the ground on bent feet, the lid clamped tightly shut with the teeth interlocked, bulging a little with held-back power, no tongue visible, eyebrows slanted down very hard, glaring;
(4) hit: knocked back to the right, tilted backward onto its rear feet, front feet in the air, the lid rattling half open, tongue flung out; eyes squeezed shut drawn as > <;
(5) down: collapsed flat on the ground, all four feet splayed out limply to the sides, the lid hanging open, the tongue lying long and limp on the ground to the left; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings);
```

### 地道腐屍（monster-1050）

```text
name: TUNNEL ZOMBIE
design: a slow, sleepy, harmless-looking cartoon zombie of an old tunnel digger: pale gray-green skin, a big head with a droopy long face, heavy half-closed eyelids over two small dark eyes, a drooping open mouth with one tooth, a small flat nose, thin messy dark hair with three little purple cave mushrooms growing on it. Hunched shoulders and two long heavy arms hanging forward with limp hands. He wears a ragged, patched, dusty-violet work shirt, brown dungarees with one broken strap, a dirty bandage around one forearm and one around his head, one torn boot and one bare foot. Clean and cute: no blood, no wounds, no bones showing.
short: a slow sleepy cartoon zombie with pale gray-green skin, a long droopy face, messy dark hair with THREE purple mushrooms, a dirty bandage around the forehead with a knot at the back, a ragged violet work shirt with one patch, brown dungarees with one patch, a bandage on the forearm at the right side of the picture, one brown boot and one bare foot
hands: BODY RULE, for every cell: exactly THREE purple mushrooms on the head, the arms keep the same length, the boot is always on the foot at the LEFT side of the picture and the bare foot at the RIGHT, one bandaged forearm only (the arm at the right side of the picture). Clean and cute: no blood, no wounds. The eyes are solid black dots half covered by heavy eyelids.
(1) idle: standing hunched, both arms hanging limply; drooping mouth with one tooth, sleepy;
(2) attack: staggering forward to the left, body leaning forward, both arms stretched out straight toward the hero with limp hands to grab; mouth wide open with one tooth, eyebrows slanted down;
(3) cast: standing with bent knees, head thrown forward, cheeks puffed up and mouth pursed as if blowing out a bad breath toward the hero on the left, both hands pressed on his belly, eyebrows slanted down;
(4) hit: knocked back to the right, bending backward, both arms flung forward to the left, one foot off the ground; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on his belly on the ground, head toward the left and resting on one cheek with the face toward the viewer, both arms stretched out limply in front, legs to the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 空洞魔女（monster-1051）

```text
name: CAVERN WITCH
design: a young cave witch with a big head and small body: a very large, wide-brimmed, floppy pointed hat in charcoal black with an ember-red lining and a dull gold buckle, the tip bent backward to the right; short fluffy orange-red curly hair, a small face with small dark eyes, slanted eyebrows and a proud smirk. She wears a modest high-necked, long-sleeved, ankle-length charcoal robe with a ragged hem and ember-red trim, a wide leather belt with two little potion bottles, and pointed boots. In the hand nearer to the left edge of the image she holds a short crooked black wooden wand whose tip is a glowing orange coal. The other hand rests on her hip. Medieval fantasy clothing.
short: a young cave witch with short fluffy orange-red curly hair, a very large floppy charcoal pointed hat with an ember-red lining and a gold buckle, its tip bent to the right, a modest charcoal ankle-length robe with a ragged ember-red trim, a brown belt with two little potion bottles, brown pointed boots and a short crooked black wand with a glowing orange coal at its tip
hands: WAND RULE, for every cell: exactly ONE wand, the same length in every cell; in cells 1 to 4 it is in the hand on the LEFT side of the picture (the hand nearer to the hero), the other hand is always empty. The hat stays on her head in every cell and never covers her eyes. Two potion bottles on the belt.
(1) idle: standing, wand held up in front of her, the other hand on her hip; eyebrows slanted down, a proud smirk;
(2) attack: a big step to the left, striking downward at the hero with the wand held out at arm's length, the other arm swung back; eyebrows slanted down, mouth open;
(3) cast: standing upright on both feet, the wand pointed straight forward at the hero on the left with a straight arm, the other hand raised open beside her hat, robe hem fluttering, the coal at the tip of the wand glowing brighter but no fireball and no effect; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, leaning backward on one heel, arms flung up, hat tilting; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: sitting collapsed on the ground with her legs folded to the side under the long robe, upper body slumped forward, both hands on the ground, hat drooping, the wand lying on the ground in front of her on the left; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 試鍊石牛（monster-1052）

```text
name: STONE BULL OF THE TRIAL
design: a massive bull carved out of warm reddish-tan sandstone, standing on FOUR short thick legs with big square stone hooves, all four legs visible and separate. A huge heavy shoulder hump, a broad low head pointing to the left with two thick curved darker stone horns, small dark angry eyes, a wide flat muzzle with a bronze nose ring. The body is made of a few large rounded stone blocks with simple seams between them; one simple carved spiral ornament filled with faded turquoise paint is on its shoulder and one carved band runs around each foreleg. A short stone tail with a square tuft. Some worn chipped edges, a little moss on the back. Powerful, stubborn, ready to charge. No pedestal, not a lion.
short: a massive bull carved from reddish-tan sandstone blocks with a huge shoulder hump, two thick curved darker stone horns, a wide muzzle with a bronze nose ring, a turquoise spiral carved on its shoulder, a carved band around each foreleg, moss on its back, square stone hooves and a short stone tail with a square tuft
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. BULL RULE, for every cell: two horns, one bronze nose ring, ONE turquoise spiral on the shoulder, one short tail at the right.
(1) idle: standing solidly on four legs, head low, facing left; eyebrows slanted down, closed mouth;
(2) attack: charging at the hero on the left, head lowered so that both horns point straight forward to the left, body stretched, front legs reaching forward, hind legs pushing off behind; eyebrows slanted down, mouth open;
(3) cast: standing on four legs, chest up, head raised high and bellowing to the left with a wide open mouth, tail straight up, one front hoof stamping the ground; eyebrows slanted down;
(4) hit: pushed back to the right, sinking back on its bent hind legs, head thrown up and back, front legs braced straight; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: crumbled — the bull has fallen apart into a low heap of reddish-tan sandstone blocks on the ground; the head with both horns and the nose ring lies upright in front on the left, the block with the turquoise spiral behind it, the four hooves and the tail lie loose around the heap; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 喚獸師（monster-1053）

```text
name: BEAST SUMMONER
design: a rare and dignified old woman shaman who calls beasts, richer and more precious than an ordinary enemy: a big head with a kind but stern wrinkled face, small dark eyes, two very long silver-white braids tied with gold rings. She wears a tall headdress made of a carved wooden beast mask with two branching ivory antlers, resting ABOVE her forehead so that her own face is fully visible. A thick cream-and-gray fur mantle over her shoulders, a long deep-indigo robe with wide sleeves, gold embroidered hem and a row of simple gold paw-print ornaments, and a sash with small bells. With both hands she holds a big curved ivory horn with gold bands in front of her chest, its wide opening pointing to the left. No staff, no hood, no fire.
short: a dignified old woman shaman with a wrinkled face, two very long silver-white braids tied with gold rings, a carved brown wooden beast-mask headdress with two ivory antlers above her forehead, a cream-and-gray fur mantle, a long deep-indigo robe with a gold hem of simple paw prints, a dark-red sash with small gold bells and a big curved ivory horn with gold bands
hands: SUMMONER RULE, for every cell: her own face is fully visible under the headdress, two antlers of the same size, two braids, ONE big ivory horn whose wide opening points to the LEFT. Keep the ornaments few and simple.
(1) idle: standing calmly, holding the horn with both hands in front of her chest; a stern closed mouth, eyebrows slanted down;
(2) attack: a step to the left, swinging the big horn forward at the hero like a club with both hands, the wide opening leading, braids flying behind; eyebrows slanted down, mouth open;
(3) cast: standing upright on both feet, the narrow end of the horn at her lips, cheeks puffed, blowing it, the wide opening raised toward the upper left, both hands on the horn, eyebrows slanted down;
(4) hit: knocked back to the right, leaning backward, clutching the horn with one hand, the other arm flung up, braids flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: sunk to her knees on the ground, upper body slumped forward, head bowed but the face still visible, headdress still on her head, both hands on the ground, the horn lying on the ground in front of her on the left; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

## 幻獸森林（`AssetsJMonster6`）

### 迷途幼獸（monster-1054）

```text
name: LOST CUB
design: a small lost forest cub, a young fantasy beast no taller than a knee, standing on FOUR short chubby legs with big soft paws, all four visible. A very big round head and a small body, fluffy warm-beige fur with a cream belly and cream muzzle, two large rounded ears that hang down sideways, one with a brown tip, two tiny stubby horn buds on the forehead, and a short puffy tail like a pom-pom. Small dark eyes and a small dark-brown nose. It looks a little lost but tries to be brave: slanted eyebrows, puffed cheeks. A single green leaf is stuck in the fur on its head. Simple, soft and round. Not a dog, not a bear.
short: a small fluffy beige beast cub with a very big round head, a cream muzzle, a small brown nose, two long hanging ears (the one on the right has a brown tip), two tiny cream horn buds, one green leaf on its head, four short chubby legs and a round pom-pom tail
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. HEAD RULE: the head keeps the same shape, the same size and the same nose or snout as in cell 1 in every cell, also when lying down. CUB RULE, for every cell: two horn buds, one green leaf lying on the hair, one pom-pom tail at the right.
(1) idle: standing on four short legs, facing left, brave pout, eyebrows slanted down;
(2) attack: a clumsy head-butt: leaping to the left with the head lowered and the two horn buds pointing at the hero, front legs stretched forward, hind legs off the ground behind, ears flying back; eyebrows slanted down, mouth open;
(3) cast: standing firmly on four legs, chest out, head raised, howling with a wide round open mouth, both ears lifted out sideways, fur fluffed up; eyebrows slanted down;
(4) hit: pushed back to the right, sitting back on its bottom, front legs braced stiffly in front, ears thrown up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground facing left, right side up, all four legs folded or spread limply on the ground, head on the ground at the left with the chin down, upright and not tilted, the nose clearly visible, ears lying flat on the ground on both sides; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 長腿走鳥（monster-1055）

```text
name: LONG-LEGGED RUNNING BIRD
design: a tall running bird that cannot fly, standing on TWO very long, thin, orange-yellow legs with big three-toed feet, both legs visible and separate. On top of the legs a small, egg-shaped, fluffy body in teal-green feathers with a cream belly, two tiny useless wings, and a tail of three long narrow feathers pointing to the right. A slim, slightly curved neck, a small round head with a short, thick, slightly hooked orange beak pointing to the left, a crest of three thin feathers blown backward, small dark eyes and slanted eyebrows. It leans forward as if about to sprint. The legs are longer than the body: the tall thin outline is its main feature.
short: a tall teal-green running bird with two very long orange-yellow legs with big three-toed feet, a small egg-shaped fluffy body with a cream belly, two tiny cream wings, a curved neck, a round head with a hooked orange beak, a crest of three thin feathers and a tail of three long narrow feathers
hands: BIRD RULE, for every cell: exactly TWO long legs, both attached under the belly, the same length and thickness as in cell 1; three crest feathers; three tail feathers at the right; two tiny wings that never become arms. The beak keeps the same shape.
(1) idle: standing on both long legs, slightly bent, leaning forward to the left; smug look, eyebrows slanted down, beak closed;
(2) attack: a flying kick at the hero on the left: the body leans back a little, one long leg stretched straight out to the left at belly height with the claws spread, the other leg on the ground bent; tiny wings spread; eyebrows slanted down, beak open;
(3) cast: standing tall on both straight legs, neck stretched up, chest puffed out, both tiny wings and all three tail feathers spread wide like a fan, crest feathers standing up; eyebrows slanted down, beak wide open and screeching;
(4) hit: knocked back to the right, leaning backward on one leg, the other leg lifted, neck bent back, a few crest feathers blown forward; eyes squeezed shut drawn as > <, beak open crookedly;
(5) down: collapsed on the ground: the round body sits on its belly on the ground, both long legs folded and splayed out flat on the ground in front to the left and behind to the right, the neck lying along the ground to the left with the head resting on the ground, right side up; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), beak slightly open;
```

### 苔背土獸（monster-1056）

```text
name: MOSS-BACKED EARTH BEAST
design: a slow, heavy, low earth beast shaped like a wide dome: its whole back is ONE big rounded hill of brown earth covered with thick green moss, three little ferns and one small group of white daisies growing on it. The hill hangs down over the body like a shell with a ragged mossy edge. Under it FOUR short, thick, brown legs with blunt gray claws. A broad, flat, wrinkled brown head with a wide blunt snout pokes out at the left, close to the ground, two short blunt tusks point upward from the lower jaw, small dark eyes under heavy brows, two clearly visible nostrils. A short stubby tail. Sleepy, stubborn, very sturdy. No turtle shell pattern, no stone blocks.
short: a low, heavy brown earth beast whose whole back is one big dome covered with green moss, three small ferns and one bunch of three white daisies, with a broad flat wrinkled head, a wide blunt snout with two nostrils, two short tusks pointing up, four short thick legs with gray claws and a stubby tail
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. HEAD RULE: the head keeps the same shape, the same size and the same nose or snout as in cell 1 in every cell, also when lying down. MOSS RULE, for every cell: one moss dome with a ragged edge, three ferns, three daisies in one bunch; two tusks; two nostrils. It is always heavy and low.
(1) idle: standing on four thick legs, head low, facing left; sleepy stubborn look, mouth closed;
(2) attack: ramming the hero on the left: body pushed forward, head lowered and thrust forward with both tusks to the left, front legs stepping forward, hind legs pushing; eyebrows slanted down, mouth open;
(3) cast: rearing its front half a little and stamping: head raised, mouth wide open in a deep roar, front feet pressed hard into the ground, ferns and moss on its back standing up taller; eyebrows slanted down;
(4) hit: pushed back to the right, the front half of the body lifted with both front legs off the ground, head turned up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground facing left, right side up, all four legs folded or spread limply on the ground, head on the ground at the left with the chin down, upright and not tilted, the nose clearly visible, the moss dome sagging over it like a blanket, ferns drooping; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 焰鬃獸（monster-1057）

```text
name: FLAME-MANED BEAST
design: a wild, muscular, wolf-lion-like fantasy beast on FOUR strong legs with dark paws, all four visible, short dark chocolate-brown fur, a deep chest and a slim waist. Its main feature is a huge MANE OF FIRE around the neck and along the top of the back: a few big, simple, rounded flame shapes in orange and yellow with a red edge, blown backward to the right. The long thin tail ends in one flame. A strong square muzzle pointing to the left with a dark nose, two short lower fangs, short pointed ears, small dark eyes with slanted eyebrows. Fierce and proud. The body is dark, only mane and tail tip burn. No horns, no wings.
short: a muscular dark chocolate-brown lion-like beast with a huge mane of orange and yellow flames with a red edge, blown back along its neck, short pointed ears, a square muzzle with a dark nose, two short lower fangs, four strong legs with dark paws and a long thin tail ending in one flame
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. HEAD RULE: the head keeps the same shape, the same size and the same nose or snout as in cell 1 in every cell, also when lying down. FIRE RULE, for every cell: flames only on the mane and on the tip of the tail, drawn as a few big simple rounded flame shapes, attached to the body; no loose flames or sparks.
(1) idle: standing proudly on four legs, facing left; closed mouth with two lower fangs, eyebrows slanted down;
(2) attack: pouncing at the hero on the left, the body stretched long, both front legs reaching forward with claws out, hind legs stretched behind, mane blown back; mouth wide open to bite, eyebrows slanted down;
(3) cast: standing firmly on four straight legs, head raised and roaring to the left with a wide open mouth, the flame mane flaring up much higher and bigger around the head, tail flame raised; eyebrows slanted down;
(4) hit: pushed back to the right, front legs braced, hind legs bent, head thrown back, the flames of the mane blown forward to the left; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground facing left, right side up, all four legs folded or spread limply on the ground, head on the ground at the left with the chin down, upright and not tilted, the nose clearly visible, the mane burned down to small low flames around the neck, the tail lying on the ground with a tiny flame; the face keeps its brown color; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 霜角鹿（monster-1058）

```text
name: FROST-ANTLERED DEER
design: an elegant slender deer standing on FOUR long thin legs with small dark hooves, all four legs visible and separate, body in a side view facing left, head in a three-quarter view. Soft blue-gray fur with a white belly, white chest fluff and a few white spots on the back, a short white tail. Its main feature: two big branching ANTLERS OF PALE BLUE ICE, each with three or four thick rounded branches, clearly symmetrical, small icicles hanging from them. Two leaf-shaped ears below the antlers, a long gentle face with a small dark nose, small dark eyes, calm and proud with slightly slanted eyebrows. Two small frost crystals on the forehead. No collar, no saddle.
short: a slender blue-gray deer with white chest fluff, white belly and white spots on its back, two big branching antlers of pale blue ice with small icicles, two leaf-shaped ears, two small frost crystals on the forehead, a small dark nose, four long legs with small dark hooves and a short white tail
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. HEAD RULE: the head keeps the same shape, the same size and the same nose or snout as in cell 1 in every cell, also when lying down. DEER RULE, for every cell: two ice antlers of the same shape and size, both growing from the top of the head; the legs are a little thicker and shorter than in image 2 so that they stay readable at a small size; hooves, not paws.
(1) idle: standing on four legs, facing left, head high; calm and proud, eyebrows slightly slanted, mouth closed;
(2) attack: charging at the hero on the left, head lowered so that both antlers point forward to the left, front legs leaping forward, hind legs pushing off; eyebrows slanted down, mouth open;
(3) cast: standing on four legs, neck stretched forward to the left, cheeks puffed and mouth open in a round O as if breathing out cold air (do NOT draw the breath), chest fluff ruffled, icicles on the antlers grown longer; eyebrows slanted down;
(4) hit: pushed back to the right, hind legs bent, front legs lifted off the ground and bent, head thrown back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground facing left, right side up, all four legs folded or spread limply on the ground, head on the ground at the left with the chin down, upright and not tilted, the nose clearly visible, the legs folded under the body, both antlers standing up from the head; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 雷羽鳥（monster-1059）

```text
name: THUNDER-FEATHER BIRD
design: a small, quick bird of prey hovering in the air with TWO wings raised and spread, one on each side. Deep violet-blue feathers, a pale yellow belly. The large wing feathers are ZIGZAG-shaped like lightning bolts with bright yellow tips, only four big feathers on each wing. A tail of two long yellow zigzag feathers. A round head with a crest of three spiky yellow feathers standing straight up, a short sharp yellow beak pointing to the left, small dark eyes with sharply slanted eyebrows. Two small yellow feet with three toes tucked under the body. Clever and hot-tempered. No separate lightning effects, no sparks around it.
short: a small round violet-blue bird with a pale yellow belly, two wings whose big feathers are zigzag-shaped with bright yellow tips, a crest of three spiky yellow feathers, a short sharp yellow beak, two small yellow feet and a tail of two long yellow zigzag feathers
hands: BIRD RULE, for every cell: exactly TWO wings of the same size attached at the shoulders, each with the same four zigzag feathers with yellow tips; three crest feathers; two yellow feet; two zigzag tail feathers. Wings never become arms or hands. In cells 1 to 4 it hovers in the air at about the same height. No lightning, no sparks.
(1) idle: hovering, both wings half spread to the sides, feet tucked; hot-tempered look, eyebrows slanted down, beak closed;
(2) attack: diving at the hero on the left, beak first, the body stretched in a slanting line, both wings swept back behind it to the right, tail feathers trailing behind; eyebrows slanted down, beak open;
(3) cast: hovering upright, chest pushed out, both wings raised high above the head and spread wide so that all zigzag feathers point up, crest standing straight up; eyebrows slanted down, beak wide open and shrieking;
(4) hit: knocked back to the right, body tilted backward, both wings flung forward, crest bent; eyes squeezed shut drawn as > <, beak open crookedly;
(5) down: lying flat on its belly on the ground facing left, right side up, chin and beak on the ground, both wings spread limply flat on the ground, one to each side of the body, starting at the shoulders, crest drooping, tail feathers lying on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), beak slightly open;
```

### 草原白虎（monster-1060）

```text
name: WHITE GRASSLAND TIGER
design: a powerful white tiger prowling on FOUR thick strong legs with big round paws, all four visible, shoulders high and head low, ready to pounce. White fur with a few bold, simple, dark gray-brown stripes on back, legs and tail, a cream muzzle, a pink nose, two short upper fangs, round ears with dark tips, light-green cheek fur tufts that look like blades of grass. A long thick striped tail curved up in an S. Small dark eyes, slanted eyebrows, a confident grin. A simple green woven grass cord with one small wooden charm around its neck. Stripes are few and wide, exactly three on the visible side of the body.
short: a powerful white tiger with a few wide dark gray-brown stripes, a cream muzzle, a pink nose, two short upper fangs, round ears with dark tips, light-green grass-like cheek tufts, a green woven cord with one wooden charm around its neck, big round paws and a long thick striped tail
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. HEAD RULE: the head keeps the same shape, the same size and the same nose or snout as in cell 1 in every cell, also when lying down. TIGER RULE, for every cell: the same few wide stripes at the same places, three on the side of the body; one striped tail at the right; one wooden charm on the green cord; green cheek tufts on both sides.
(1) idle: prowling on four legs, shoulders high, head low, tail curved up; confident grin with two fangs, eyebrows slanted down;
(2) attack: leaping at the hero on the left, body stretched long, one front paw raised high with claws out to strike, the other front paw reaching forward, hind legs stretched behind; mouth wide open, eyebrows slanted down;
(3) cast: standing firmly on four straight legs, back arched, fur standing up, head raised and roaring to the left with a very wide open mouth, tail straight up; eyebrows slanted down;
(4) hit: pushed back to the right, sinking back on its hind legs, front legs braced, ears flat, tail puffed; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground facing left, right side up, all four legs folded or spread limply on the ground, head on the ground at the left with the chin down, upright and not tilted, the nose clearly visible, the tail lying on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 花冠精靈（monster-1061）

```text
name: FLOWER-CROWN FAIRY
design: a small forest fairy girl floating in the air, big head and small body, looking like a young adult in miniature: long wavy light-green hair, pointed ears, a gentle but determined face with small dark eyes. Her main feature is a very big CROWN OF FLOWERS on her head, wider than her head: five large pink and white blossoms with green leaves. A modest, high-necked, long-sleeved dress down to the ankles made of big overlapping green leaves and pale-pink petals, bare feet. Two pairs of small, rounded, translucent pale-green leaf-like wings on her back. In the hand nearer to the left edge of the image she holds a short twig with one white flower bud at its tip. Medieval fantasy, clean and simple.
short: a small floating forest fairy with long wavy light-green hair, pointed ears, a very big crown of five pink and white blossoms with green leaves, a modest high-necked long-sleeved dress of green leaves and pale-pink petals down to the ankles, bare feet, two pairs of small rounded translucent pale-green wings and a short twig with one white flower bud
hands: FAIRY RULE, for every cell: exactly two arms of normal length; exactly ONE twig with one white bud, the same length in every cell; in cells 1 to 4 it is in the hand on the LEFT side of the picture (the hand nearer to the hero), the other hand is empty. The flower crown stays on her head at the same angle and never covers her eyes. The dress always covers her down to the ankles. In cells 1 to 4 she floats.
(1) idle: floating upright, twig held up in front of her, the other arm relaxed; gentle determined smile, eyebrows slanted down;
(2) attack: flying forward to the left, leaning forward, striking downward with the twig at arm's length, the other arm swung back, hair and dress trailing to the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, the twig pointed straight forward at the hero on the left with a straight arm, the other hand open beside her crown, wings spread wide, the bud at the tip opened into a white flower, no light and no effect; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, body bent backward, arms flung up, hair blown forward, one petal bent; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: sitting collapsed on the ground with her legs folded to the side under the long dress, upper body slumped forward, both hands on the ground, wings drooping, the twig lying on the ground in front of her on the left; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 食夢獸（monster-1062）

```text
name: DREAM-EATING TAPIR
design: a plump, soft, dreamy tapir-like beast standing on FOUR short round legs with small toes, all four visible. Its head and front half are deep indigo-violet, its middle is a broad cream-white band like a blanket, its rear is indigo again. A SHORT curved trunk-like snout bends down and a little forward at the left, two nostrils at its end. Small round ears with pink inside, sleepy half-closed small dark eyes, slanted eyebrows, a sly little smile. A few simple pale-yellow star and crescent shapes are scattered on its indigo rear. A curly cloud-like lilac tuft of hair on its head and a short tail ending in the same cloud-like tuft. No elephant ears, no tusks.
short: a plump tapir-like beast, indigo-violet in front and behind with a broad cream-white band around its middle, a short curved trunk-like snout with two nostrils at its end, small round ears with pink inside, sleepy half-closed eyes, a lilac curly cloud-like tuft on its head, a short tail with the same tuft and one crescent and three stars on its rear
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. HEAD RULE: the head keeps the same shape, the same size and the same nose or snout as in cell 1 in every cell, also when lying down. TAPIR RULE, for every cell: ONE short trunk-like snout of the same length and thickness as in cell 1, never longer like an elephant trunk; one cream band; one crescent and three stars on the rear; the cloud tuft on the head and on the tail.
(1) idle: standing on four short legs, facing left; sleepy half-closed eyes, sly little smile, eyebrows slanted down;
(2) attack: charging heavily to the left with a body slam, head pushed forward, snout pointing forward, front legs off the ground, hind legs pushing; eyes open, eyebrows slanted down, mouth open;
(3) cast: standing on four legs, head raised, the short snout lifted up and forward to the left with the mouth wide open below it as if sucking in a dream, cheeks and belly puffed up; eyes closed as two calm curved lines, eyebrows slanted down, no effect;
(4) hit: pushed back to the right, sitting back on its rear, front legs lifted, snout flung up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground facing left, right side up, all four legs folded or spread limply on the ground, head on the ground at the left with the chin down, upright and not tilted, the nose clearly visible, the snout lying on the ground pointing left; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 月光獨角獸（monster-1063）

```text
name: MOONLIGHT UNICORN
design: a rare, noble unicorn, richer and more precious than an ordinary enemy, standing on FOUR long slender legs, all four visible and separate, body in a side view facing left, head in a three-quarter view. Pearl-white coat with a soft lilac shade, silver hooves with a small feathery tuft above each. One long, straight, spiral-grooved golden HORN on the forehead. A very long flowing wavy mane and an equally long tail in pale silver-blue fading to lavender, drawn in a few big smooth locks. A golden crescent-moon ornament hangs on its forehead below the horn, a slim gold chest harness with a round moonstone and small gold stars. Small dark eyes, calm, majestic, slightly stern. No wings, no saddle, no antlers.
short: a noble pearl-white unicorn with one long straight golden spiral horn, a very long wavy silver-blue and lavender mane and tail, a golden crescent ornament on the forehead, a slim gold chest harness with one round moonstone and small gold stars, four long legs with feathery tufts and silver hooves
hands: LEG RULE, for every cell: exactly FOUR legs, all attached to the body and clearly separate. No front leg ever gestures like a hand. HEAD RULE: the head keeps the same shape, the same size and the same nose or snout as in cell 1 in every cell, also when lying down. UNICORN RULE, for every cell: exactly ONE golden horn of the same length, growing from the middle of the forehead; one mane, one tail at the right; the gold harness with one moonstone; the legs are a little thicker and shorter than in image 2 so that they stay readable at a small size; hooves, not paws.
(1) idle: standing on four legs, facing left, head high; calm, stern look, eyebrows slanted down, mouth closed;
(2) attack: charging at the hero on the left, head lowered so that the horn points straight forward to the left like a lance, front legs leaping forward, hind legs pushing off, mane and tail streaming behind; eyebrows slanted down, mouth open;
(3) cast: rearing up on its strong hind legs, both front legs bent in the air as horses do, head high, horn pointing up to the upper left, mane and tail flowing wide; eyebrows slanted down, mouth open;
(4) hit: pushed back to the right on four legs, hind legs bent, head thrown back, mane blown forward; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its belly on the ground facing left, right side up, all four legs folded or spread limply on the ground, head on the ground at the left with the chin down, upright and not tilted, the nose clearly visible, the legs folded under the body, the horn pointing up to the left, mane and tail spread on the ground; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

## 天空之城（`AssetsJMonster7`）

### 雲端哨鳥（monster-1064）

```text
name: CLOUD SENTRY BIRD
design: a small, alert sentry bird hovering in the air, a cute round swallow-like bird, with TWO wings raised and spread, one on each side, each wing made of exactly four big, simple, rounded feathers. Snow-white and pale sky-blue feathers, the wing tips and the forked tail (exactly two long rounded feathers) are deep sky-blue. A big round head with a short, small golden-yellow beak pointing to the left, small dark eyes, slanted eyebrows, a strict watchful look. It wears a small open-faced brass guard helmet with a short blue plume, and a little brass signal whistle on a blue ribbon around its neck. Two tiny golden feet with three toes tucked under the body. Light and quick. No lightning, no zigzag feathers, no violet.
short: a small round white and sky-blue bird with a deep-blue forked tail of two rounded feathers, two wings of four big rounded feathers with deep-blue tips, a round brass open-faced guard helmet with one curled blue plume, a short golden beak, a blue neckerchief with one small brass whistle and two tiny golden feet
hands: BIRD RULE, for every cell: exactly TWO wings of the same size attached at the shoulders, each with the same four rounded feathers; two feet; two tail feathers; the helmet with one plume stays on the head at the same angle; one whistle. Wings never become arms or hands. In cells 1 to 4 it hovers in the air at about the same height. 
(1) idle: hovering, both wings half spread to the sides, feet tucked; strict watchful look, eyebrows slanted down, beak closed;
(2) attack: diving at the hero on the left, beak first, the body stretched in a slanting line, both wings swept back behind it to the right, tail feathers trailing; eyebrows slanted down, beak open;
(3) cast: hovering upright, chest puffed out, both wings raised high and spread wide, sounding the alarm with a loud shrill cry, head raised a little; eyebrows slanted down, beak wide open;
(4) hit: knocked back to the right, body tilted backward, both wings flung forward, plume bent; eyes squeezed shut drawn as > <, beak open crookedly;
(5) down: lying flat on its belly on the ground facing left, right side up, chin and beak on the ground, both wings spread limply flat on the ground, one to each side of the body, starting at the shoulders, helmet still on, tail lying on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), beak slightly open;
```

### 城門衛士（monster-1065）

```text
name: CITY GATE GUARD
design: a very broad, sturdy human gate guard of a city in the sky, big head and wide body, standing firmly on two short thick legs. His main feature is a huge, tall, rectangular TOWER SHIELD like a small castle gate: pale cream-white stone-like plate with a brass frame, an arched gate shape in relief in the middle and three simple battlements along the upper edge; he holds it in front of his body with the arm nearer to the left edge of the image, and it covers him from chest to shins, but his face stays completely visible above it. A round brass helmet with an open face and a short white plume, a square chin, thick brown mustache, small dark eyes, heavy slanted eyebrows, a visible nose. White-enamel plate armor with brass edges over a sand-yellow tabard, heavy boots. The other hand holds a short thick brass mace resting on his shoulder. Solid, stubborn, immovable.
short: a very broad, sturdy gate guard with a big brown mustache, a square chin, a brass open-faced helmet with a short white plume, white-enamel armor with brass edges, a sand-yellow tabard, brown gloves and boots, a tall rectangular cream-white shield with a brass frame, three battlements on top and a gate relief, and a short brass mace with a round spiked head
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. GUARD RULE, for every cell: exactly two arms and two legs. The shield is ALWAYS in the hand on the LEFT side of the picture (the hand nearer to the hero), the mace is ALWAYS in the other hand; one shield and one mace of the same size in every cell. The shield never covers his face. 
(1) idle: standing firmly on both legs, the shield standing in front of him at the left, the mace resting on his shoulder; stern look, eyebrows slanted down, mouth closed under the mustache;
(2) attack: stepping forward to the left and swinging the mace from above down at the hero on the left, the shield held close to his body; eyebrows slanted down, mouth open;
(3) cast: taking a stand: crouching a little with legs apart, the big shield planted on the ground right in front of him with its lower edge, both hands holding on (the mace hand pressed against the back of the shield), his face looking over the battlements; eyebrows slanted down, teeth clenched;
(4) hit: pushed back to the right, leaning backward on his heels, shield flung to the side, mace arm thrown back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying face-down flat on the belly on the ground, head at the left and turned so that the face looks at the viewer, right side up, cheek and chin on the ground, the nose clearly visible, legs stretched out to the right, helmet still on; the shield lying flat on the ground beside him in front, the mace on the ground next to his hand; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 浮雲精（monster-1066）

```text
name: DRIFTING CLOUD SPIRIT
design: a small spirit made of ONE plump fluffy cloud floating in the air: a big rounded cloud body made of a few large, simple, soft puffs, white on top and shading to pale lavender-blue and rain-gray at the bottom, tapering into one short curled wisp of cloud at the lower right like a tail. Its simple face is directly on the front of the cloud: two small dark eyes, slanted eyebrows, a small pouting mouth and two pale pink cheeks. Two small separate cloud puffs, one on each side, are its hands. It wears a thin golden ring with one water-blue drop-shaped gem tilted on top of its head like a small crown. Three round water drops hang under the body. Soft and cheeky. No legs, no wings, no lightning, not a slime, not a ghost.
short: a plump fluffy white cloud shading to lavender-blue at the bottom with a short curled wisp at the lower right, a face directly on the cloud with two pale pink cheeks, two small separate cloud puffs as hands, a thin golden ring with one blue drop gem tilted on its head and three round blue water drops hanging below
hands: CLOUD RULE, for every cell: ONE cloud body made of a few large puffs, about the same size in every cell; exactly two small cloud puffs as hands, close to the body; one golden ring with one drop gem on top of the head; exactly three water drops below the body in cells 1 to 4. No legs, no fingers, no lightning. In cells 1 to 4 it floats. 
(1) idle: floating, puffs at its sides; pouting, eyebrows slanted down;
(2) attack: ramming the hero on the left with its whole body: the cloud leans and stretches forward to the left, the curled wisp and the water drops trailing behind to the right, both puffs pressed forward; eyebrows slanted down, mouth open;
(3) cast: the cloud swells up rounder and turns rain-gray in its lower half, both puffs raised above its head at the left and right, cheeks blown up; eyebrows slanted down, mouth a small round O;
(4) hit: knocked back to the right, the cloud squashed in on its left side, puffs flung up, the ring slipping; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: sunk to the ground like a flattened puddle of cloud, wide and low, lying on the ground, the puffs lying limply at both sides, the golden ring lying askew on its head, the three drops as three small beads on the ground in front; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 巡城武者（monster-1067）

```text
name: CITY PATROL WARRIOR
design: a proud, athletic young human patrol warrior of a splendid sky city, big head and small body, standing with one foot forward, facing left. He holds TWO curved single-edged sabers, one in each hand, both of the same length, simple wide steel blades with a warm orange sheen along the edge, brass hand guards. His own face is fully visible: tanned skin, short spiky dark-red hair tied with a long white headband whose two ends flutter to the right, small dark eyes, sharply slanted eyebrows, a visible nose, a confident grin. Clothing: a vermilion-red knee-length coat with a white-and-gold border, a brass breastplate with a simple sun shape, brass shoulder guard on one shoulder, a broad white sash, dark trousers and brown boots. Fierce, fast, elegant, medieval fantasy. No helmet, no mask, no cape.
short: an athletic young warrior with short spiky dark-red hair, a long white headband with two fluttering ends, tanned skin, a vermilion-red coat with a gold border, a brass breastplate with a sun, one brass shoulder guard, a white sash, dark trousers, brown boots and two curved sabers with wide steel blades and orange edges
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. SABER RULE, for every cell: exactly two arms of normal length and two legs; exactly TWO sabers, one in each hand, both the same length, width and curve in every cell, blades straight out of the brass hand guards; the arms and blades never pass through the body. 
(1) idle: standing with legs apart, both sabers held low to the sides; confident grin, eyebrows slanted down;
(2) attack: lunging forward to the left, one saber slashing forward at the hero on the left at chest height with a straight arm, the other saber raised behind his head to the right for the second cut; eyebrows slanted down, mouth open;
(3) cast: standing with legs apart, both sabers raised above his head and crossed in an X, blades pointing up; eyebrows slanted down, mouth open in a battle cry;
(4) hit: knocked back to the right on one leg, body bent backward, both arms with the sabers flung out to the sides; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying face-down flat on the belly on the ground, head at the left and turned so that the face looks at the viewer, right side up, cheek and chin on the ground, the nose clearly visible, legs stretched out to the right, headband ends on the ground; the two sabers lying flat on the ground in front of him, not in his hands; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 鐘樓石像（monster-1068）

```text
name: BELL TOWER STATUE
design: a living bell tower made of stone, a heavy golem whose body IS a short square TOWER of pale ivory-gray stone blocks: its torso is the open belfry with one round arch in the middle, and inside the arch hangs ONE big old bronze bell with a green patina. On top of the belfry sits a small pointed roof of slate-blue tiles like a hat, and between roof and arch, on a broad stone block, is its simple solemn face: two small dark eyes under a heavy stone brow, a short stone nose, a straight mouth. Two long thick stone arms with big square three-fingered fists hanging at its sides, two very short thick square stone feet. A few cracks and one small ivy vine on one shoulder. Slow, massive, dignified. No wings, not an animal, no crystals, no gargoyle.
short: a golem that is a short square bell tower of pale ivory-gray stone blocks, with a small pointed slate-blue tiled roof as a hat, a solemn face with a stone nose on the broad block under the roof, an open round arch in the torso with one green-bronze bell hanging inside, a small ivy vine on the shoulder at the right, two thick stone arms with big square fists and two short square stone feet
hands: TOWER RULE, for every cell: one roof, one face with the same stone nose, one arch with one bell, two arms, two short feet, the ivy on the shoulder at the right; the tower body stays rigid and never bends, it only tilts as a whole. Inside the arch around the bell the opening is fully transparent. 
(1) idle: standing upright, fists hanging at its sides, bell hanging straight; solemn look, eyebrows slanted down, mouth closed;
(2) attack: the whole tower tilts forward to the left and one big fist punches straight at the hero on the left, the other fist pulled back, the bell swinging to the left; eyebrows slanted down, mouth open;
(3) cast: standing upright, both arms raised high with fists beside the roof, the bell swinging strongly to one side inside the arch as if ringing, mouth wide open; eyebrows slanted down, no sound lines, no effect;
(4) hit: the whole tower tilts backward to the right, one foot off the ground, arms flung forward, the bell swinging to the right, two roof tiles loose; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: the tower has collapsed into a wide low heap of its own large square stone blocks on the ground; on top of the heap, upright, sits the broad face block with the blue roof still on it, a little askew but the face right side up and with its stone nose; the bronze bell lies on its side on the ground at the left in front of the heap, one stone fist lies at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 見習天使（monster-1069）

```text
name: APPRENTICE ANGEL
design: a small, eager apprentice angel, a childlike cartoon cherub with a very big head and a small body, floating a little above the ground. Fluffy short honey-blond curly hair, round face with small dark eyes, slightly slanted eyebrows, a small visible nose, a determined little mouth. A thin simple golden halo ring floats tilted above the head. On the back TWO very small, short, round, fluffy white wings, clearly too small, each with only three feathers. Clothing: a loose, ankle-length, long-sleeved cream-white choir robe that is a little too big, with a pale sky-blue collar and hem, and simple sandals. With both hands the angel hugs a big thick prayer book with a pale-blue cover and brass corners in front of the chest; no text and no symbols on the book. Sweet, clumsy, serious about the job. No weapon, no armor.
short: a small childlike cherub with a very big head, fluffy short honey-blond curls, a tilted thin golden halo, two very small fluffy white wings of three feathers each, a loose ankle-length cream-white choir robe with a sky-blue collar and hem, brown sandals and a big thick pale-blue book with brass corners
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. CHERUB RULE, for every cell: exactly two arms of normal length, two small wings on the back, one halo above the head; exactly ONE book of the same size and color, no text and no symbols on it. The robe always covers the body down to the ankles. In cells 1 to 4 the cherub floats just above the ground. 
(1) idle: floating upright, hugging the closed book in front of the chest with both arms; serious little pout, eyebrows slanted down;
(2) attack: flying forward to the left and swinging the closed book with both hands down at the hero on the left, robe trailing to the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, the book open and held up in front at chest height with both hands, singing towards the left, wings spread; pages empty; eyebrows slanted down, mouth open in a round O, no light and no effect;
(4) hit: knocked back to the right, body bent backward, the book clutched with one arm, the other arm flung up, halo slipping; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying face-down flat on the belly on the ground, head at the left and turned so that the face looks at the viewer, right side up, cheek and chin on the ground, the nose clearly visible, legs stretched out to the right, small wings drooping, the robe covering the legs, the halo lying askew on the hair, the closed book lying on the ground at the left in front of the face without covering it; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 持槍天使（monster-1070）

```text
name: SPEAR ANGEL
design: a tall, slim-but-strong adult female warrior angel, big head and small body, standing upright with feet firmly on the ground. Long straight silver-mint hair tied in a high ponytail blowing to the right, a small stern face with small dark eyes, slanted eyebrows, a visible nose, a thin golden circlet with one small wing ornament on each side. In the hand nearer to the left edge of the image she holds ONE long straight SPEAR upright: white shaft, a simple large leaf-shaped silver spearhead, a short mint-green ribbon below it. On her back TWO big, strong, pointed white wings, folded downward behind her, mint-green at the tips, each with exactly five long feathers. Silver breastplate and shoulder guards over a modest mint-green and white, high-necked, long-sleeved tunic down to the knees, silver greaves over dark leggings. Precise, cool, fast. No halo, no shield, no gray wings.
short: a slim, strong female warrior angel with long silver-mint hair in a high ponytail, a thin golden circlet with small wing ornaments, two big white wings with mint-green tips, a silver breastplate and shoulder guards, a modest mint-green and white high-necked long-sleeved knee-length tunic over dark leggings, silver greaves and a long spear with a white shaft, a large leaf-shaped silver spearhead and a mint-green ribbon
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. SPEAR RULE, for every cell: exactly two arms of normal length and two legs; exactly ONE spear, perfectly straight, the same length, thickness and spearhead in every cell; the shaft never passes through the body. WING RULE: exactly TWO wings, both growing from the shoulder blades, each with the same five long feathers, the same size in every cell. 
(1) idle: standing upright, the spear held upright in the hand on the LEFT side of the picture, its end on the ground, wings folded downward behind her; cool stern look, eyebrows slanted down, mouth closed;
(2) attack: lunging far forward to the left, thrusting the spear with both hands horizontally straight at the hero on the left, spearhead pointing left, wings swept back to the right; eyebrows slanted down, mouth open;
(3) cast: standing with legs apart, the spear held diagonally with both hands beside her body, spearhead pointing forward and up to the left, both wings opened wide and raised behind her; eyebrows slanted down, mouth closed, concentrated;
(4) hit: knocked back to the right on one leg, body bent backward, the spear held in one hand slanting, the other arm flung up, wings half open; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying face-down flat on the belly on the ground, head at the left and turned so that the face looks at the viewer, right side up, cheek and chin on the ground, the nose clearly visible, legs stretched out to the right, both wings lying limply over her back and on the ground, starting at the shoulders; the spear lying flat on the ground in front of her, not in her hand; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 聖堂怨靈（monster-1071）

```text
name: CATHEDRAL WRAITH
design: a sorrowful ghost of an old choir singer haunting a cathedral, floating in the air. A flowing, translucent-looking but clearly outlined figure in dull sage-green and pale poison-green, the lower body tapering into three wavy, ragged tatters, no legs. A big head with a long, sad, pale-green face: small dark eyes, eyebrows slanted in anger, a small nose, a wide wavering open mouth as if singing a lament. Long, loose, floating dark-green hair parted in the middle. Over the shoulders a torn cream-white lace choir collar and a tattered plum-purple stole with a frayed end on each side. Two long sleeves hanging down over thin hands. A broken old wooden rosary chain hangs around the neck. Mournful and bitter, cute not scary: no blood, no skull, no bones. No hood, no candle, not a plain sheet ghost.
short: a floating pale-green ghost of an old choir singer with a long sad wrinkled face, a long pointed nose, long loose floating dark-green hair parted in the middle, a torn cream-white lace collar, a tattered plum-purple stole with two frayed ends, a wooden bead chain, long ragged sleeves with thin hands, and a lower body tapering into three wavy tatters
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. GHOST RULE, for every cell: exactly two arms of normal length with ragged sleeves; no legs, the lower body ends in three wavy tatters; one lace collar, one stole with two ends, one bead chain. The stole is plain, with no crosses and no symbols. In cells 1 to 4 it floats. 
(1) idle: floating upright, thin hands half raised in lament; bitter look, eyebrows slanted down, mouth slightly open;
(2) attack: swooping forward to the left, body stretched slanting, one clawing hand reaching at the hero on the left, the other arm swept back, hair and tatters trailing to the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, head thrown up a little, singing a loud lament toward the left, both hands on the chest, hair floating up on both sides; mouth very wide open, eyebrows slanted down, no effect;
(4) hit: knocked back to the right, body bent backward, both arms flung forward, hair blown forward; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: sunk to the ground: the lower body spread like a flat pool of cloth on the ground, the upper body slumped forward over it with both hands flat on the ground, the head low but upright, facing left and the viewer, hair hanging limply down on both sides without covering the face; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 殿堂審判者（monster-1072）

```text
name: JUDGE OF THE HALL
design: a tall, imposing, stern judge of a divine hall, a powerful magic user with a big head and a broad body, an old man with a strong face: long, neat, square-cut iron-gray beard and mustache, small dark eyes, heavy slanted eyebrows, a visible nose. He wears a high, stiff, black-and-gold judge's hat, square and flat on top, and a floor-length, wide black robe with broad crimson-red front panels, thick gold trim and very wide sleeves, a big gold collar. In the hand nearer to the left edge of the image he raises a pair of golden BALANCE SCALES by the top ring: one straight beam, two chains, exactly two round pans, and in each pan burns one small orange flame. The other hand holds a thick closed red law book against his side, with no text. Strict, calm, merciless. No wings, no halo, no hammer, no staff.
short: a tall, imposing old judge with a square-cut iron-gray beard and mustache, a flat-topped black and gold judge's hat, a floor-length wide black robe with crimson front panels, gold trim and very wide sleeves, a big gold collar, golden balance scales with exactly two pans each holding one small orange flame, and a thick closed red book
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. JUDGE RULE, for every cell: exactly two arms of normal length; exactly ONE pair of scales with one straight beam, chains and exactly two pans of the same size, ALWAYS in the hand on the LEFT side of the picture (the hand nearer to the hero); exactly ONE red book, ALWAYS in the other hand; no text. One small flame in each pan in cells 1 to 4. The robe reaches the ground. 
(1) idle: standing upright, the scales held up by the ring, the book held against his side; stern look, eyebrows slanted down, mouth closed;
(2) attack: stepping forward to the left and striking down at the hero on the left with the heavy closed book in his outstretched arm, the hand with the scales pulled back close to his chest; eyebrows slanted down, mouth open;
(3) cast: standing upright, the scales raised high above his head height with a straight arm, the two flames in the pans burning twice as tall, the book pressed to his chest; eyebrows slanted down, mouth open pronouncing a sentence;
(4) hit: pushed back to the right, leaning backward, the scales swinging wildly, the book arm flung up, hat tilted; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying face-down flat on the belly on the ground, head at the left and turned so that the face looks at the viewer, right side up, cheek and chin on the ground, the nose clearly visible, legs stretched out to the right, the wide robe spread over the body; the hat still on his head, the scales lying on the ground at the left with the flames gone out, the book lying on the ground beside him; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 六翼使者（monster-1073）

```text
name: SIX-WINGED MESSENGER
design: a rare, majestic heavenly messenger with SIX WINGS, richer and more precious than any other enemy, floating a little above the ground, big head and small elegant body. EXACTLY SIX separate wings on the back, three on the left side and three on the right side, clearly symmetrical and clearly separated by gaps: one long pair pointing up, one long pair pointing sideways, one shorter pair pointing down. Every wing is one simple smooth shape with exactly four broad rounded feathers, white near the body and turning to soft gold and pale rose at the tips. Calm, ageless, androgynous face with small dark eyes, slightly slanted eyebrows, a visible nose; very long, smooth, pale platinum-gold hair in two big locks. Behind the head a large golden sun-ray halo, a ring with eight simple short rays. A long, high-necked, long-sleeved white robe with a deep royal-blue front panel, gold embroidered borders, a gold breastplate with one round white gem, bare feet hidden by the robe. In both hands, in front of the chest, a glowing golden sealed scroll. Solemn and powerful. No weapon.
short: a majestic heavenly messenger with SIX wings, white near the body and soft gold and rose at the tips, very long pale platinum-gold hair, a small golden laurel, a large golden halo ring with eight short rays behind the head, a long high-necked long-sleeved white robe with a royal-blue front panel and gold borders, a gold breastplate with one white gem and a golden sealed scroll
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when lying down. WING RULE, for every cell: EXACTLY SIX wings, three on the left side and three on the right side of the back, clearly separated by gaps and all growing from the back behind the shoulders: a long pair at the top, a long pair in the middle, a shorter pair at the bottom; every wing has four broad rounded feathers and keeps its size. One halo with eight rays, always behind the head. Exactly two arms; exactly ONE scroll. The robe always covers the legs. In cells 1 to 4 the messenger floats a little above the ground. 
(1) idle: floating upright, the closed scroll held in both hands in front of the chest, six wings spread; calm stern look, eyebrows slanted down, mouth closed;
(2) attack: gliding forward to the left, leaning forward, one arm stretched straight out at the hero on the left with an open palm, the scroll in the other hand behind, all six wings swept back to the right but still six and separate; eyebrows slanted down, mouth open;
(3) cast: floating upright, both arms raised to the sides, the scroll in one hand unrolled and hanging down, empty, all six wings spread to their full width; eyebrows slanted down, mouth open, no light and no effect;
(4) hit: pushed back to the right, body bent backward, one arm in front of the face without covering it, the wings folded forward a little, halo tilted; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: sunk to the knees on the ground under the spread-out robe, upper body slumped forward, both hands on the ground, the head low but upright, facing left and the viewer, six wings hanging down limply, three on each side, tips on the ground, the halo tilted behind the head, the closed scroll lying on the ground at the left; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

## 修圖提示詞

### 1044-c-b

```text
Image 1 shows two drawings of the same small cartoon bat: LEFT the idle pose, RIGHT the defeated pose, lying flat on its belly facing left. Image 2 is the illustration of the same bat. Redraw image 1 with the same layout, size, style, outline thickness and colors. The LEFT drawing stays exactly as it is. In the RIGHT drawing keep the head, snout, both ears, mouth, cream collar, purple body, tail and red lantern exactly as they are. Redraw ONLY the wings, because they point in the wrong direction:

NEAR WING (right of the collar): it folds BACKWARD along the body. The arm bone starts at the shoulder high on the back, right behind the collar, and runs along the top of the back toward the tail; the wrist is above the hip; from there the finger bones hang down and back to the ground, their tips pointing to the lower RIGHT, toward the lantern. The scalloped edge rests on the ground beside the hip. FAR WING: folded backward in the same direction, only a small piece of it shows behind the back. There is no wing at all in front of or below the face on the left.

Anatomy: the wing is the bat's arm. The thick purple arm bone is the FRONT edge of the wing; two or three thin finger bones fan out from the wrist; the amber skin hangs between them and its free, softly scalloped edge is at the far end of the fingers. The wing is limp and half closed, with soft folds, not stretched tight and not a piece of cloth: the bones are clearly visible. Where the wing no longer covers it, complete the purple body with a clean outline. Dizzy eyes: each eye is ONE single open spiral line winding outward, not closed circles.

Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1044-c-c

```text
Image 1 shows two drawings of the same small cartoon bat: LEFT the idle pose, RIGHT the defeated pose, lying flat on its belly facing left. Image 2 is the illustration of the same bat. Redraw image 1 with the same layout, size, style, outline thickness and colors. The LEFT drawing stays exactly as it is. In the RIGHT drawing keep the head, snout, both ears, mouth, cream collar, purple body, tail and red lantern exactly as they are. Redraw ONLY the wings, because they point in the wrong direction:

NEAR WING (right of the collar): it has flopped out SIDEWAYS, toward the viewer. The arm bone starts at the shoulder high on the back, right behind the collar, and hangs down over the side of the body to the wrist on the ground in front of the belly; from the wrist the finger bones lie on the ground, fanned a little, pointing to the lower RIGHT; the scalloped edge lies flat on the ground in front of the bat. FAR WING: it has flopped out to the other side, away from the viewer: a low half closed wing on the ground behind the head, its arm bone at the top edge, its finger tips pointing to the LEFT.

Anatomy: the wing is the bat's arm. The thick purple arm bone is the FRONT edge of the wing; two or three thin finger bones fan out from the wrist; the amber skin hangs between them and its free, softly scalloped edge is at the far end of the fingers. The wing is limp and half closed, with soft folds, not stretched tight and not a piece of cloth: the bones are clearly visible. Where the wing no longer covers it, complete the purple body with a clean outline. Dizzy eyes: each eye is ONE single open spiral line winding outward, not closed circles.

Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1044-cast-2panel

```text
Image 1 is a finished battle sprite sheet of one monster, a small cartoon bat: five poses in ONE row. Redraw image 1 as the same sheet: same size, layout, style, outline thickness and colors. Cells 1, 2, 4 and 5 stay exactly as they are.

In cell 3 (wings raised high, mouth wide open) change ONLY the inside of the two wings: at the moment each wing has two inner finger bones and three panels. Now each wing is built like the wings in cell 1: exactly ONE inner finger bone, running from the wrist (the bend of the arm bone) to one point in the middle of the outer edge, and exactly TWO amber panels. The free edge of each wing has exactly TWO scallops that meet in the single point at the end of the finger bone. The arm bones, the wing tips, the height and angle of the raised wings, the face, body, tail and lantern stay exactly as they are.

Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1044-down

```text
Image 1 is a finished battle sprite sheet of one monster: five poses in ONE row (idle, attack, cast, hit, down). Image 2 is the illustration of the same monster. Redraw image 1 as the same sheet: same size, same layout, same drawing style, same outline thickness, same colors. Cells 1, 2, 3, 4 stay exactly as they are in image 1. ONLY cell 5 is drawn anew:

Cell 5, down: the bat lies exhausted on its belly on the ground, chin on the ground. Its head has exactly the same shape and the same three-quarter view to the LEFT as in cell 1: the short pointed SNOUT sticks out to the lower left beyond the face, with the dark nose tip at its end, the two eyes sit behind the snout, and the wavy mouth runs along the snout. It is NOT a round ball seen from the front. Ears drooping to both sides, both amber wings spread limply on the ground, the thin tail and the red lantern lying behind it on the right. each eye is ONE single open spiral line winding outward like a snail shell, wavy mouth.

The new cell shows the same monster at the same scale as cell 1, on the same baseline, with a wide empty gap to its neighbors. Every facial feature of cell 1 is there with the same shape, size and place on the face. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1044-g2

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Image 2 is the illustration of the same monster. The other cells of image 1 are finished: redraw them exactly as they are. Cell 5 is a rough collage: the whole HEAD of the bat with both big upright EARS and the pointed snout was cut out of cell 1 and laid on the ground. That part is already RIGHT and must be traced exactly: same outline, same size, same angle, same position. Do not redesign it, do not tilt it, do not change its proportions. Only clean the cell up into one finished drawing:
- the bat lies flat on its belly, limp: join the head to the purple body behind it, with the cream fur collar between head and body; replace the flat purple patch by a properly drawn low back; clean dark outlines everywhere;
- complete the amber wing on the left behind the head and the amber wing on the right, both lying flat on the ground;
- replace only the two black eyes by dizzy eyes: each eye is ONE single open spiral line winding outward like a snail shell, at the same place and about the same size as the black eye it replaces;
- replace the smile by a small wavy mouth at the same place on the snout.
Both ears keep exactly the length, width, shape and angle they have in the collage, inner ear pink on the same side. They do not droop and do not touch the ground.

Same drawing style, outline thickness and colors in all cells, same baseline. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1044-g3

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Image 2 is the illustration of the same monster. Cells 1 to 4 of image 1 are finished: redraw them exactly as they are. Cell 5 (the bat lying flat on its belly) is a rough collage: both WINGS were cut out of cell 1, flattened and laid on the ground. Head, both upright ears, face, cream collar, tail and red lantern of cell 5 are finished and stay exactly as they are. Both wings are already RIGHT and must be traced exactly: same outline, same size, same position, the same purple finger bones, the same scalloped lower edge with its points resting on the ground. Only clean the cell up:
- the flat purple patch becomes the bat's soft belly and side between collar and wing, resting on the ground, with a clean dark outline below; the back runs in one smooth low curve from the collar to the tail;
- the wing on the right grows from the shoulder just behind the cream collar and lies in front of the body; the wing on the left comes out from behind the head;
- clean dark outlines everywhere, no cut edges, no loose bits.

Same drawing style, outline thickness and colors in all cells, same baseline. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1044-g4

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Image 2 is the illustration of the same monster. Cells 1 to 4 of image 1 are finished: redraw them exactly as they are. Cell 5 (the bat lying exhausted, flat on its belly) is a rough draft: head, both upright ears, face, cream collar, tail and red lantern are finished and stay exactly as they are. The two WINGS and the body are only roughly painted with flat colors. Their position and shape are right; draw them properly in the style of the wings in cell 1:
- the wing on the right grows out of the bat's BACK, from the shoulder just behind the cream collar, at the top of the body, NOT from the neck or the belly. The short upper arm lies on the back, the wrist is bent, and from the wrist the fingers hang down limply, close together, to the ground. The wing is HALF FOLDED and slack, like a half-closed umbrella that was dropped: the amber skin sags in soft loose folds between the purple finger bones. It is not spread out and not stretched tight;
- the wing on the left is the far wing: it comes out low from behind the head and lies limp and half folded on the ground, low and flat;
- the purple body stays clearly visible between the collar and the right wing: a soft rounded belly resting on the ground, with a clean dark outline; the back is one smooth curve from the collar to the tail, visible above the wing.
Amber wing skin with the same soft orange shading toward the lower edge as in cell 1, gently scalloped lower edge. Clean dark outlines everywhere, no cut edges, no loose bits.

Same drawing style, outline thickness and colors in all cells, same baseline. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1044-new-a

```text
Image 1 shows four finished battle sprites of one monster, a small cartoon bat (idle, attack, cast, hit). Image 2 is the illustration of the same bat. Draw a NEW picture with exactly TWO drawings of this bat side by side, same scale, same ground line, with a wide empty gap between them:

LEFT: the idle pose, copied exactly from the first sprite of image 1.

RIGHT: a freshly drawn new pose, "defeated": it has dropped flat onto its belly, chin on the ground, facing left. The near wing is FOLDED: it lies along the side of the body like a closed umbrella, elbow near the back, the finger bones close together pointing backward to the right, the amber skin in loose narrow folds, its tip resting on the ground. Of the far wing only a small folded piece shows behind the body. The ears hang back loosely over the neck.

The right drawing is one natural, coherent drawing of the same bat, made from scratch: the same head size as on the left, the same pointed snout to the LEFT with its dark outline, the same two long ears with pink inside (same length and width as on the left), cream fur collar around the neck, small purple body, thin tail with the red paper lantern lying on the ground at the right. Anatomy: a bat's wing IS its arm. Each wing starts at the shoulder, right behind the collar on the upper side of the body. Upper arm, elbow, wrist, then thin finger bones with amber skin between them. The wings are limp and relaxed, NOT spread open. Dizzy eyes: each eye is one single open spiral line; small wavy mouth on the snout.

Exactly the drawing style, outline thickness and colors of image 1. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border. Aspect ratio 16:9.
```

### 1044-new-b

```text
Image 1 shows four finished battle sprites of one monster, a small cartoon bat (idle, attack, cast, hit). Image 2 is the illustration of the same bat. Draw a NEW picture with exactly TWO drawings of this bat side by side, same scale, same ground line, with a wide empty gap between them:

LEFT: the idle pose, copied exactly from the first sprite of image 1.

RIGHT: a freshly drawn new pose, "defeated": it has dropped flat onto its belly, chin on the ground, facing left, completely limp. The near wing hangs from the shoulder over the side of the body like a loose cloak that has slipped down: it covers the middle of the body, and its lower edge lies crumpled on the ground in front of the bat, with soft wrinkles. The far wing lies crumpled on the ground behind the head, only its limp tip is visible. The ears droop softly, one to each side.

The right drawing is one natural, coherent drawing of the same bat, made from scratch: the same head size as on the left, the same pointed snout to the LEFT with its dark outline, the same two long ears with pink inside (same length and width as on the left), cream fur collar around the neck, small purple body, thin tail with the red paper lantern lying on the ground at the right. Anatomy: a bat's wing IS its arm. Each wing starts at the shoulder, right behind the collar on the upper side of the body. Upper arm, elbow, wrist, then thin finger bones with amber skin between them. The wings are limp and relaxed, NOT spread open. Dizzy eyes: each eye is one single open spiral line; small wavy mouth on the snout.

Exactly the drawing style, outline thickness and colors of image 1. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border. Aspect ratio 16:9.
```

### 1044-portrait-2panel

```text
Image 1 is a finished illustration of a small cartoon bat. Image 2 shows the wing construction it must have: ONE thin finger bone inside each wing, so the amber skin is divided into exactly TWO panels.

Redraw image 1 as the same picture: same pose, same size, same position, same face, ears, collar, body, tail, lantern, same style, same thin outline, same colors and paper texture. Change ONLY the inside of the two wings: at the moment each wing has two inner finger bones and three panels. Now each wing has exactly ONE inner finger bone, running from the wrist (the bend of the arm bone) to one point in the middle of the lower edge, and exactly TWO amber panels: one between arm-bone tip and finger, one between finger and body. The lower edge of each wing has exactly TWO scallops that meet in the single point at the end of the finger bone. The outer contour of the arm bone, the wing tips, the wing span and the angle of the wings stay the same.

Fully transparent background (PNG with a real alpha channel), no text, no shadow, no white border.
```

### 1044-red

```text
Image 1 shows two drawings of the same small cartoon bat: LEFT the idle pose, RIGHT the defeated pose, lying flat on its belly facing left. Image 2 is the illustration of the same bat. Redraw image 1 with the same layout, size, style, outline thickness and colors. The LEFT drawing stays exactly as it is. In the RIGHT drawing keep the head, snout, both ears, mouth, cream collar, tail, red lantern and the small wing piece on the far left exactly as they are.

Redraw ONLY the large wing to the right of the collar. The RED LINES in image 1 are a guide drawn by the art director: they show where the BONES of this wing are. Replace the red lines by proper purple wing bones with dark outlines, as in the idle pose, exactly along the red lines:
- ARM: one thick purple bone from the shoulder (at the body, under the tip of the ear) straight DOWN to the WRIST, which rests on the ground just right of the collar;
- LOWER FINGER: from the wrist along the ground to the right, toward the tail;
- UPPER FINGER: also from the WRIST, rising a little in an arc and then going to the right, ending in the air beside the hip.
All finger bones start at the one wrist point at the lower left, like the ribs of a fan. NO bone starts at the body, the back or the shoulder except the arm. Remove the old bones that come out of the body in the middle of the wing.
The amber skin is stretched loosely between the lower finger and the upper finger, and between the upper finger and the side of the body; its free edge at the right, between the finger tips, is softly scalloped. Behind and above the wing the purple back and hip are one simple smooth rounded shape running into the tail.
Dizzy eyes: each eye is ONE single open spiral line winding outward, not closed circles.

No red lines in the result. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1045-down-g

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Image 2 is the illustration of the same monster. Cells 1 to 4 of image 1 are finished: redraw them exactly as they are. Cell 5 (the gnome sitting collapsed on the ground) is a rough collage: the head was cut out of cell 1 and pasted onto the sitting body. The head is already RIGHT: its size, tilt, cap, both gray eyebrows, both ears and the BIG ROUND POTATO NOSE stay exactly where they are. Clean cell 5 up into one finished drawing:
- close the gap between chin and scarf, the scarf wraps around the neck; clean outlines everywhere, no cut edges; complete the lower edge of the left ear;
- replace only the two black eyes by dizzy eyes: each eye is ONE single open spiral line winding outward like a snail shell, one on each side above the big nose;
- turn the eyebrows into sad, tired eyebrows (inner ends up);
- replace the mouth by a small wavy mouth below the big nose.
The big potato nose must be clearly visible with its dark outline, as large as in cell 1. The body, boots, arms and the lantern lying on its side stay as they are.

Same drawing style, outline thickness and colors in all cells, same baseline. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1045-down

```text
Image 1 is a finished battle sprite sheet of one monster: five poses in ONE row (idle, attack, cast, hit, down). Image 2 is the illustration of the same monster. Redraw image 1 as the same sheet: same size, same layout, same drawing style, same outline thickness, same colors. Cells 1, 2, 3, 4 stay exactly as they are in image 1. ONLY cell 5 is drawn anew:

Cell 5, down: the gnome sits collapsed on the ground exactly as in image 1 (legs stretched out to the left, arms limp, the cap slipped down to his eyebrows, the lantern lying on its side on the left). His face is the same face as in cell 1: the BIG ROUND POTATO NOSE is in the middle of the face, between and just below the two eyes, as large as in cell 1, and the wavy mouth is below the nose. Move the eyes a little apart if needed so that the big nose has room. each eye is ONE single open spiral line winding outward like a snail shell, wavy mouth.

The new cell shows the same monster at the same scale as cell 1, on the same baseline, with a wide empty gap to its neighbors. Every facial feature of cell 1 is there with the same shape, size and place on the face. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1045-line

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Cells 1 to 4 are finished: redraw them exactly as they are. In cell 5 (the gnome sitting on the ground) every shape, face, color and position is already right and stays exactly the same, but its dark outlines are too THICK compared with cells 1 to 4. Redraw cell 5 as the same picture with THINNER lines: the outer contour and all inner lines have exactly the same thin line weight as the outlines in cell 1, measured side by side. Nothing else changes; every line stays closed and clean.

Same size, same layout. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1048-attack

```text
Image 1 is a finished battle sprite sheet of one monster: five poses in ONE row (idle, attack, cast, hit, down). Image 2 is the illustration of the same monster. Redraw image 1 as the same sheet: same size, same layout, same drawing style, same outline thickness, same colors. Cells 1, 3, 4, 5 stay exactly as they are in image 1. ONLY cell 2 is drawn anew:

Cell 2, attack: the lizard stands low on its four legs facing left, mouth open, eyebrows slanted down, and whips its tail forward over its back to strike the hero. The thick banded tail rises from the rear end on the right, bends over the back in one smooth arc and comes down IN FRONT of the head, further to the left than the snout; there is a clear empty gap between the pickaxe and the head, nothing touches or overlaps the head. The stone PICKAXE HEAD at the tail tip has exactly the same shape and size as in cell 1: a square gray stone socket at the tail tip and TWO long curved pointed blades of equal length going out to both sides of it, forming one shallow crescent, crosswise to the tail like a letter T. Here one point of the crescent points down to the ground at the left. Not a claw, not a scythe, not a hammer.

The new cell shows the same monster at the same scale as cell 1, on the same baseline, with a wide empty gap to its neighbors. Every facial feature of cell 1 is there with the same shape, size and place on the face. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1048-g2

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Image 2 is the illustration of the same monster. The other cells of image 1 are finished: redraw them exactly as they are. Cell 2 is a rough collage: the stone PICKAXE HEAD (stone socket with two curved pointed blades, one up, one down) was cut out of cell 1, turned, and set on the end of the tail, which now reaches out to the left in front of the lizard. That part is already RIGHT and must be traced exactly: same outline, same size, same angle, same position. Do not redesign it, do not tilt it, do not change its proportions. Only clean the cell up into one finished drawing:
- join the tail to the stone socket: the tail end goes into the socket as in cell 1; clean dark outlines, no cut edges;
- the front part of the tail is only roughly painted: give it the same soft jagged yellow and brown bands and shading as the rest of the tail, one smooth curve, getting evenly thinner toward the pickaxe.
The pickaxe keeps both blades exactly as long, as curved and as thick as in the collage. Head, body and legs stay exactly as they are.

Same drawing style, outline thickness and colors in all cells, same baseline. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1050-cast4

```text
Image 1 is a finished battle sprite sheet of one monster: a slow sleepy cartoon zombie, five poses in one row. Image 2 is the illustration of the same monster. Draw a NEW sheet with FOUR different candidate poses of this SAME zombie in ONE row of 4 cells, in exactly the style, outline thickness, colors, size and proportions of image 1, all facing LEFT toward the hero in the same three-quarter view as cell 1 of image 1, feet on the same baseline, wide empty gaps between the cells.

They are candidates for his spell-casting pose (a poisonous curse). In every cell: exactly THREE purple mushrooms on the head, unless a cell says otherwise; the dirty bandage around the forehead; the bandage on the forearm at the right side of the picture; the brown boot on the foot at the left side and the bare foot at the right side; both eyes open as solid black dots half covered by heavy eyelids; the mouth open with one tooth.

(1) He has plucked one of the three purple mushrooms from his head (two are left on the head) and holds it out toward the hero on the left with an outstretched arm; the other arm hangs limply; eyebrows slanted down;
(2) He stands upright with both arms raised in front of him at shoulder height, elbows bent, limp hands hanging down from the wrists like a sleepwalker, head tilted, moaning with a wide open mouth;
(3) He leans back a little and stretches one arm out toward the hero on the left with the limp palm facing forward, the other hand holds his own drooping head, moaning, eyebrows slanted down;
(4) He throws his head back and moans up at the sky with a wide open mouth, both arms hanging out to the sides with open hands turned forward, chest pushed out.

Clean and cute: no blood, no wounds. No effects, no smoke, no text, no numbers, no grid lines, no shadow, no white border. Fully transparent background (PNG with a real alpha channel). Aspect ratio 21:9.
```

### 1052-crumble

```text
Image 1 is a finished battle sprite sheet of one monster: five poses in ONE row (idle, attack, cast, hit, down). Image 2 is the illustration of the same monster. Redraw image 1 as the same sheet: same size, same layout, same drawing style, same outline thickness, same colors. Cells 1, 2, 3, 4 stay exactly as they are in image 1. ONLY cell 5 is drawn anew:

Cell 5, down: the stone bull has CRUMBLED into separate stone blocks. There is no standing or lying body any more: a low wide heap of about eight loose reddish-tan sandstone blocks with clear gaps and outlines between them, one of them carries the turquoise spiral, one carries the moss. In front of the heap, on the left, the bull's HEAD rests upright on the ground, complete and unbroken, with exactly the same shape as in cell 1: both horns, both ears, the wide muzzle with TWO clearly visible dark NOSTRILS, the bronze ring hanging from the NOSE between the two nostrils, and the wavy mouth BELOW the ring, not touching it. The four square hooves lie on their sides as single loose stones, spread left and right of the heap, not lined up under it like legs. The tail tuft lies on the far right. each eye is ONE single open spiral line winding outward like a snail shell, wavy mouth.

The new cell shows the same monster at the same scale as cell 1, on the same baseline, with a wide empty gap to its neighbors. Every facial feature of cell 1 is there with the same shape, size and place on the face. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1052-crumble2

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Image 2 is the illustration of the same monster. Redraw image 1 as the same sheet: same size, layout, style, outline thickness and colors. Cells 1 to 4 stay exactly as they are.

In cell 5 (the stone bull crumbled into a heap of loose blocks) change ONLY the head, everything else stays: the head is now too short and its wavy mouth floats below the chin, outside the face. Draw the head as tall as in cell 1, resting on the ground: the wide muzzle is taller, with room for everything ON it from top to bottom: two dark nostrils, the bronze ring hanging from the nose between them, a small wavy mouth drawn on the muzzle below the ring, then the chin outline that closes the head. Nothing is drawn outside the outline of the head. Both horns, both ears and the two dizzy spiral eyes stay.

Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1052-g2

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Image 2 is the illustration of the same monster. The other cells of image 1 are finished: redraw them exactly as they are. Cell 5 is a rough collage: the whole HEAD of the stone bull (both horns, forehead, both ears, wide muzzle with two nostrils and the bronze ring) was cut out of cell 1 and laid in front of the heap of loose stone blocks. That part is already RIGHT and must be traced exactly: same outline, same size, same angle, same position. Do not redesign it, do not tilt it, do not change its proportions. Only clean the cell up into one finished drawing:
- repair the cut edges between the head and the stone blocks behind it: continue the blocks behind the horn and the cheek, every block closed by a clean dark outline; the stone hoof stays in front of the cheek;
- replace only the two black eyes by dizzy eyes: each eye is ONE single open spiral line winding outward like a snail shell, at the same place and about the same size as the black eye it replaces;
- replace the two angry eyebrow strokes by short tired ones (inner ends up).
The muzzle stays exactly as low and wide as it is, the ring keeps hanging from the two nostrils, nothing is added below the ring.

Same drawing style, outline thickness and colors in all cells, same baseline. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1052-line

```text
Image 1 is a battle sprite sheet of one monster: five poses in ONE row. Cells 1 to 4 are finished: redraw them exactly as they are. In cell 5 (the crumbled stone bull) every shape, face, color and position is already right and stays exactly the same, but its dark outlines are too THICK compared with cells 1 to 4. Redraw cell 5 as the same picture with THINNER lines: the outer contour and all inner lines have exactly the same thin line weight as the outlines in cell 1, measured side by side. Nothing else changes; every line stays closed and clean.

Same size, same layout. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1052-lying

```text
Image 1 is a finished battle sprite sheet of one monster: five poses in ONE row (idle, attack, cast, hit, down). Image 2 is the illustration of the same monster. Redraw image 1 as the same sheet: same size, same layout, same drawing style, same outline thickness, same colors. Cells 1, 2, 3, 4 stay exactly as they are in image 1. ONLY cell 5 is drawn anew:

Cell 5, down: the stone bull has collapsed onto its belly, complete and in one piece, facing left. The belly touches the ground. The two front legs are stretched out forward to the left on the ground, flat, one beside the other, with the carved bands and square hooves clearly attached to the shoulders; the two hind legs are folded at the hip on the right with the hooves pointing backward. The head lies on the ground in front, chin down, with exactly the same shape as in cell 1: both horns, both ears, the wide muzzle with TWO clearly visible dark NOSTRILS, the bronze ring hanging from the NOSE between the two nostrils, and the wavy mouth BELOW the ring, not touching it. Hump, moss, turquoise spiral and tail as in cell 1. each eye is ONE single open spiral line winding outward like a snail shell, wavy mouth.

The new cell shows the same monster at the same scale as cell 1, on the same baseline, with a wide empty gap to its neighbors. Every facial feature of cell 1 is there with the same shape, size and place on the face. Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1060-arm

```text
Image 1 is a battle sprite of a leaping white tiger, swiping with its raised front paw at the left. Image 2 is the same tiger standing. Redraw image 1 as a clean, finished sprite: same size, position, pose, head, face, expression, body, stripes, tail, lower front leg and paw, hind legs, colors and line thickness.

Two things must be different from image 1:
1. The RAISED FORELEG at the left is too thin now. Make it a big, thick, heavy leg: as thick as the other front leg (the lower one), the same width all the way from the shoulder to the wrist, a sturdy tube with two or three wide dark stripes. It comes out from under the chin and chest and reaches left. Its paw stays as in image 1, open, with the palm facing the viewer (one large pink pad, three toes with small round pink pads, three short ivory claws), but bigger: as big as the paw of the lower front leg.
2. Clean lines. In image 1 the area under the chin, around the green cord, the wooden charm and the lower edge of the raised leg is dirty: jagged wobbly outline, black specks and smudges. Draw it fresh: one smooth, even, continuous dark outline along the lower edge of the raised leg up to the chest; a clean braided green cord with simple clear strands; a clean wooden charm with a small carved crown mark like in image 2, hanging from it. No specks, no smudges, no rough edges anywhere.

Everything has the same smooth, dark brown outline of even thickness as image 2. Exactly four legs.

Fully transparent background (PNG with a real alpha channel), one single tiger, no text, no shadow, no effects, no white border.
```

### 1060-attack

```text
Image 1 is a finished battle sprite sheet of one monster, a white tiger: five poses in ONE row. Redraw image 1 as the same sheet: same size, layout, style, outline thickness and colors. Cells 1, 3, 4 and 5 stay exactly as they are.

Redraw cell 2, the leaping attack. Problem now: the head has the right size, but the body behind it is too thin and too short and the legs are too small, so the tiger looks like a smaller, younger animal than in cell 1. In the new cell 2 it is the SAME big, heavy, powerful tiger as in cell 1:
- the head keeps exactly its present size, shape, angle and expression (mouth wide open, pink nose, slanted eyebrows, green cheek tufts, green cord with wooden charm);
- the chest, shoulders and torso are as thick as in cell 1 (the torso behind the head is as tall as in cell 1, broad shoulders visible above and behind the head) and the body is stretched long to the right, so the whole tiger in cell 2 is clearly LONGER than in cell 1;
- the legs are as thick and as long as in cell 1, with the same big round paws: one front paw raised high at the left with claws out to strike, the other front paw reaching forward and down, both hind legs stretched back behind the body and pushing off;
- the same thick striped tail as in cell 1, the same length, streaming up behind at the right;
- exactly four legs, a few wide stripes like in cell 1.
The leaping tiger fills its cell; keep a small empty gap to the neighbouring cells.

Fully transparent background (PNG with a real alpha channel), no text, no grid lines, no shadow, no effects, no white border.
```

### 1060-palm

```text
Image 1 is a finished battle sprite of a leaping white tiger, swiping with its raised front paw at the left.

Redraw image 1 exactly as it is: same size, position, pose, head, face, body, stripes, tail, the lower front paw, hind legs, colors, line thickness. Change ONLY the RAISED front paw at the far left. Now it shows the back of the paw, which is wrong: the paw is turned the wrong way round. It must be turned so that we see its UNDERSIDE, the palm with the pads, facing the viewer.

New raised paw: the same big, round, chubby paw of the same size at the end of the same striped foreleg, opened and lifted for a swipe, the palm facing the viewer:
- in the middle of the palm one large soft pink pad, a simple rounded bean / rounded triangle shape;
- three rounded toes in a neat fan along the upper-left edge of the paw, each toe with one small round pink pad;
- one small, short, smooth ivory claw at the tip of each toe, three claws of the same size, pointing outward (up-left and left), evenly spaced.
The pads are the same dusty pink as the tiger's nose, with a thin soft darker edge. The paw is a clean, simple shape, like a cute cartoon cat paw seen from below. The wrist joins the striped leg smoothly.

Fully transparent background (PNG with a real alpha channel), one single tiger, no text, no shadow, no effects, no white border.
```

### 1060-paws

```text
Image 1 is a finished battle sprite of a leaping white tiger. Image 2 is the same tiger standing; use it as the model for its paws.

Redraw image 1 exactly as it is: same size, position, pose, head, face, body, stripes, tail, hind legs, colors, line thickness. Change ONLY the two FRONT PAWS, which are deformed now (toes and claws are jumbled together, claws are too long and scattered).

New front paws, both drawn like the paws in image 2: one big, simple, round, chubby mitten-shaped paw, with exactly three rounded toes side by side, separated by two short curved lines, same cream color.
- Raised front paw at the left: seen from its back (top side), no pads visible, reaching forward to the left, the three toes at the left end of the paw. One small, short, smooth ivory claw comes out of the tip of each toe: three claws, all the same size, all pointing left and slightly down, evenly spaced.
- Lower front paw: the same round paw with three toes at its lower left end, one small, short ivory claw at the tip of each toe: three claws, all the same size, all pointing the same way, evenly spaced.
The claws are short, about one third of a toe long, simple rounded cones with the same dark outline. Both paws are about the same size as the front paws in image 2. The wrists join the striped legs smoothly.

Fully transparent background (PNG with a real alpha channel), one single tiger, no text, no shadow, no effects, no white border.
```

### 1065-attack

```text
Image 1 is the idle battle sprite of a city gate guard. Image 2 is his corrected portrait. Draw ONE new battle sprite of the same guard: the ATTACK pose. Same chibi proportions, same head size, same face, helmet, plume, armor, shield, boots, colors, and the same dark outline thickness as image 1. He faces left, the enemy is on the left.

Pose: a big heavy step forward to the left, the front leg (left) bent and planted, the back leg (right) stretched behind, body leaning forward to the left.
- The SHIELD stays in the same hand as in image 1, the hand at the LEFT side of the picture: held low in front of his left side, a bit lower than in image 1, so that his face and chest are visible. Same size.
- The MACE stays in the same hand as in image 1, the hand at the RIGHT side of the picture. That arm starts at his right-hand-side shoulder (right side of the picture), goes up beside the helmet with a bent elbow, the gloved fist is above and a little to the right of the helmet, gripping the shaft. The mace is raised for a mighty overhead blow: one short, thick, perfectly STRAIGHT brown shaft in a single line, brass pommel just below the fist, the round spiked brass head above the fist pointing up and slightly to the left. It does not cover the face or the plume.
- Natural arms of normal length: shoulder, elbow and wrist clearly connected; no arm comes out from behind the head.
Eyebrows slanted down, mouth open shouting under the mustache, nose clearly visible.

Exactly two arms, two legs, one shield, one mace. Fully transparent background (PNG with a real alpha channel), one single figure, no text, no shadow, no effects, no white border.
```

### 1065-idle

```text
Image 1 is one battle sprite (idle pose) of a city gate guard. Image 2 is his corrected portrait. Redraw image 1 exactly as it is: same size, position, chibi proportions, pose, face, helmet, plume, armor, shield, boots, colors, dark outline of the same thickness. Change ONLY the mace and the hand holding it, because in image 1 the shaft is broken into a bent V behind the neck.

New: the mace exactly as in image 2: one short, thick, perfectly STRAIGHT brown shaft in a single line, pommel at the lower left of the fist, spiked round brass head at the upper right, outside his shoulder and clear of the helmet. The gloved fist at the right side of the picture grips the shaft in front of his shoulder, elbow bent. Nothing passes behind the neck. The spiked head has the same size as in image 1.

Fully transparent background (PNG with a real alpha channel), one single figure, no text, no shadow, no effects, no white border.
```

### 1065-portrait-mace

```text
Image 1 is a finished portrait of a city gate guard. Redraw it exactly as it is: same size, position, pose, face, mustache, helmet, plume, armor, shield, boots, colors, painting style and line thickness. Change ONLY the mace and the hand that holds it.

Problem now: the shaft of the mace is broken: one piece runs from the pommel up to the neck, and another piece runs from the neck to the spiked head, like a bent V. That is wrong.

New mace: ONE short, thick, perfectly STRAIGHT brown wooden shaft, like a ruler, in one single line from end to end: at the lower end a round brass pommel, just above it the gloved fist gripping the shaft, at the upper end a brass collar and the round brass head with short spikes. The guard holds it in the same hand as now (the hand at the right side of the picture), the fist in front of his shoulder at the right, elbow bent, and the mace points diagonally UP AND TO THE RIGHT, away from his head: pommel at the lower left of the fist, spiked head at the upper right, above and outside his shoulder. The whole shaft is in front of the shoulder and fully visible between fist and head; nothing passes behind the neck or the helmet. The fist has four fingers wrapped around the shaft. The spiked head has the same size as now.

Everything stays inside the picture with a margin. Fully transparent background (PNG with a real alpha channel), no text, no shadow, no white border.
```

### 1067-cast-nose

```text
Image 1 is one finished battle sprite of a red-haired young warrior. Image 2 is the same warrior in his idle pose. Redraw image 1 exactly as it is: same size, position, pose, face, eyes, eyebrows, mouth, hair, headband, clothes, two sabers, colors and the same dark outline thickness.

Change ONLY one thing: in image 1 his NOSE is missing. Add the nose in the middle of the face, between the eyes and the open mouth: a small, clearly visible, slightly pointed cartoon nose like in image 2, pointing to the left, tanned skin color, with a short dark brown outline on its left and lower side. The eyes and the mouth keep their places.

Fully transparent background (PNG with a real alpha channel), one single figure, no text, no shadow, no effects, no white border.
```

### 1067-down-nose

```text
Image 1 is one finished battle sprite of a red-haired young warrior. Image 2 is the same warrior in his idle pose. Redraw image 1 exactly as it is: same size, position, pose, face, eyes, eyebrows, mouth, hair, headband, clothes, two sabers, colors and the same dark outline thickness.

Change ONLY one thing: in image 1 his NOSE is missing. Add the nose in the middle of the face, between the two dizzy eyes and the wavy mouth: a small, clearly visible, slightly pointed cartoon nose like in image 2, pointing to the left, tanned skin color, with a short dark brown outline on its left and lower side. The eyes and the mouth keep their places.

Fully transparent background (PNG with a real alpha channel), one single figure, no text, no shadow, no effects, no white border.
```

### 1068-attack-hollow

```text
Image 1 is one finished battle sprite of a living stone bell tower. Image 2 is its portrait. Redraw image 1 exactly as it is: same size, position, pose, tilt, face with the big stone nose, eyes and mouth, roof, arms, fists, feet, ivy, stone colors and the same thick dark outline.

Change ONLY the arch in the middle. In image 1 the space behind the bell is painted dark brown, like a closed dark room. That is wrong. The arch is HOLLOW, an open window right through the tower, as in image 2: you look through it and see whatever is behind the tower. So the whole opening around the bell must be FULLY TRANSPARENT (alpha 0), exactly like the background outside the tower: no dark fill, no shadow, no back wall.
- Inside the arch at the top: a short horizontal brown wooden beam, as in image 2, from which the bell hangs on its ring.
- The bell is a little SMALLER than in image 1, about two thirds of the width of the opening, with the same green-bronze color, clapper and swing direction as in image 1, so that there is a wide, clearly visible see-through gap on the left, on the right and below the bell.
- Only a narrow strip of the inner side of the stone arch is visible at the left edge of the opening, in stone color.

Fully transparent background (PNG with a real alpha channel), also inside the arch; one single creature, no text, no shadow, no effects, no white border.
```

### 1068-cast-bell

```text
Image 1 is one finished battle sprite of a living stone bell tower with a hollow, see-through arch. Image 2 is another pose of the same creature with the correct bell size. Redraw image 1 exactly as it is: same size, position, pose, face, roof, arms, fists, feet, ivy, wooden beam, stone colors and the same dark outline thickness.

Change ONLY the BELL: it is too big in image 1. Draw it SMALLER, the same size compared to the arch as in image 2: its widest part is only about HALF of the width of the opening, and it hangs from the beam in the center of the upper half of the opening. So there is a wide, open, see-through gap on the left, on the right and below the bell; the bell touches nothing but its ring. Same green-bronze color, same clapper, same tilt as in image 1.

The whole opening around the bell is FULLY TRANSPARENT (alpha 0), like the background outside: no dark fill, no shadow. Fully transparent background (PNG with a real alpha channel), one single creature, no text, no shadow, no effects, no white border.
```

### 1068-cast-hollow

```text
Image 1 is one finished battle sprite of a living stone bell tower. Image 2 is its portrait. Redraw image 1 exactly as it is: same size, position, pose, tilt, face with the big stone nose, eyes and mouth, roof, arms, fists, feet, ivy, stone colors and the same thick dark outline.

Change ONLY the arch in the middle. In image 1 the space behind the bell is painted dark brown, like a closed dark room. That is wrong. The arch is HOLLOW, an open window right through the tower, as in image 2: you look through it and see whatever is behind the tower. So the whole opening around the bell must be FULLY TRANSPARENT (alpha 0), exactly like the background outside the tower: no dark fill, no shadow, no back wall.
- Inside the arch at the top: a short horizontal brown wooden beam, as in image 2, from which the bell hangs on its ring.
- The bell is a little SMALLER than in image 1, about two thirds of the width of the opening, with the same green-bronze color, clapper and swing direction as in image 1, so that there is a wide, clearly visible see-through gap on the left, on the right and below the bell.
- Only a narrow strip of the inner side of the stone arch is visible at the left edge of the opening, in stone color.

Fully transparent background (PNG with a real alpha channel), also inside the arch; one single creature, no text, no shadow, no effects, no white border.
```

### 1068-down-nose

```text
Image 1 is one finished battle sprite of a collapsed living stone bell tower. Image 2 is the same creature standing. Redraw image 1 exactly as it is: same size, position, heap of stone blocks, roof, bell, ivy, fist, eyes, mouth, colors and the same dark outline thickness.

Change ONLY one thing: the NOSE is missing in image 1. Add the same big angular stone nose as in image 2, in the middle of the face, between the two dizzy eyes and the wavy mouth, tilted together with the head. The eyes and the mouth keep their places; the mouth may move down a little.

Fully transparent background (PNG with a real alpha channel), one single creature, no text, no shadow, no effects, no white border.
```

### 1068-hit-hollow

```text
Image 1 is one finished battle sprite of a living stone bell tower. Image 2 is its portrait. Redraw image 1 exactly as it is: same size, position, pose, tilt, face with the big stone nose, eyes and mouth, roof, arms, fists, feet, ivy, stone colors and the same thick dark outline.

Change ONLY the arch in the middle. In image 1 the space behind the bell is painted dark brown, like a closed dark room. That is wrong. The arch is HOLLOW, an open window right through the tower, as in image 2: you look through it and see whatever is behind the tower. So the whole opening around the bell must be FULLY TRANSPARENT (alpha 0), exactly like the background outside the tower: no dark fill, no shadow, no back wall.
- Inside the arch at the top: a short horizontal brown wooden beam, as in image 2, from which the bell hangs on its ring.
- The bell is a little SMALLER than in image 1, about two thirds of the width of the opening, with the same green-bronze color, clapper and swing direction as in image 1, so that there is a wide, clearly visible see-through gap on the left, on the right and below the bell.
- Only a narrow strip of the inner side of the stone arch is visible at the left edge of the opening, in stone color.

Fully transparent background (PNG with a real alpha channel), also inside the arch; one single creature, no text, no shadow, no effects, no white border.
```

### 1068-hit

```text
Image 1 is one battle sprite of a living stone bell tower that is hit and tilts backward to the right. Image 2 is the same creature standing, its correct build. Redraw image 1 with the same size, style, outline thickness, colors, the same tilted tower, blue roof with two loose roof tiles, arch with the bronze bell, ivy, lifted foot, and the same face expression (eyes squeezed shut drawn as > <, wavy mouth).

Two things are wrong in image 1 and must change:
1. The ARMS. In image 1 both arms come out on the left side, one of them reaches across the front of the tower. Correct: each arm belongs to its own side, attached at the shoulder exactly as in image 2. The arm on the LEFT side of the picture starts at the left shoulder edge of the tower and is flung out to the left, a little upward. The arm on the RIGHT side of the picture starts at the right shoulder edge, just below the ivy, and is flung out to the right, a little upward. No arm crosses the front of the tower, the arch or the bell. Both arms are as thick and as long as in image 2, with the same big square stone fists.
2. The NOSE is missing. Add the same big angular stone nose as in image 2, in the middle of the face, between the eyes and the mouth, tilted together with the head.

Exactly two arms and two short feet. Fully transparent background (PNG with a real alpha channel), one single creature, no text, no shadow, no effects, no white border.
```

### 1068-idle-bell

```text
Image 1 is one finished battle sprite of a living stone bell tower with a hollow, see-through arch. Image 2 is another pose of the same creature with the correct bell size. Redraw image 1 exactly as it is: same size, position, pose, face, roof, arms, fists, feet, ivy, wooden beam, stone colors and the same dark outline thickness.

Change ONLY the BELL: it is too big in image 1. Draw it SMALLER, the same size compared to the arch as in image 2: its widest part is only about HALF of the width of the opening, and it hangs from the beam in the center of the upper half of the opening. So there is a wide, open, see-through gap on the left, on the right and below the bell; the bell touches nothing but its ring. Same green-bronze color, same clapper, same tilt as in image 1.

The whole opening around the bell is FULLY TRANSPARENT (alpha 0), like the background outside: no dark fill, no shadow. Fully transparent background (PNG with a real alpha channel), one single creature, no text, no shadow, no effects, no white border.
```

### 1068-idle-hollow

```text
Image 1 is one finished battle sprite of a living stone bell tower. Image 2 is its portrait. Redraw image 1 exactly as it is: same size, position, pose, tilt, face with the big stone nose, eyes and mouth, roof, arms, fists, feet, ivy, stone colors and the same thick dark outline.

Change ONLY the arch in the middle. In image 1 the space behind the bell is painted dark brown, like a closed dark room. That is wrong. The arch is HOLLOW, an open window right through the tower, as in image 2: you look through it and see whatever is behind the tower. So the whole opening around the bell must be FULLY TRANSPARENT (alpha 0), exactly like the background outside the tower: no dark fill, no shadow, no back wall.
- Inside the arch at the top: a short horizontal brown wooden beam, as in image 2, from which the bell hangs on its ring.
- The bell is a little SMALLER than in image 1, about two thirds of the width of the opening, with the same green-bronze color, clapper and swing direction as in image 1, so that there is a wide, clearly visible see-through gap on the left, on the right and below the bell.
- Only a narrow strip of the inner side of the stone arch is visible at the left edge of the opening, in stone color.

Fully transparent background (PNG with a real alpha channel), also inside the arch; one single creature, no text, no shadow, no effects, no white border.
```

### 1073-down-wings

```text
Image 1 is one finished battle sprite of a heavenly messenger. Image 2 is the same messenger in the idle pose with the correct wings. Redraw image 1 exactly as it is: same size, pose, face, hair, halo, laurel, robe, hands, scroll, colors and the same dark outline thickness.

Change ONLY the WINGS: image 1 shows only four wings, but the messenger has EXACTLY SIX: three on the left side and three on the right side of the back, as in image 2: a top wing, a middle wing and a shorter bottom wing on each side, one below the other like a fan, clearly separated so that all six can be counted at a glance. All six wings hang down limply, the lower ones touching the ground. Each wing has four broad rounded feathers, white near the body, soft gold and rose at the tips. All grow from the back behind the shoulders.

Fully transparent background (PNG with a real alpha channel), one single figure, no text, no shadow, no effects, no white border.
```

### 1073-hit-wings

```text
Image 1 is one finished battle sprite of a heavenly messenger. Image 2 is the same messenger in the idle pose with the correct wings. Redraw image 1 exactly as it is: same size, pose, face, hair, halo, laurel, robe, hands, scroll, colors and the same dark outline thickness.

Change ONLY the WINGS: image 1 shows only four wings, but the messenger has EXACTLY SIX: three on the left side and three on the right side of the back, as in image 2: a top wing, a middle wing and a shorter bottom wing on each side, one below the other like a fan, clearly separated so that all six can be counted at a glance. All six wings are thrown forward and half folded. Each wing has four broad rounded feathers, white near the body, soft gold and rose at the tips. All grow from the back behind the shoulders.

Fully transparent background (PNG with a real alpha channel), one single figure, no text, no shadow, no effects, no white border.
```
