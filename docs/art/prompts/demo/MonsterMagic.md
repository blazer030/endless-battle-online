# 魔法王國 40 隻新怪物：立繪與戰鬥圖（Codex，2026-12-24 起）

清單、屬性、定位與技能在變更 `magic-kingdom-monsters` 的 `design.md`。畫風、規格沿用中央大陸，見 [MonsterCentral.md](MonsterCentral.md) 與 [MonsterRest.md](MonsterRest.md)。分四批：試鍊洞窟、幻獸森林、天空之城、最果之島；每批先給使用者看立繪，認可才產五格。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物」頁，一個地點一塊板子（`AssetsJMonster5` 起；產生器 `.design-work/work/assetlib/monster/build.py cave`）。
- 狀態：試鍊洞窟 10 隻，2026-12-24 使用者定案（含燈影蝙蝠翅膀統一成兩片）。幻獸森林立繪同日定案、五格進行中；天空之城、最果之島還沒開始。都還沒匯入 R2，也沒動內容清單。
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

學到的：

- 只用文字說「頭跟第 1 格一樣」，Codex 還是會重想一個頭。要保住頭、武器的形狀，把待機格的那一塊貼到底稿上，提示詞寫「這部分已經對了，照描」。
- 姿勢本身不對（翅膀怎麼收、從哪裡長）時，拼貼壓扁的零件會很怪，要整格重畫，一次出幾張給使用者挑。
- 骨架方向說不清楚時，請使用者在圖上畫線最快：線直接畫進底圖，提示詞說明每條線是哪根骨頭、從哪一點出發。
- 翅膀的片數、骨頭數要寫進立繪造型，立繪定案時就跟五格對一次。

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
