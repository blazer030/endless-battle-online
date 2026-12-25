# 末日王城 50 隻新怪物：立繪與戰鬥圖（Codex，2026-12-25 起）

名單由主 session 提供、使用者看過（「名單可以」）；編號是預定的，提案 `doom-kingdom-monsters` 寫好後以它為準。畫風、規格沿用前三個大區，見 [MonsterCentral.md](MonsterCentral.md)、[MonsterRest.md](MonsterRest.md)、[MonsterMagic.md](MonsterMagic.md) 與 [MonsterWild.md](MonsterWild.md)。分五批：灼熱荒漠、古代遺跡、久遠戰場、失落古船、血之魔域；每批先給使用者看立繪，認可才產五格。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物」頁，一個地點一塊板子（`AssetsJMonster13` 起；產生器 `.design-work/work/assetlib/monster/build.py desert`）。
- 狀態：灼熱荒漠 10 隻定案（使用者 2026-12-25：「可以，定案」）；其他四個地點還沒定案。
- 造型是 Claude 照名字、屬性、定位想的。

## 做法

工作檔在 `.design-work/work/monsters-doom/`。

1. 造型寫在 `specs.py`、五格動作寫在 `poses_<地點>.py`，`make.py` 套進中央大陸的範本，產生 `prompts/`。下面的動作文字是照定案的樣子更新過的。
2. `portraits.sh <編號…>` 產立繪，`sheets.sh <編號…>` 產五格；四條線並行，已有的檔案不會覆蓋。
3. 灼熱荒漠：`swap_d1.py`（換格）→ `sphinx_clean.py`（1133）→ `post.py` → 複製到 `out/before-eyes/` → `eyes.py`（只有 1125、1127、1129、1131、1132）→ `djinn_edge.py`（1132）。1133 用 `prompts/fix/1133-sheet2.txt` 五格一起重產的那張，不要再跑 `swap_d1.py` 的 1133。

## 修過的地方

| 編號 | 問題 | 怎麼修 |
|---|---|---|
| monster-1130 聖甲蟲將 | 使用者：「甲蟲的背怪怪的，也不要有鼻子」「都有點怪」 | 重畫七版立繪；使用者給一張站立甲蟲的圖說「可以參考」（只取結構，沒送出去），選庚版（`alt-1130g`）：殼就是身體、手臂粗大、沒有鼻子 |
| monster-1129 沙盜頭目 | 使用者：「頭目的確不像頭目」 | 年紀加大、黑鬍子、黑披風、下巴抬高（`alt-1129b`） |
| monster-1133 黃沙獅身獸 | 使用者：「獅身的臉可以用更有威嚴點的」 | 只換臉，改成國王臉加條紋鬍子（`alt-1133b`） |
| monster-1124、1126 | 倒下的眉毛、牙齒或臉不對 | 倒下重畫（`1124-down`、`1126-down`），顏色校到待機格 |
| monster-1129 沙盜頭目 | 倒下的眼睛跟臉融合 | 倒下重畫（`1129-down`） |
| monster-1131 熔砂炎獅 | 施法的眼睛太小 | 程式放大 |
| monster-1132 蜃樓燈神 | 受擊的方向要反過來，但神燈方向是對的 | 受擊重畫，不用水平翻轉（`1132-hit`） |
| monster-1133 黃沙獅身獸 | 使用者：「獅身獸應該沒有眼珠，然後倒下的眉王不見了，受擊的鼻子也歪歪的」；撲擊的爪子、花紋、前腳一直不對，單獨重畫撲擊九次 | 使用者：「5張一起重產我看看」→ 五格一起重產（`1133-sheet2`），附現在的五格當姿勢參考；爪子、臉、線條才一致 |
| 1125、1127、1129、1131、1132 | 倒下的眼睛是圈圈 | `eyes.py` |

學到的：

- 同一格修超過兩三次還不對，改成五格一起重產：附現在的五格當姿勢參考，把這幾輪定下來的規則全寫進提示詞，比單格修更一致。
- 單格重畫時附別隻的圖當身材參考，會把那隻的爪子大小也帶過來。
- 爪子寫「短短一片，貼在腳趾正面、在腳掌外框裡面」，不然會畫成掛在腳下的尖刺。
- 項圈、披肩要寫「蓋在肩膀上，前腳從下緣伸出來」，不然腳會從花紋上長出來。
- 「外框粗三分之一」這種寫法會過頭，用程式在兩倍大的圖上加粗或削細比較準。

## 待機高與離地高度（輸出像素，戰士 280；舞台上乘 0.5）

| 編號 | 怪物 | 待機高 | hover |
|---|---|---|---|
| monster-1124 | 沙海巨蠍 | 300 |  |
| monster-1125 | 蜃樓幻靈 | 300 | 45 |
| monster-1126 | 沙暴鷲王 | 325 | 30 |
| monster-1127 | 流沙巨像 | 365 |  |
| monster-1128 | 乾屍祭司 | 315 |  |
| monster-1129 | 沙盜頭目 | 310 |  |
| monster-1130 | 聖甲蟲將 | 325 |  |
| monster-1131 | 熔砂炎獅 | 325 |  |
| monster-1132 | 蜃樓燈神 | 350 |  |
| monster-1133 | 黃沙獅身獸 | 400 |  |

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

## 灼熱荒漠（`AssetsJMonster13`）

### 沙海巨蠍（monster-1124）

```text
name: GIANT SCORPION OF THE SAND SEA
design: a huge, armored, commanding scorpion, clearly a real SCORPION at first sight, standing high on its legs, facing left. A broad, low body of a few big, smooth, rounded armor plates in dark bronze-brown with sand-gold edges. On the front a broad blunt head with two dark eyes, heavy slanted brow ridges and a small stern mouth with two short blunt jaws. EXACTLY TWO strong arms with ONE big rounded PINCER each, both the same size, raised in front. Its main feature: ONE very thick TAIL of exactly five round segments rising from the rear at the right and arching high over the back, ending in ONE big, glossy violet poison STINGER pointing to the left. EXACTLY FOUR thick, jointed, pointed walking legs, two at the left and two at the right, clearly separated. A row of three short blunt golden spikes on the back. Ancient, armored, merciless. In all: two pincers, four legs, one tail. Not a crab, no eye stalks, no plume, no cape, no human body, no fur, no extra legs, no poison drops.
short: a huge armored scorpion with smooth dark bronze-brown plates with sand-gold edges, a broad blunt head with two dark eyes, slanted brow ridges and a small mouth between two short blunt pale jaws, three short golden spikes on the back, two arms with ONE big rounded pincer each, exactly four thick jointed pointed legs with golden tips and ONE very thick tail of round segments that arches high over the back and ends in ONE big violet stinger
hands: SCORPION RULE, for every cell: exactly TWO pincers of the same size, one at the left and one at the right; exactly FOUR legs, two at each side; ONE thick tail that always grows from the rear at the right, with the same number of round segments and ONE violet stinger; three golden spikes; the two pale jaws are always beside the mouth. 
(1) idle: standing high on the four legs, both pincers raised in front, the tail arched high over the back with the stinger pointing to the left; grim look, mouth closed;
(2) attack: leaning forward to the left, the thick tail swung far forward over the head so that the big violet stinger stabs to the left in front of the face toward the hero, both open pincers held low at the left and right; eyebrows slanted down, mouth open;
(3) cast: standing firmly on the four legs, both pincers wide open and raised high at the left and right of the head, the tail raised straight up like a tower with the violet stinger shining bright; brow ridges slanted down, mouth open;
(4) hit: shoved back to the right, all four legs braced on the ground, body tilted backward, both pincers flung up, the tail swung to the right; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: sunk flat on its belly on the ground, right side up and not turned over, the four legs limp and bent out to the sides, both pincers lying limp on the ground at the left and right, the tail lying limp on the ground behind it at the right with the stinger on the ground; same body and head size as in cell 1; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 蜃樓幻靈（monster-1125）

```text
name: MIRAGE PHANTOM
design: an elegant, deceptive spirit of the desert mirage, an adult in miniature, floating in the air, facing left. Its main feature: its whole body is ONE long, smooth, flowing VEIL of hot air, pale turquoise at the top fading to warm peach-gold at the bottom, narrowing into ONE long curled tip to the right, with only three or four big simple folds. The veil forms a loose hood around a smooth, pale ivory, mask-like face with a clearly visible small nose, two narrow dark eyes, slanted thin eyebrows and a small mocking smile. On top of the hood it carries, like a crown, ONE tiny floating golden desert PALACE with exactly three round onion domes, the middle one the biggest. EXACTLY TWO slim arms in long wide veil sleeves with simple four-fingered hands, one hand raised with the palm up toward the left. A thin golden necklace with one round turquoise. Beautiful, unreal, treacherous. No legs, no feet, no wings, no lamp, no water, no stars, no clouds, no hair.
short: an elegant floating mirage spirit: one long smooth flowing veil, pale turquoise at the top fading to warm peach-gold at the bottom, narrowing into ONE long curled tip to the right, a loose hood around a pale ivory face with a small nose and a mocking smile, two slim pale hands in wide veil sleeves, a thin golden necklace with one round turquoise and ONE tiny golden desert palace with exactly three onion domes floating just above the hood like a crown
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. MIRAGE RULE, for every cell: exactly two slim arms of normal length with wide sleeves; ONE veil body with ONE curled tip, no legs, no feet; hood always on; ONE small golden palace with three domes close above the hood, always the same size. In cells 1 to 4 she floats in the air. 
(1) idle: floating upright, one hand at the left raised with the palm up, the other arm at the side; mocking look, eyebrows slanted down, small closed smile;
(2) attack: gliding fast forward to the left, upper body leaning forward, one arm stretched straight to the left with spread fingers toward the hero, the other arm swung back, veil and tip streaming to the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, both arms raised to the left and right with open palms, the sleeves spread like two fans, the golden palace above the hood shining bright; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, body bent backward, both arms thrown up, the veil tip flying to the left, the little palace tilted; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the hood still on, the long veil flat on the ground with its limp curled tip at the LEFT end, the little golden palace lies toppled on the ground beside the hood; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 沙暴鷲王（monster-1126）

```text
name: VULTURE KING OF THE SANDSTORM
design: a huge, royal, battle-hardened desert VULTURE, flying upright with the body in a three-quarter view, facing left. EXACTLY TWO enormous broad WINGS, one on each side, raised and spread, dark umber-brown with one row of big simple sand-gold feathers at the edge, few and wide feathers. A bare, smooth, dusky-red head and long curved neck with a thick fluffy cream-white feather RUFF at the base of the neck like a royal collar. ONE big strong hooked dark beak with a visible nostril, two small sharp dark eyes, heavy slanted brow ridges. On the head a small natural crown of exactly three stiff golden feathers. A broad golden breastplate shaped like a half sun with one round red stone. Two strong feathered legs, each foot with three big dark curved claws in front, one short fan-shaped tail. Proud, patient, deadly. In all: one head, two wings, two legs, one tail. No four legs, no lion body, no arms, no hands, no weapon, no sand cloud.
short: a huge royal desert vulture with two enormous broad dark umber-brown wings edged with big sand-gold feathers, a bare dusky-red head and long curved neck, a thick fluffy cream-white feather ruff, ONE big hooked dark beak with a nostril, a crown of exactly three golden feathers, a golden half-sun breastplate with one round red stone, two strong feathered legs with dark claws and one short fan-shaped tail
hands: VULTURE RULE, for every cell: exactly TWO wings, one on each side, growing from the shoulders; exactly TWO legs, each foot with three front claws; one bare red neck of the same length and thickness, one hooked beak with nostril, three crown feathers, ruff and breastplate in every cell. In cells 1 to 4 it is in the air. No arms, no hands. 
(1) idle: flying upright with both wings raised and spread, legs hanging down; stern look, eyebrows slanted down, beak closed;
(2) attack: swooping forward to the left, both feet stretched out forward to the left toward the hero with wide open claws, both wings raised behind the body, neck pulled back; eyebrows slanted down, beak open;
(3) cast: flying upright, both wings swung forward and spread as wide as possible with the golden feathers fanned out, head thrown up, beak wide open in a scream, the red stone shining; eyebrows slanted down;
(4) hit: knocked back to the right in the air, body tilted backward, both wings flung up, legs kicked forward; eyes squeezed shut drawn as > <, beak a little open;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, the red neck lying on the ground, the beak pointing to the left, both wings lying limp and half open on the ground at the left and right, the golden feather crown bent, both feet limp; two eyes, each ONE single open spiral line winding outward like a snail shell (not closed rings), beak a little open;
```

### 流沙巨像（monster-1127）

```text
name: QUICKSAND COLOSSUS
design: a colossal, slow giant made of SAND and sandstone, enormously wide and heavy, facing left. The upper body is made of a few huge, rounded blocks of warm ochre sandstone with two or three simple carved bands of an ancient temple. Below the waist there are NO legs: the body becomes ONE broad smooth cone-shaped mound of flowing golden quicksand standing on the ground, with a few big simple curved flow lines. Its main feature: from both forearms and from the shoulders fine sand runs down in a few broad smooth streams like long sleeves; two gigantic square-fingered stone HANDS, both the same size. The head is ONE big, long, solemn carved stone face like an ancient king, with a flat smooth headcloth carved in stone falling to the shoulders, a clearly visible long broad nose, two deep dark eyes, heavy slanted brows, a closed straight mouth and one square stone chin beard. One corner of the headcloth is broken off. Ancient, patient, crushing. No sword, no moss, no lava, no ice, no crystals, no human skin, no wings.
short: a colossal giant of warm ochre sandstone and golden sand: a long solemn carved stone face with a long broad nose, a straight mouth and a square ribbed stone chin beard, a carved stone headcloth with one meander band and one broken upper corner, huge rounded stone shoulders and chest with one meander band, two gigantic square-fingered stone fists, sand streaming down from the shoulders and arms, and no legs but ONE broad cone-shaped mound of golden sand
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. SAND COLOSSUS RULE, for every cell: exactly two stone fists of the same gigantic size; NO legs, the body always ends below in ONE broad mound of golden sand on the ground; headcloth with the broken corner always at the RIGHT side; stone nose and chin beard in every cell. 
(1) idle: standing upright in the sand mound, both fists resting at the left and right; stern look, brows slanted down, mouth a straight line;
(2) attack: the upper body leaning far forward to the left, one gigantic fist punched straight forward to the left toward the hero, the other fist pulled back at the right, sand trailing from the arms; eyebrows slanted down, mouth open;
(3) cast: upright, both open stone hands raised at the left and right of the head with the palms up, broad smooth streams of golden sand running down from both hands into the mound; brows slanted down, mouth open;
(4) hit: pushed back to the right, upper body tilted backward, both fists flung up, two small stone splinters breaking off; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: broken apart into a low, wide heap of golden sand with the same rounded sandstone blocks half sunk in it, the two big fists lying in the sand at the left and right; exactly the same big stone head as in cell 1 lies whole on top in the middle of the heap, right side up, looking at the viewer, headcloth, nose and chin beard visible; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 乾屍祭司（monster-1128）

```text
name: MUMMY HIGH PRIEST
design: a dignified, ancient, undead high priest, a tall, thin MUMMY with a big head, standing upright, facing left. The whole body, arms, hands and face are wrapped in broad, clean, cream-beige linen bandages drawn as a few simple wide bands, with one loose end floating to the right. In the wrapped face there is a dark opening with two small glowing turquoise eyes, slanted wrapped brows, a clearly visible small nose bump under the bandages and a thin dark mouth line. On his head a tall, smooth, rounded white-and-gold priest CROWN with one golden sun disk in front. A very broad round golden COLLAR with rows of turquoise and dark red, a long pleated white linen skirt to the ankles with one wide turquoise-and-gold front panel, golden bracelets. A plain deep-red cape at the back. In the hand nearer to the left edge of the image he holds upright ONE straight golden STAFF ending in one simple big golden ring with a round turquoise ball in it. The other hand is laid flat on his chest. Solemn, cursed, wise. No skull, no snake, no animal head, no letters or picture signs, no wings, no exposed body, no blood.
short: a tall thin mummy high priest completely wrapped in broad clean cream-beige bandages, a dark eye slit with two glowing turquoise eyes, a small nose bump under the bandages and a thin mouth line, one loose bandage end floating to the right behind the head, a tall rounded white-and-gold crown with a golden sun, a very broad round golden collar with turquoise and dark red, golden bracelets, a long pleated white skirt with a turquoise-and-gold front panel, a deep-red cape and ONE straight golden staff ending in a golden ring with a round turquoise ball
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. MUMMY RULE, for every cell: exactly two bandaged arms and two bandaged feet; the staff is ALWAYS held in the hand on the LEFT side of the picture (cells 1 to 4), straight, always the same length and thickness; crown with sun, collar and cape in every cell. EYES: this monster has two simple glowing TURQUOISE oval eyes inside the dark slit instead of black dots. 
(1) idle: standing upright, the staff held vertically at the left, the other hand laid flat on the chest; solemn look, wrapped brows slanted down, mouth closed;
(2) attack: a big step to the left, the staff thrust forward to the left toward the hero with its ring end first, the other arm swung back, cape and loose bandage flying to the right; eyebrows slanted down, mouth open;
(3) cast: standing upright, the staff raised high at the left with the turquoise ball shining bright, the other arm stretched out to the right with the open palm up; brows slanted down, mouth open chanting;
(4) hit: knocked back to the right on one leg, body leaning backward, the staff arm flung out to the left, the other arm thrown up, cape flying; the turquoise eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the crown still on, the staff lies free and flat on the ground in front of him, nobody holds it, the cape flat under him; in the dark slit two eyes, each ONE single open turquoise spiral line winding outward like a snail shell (not closed rings), wavy mouth;
```

### 沙盜頭目（monster-1129）

```text
name: SAND BANDIT CHIEF
design: the feared, powerful CHIEF of the desert bandits, clearly the boss and not a young hero: a tall, imposing, battle-hardened adult man of about forty-five with a big head, broad shoulders and long strong limbs, standing upright with the chin raised, looking down on his enemy, facing left. Dark tanned skin, a hard, angular face with a clearly visible strong blunt nose, two narrow dark eyes, heavy slanted black eyebrows, a thick black mustache and a short, square, full black beard, one long scar across the cheek, a closed cold mouth. In the hand nearer to the left edge of the image he holds ONE enormous, very broad, curved SCIMITAR with a heavy steel blade and a golden guard, held upright in front of him. The other hand holds his belt. On his head a large black wrapped head cloth with a broad golden band and ONE long black feather at the front. A long, heavy black cloak with a golden border over both shoulders that reaches the ground behind him, one broad golden shoulder plate, a closed dark-crimson tunic to the knees, a broad golden belt with one red stone, wide black trousers, tall boots with golden tips, golden rings on his fingers. Cold, merciless, commanding. Only ONE sword. No boyish face, no smile of a hero, no mask, no shovel, no lantern, no camel, no gun, no coins, no bare chest.
short: an imposing bandit chief with tanned skin, a strong blunt nose, narrow eyes, heavy black eyebrows, a black mustache and a short full black beard, one scar on the cheek, a large black wrapped head cloth with a golden band, one golden brooch and ONE black feather, a long heavy black cloak with golden border, one golden shoulder plate, a dark-crimson tunic to the knees, a golden belt with one red stone, wide black trousers, golden pointed boots and ONE big broad curved steel scimitar with a golden guard
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. CHIEF RULE, for every cell: exactly two arms and two legs of normal length; ONE scimitar, always held in the hand on the LEFT side of the picture (cells 1 to 4), always the same length, width and curve; head cloth with feather, mustache, beard and black cloak in every cell; the scar always on the same cheek. 
(1) idle: standing upright, chin raised, the scimitar held upright at the left, the other hand on the belt; cold look, eyebrows slanted down, mouth closed;
(2) attack: a big lunge to the left, the scimitar slashed forward to the left toward the hero with a straight arm, the other arm swung back, the cloak flying to the right; eyebrows slanted down, mouth open;
(3) cast: standing upright, the scimitar raised straight up above the head in the hand at the left, its blade shining, the other arm stretched out to the right as if giving an order, the cloak rising; eyebrows slanted down, mouth wide open shouting;
(4) hit: knocked back to the right on one leg, body leaning backward, the scimitar arm flung out to the left, the other arm thrown up, cloak flying; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the head cloth still on, the cloak flat under him, the scimitar lies free and flat on the ground in front of his legs, nobody holds it; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 聖甲蟲將（monster-1130）

```text
name: SACRED SCARAB GENERAL
design: a mighty general that is a SCARAB BEETLE standing upright on two legs, a compact, powerful, heavily armored fighter, facing left. The hard beetle armor IS his body, he wears nothing and carries nothing on his back: ONE big, smooth, rounded, egg-shaped torso in matte lapis blue, its front made of four simple broad horizontal belly plates in gold, its two sides closed by two smooth blue wing covers that hug the body tightly like a closed coat, with a thin golden rim. The head is low and wide, set directly into the top of the torso without a neck, a smooth dark-blue dome with only a small face: two small dark eyes under heavy slanted golden brow plates, and below them ONE simple closed mouth line between two short blunt golden jaws; NO nose, NO beak. His main feature: from the front of the head rise EXACTLY TWO big, thick, smooth, golden HORNS that curve up and toward each other like a crescent moon, and between them, held by the horns, ONE round red SUN STONE. EXACTLY TWO very big, thick arms: thin dark upper arms, but enormous, rounded, barrel-shaped blue FOREARM shells with ONE golden band each, ending in a fist of three short blunt golden claws; the arm nearer to the left edge of the image is raised with a fist, the other arm hangs bent at his side with a fist. EXACTLY TWO short, sturdy, blue legs with round thigh plates and two golden claws on each foot, standing wide. Holy, disciplined, unbreakable. In all: two arms, two legs. No extra arms, no open wings, no separate shell or shield on the back, no cape, no weapon, no orange lines, no single long straight horn, no feelers, no cloth.
short: an upright armored scarab beetle general: ONE big smooth egg-shaped lapis-blue body with four broad golden belly plates and tight blue wing covers with a thin golden rim, a wide blue dome head set into the body without a neck, small dark eyes under thick slanted golden brow plates, a small mouth line between two short blunt golden jaws, NO nose, exactly two thick golden horns curving toward each other like a crescent moon with ONE round red sun stone floating between them, two arms with thin dark upper arms and enormous rounded blue forearms with one golden band and three golden claw fingers, two short blue legs with golden toes
hands: SCARAB RULE, for every cell: exactly two arms, both with the same enormous barrel-shaped forearm and one golden band; exactly two short legs; two golden horns with the red sun stone between them, the same size in every cell; four golden belly plates; NO nose in any cell; no weapon, no open wings, no shell standing off the back. 
(1) idle: standing upright with legs apart, the fist at the left raised, the other arm hanging bent at the side; stern look, brow plates slanted down, mouth closed;
(2) attack: a heavy step to the left, one enormous forearm punched straight forward to the left toward the hero, the other fist pulled back; eyebrows slanted down, mouth open;
(3) cast: standing firmly on both feet, both enormous forearms crossed in front of the chest like a shield, the red sun stone between the horns shining very bright; brow plates slanted down, mouth open;
(4) hit: knocked back to the right on one leg, body tilted backward, both forearms flung up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: knocked out, lying flat on the BACK on the ground: the head with the horns at the RIGHT end, the feet at the LEFT end, the golden belly up, the face turned toward the viewer in a three-quarter view, both enormous forearms limp on the ground; same head and same short wide body as in cell 1, only laid down; the red sun stone dim but still between the horns; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 熔砂炎獅（monster-1131）

```text
name: MOLTEN-SAND FLAME LION
design: a heroic, massive male LION, king of the burning desert, standing on FOUR strong legs with a deep chest, all four legs visible and clearly separated, body in a side view facing left, head high in a three-quarter view. Smooth, short, dark reddish-bronze fur with a lighter sand-colored muzzle and belly. Its main feature: a huge heavy MANE that looks like thick MOLTEN GLASS made of melted sand: a few big, smooth, rounded, overlapping drop-shaped locks, deep orange inside and glowing golden-yellow at the tips. A broad noble lion face with a big clearly visible dark nose, two small dark eyes, heavy slanted eyebrows, a closed mouth with two short fangs. On each front shoulder ONE smooth plate of dark amber glass. Broad dark paws with three big amber claws each. One long tail to the right ending in ONE big amber-orange glass drop. Royal, burning, fearless. In all: four legs, one tail. No horns, no wings, no lightning, no crown, no armor of metal, no crystals, no flames in the air, no rider.
short: a massive heroic lion with smooth reddish-bronze fur and a sand-colored muzzle and belly, a huge mane of big smooth drop-shaped flowing locks like molten glass, orange inside and golden-yellow at the tips, a big dark nose, two short fangs, ONE smooth dark-amber glass plate on each front shoulder, broad paws with amber claws and one tail ending in ONE big amber-orange glass drop
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. LION RULE, for every cell: exactly four legs of the same normal length and thickness, one tail with the glass drop, the huge flame-colored mane of the same size, the big dark nose in the middle of the face and the amber shoulder plates in every cell; it never stands on two legs. 
(1) idle: standing proudly on four legs, head high, tail raised at the right; stern look, eyebrows slanted down, mouth closed with two short fangs;
(2) attack: pouncing forward to the left, both front paws stretched out toward the hero with spread amber claws, hind legs pushing off, mane and tail streaming to the right; eyebrows slanted down, mouth open with fangs;
(3) cast: roaring, standing firmly on all four legs exactly as in cell 1, head pushed a little forward, the mane standing up and glowing brighter; eyebrows slanted down, mouth open the same size as in cell 2;
(4) hit: staying on all four legs and shoved back to the right: both front legs braced stiffly forward to the left, the body pulled back and low, the ears flat, the mane flying up; eyes squeezed shut drawn as > <, mouth a short wavy line, nose visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, the mane slack and darker orange, all four legs limp on the ground stretched forward and to the sides, the tail limp on the ground at the right; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth;
```

### 蜃樓燈神（monster-1132）

```text
name: DJINN OF THE MIRAGE LAMP
design: a mighty, haughty DJINN rising out of a magic oil lamp, an adult giant with a big head, very broad shoulders and strong thick arms, facing left. On the ground at the bottom stands ONE golden oil LAMP with a curved spout toward the left; out of the spout rises ONE thick smooth swirl of violet-to-orange smoke which grows wider and becomes his body from the waist up. Smooth deep-violet skin, a proud broad face with a clearly visible big straight nose, two glowing orange eyes with small dark pupils, thick slanted black eyebrows, a closed smirking mouth, a black curled beard ending in one point, two pointed ears with golden rings. Smooth bald head with ONE long black topknot bound with a golden ring, blowing to the right. A sleeveless, closed, deep-red vest with a broad golden border, broad golden arm rings on both wrists. The hand nearer to the left edge of the image is raised with the palm up and holds ONE simple round ball of orange fire. The other arm is bent with a fist at his side. Overwhelming, clever, fiery. No legs, no turban, no sword, no horns, no wings, no letters, no coins.
short: a mighty djinn with deep-violet skin, a bald head with ONE long black topknot in a golden ring, pointed ears with golden earrings, a big straight nose, thick black eyebrows, a black curled beard, very broad shoulders and strong arms with golden wrist bands, a sleeveless deep-red vest with golden border, and from the waist down ONE smooth violet-to-orange swirl of smoke that comes out of the spout of ONE golden oil lamp standing on the ground
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. DJINN RULE, for every cell: exactly two strong arms of normal length; NO legs; below the waist ONE smoke swirl that always ends in the spout of the ONE golden lamp on the ground; the lamp always has the same size; topknot, beard and vest in every cell. 
(1) idle: rising upright from the lamp, the hand at the left raised with the palm up and ONE ball of orange fire on it, the other arm bent with a fist at his side; haughty look, eyebrows slanted down, closed smirk;
(2) attack: the upper body shooting forward to the left out of the lamp, one big fist punched straight forward to the left toward the hero, the other fist pulled back, topknot flying to the right; eyebrows slanted down, mouth open;
(3) cast: rising upright, both arms raised to the left and right with open palms up, ONE ball of orange fire above each hand; eyebrows slanted down, mouth wide open laughing;
(4) hit: knocked back to the right, upper body bent backward, both arms thrown up, topknot flying to the left; eyes squeezed shut drawn as > <, wavy mouth, nose visible;
(5) down: knocked out, the upper body lying flat on the BACK on the ground: the head at the RIGHT end, chest and face up, the face turned a little toward the viewer in a three-quarter view with the nose and beard clearly visible, both arms limp on the ground, the smoke swirl thin and flat on the ground leading to the LEFT end, where the golden lamp lies tipped over on its side; same head and same body size as in cell 1; two eyes, each ONE single open dark spiral line winding outward like a snail shell (not closed rings), drawn directly on the violet skin, wavy mouth;
```

### 黃沙獅身獸（monster-1133）

```text
name: SPHINX OF THE GOLDEN SANDS
design: a rare, divine guardian beast, much richer and more majestic than any ordinary enemy: a colossal living SPHINX, sitting upright like a proud cat, facing left: the front legs straight, the hind legs folded under the body. A powerful smooth sand-golden LION body with big paws and golden claws. A stern, ageless human head of a king with warm bronze skin, a broad square face, a short straight nose, two plain glowing golden eyes without pupils with simple dark-blue eye lines, thick dark slanted eyebrows, a wide closed mouth and one straight, narrow, blue-and-gold striped royal chin beard. His main feature: a big, broad royal HEADCLOTH with wide simple stripes of deep blue and gold falling to both shoulders, on top a golden crown with ONE big round red SUN DISK between two short golden feathers. A very broad golden collar with turquoise and deep blue covers the whole chest like armor. EXACTLY TWO huge folded-up, raised WINGS behind the shoulders, golden with one row of big blue feathers and one row of big turquoise feathers, few and wide feathers. Golden rings on both front legs, one long lion tail to the right with a dark-blue tuft and a golden ring. Wise, divine, terrifying. In all: four legs, two wings, one tail, one head. No arms, no hands, no snake, no weapon, no pyramid, no letters or picture signs, not a statue.
short: a majestic colossal sphinx with a smooth sand-golden lion body, a stern bronze king face with a short straight nose, glowing golden eyes with dark-blue eye lines, dark slanted eyebrows, a closed mouth and ONE narrow blue-and-gold striped chin beard, a big blue-and-gold striped royal headcloth, a golden crown with ONE big round red sun disk between two short golden feathers, a very broad turquoise, blue and gold collar, exactly two raised wings with golden, blue and turquoise feathers, golden rings on the front legs, golden claws and one lion tail with a golden ring and a dark-blue tuft
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. SPHINX RULE, for every cell: exactly four lion legs of normal length and thickness, exactly TWO wings growing from the back behind the shoulders, one tail; headcloth, crown with the red sun disk, chin beard and collar in every cell; no arms, no hands. EYES: two plain solid GOLDEN oval eyes with a thin dark outline, WITHOUT any pupil, the same size and shape in cells 1, 2 and 3. Thick dark slanted eyebrows in ALL five cells. A small simple nose line exactly in the middle between the eyes and the mouth in ALL five cells. PAW RULE, for every cell: heavy, thick, sturdy lion legs of the same thickness in all cells, a golden ring on each front leg, and big rounded soft paws; two short curved lines separate three toes; each toe has ONE short plump golden teardrop claw lying flat on the FRONT FACE of the toe, inside the outline of the paw; the claws never stick out below the paw like spikes. The collar lies ON TOP of the chest and shoulders with one unbroken golden rim, the front legs come out from under it. 
(1) idle: sitting upright, front legs straight, hind legs folded under the body, wings raised, tail at the right; majestic look, eyebrows slanted down, mouth closed;
(2) attack: POUNCING to the left with the whole heavy body off the ground: the FAR front leg strikes, stretched forward to the left at chest height, the NEAR front leg is bent and tucked under the chest, both hind legs pushed back to the lower right, body thick and compact, wings raised and swept back, tail raised at the right; eyebrows slanted down, mouth wide open;
(3) cast: sitting upright exactly as in cell 1, both wings spread out wide to the left and right, the red sun disk on the crown shining very bright; eyebrows slanted down, mouth open;
(4) hit: standing on all four legs and shoved back to the right: both front legs braced stiffly forward to the left, the body pulled back and low, the headcloth flying, wings flung up; eyes squeezed shut drawn as > <, mouth a short wavy line, nose and chin beard visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, the crown and headcloth still on, all four legs limp on the ground, both wings lying limp on the ground, the tail limp at the right, the sun disk dim; two eyes, each ONE single open DARK-BROWN spiral line winding outward like a snail shell directly on the skin (no yellow, not closed rings), thick eyebrows above them, small nose, wavy mouth;
```

## 修圖提示詞

### 1124-down

```text
Image 1 is one cell of a battle sprite sheet: a giant scorpion that has collapsed on the ground. Image 2 is the same scorpion standing (its normal face). Redraw image 1 as the SAME picture, same pose, same size, same colors, same tail, same pincers, same legs, and change ONLY THE LOWER FACE: the two short, blunt, pale-golden JAWS that image 2 has on the left and on the right side of the mouth are missing in image 1. Add exactly these TWO jaws, one directly at the left end and one directly at the right end of the wavy mouth, hanging down over the lower edge of the face, the same shape, color and size as in image 2. To make room the two pincers on the ground may lie a little further apart. Keep the two dizzy eyes: each eye is ONE single open dark spiral line, not closed rings, both the same size. Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1126-down

```text
Image 1 is one cell of a battle sprite sheet: a royal vulture that has collapsed flat on its belly. Image 2 is the same vulture in its normal pose. Redraw image 1 as the SAME pose, same size, same colors, same head and beak at the left, same neck, same two limp wings, same foot, same tail, with ONE mistake corrected: the bird lies on its BELLY and we see its BACK, but the golden half-sun BREASTPLATE is drawn on top of its back. The breastplate is worn on the chest, so now it is hidden under the body: remove it completely from the back. The back is covered only with smooth dark umber-brown feathers like the wings, and the fluffy cream-white ruff lies around the base of the neck. At most a small golden edge of the breastplate may peek out below the ruff on the ground at the chest. No gold and no red stone on the back. The two dizzy eyes: each ONE single open dark spiral line drawn directly on the red skin, not closed rings, no colored disc. Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1129-down

```text
Image 1 is one cell of a battle sprite sheet: a bandit chief knocked out, lying on his back with the head at the right. Image 2 is the same man standing (his normal face). Redraw image 1 as the SAME picture, same pose, same size, same clothes, same colors, same sword on the ground, and correct ONLY THE FACE, whose nose has melted into the beard and disappeared. The head lies on its back: the top of the head cloth at the right, the beard at the left, the face turned toward the viewer in a three-quarter view. From right to left along the face there must be: the golden band of the head cloth, the two dizzy eyes one above the other, then the big, strong, blunt NOSE, clearly visible with its own dark outline, the same shape and size as in image 2, sticking UP and a little toward the left, then the thick black mustache directly under the nose, a small wavy mouth, then the black beard. The skin of the face is clean, no patches of skin inside the beard. The one scar stays on the cheek. Each eye is ONE single open dark spiral line, not closed rings, both the same size. Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1132-hit

```text
Image 1 is the same djinn in his normal pose: his FACE LOOKS TO THE LEFT edge of the image, and the spout of the golden lamp points to the left. Image 2 is the wrong old version of the pose we need: he is knocked back, but his face looks to the right, which is a mistake. Draw this SAME djinn as ONE new battle sprite cell: he is HIT by an enemy who stands at the LEFT and is knocked back to the RIGHT. The golden lamp stands on the ground exactly as in image 1, same size, spout to the left, and the same smoke swirl rises out of the spout. The upper body leans back to the right, both arms thrown up in the air at the left and right of the head with open hands. The FACE LOOKS TO THE LEFT edge of the image, exactly the same head direction as in image 1: the big nose points to the LEFT, the pointed ear with the golden earring is at the RIGHT side of the head, the black beard hangs at the left front, the black topknot flies to the left above the head. Eyes squeezed shut drawn as > <, thick slanted eyebrows, a wavy mouth. Same head size, same body size, same vest, same golden wrist bands, same colors as in image 1. Exactly two arms. No fire ball. Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1133-att

```text
Image 1 is one cell of a battle sprite sheet: a sphinx leaping to the left. Image 2 is the same sphinx sitting (its collar drawn correctly). Redraw image 1 as the SAME picture: same pose, same size, same position, same face, same crown, same wings, same tail, same colors, same outline thickness. Correct ONLY two places that are drawn badly:
(1) the RAISED FRONT PAW at the far left. It now has a strange claw and a black spot in the middle of the palm. Draw a clean, simple, thick lion paw reaching to the left, the same size and at the same place, seen from the outside like the other front paw: smooth plain golden fur, three round toes side by side at its left end, each toe with ONE golden claw pointing left and down, and two short simple lines between the toes. Exactly three claws on this paw. No claw, no spot, no pad and no hole in the middle of the paw.
(2) the broad COLLAR on the chest, between the chin beard, the raised front legs and the headcloth. The pattern there is broken into torn pieces. Draw it as one clean collar like in image 2: neat curved bands, one gold band, one band of blue and turquoise blocks, one gold band, one band of turquoise blocks, one gold rim; the front leg passes cleanly in front of it with one dark outline. No torn cloth, no sleeve around the leg, no gold spots.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-attb

```text
Image 1 is one cell of a battle sprite sheet: a sphinx leaping to the left. Redraw image 1 as the SAME picture in every detail: same pose, size, position, face, crown, headcloth, collar, wings, legs, tail, colors and outline thickness. Change ONLY the raised FAR front paw, the upper one at the far left edge: it shows only TWO golden claws. Draw it exactly like the lower front paw next to it: three round toes side by side at its left end, separated by two short curved lines, each toe with ONE golden claw pointing left and down, so EXACTLY THREE claws of the same size, clearly separated. The paw may be a little higher and larger so that all three toes are visible. The lower front paw keeps its three claws.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-attc

```text
Image 1 is one cell of a battle sprite sheet: a sphinx (lion body, human face) leaping to the left. Image 2 is the same sphinx sitting: look at how its broad collar lies ON TOP of the chest and shoulders, and the front legs come out from UNDER the lower gold rim of the collar.
Redraw image 1 as the SAME picture: same pose, size, position, face, crown, headcloth, wings, body, hind legs, tail, colors and outline thickness, both front paws in the same place with three golden claws each. Correct ONLY how the NEAR front leg (the lower one) joins the body. Now this leg ends in a closed round end lying on top of the collar, so it looks like a separate sausage growing out of the collar pattern. That is wrong.
Correct drawing: the collar lies over the shoulder. The lower gold rim of the collar is one unbroken curve that passes IN FRONT of the top of the near front leg. The leg starts at the lion's shoulder, below and behind that gold rim, and reaches forward to the left. The golden fur of the leg flows into the golden fur of the chest and belly: the underside line of the leg curves smoothly into the belly line (an armpit), and there is NO outline closing the upper end of the leg. No part of the leg covers the collar pattern. The collar is a little shorter so that the furry shoulder is visible below it. The far front leg also comes out from under the collar.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-attd

```text
Image 1 is one cell of a battle sprite sheet: a sphinx (lion body, human face) leaping to the left. Image 2 is the same sphinx sitting, for its colors and the thickness of its legs.
Redraw image 1 as the SAME picture: same leap, size, face, crown, headcloth, chin beard, collar, wings, body, hind legs, tail, colors and outline thickness. The collar still lies on top of the chest with one unbroken gold rim. Change ONLY the two front legs:
(1) The FAR front leg (the upper one, at the far left) is the striking leg: it reaches straight forward to the left, clearly LONGER than now, a strong full-length lion leg of even thickness coming out from under the collar, with a big paw and exactly three golden claws.
(2) The NEAR front leg (the lower one) does NOT reach forward any more. It is bent and tucked under the chest: the furry shoulder and upper leg come out from under the gold rim of the collar and go down, the elbow points back to the right, and the forearm folds forward so the relaxed paw hangs just below the chest, well behind the striking paw. It has normal leg length and thickness, a gold band around the wrist like the hind leg, and a paw with three small golden claws pointing down. The fur of the shoulder flows into the chest and belly without a closed outline at its top.
Exactly two front legs and two hind legs.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-atte

```text
Image 1 is one cell of a battle sprite sheet: a sphinx (lion body, human face) leaping to the left. Image 2 is the same sphinx sitting: look how thick and sturdy its front legs are.
Redraw image 1 as the SAME picture: same leap, size, face, crown, headcloth, chin beard, collar, wings, body, hind legs, tail, colors and outline thickness, same pose of all legs. Change ONLY the THICKNESS of the two front legs, which are too thin for this heavy lion:
(1) The front leg reaching to the left: about one and a half times as thick as now along its whole length, a powerful lion foreleg, thickest at the shoulder where it comes out from under the collar and only slightly narrower at the wrist, with a big heavy paw that is a little wider than the wrist and three golden claws. Same length as now.
(2) The bent front leg under the chest: also about one and a half times as thick, a round strong upper arm and a thick short forearm, a wide gold band around the wrist, a big paw with three golden claws pointing down.
Both legs are as thick as the hind leg. No thin human arms.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-attf

```text
Draw ONE new battle pose of the sphinx from image 1. Image 1 is the sphinx sitting (cute chibi sticker style: use exactly this face, crown, headcloth, chin beard, collar, wings, tail, colors, flat matte shading and thick dark brown outline). Image 2 is its portrait, for details only. Image 3 is a different lion pouncing: use only its BODY BUILD (heavy, compact, thick strong legs, big paws), not its face, mane, fire or colors.
Pose: the sphinx POUNCES to the LEFT. Three-quarter view, facing left like image 1. The whole body leans forward and is off the ground, hind legs pushing back to the lower right.
- The far front leg strikes: stretched forward to the left at chest height, thick and powerful like a heavy lion foreleg, big paw with exactly three golden claws.
- The near front leg is not stretched forward: bent and tucked under the chest, as thick as the other one, gold band on the wrist, big paw with three golden claws.
- Two thick hind legs with gold bands and big paws, stretched back.
- The body is one solid, heavy, rounded lion body, thick chest and belly, not long and not thin. The legs flow out of the shoulders and hips naturally.
- The broad collar (gold rim, turquoise blocks, gold band, blue blocks) lies on top of the chest and shoulders with one unbroken gold rim; the front legs come out from under it.
- Head as large compared with the body as in image 1. Angry face: plain golden oval eyes WITHOUT pupils, thick dark angled eyebrows, small simple nose line, open shouting mouth. Crown with the red sun disc upright on the head, striped headcloth blowing back.
- Two wings (gold, blue and turquoise feathers) raised and swept back behind the shoulders. Lion tail with a gold ring and a blue tuft behind.
Exactly two front legs, two hind legs, two wings, one tail.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no effects, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-attg

```text
Image 1 is one cell of a battle sprite sheet: a sphinx pouncing to the left. Image 2 is the same sphinx sitting: look how SMALL its golden claws are.
Redraw image 1 as the SAME picture in every detail: same pose, size, position, face, crown, headcloth, collar, wings, body, legs, paws, bands, tail, colors, shading and outline thickness. Change ONLY the golden CLAWS on all four paws: they are much too big. Make every claw about HALF as long and half as wide as now, small short golden claws like in image 2, each one sitting at the front end of its toe; the round furry toes become visible where the big claws were. Still three claws on every paw. The paws themselves keep their size and shape.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-atth

```text
Image 1 is one cell of a battle sprite sheet: a sphinx pouncing to the left. Image 2 shows the same sphinx sitting: its golden claws have the RIGHT size: curved, pointed, clearly visible, about as long as one THIRD of the paw's height, one claw covering the front of each toe.
Redraw image 1 as the SAME picture in every detail: same pose, size, position, face, crown, headcloth, collar, wings, body, legs, paws, bands, tail, colors, shading and outline thickness. Change ONLY the golden CLAWS on all four paws: they are a little too big and too fat. Make them about 30 percent smaller, slimmer curved pointed claws like in image 2. They must stay clearly visible lion claws, NOT tiny dots. Exactly three claws on every paw. The paws themselves keep their size and shape.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-atti

```text
Image 1 is one cell of a battle sprite sheet: a sphinx pouncing to the left. Image 2 is a close-up of two PAWS of the same sphinx from another cell: these paws are drawn correctly.
Redraw image 1 as the SAME picture: same pose, size, position, face, crown, headcloth, beard, collar, wings, body, legs, gold bands, tail, colors and shading. Change ONLY the four PAWS so that they are drawn exactly like the paws in image 2:
- a rounded, soft, compact lion paw; two short curved lines separate three toes;
- each toe has ONE claw that is a short, plump, golden TEARDROP lying flat ON THE FRONT FACE of the toe, inside the outline of the paw, with a thin dark line around it; only its tip touches the lower edge of the toe;
- the claws do NOT hang down or stick out below the paw like spikes or fringes; the lower outline of the paw is one smooth, slightly wavy line.
All four paws in this way: the striking paw on the left, the bent front paw, and both hind paws, each turned in the direction of its leg. Three claws on each paw, all the same size as in image 2 compared with the paw.
The dark brown outer outline of the whole figure is bold, about one third thicker than in image 1.
Background: fully transparent (PNG with a real alpha channel): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Aspect ratio 1:1.
```

### 1133-sheet2

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a majestic colossal sphinx with a smooth sand-golden lion body, a stern bronze king face with a short straight nose, glowing golden eyes with dark-blue eye lines, dark slanted eyebrows, a closed mouth and ONE narrow blue-and-gold striped chin beard, a big blue-and-gold striped royal headcloth, a golden crown with ONE big round red sun disk between two short golden feathers, a very broad turquoise, blue and gold collar, exactly two raised wings with golden, blue and turquoise feathers, golden rings on the front legs, golden claws and one lion tail with a golden ring and a dark-blue tuft. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 shows the five poses, the layout and the relative size of the cells: its cells were drawn at different times. Draw all five again from scratch as ONE set by one hand, so that face, crown, headcloth, collar, wings, legs, paws, claws, line thickness and colors are identical in every cell.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. POSE RULES, for every cell: arms, legs and vines keep the same length as in image 2; accessories (hats, helmets, scarves) keep the same angle as in cell 1 unless a cell says otherwise; every facial feature of image 2 (both eyes, mouth, and nose, nose hole, beard or fangs if it has them) is drawn in ALL five cells, including cells 4 and 5; hands, horns, wings and tails keep the same shape and number as in image 2; the attack must clearly show which body part or weapon strikes. FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. SPHINX RULE, for every cell: exactly four lion legs of normal length and thickness, exactly TWO wings growing from the back behind the shoulders, one tail; headcloth, crown with the red sun disk, chin beard and collar in every cell; no arms, no hands. EYES: two plain solid GOLDEN oval eyes with a thin dark outline, WITHOUT any pupil, the same size and shape in cells 1, 2 and 3. Thick dark slanted eyebrows in ALL five cells. A small simple nose line exactly in the middle between the eyes and the mouth in ALL five cells.
PAW RULE, for every cell: heavy, thick, sturdy lion legs of the same thickness in all cells, a golden ring on each front leg, and big rounded soft paws; two short curved lines separate three toes; each toe has ONE short plump golden teardrop claw lying flat on the FRONT FACE of the toe, inside the outline of the paw; the claws never stick out below the paw like spikes. The collar lies ON TOP of the chest and shoulders with one unbroken golden rim, the front legs come out from under it.

(1) idle: sitting upright, front legs straight, hind legs folded under the body, wings raised, tail at the right; majestic look, eyebrows slanted down, mouth closed;
(2) attack: POUNCING to the left with the whole heavy body off the ground: the FAR front leg strikes, stretched forward to the left at chest height, the NEAR front leg is bent and tucked under the chest, both hind legs pushed back to the lower right, body thick and compact, wings raised and swept back, tail raised at the right; eyebrows slanted down, mouth wide open;
(3) cast: sitting upright exactly as in cell 1, both wings spread out wide to the left and right, the red sun disk on the crown shining very bright; eyebrows slanted down, mouth open;
(4) hit: standing on all four legs and shoved back to the right: both front legs braced stiffly forward to the left, the body pulled back and low, the headcloth flying, wings flung up; eyes squeezed shut drawn as > <, mouth a short wavy line, nose and chin beard visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, the crown and headcloth still on, all four legs limp on the ground, both wings lying limp on the ground, the tail limp at the right, the sun disk dim; two eyes, each ONE single open DARK-BROWN spiral line winding outward like a snail shell directly on the skin (no yellow, not closed rings), thick eyebrows above them, small nose, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### alt-1129a

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SAND BANDIT CHIEF, the feared, powerful CHIEF of the desert bandits, clearly the boss and not a young hero: a big, burly, broad-shouldered adult man of about fifty with a big head, a thick neck, a strong round belly and thick arms, standing with his legs apart, facing left. Tanned, weathered skin, a wide hard face with a clearly visible broad blunt nose, two small dark eyes, very thick slanted black eyebrows, a full, thick, black beard with one gray streak tied with a golden ring, a black eye patch over ONE eye and a grim closed mouth. In the hand nearer to the left edge of the image he holds ONE enormous, very broad, curved SCIMITAR with a heavy steel blade and a golden guard, its back resting on his shoulder. The other hand is a big fist on his hip. On his head a big dark-crimson wrapped head cloth with ONE long end hanging to the right. A heavy dark-brown fur collar over a long dark-crimson coat with a broad golden border, open over a closed cream shirt, a very broad black leather belt with a huge round golden buckle, wide sand-colored trousers, heavy dark boots, broad golden bracelets, golden earrings. Brutal, rich, commanding. Only ONE sword. No boyish face, no smile of a hero, no mask, no shovel, no lantern, no camel, no gun, no coins, no bare chest.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1129b

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SAND BANDIT CHIEF, the feared, powerful CHIEF of the desert bandits, clearly the boss and not a young hero: a tall, imposing, battle-hardened adult man of about forty-five with a big head, broad shoulders and long strong limbs, standing upright with the chin raised, looking down on his enemy, facing left. Dark tanned skin, a hard, angular face with a clearly visible strong blunt nose, two narrow dark eyes, heavy slanted black eyebrows, a thick black mustache and a short, square, full black beard, one long scar across the cheek, a closed cold mouth. In the hand nearer to the left edge of the image he holds ONE enormous, very broad, curved SCIMITAR with a heavy steel blade and a golden guard, held upright in front of him. The other hand holds his belt. On his head a large black wrapped head cloth with a broad golden band and ONE long black feather at the front. A long, heavy black cloak with a golden border over both shoulders that reaches the ground behind him, one broad golden shoulder plate, a closed dark-crimson tunic to the knees, a broad golden belt with one red stone, wide black trousers, tall boots with golden tips, golden rings on his fingers. Cold, merciless, commanding. Only ONE sword. No boyish face, no smile of a hero, no mask, no shovel, no lantern, no camel, no gun, no coins, no bare chest.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1130a

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SACRED SCARAB GENERAL, a mighty general that is a real SCARAB BEETLE standing upright like a warrior on TWO short thick armored legs, very broad and heavily armored, facing left. His main feature: a huge, round, domed, matte lapis-BLUE beetle SHELL that has grown firmly onto his whole back, like the shell of a beetle or a turtle: it begins directly at the shoulders, bulges out evenly behind him and ends above the legs, so that from the front its smooth round edge is seen as one even arc around the body, on the left side a narrow strip and on the right side a wider strip. One golden rim along its edge. It is solid and thick, part of the body. The head is clearly a BEETLE head, low and wide, set directly between the shoulders without a neck: a smooth dark-blue dome, on its front edge ONE low, wide golden plate with five short blunt teeth, flat like the edge of a shovel, pointing forward, two small dark eyes with heavy slanted brow ridges, two short thick feelers each ending in a small golden fan, and below the eyes only two short blunt golden jaws like pincers that close the mouth. The face has NO nose, NO beak and NO cheeks, the area between the eyes is completely smooth. A golden chest plate of three broad rounded plates with ONE big round red sun stone in the middle. EXACTLY TWO strong, thick, blue-and-gold armored arms with simple gauntlet hands. In the hand nearer to the left edge of the image he holds a short, thick golden MACE whose head is one big smooth golden ball like a sun. The other hand is a fist. Loyal, holy, immovable. In all: two arms, two legs, two feelers. No extra arms, no open wings, no cape, no cloth, no shield, no rooster comb, no bird face, no rhinoceros horn.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1130b

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SACRED SCARAB GENERAL, a mighty general that is a real SCARAB BEETLE standing upright like a warrior on TWO short thick armored legs, very broad and heavily armored, facing left. The body is turned further to the left, almost a side view, so that his back can be seen well. His main feature: a huge, high, round, domed, matte lapis-BLUE beetle SHELL that covers his whole back from the shoulders to above the legs and is part of the body, made of two smooth wing covers that meet in ONE straight golden line running down the middle of the back, with a golden rim along the lower edge and one small blue plate at the shoulders. The curve is round and even like half a ball. The head is clearly a BEETLE head, low and wide, set directly between the shoulders without a neck: a smooth dark-blue dome, on its front edge ONE low, wide golden plate with five short blunt teeth, flat like the edge of a shovel, pointing forward, two small dark eyes with heavy slanted brow ridges, two short thick feelers each ending in a small golden fan, and below the eyes only two short blunt golden jaws like pincers that close the mouth. The face has NO nose, NO beak and NO cheeks, the area between the eyes is completely smooth. A golden chest plate of three broad rounded plates with ONE big round red sun stone in the middle. EXACTLY TWO strong, thick, blue-and-gold armored arms with simple gauntlet hands. In the hand nearer to the left edge of the image he holds a short, thick golden MACE whose head is one big smooth golden ball like a sun. The other hand is a fist. Loyal, holy, immovable. In all: two arms, two legs, two feelers. No extra arms, no open wings, no cape, no cloth, no shield, no rooster comb, no bird face, no rhinoceros horn.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1130c

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SACRED SCARAB GENERAL, a gigantic, armored, holy SCARAB BEETLE, a real beetle and not a human shape, standing firmly on its legs like a living fortress, body in a side view facing left, head in a three-quarter view. Its main feature: ONE very big, high, smooth, perfectly rounded dome-shaped back SHELL in matte lapis blue that makes up most of the body, with ONE straight golden line running along it from front to back and a broad golden rim along the lower edge; on the side of the shell ONE big simple golden sun emblem. In front of it one broad golden neck plate with ONE round red sun stone. A low, wide, dark-blue beetle head with a flat golden shovel edge at the front with five short blunt teeth, two small dark eyes with heavy slanted brow ridges and two short feelers with golden fan tips. NO nose, NO beak. EXACTLY FOUR thick, short, strong armored legs, dark blue with golden bands and blunt golden claws, all four visible and clearly separated. Holy, loyal, immovable. In all: four legs, two feelers. No arms, no hands, no weapon, no open wings, no leaves, no tail, not a turtle.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1130d

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SACRED SCARAB GENERAL, a proud, holy general in SCARAB ARMOR, a tall, broad-shouldered armored WARRIOR with human proportions, a big head and strong straight limbs, standing upright on two legs, facing left. He is completely covered in smooth matte lapis-BLUE plate armor with golden edges. His main feature is the helmet, shaped like a scarab: a smooth closed blue dome helmet with ONE wide half-round golden crest on top holding ONE round red sun stone, two short curved golden horns like beetle jaws at the sides, and one dark horizontal eye opening in which two small glowing golden eyes with a stern slant can be seen; no nose, no mouth. Two big, smooth, rounded, blue-and-gold shoulder plates shaped like beetle wing covers. A golden chest plate with ONE big golden scarab emblem with short spread wings, a broad golden belt, a white pleated linen kilt to the knees with a blue-and-gold front panel, armored boots. In the hand nearer to the left edge of the image he holds upright ONE long straight golden SPEAR with a broad leaf-shaped blade. The other hand is a fist. Nothing on his back. Noble, disciplined, unbreakable. No beetle shell on the back, no cape, no feelers, no shield, no wings, no animal head.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1130e

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SACRED SCARAB GENERAL, a divine winged SCARAB BEETLE, a real beetle and not a human shape, flying upright and seen almost from the front, slightly turned to the left, nearly symmetrical like a royal jewel. A big, smooth, round, lapis-BLUE beetle body with a golden belly of four simple broad bands. Its two smooth blue wing covers with golden edges are OPEN and raised to the left and to the right like two shields, and below them EXACTLY TWO long, broad WINGS, one on each side, each made of a few big simple feathers in turquoise, deep blue and gold. A low, wide, dark-blue head with a flat golden half-round shovel edge with five short blunt teeth on top, two small dark eyes with heavy slanted brow ridges and two short blunt golden jaws; NO nose, NO beak. With its EXACTLY TWO strong front legs it holds up ONE big, smooth, red-golden SUN BALL above its head. EXACTLY TWO more short legs with golden claws hang below. Holy, armored, radiant. In all: two wing covers, two wings, four legs, one sun ball. No human body, no hands, no weapon, no crown, no tail, no leaves, no light rays.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1130f

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SACRED SCARAB GENERAL, a mighty general that is a SCARAB BEETLE standing upright on two legs, a compact, powerful, heavily armored fighter, facing left. The hard beetle armor IS his body, he wears nothing and carries nothing on his back: ONE big, smooth, rounded, egg-shaped torso in matte lapis blue, its front made of four simple broad horizontal belly plates in gold, its two sides closed by two smooth blue wing covers that hug the body tightly like a closed coat, with a thin golden rim. The head is low and wide, set directly into the top of the torso without a neck, a smooth dark-blue dome with only a small face: two small dark eyes under heavy slanted golden brow plates, and below them ONE simple closed mouth line between two short blunt golden jaws; NO nose, NO beak. His main feature: on the front of the head ONE wide, flat, half-round golden shovel CREST like a rising half sun with exactly five short, blunt, thick points, and in the middle of it ONE round red SUN STONE. EXACTLY TWO very big, thick arms: thin dark upper arms, but enormous, rounded, barrel-shaped blue FOREARM shells with ONE golden band each, ending in a fist of three short blunt golden claws; both fists are raised in front of the chest like a boxer. EXACTLY TWO short, sturdy, blue legs with round thigh plates and two golden claws on each foot, standing wide. Holy, disciplined, unbreakable. In all: two arms, two legs. No extra arms, no open wings, no separate shell or shield on the back, no cape, no weapon, no orange lines, no single long straight horn, no feelers, no cloth.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1130g

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SACRED SCARAB GENERAL, a mighty general that is a SCARAB BEETLE standing upright on two legs, a compact, powerful, heavily armored fighter, facing left. The hard beetle armor IS his body, he wears nothing and carries nothing on his back: ONE big, smooth, rounded, egg-shaped torso in matte lapis blue, its front made of four simple broad horizontal belly plates in gold, its two sides closed by two smooth blue wing covers that hug the body tightly like a closed coat, with a thin golden rim. The head is low and wide, set directly into the top of the torso without a neck, a smooth dark-blue dome with only a small face: two small dark eyes under heavy slanted golden brow plates, and below them ONE simple closed mouth line between two short blunt golden jaws; NO nose, NO beak. His main feature: from the front of the head rise EXACTLY TWO big, thick, smooth, golden HORNS that curve up and toward each other like a crescent moon, and between them, held by the horns, ONE round red SUN STONE. EXACTLY TWO very big, thick arms: thin dark upper arms, but enormous, rounded, barrel-shaped blue FOREARM shells with ONE golden band each, ending in a fist of three short blunt golden claws; the arm nearer to the left edge of the image is raised with a fist, the other arm hangs bent at his side with a fist. EXACTLY TWO short, sturdy, blue legs with round thigh plates and two golden claws on each foot, standing wide. Holy, disciplined, unbreakable. In all: two arms, two legs. No extra arms, no open wings, no separate shell or shield on the back, no cape, no weapon, no orange lines, no single long straight horn, no feelers, no cloth.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1131b

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a MOLTEN-SAND FLAME LION, a massive old male LION made for the burning desert, clearly different from a normal fire lion: his body is covered with BLACK VOLCANIC GLASS. Walking slowly to the left with his head LOW and forward like a stalking hunter, shoulders higher than the head, four thick legs clearly separated, side view facing left, head in a three-quarter view. Smooth charcoal-black matte body. His main feature: a MANE of big, broad, smooth, blunt BLACK OBSIDIAN GLASS plates that lie backward around the head like a heavy collar, each plate with only its edge glowing deep orange. A few simple wide glowing orange lines of molten sand run between the armor-like plates on his shoulders and back. A dark broad lion face with a clearly visible grey nose, two small glowing plain orange eyes, heavy slanted brow, two strong upper fangs. Big black paws with three orange claws each. Tail ends in ONE black glass point with an orange edge. Heavy, silent, menacing. Overall color: BLACK with small orange accents, NO yellow or orange hair, NO flames. In all: four legs, one tail. No horns, no wings, no metal, no rider.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1131c

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a MOLTEN-SAND FLAME LION, a huge proud male LION of living desert SAND and GLASS, SITTING UPRIGHT like a king facing left, chest out, two straight front legs, side view turned a little to the front, head high in a three-quarter view. Pale SAND-BEIGE short fur with darker brown lower legs. His main feature: an enormous MANE like a round SUN DISC around the head: about ten big, broad, blunt, smooth rays of semi-matte GLASS arranged evenly like the petals of a sunflower, deep RED at the root and dark crimson at the tips, with one thin golden edge. On the chest ONE big round red-hot sun stone grown into the fur. A broad noble lion face with a clearly visible dark brown nose, two small dark eyes, heavy slanted eyebrows, closed mouth with two short fangs. Three big dark claws on each paw. The long tail ends in ONE red glass sun-ray tuft. Overall colors: pale beige and dark crimson, NOT orange hair, NO flames. In all: four legs, one tail. No horns, no wings, no crown, no collar, no clothes, no rider.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1131d

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a MOLTEN-SAND JACKAL, a tall, muscular desert JACKAL beast, NOT a lion: a guardian jackal of the burning sands standing on FOUR long strong legs, clearly separated, side view facing left, head high in a three-quarter view. Smooth deep DARK-BROWN almost black fur on head, back and legs, sand-colored chest and belly. A long narrow jackal muzzle with a clearly visible black nose, two very tall upright pointed ears, two small dark eyes with heavy slanted eyebrows, closed mouth with two short fangs. NO mane around the head. His main feature: along the neck and spine runs ONE row of six big, smooth, rounded DROPS of glowing MOLTEN SAND, orange inside and golden at the edge, growing out of the back like a crest, and the lower half of all four legs looks dipped in the same glowing molten glass. The long bushy tail flows into ONE big molten-glass drop. Slim waist, strong chest, fast and dangerous. In all: four legs, one tail, two ears. No horns, no wings, no clothes, no jewelry, no collar, no flames in the air, no rider.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### alt-1133a

```text
Image 1 is an approved monster picture: a sphinx. Image 2 only shows the rendering style. Repaint image 1 as the SAME picture and change ONLY THE FACE inside the headcloth. Everything else stays exactly as in image 1: the headcloth, the crown with the red sun disk, the collar, the wings, the lion body, the paws, the tail, all colors, the outline width, the matte shading, the position and the size.

The new face: a majestic, stern, ageless QUEEN who judges mortals: a broad, strong face with high cheekbones and a firm square chin, two large glowing golden eyes half closed under heavy straight lowered eyelids with thick simple dark-blue eye lines that end in one long line at the outer corner, strong dark slanted eyebrows, full closed lips with the corners turned slightly down. The nose is SHORT, straight and broad with a rounded tip, it sticks out only a little beyond the outline of the face; no long nose, no pointed nose, no beak. The head stays turned to the left in a three-quarter view, both eyes are visible. Simple clean lines like in image 1, cute and simple but with great authority.

Background: fully transparent (PNG with a real alpha channel), no shadow, no ground, no text. Nothing cropped. Aspect ratio 1:1.
```

### alt-1133b

```text
Image 1 is an approved monster picture: a sphinx. Image 2 only shows the rendering style. Repaint image 1 as the SAME picture and change ONLY THE FACE inside the headcloth. Everything else stays exactly as in image 1: the headcloth, the crown with the red sun disk, the collar, the wings, the lion body, the paws, the tail, all colors, the outline width, the matte shading, the position and the size.

The new face: a majestic, stern, ageless KING who judges mortals: a broad, strong, square face with high cheekbones and a heavy jaw, two large glowing golden eyes under heavy lowered brows with thick simple dark-blue eye lines, thick dark slanted eyebrows, a wide closed mouth with the corners turned slightly down, and one straight, narrow, blue-and-gold striped royal CHIN BEARD hanging from the chin. The nose is SHORT, straight and broad with a rounded tip, it sticks out only a little beyond the outline of the face; no long nose, no pointed nose, no beak. The head stays turned to the left in a three-quarter view, both eyes are visible. Simple clean lines like in image 1, cute and simple but with great authority.

Background: fully transparent (PNG with a real alpha channel), no shadow, no ground, no text. Nothing cropped. Aspect ratio 1:1.
```

### jobs-d1

```text
1124-down fix/1124-c4.png fix/1124-c0.png
1126-down fix/1126-c4.png fix/1126-c0.png
1129-down fix/1129-c4.png fix/1129-c0.png
1132-hit fix/1132-c0.png fix/1132-c3.png
```

### jobs-d2

```text
1133-att fix/1133-c1.png fix/1133-c0.png
```
