# 禁區 38 隻新怪物：立繪與戰鬥圖（Codex，2026-12-27 起）

編號、名字、屬性、技能照變更 `restricted-zone-monsters`（已封存）的 design.md。畫風、規格沿用前四個大區，見 [MonsterCentral.md](MonsterCentral.md)、[MonsterRest.md](MonsterRest.md)、[MonsterMagic.md](MonsterMagic.md)、[MonsterWild.md](MonsterWild.md) 與 [MonsterDoom.md](MonsterDoom.md)。分四批：廢棄洞窟、日沒碉堡、靜止之城、黑曜神廟；每批先給使用者看立繪，認可才產五格。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物」頁，一個地點一塊板子（`AssetsJMonster18` 起；產生器 `.design-work/work/assetlib/monster/build.py rcave`）。
- 狀態：廢棄洞窟 10 隻 2026-12-27 定案（使用者：「這10隻可以定案了」）。日沒碉堡產立繪中。
- 造型是 Claude 照名字、屬性、定位想的。

## 做法

工作檔在 `.design-work/work/monsters-restricted/`。

1. 造型與全區共同材質寫在 `specs.py`、五格動作寫在 `poses_<地點>.py`，`make.py` 產生 `prompts/`。下面是第一版文字，改過的以「修圖提示詞」那節為準。
2. `portraits.sh <編號…>` 產立繪：每個地點先產材質標準那隻，其他附它當圖 4；`sheets.sh <編號…>` 產五格。
3. 廢棄洞窟（標準 1180）：`prompts_c1.py` → `fixjobs.sh jobs-c1.txt a` → `swap_c1.py`（從 `old/cave-r1/` 換格）→ `post.py` → 複製到 `old/before-eyes/` → `eyes.py`（1176、1177、1179、1180、1181、1183）→ `nose79.py`。

## 修過的地方

| 編號 | 問題 | 怎麼修 |
|---|---|---|
| monster-1181 縫線助手 | 使用者：「助手的眼睛不要用鈕扣好了」 | 立繪只換眼睛 `1181-eye`，再產五格 |
| monster-1178 多足標本 | 使用者：「多足標本的應該是牙齒，不過不好處理的話我覺得也不一定要留，可以是普通嘴巴就好」 | 立繪與五格重產 `1178-por`、`1178-sheet` |
| monster-1182 縫合獸 | 使用者：「受擊的時候多了一隻腳」，鼻子也不見 | `1182-hit` |
| monster-1179 掙脫的拘束體 | 使用者：「倒下的時候，鐵球跑到另外一隻手上」 | `1179-down` |
| monster-1174 無臉礦工 | 施法的毒雲像幸運草 | `1174-cast` |
| monster-1181 縫線助手 | 撲擊的針變短、倒下鼻子不見 | `1181-att`、`1181-down` |
| monster-1183 零號實驗體 | 受擊、倒下鼻子不見 | `1183-hit`、`1183-down` |

學到的：

- `eyes.py` 自動找眼睛會誤抓鉚釘、圓牌與玻璃；有圓形配件的怪物一律在 `eyes_manual.py` 寫座標，1175、1178、1182 不要跑。
- 擦掉舊圈圈的半徑太大會削到鼻子與臉的外框，擦完要放大看，用 `nose79.py` 的做法從擦之前的圖貼回來。

## 待機高與離地高度（輸出像素，戰士 280；舞台上乘 0.5）

| 編號 | 怪物 | 待機高 | hover |
|---|---|---|---|
| monster-1174 | 無臉礦工 | 325 |  |
| monster-1175 | 礦車殘骸 | 265 |  |
| monster-1176 | 漏光提燈 | 275 | 45 |
| monster-1177 | 溢出的培養液 | 310 |  |
| monster-1178 | 多足標本 | 265 |  |
| monster-1179 | 掙脫的拘束體 | 340 |  |
| monster-1180 | 實驗體七號 | 355 |  |
| monster-1181 | 縫線助手 | 300 |  |
| monster-1182 | 縫合獸 | 335 |  |
| monster-1183 | 零號實驗體 | 395 | 30 |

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

## 廢棄洞窟（`AssetsJMonster18`）

全區共同材質（接在每張立繪提示詞後面；材質標準 1180，其他隻附它當圖 4）：

```text
SHARED LOOK OF THIS REGION (very important): all creatures of this region escaped from ONE forgotten alchemists' laboratory hidden under a mine. Always the same few materials: smooth, matte, dull PEWTER-GRAY metal with broad plain edges and a few big round rivets; thick, cloudy, pale SEA-GREEN glass; softly glowing pale LIME-GREEN liquid; OFF-WHITE linen with a few big, dark, simple stitches; dark-brown leather straps; and the mark of the laboratory, ONE small round white enamel tag with a plain green ring. Old, abandoned, uncanny, but clean: no rust stains, no dirt spots, no blood, no gore. Medieval fantasy, no modern machines, no cables, no screens. Clean, big, simple shapes, calm matte shading without blotchy stains, no small scratches, no fine ornament.
```

### 無臉礦工（monster-1174）

```text
name: FACELESS MINER
design: a big, heavy, silent MINER who has no face, standing with legs apart, facing left. Broad round shoulders, thick arms, short thick legs. His main feature: under a wide, round, pewter-gray miner's HELMET the whole head is ONE smooth, blank, pale-gray egg shape: NO eyes, NO nose, NO mouth, NO ears, only a soft shadow under the helmet. On the front of the helmet ONE big round lamp of sea-green glass glows lime-green like a single watching light. A dark slate-blue work shirt with rolled-up sleeves, a long thick dark-brown leather apron with the round white tag on the chest, big boots, pale-gray hands in heavy gloves. In the hand nearer to the left edge of the image ONE long PICKAXE with a straight wooden handle and one simple curved pewter head, held upright with the end of the handle on the ground; the other arm hangs down. Patient, empty, uncanny. In all: one helmet, one lamp, two arms, two legs, one pickaxe. No face, no beard, no hair, no bag, no smoke.
short: a big heavy miner WITHOUT A FACE: under a wide round pewter-gray helmet the head is one smooth blank pale-gray egg, on the front of the helmet ONE big round lime-green glowing lamp, a slate-blue shirt with rolled-up sleeves, a long dark-brown leather apron with a small round white tag with a green ring, pale-gray gloves, big brown boots and ONE long pickaxe with a straight wooden handle and a curved pewter head
hands: FACELESS RULE (overrides the face rules): in ALL five cells the head is completely blank, NO eyes, NO spirals, NO > < eyes, NO eyebrows, NO nose, NO mouth. The feeling is shown only by the body and by the lamp. The helmet with its ONE lamp stays on the head. Exactly two arms, two legs, ONE pickaxe with the same length and a perfectly straight handle in every cell, always held in the hand nearer to the left. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: standing heavily with legs apart, the pickaxe held upright at the left with the end of the handle on the ground, the other arm hanging, the lamp glowing;
(2) attack: a big step to the left, the pickaxe held with BOTH hands and swung down to the left toward the hero, its pointed head low at the far left, the handle one straight line;
(3) cast: standing upright with legs apart, head lifted, the lamp glowing very bright and big, the free hand at the right raised with open palm and above it ONE round dull-green poison cloud with three puffs, the pickaxe upright at the left;
(4) hit: pushed back to the right on one leg, body bent backward, head thrown back, the free arm flung up, the pickaxe still in the hand and tilted, the lamp only half bright;
(5) down: lying flat on the BACK on the ground, the head with the helmet at the RIGHT end, the boots at the LEFT end, the blank head turned toward the viewer, both arms limp, the lamp dark and gray-green without glow, the pickaxe lies free and flat on the SAME ground line as the body, directly in front of it and touching it, no gap, nobody holds it;
```

### 礦車殘骸（monster-1175）

```text
name: WRECK OF A MINE CART
design: a living, wrecked MINE CART, wide, low and very heavy, facing left. The body is ONE big, deep, box-shaped cart of thick dark-brown planks held by broad pewter-gray iron bands with big round rivets, dented and leaning a little. Its main feature: the front wall at the left is burst open into ONE wide crooked MOUTH with exactly five big blunt teeth made of broken planks, and in the dark above it glow two round LIME-GREEN eyes with slanted iron brow plates. EXACTLY TWO big spoked iron WHEELS are visible on this side, the front wheel bent a little outward. The cart is loaded with a heap of four big, smooth, dark-gray rocks. At the back end stands up ONE piece of iron RAIL, bent like a scorpion tail over the cart to the left. Battered, stubborn, furious. In all: one cart, two visible wheels, two eyes, one bent rail, four rocks. No arms, no legs, no nose, no human, no crystals, no fire.
short: a living wrecked mine cart: a big box of dark-brown planks with pewter-gray iron bands and rivets, the front at the left burst open into a wide mouth with exactly five blunt plank teeth, above it two round lime-green glowing eyes with slanted iron brow plates, spoked iron wheels, a heap of four smooth dark-gray rocks on top, ONE bent iron rail arching like a tail from the back end over the cart to the left, and a small round white tag
hands: EYES: this monster has two simple glowing LIME-GREEN eyes WITHOUT pupils instead of black dots, the same size and shape in cells 1, 2 and 3. CART RULE, for every cell: the same box shape, five teeth, the same wheels, four rocks, ONE bent rail that grows from the rear at the right. No arms, no legs, no nose. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: standing on its wheels, the rail arched over the rocks; brow plates slanted down, mouth a little open;
(2) attack: charging to the left, the whole cart tilted forward with the rear wheels lifted off the ground, the big plank mouth wide open to bite at the far left; brow plates slanted down;
(3) cast: standing on its wheels, the mouth closed in a grim line of teeth, the bent rail swung up straight and high like a scorpion tail, the four rocks hopping a little above the box; brow plates slanted down, eyes shining bright;
(4) hit: shoved back to the right, the front wheels lifted off the ground, the cart tilted backward; eyes squeezed shut drawn as two lime-green > <, mouth wavy;
(5) down: broken down on the ground, upright and NOT turned over, the box sagging flat on the ground, the two wheels fallen off and lying flat on the ground in front of it, two rocks rolled out at the left, the rail hanging limp down to the ground at the right; two eyes, each ONE single open lime-green spiral line winding outward like a snail shell (not closed rings), mouth hanging open with its five teeth;
```

### 漏光提燈（monster-1176）

```text
name: LEAKING LANTERN
design: a living, floating LANTERN whose light leaks out, facing left. The body is ONE big, tall, six-sided lantern: a pointed pewter-gray roof with a broad edge and ONE big carrying ring on top, a broad pewter base below, and between them thick sea-green glass panes held by four broad straight bars. The front pane is broken open in one big simple star-shaped hole. Its main feature: inside burns ONE big, soft, warm ORANGE-GOLD flame with a small face, two dark oval eyes with slanted eyebrows and a small crooked grin, and through the hole the LIGHT LEAKS OUT like thick honey: ONE broad golden stream runs from the hole down over the base and ends in two big, round, floating drops. From the two sides of the base hang TWO short dark-brown leather straps like small arms. The white tag hangs from the roof edge. Sly, burning, unsteady. In all: one lantern, one flame with one face, one stream of light, two drops, two straps. No human body, no legs, no hands, no wings, no nose, no smoke, no light rays.
short: a living floating six-sided lantern with a pointed pewter-gray roof, ONE big ring on top, sea-green glass panes, a pewter base, the front pane broken open in a star-shaped hole; inside ONE soft orange-gold flame with a small face, two dark oval eyes, slanted eyebrows and a crooked grin; ONE stream of golden light leaks out of the hole down over the base like honey and ends in two drops; two short leather straps hang at the base, a small round white tag at the roof edge
hands: LANTERN RULE, for every cell: the lantern keeps the same size, shape and star-shaped hole; ONE flame with ONE face, always seen through the hole, the face the same size in every cell; two straps. In cells 1 to 4 it floats in the air. No arms, no legs, no nose. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: floating upright, a little tilted, the golden stream running down with two drops; crooked grin;
(2) attack: swooping to the left, the whole lantern tilted strongly with its heavy base swung forward to the left to strike the hero, the straps and the stream trailing to the right; eyebrows slanted down, mouth open;
(3) cast: floating upright, the flame blazing twice as big out of the hole to the left, and at the far left in front of it ONE big round orange-gold fireball; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, the lantern tilted backward, the straps flung up, the flame shrunk small inside, a few drops flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen to the ground, the lantern lying on its SIDE, the roof with the ring pointing to the right, the base to the left, the hole facing the viewer, the flame very small and low, the golden light spilled as ONE small flat puddle on the ground in front of it; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth (each eye is ONE single open spiral LINE winding outward about two turns like a snail shell, never closed rings);
```

### 溢出的培養液（monster-1177）

```text
name: OVERFLOWING CULTURE LIQUID
design: a living alchemical LIQUID that grows out of its glass tank, facing left. Below stands ONE big, wide, round, upright tank: a heavy pewter-gray base ring with big rivets, a thick wall of cloudy sea-green glass broken off at the top in one simple zigzag edge with four big points. Its main feature: the glowing, thick, pale LIME-GREEN liquid rises out of the tank and OVERFLOWS: above the edge it forms ONE big round heavy head and shoulders like a hooded figure, with two dark, narrow, tired eyes, a wide wavy mouth, and EXACTLY TWO thick arms that lean on the edge of the glass and end in soft three-fingered hands; over the front three broad tongues of liquid run down the outside of the glass to the ground and form one small puddle. Inside the tank float exactly three big pale bubbles. The white tag is on the base ring. Slow, swelling, unstoppable. In all: one tank, one head, two arms, three tongues, three bubbles. No legs, no nose, no bones, no eyes in the liquid except the two, no crown, no glossy shine.
short: a living thick pale lime-green liquid that overflows from its big round glass tank with a pewter-gray base ring and a broken zigzag glass edge: ONE big round heavy head and shoulders above the edge with two dark narrow tired eyes, slanted eyebrows and a wide wavy mouth, two thick arms with soft three-fingered hands leaning on the glass edge, three broad tongues of liquid running down the front to a small puddle, three pale bubbles in the tank, a small round white tag on the base ring
hands: TANK RULE, for every cell: the same tank with the same width and height and four glass points; exactly one head, two arms, no legs, no nose. The liquid is one matte lime green with clearly visible dark outlines. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: both hands leaning on the glass edge; tired grim look, mouth wavy;
(2) attack: the liquid body leaning far out of the tank to the left, one arm stretched forward and down to the left with the big soft open hand slapping toward the hero, the other hand holding the glass edge; eyebrows slanted down, mouth open;
(3) cast: the liquid body risen up high out of the tank, both arms raised, and at the left in front of the raised hands ONE big round wobbling ball of lime-green liquid; eyebrows slanted down, mouth open;
(4) hit: pushed back to the right, the liquid body bent backward over the right edge of the tank, both arms flung up, four drops flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: the tank stands upright, the liquid body has collapsed over the front edge of the glass and hangs down limp to the left, the head upside right and resting with the chin on the ground puddle at the left in front of the tank, both arms limp on the ground, the puddle wide; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth (each eye is ONE single open spiral LINE winding outward about two turns like a snail shell, never closed rings);
```

### 多足標本（monster-1178）

```text
name: MANY-LEGGED SPECIMEN
design: a collected insect that walks away in its own specimen jar, low and wide, facing left. The body is ONE big, round, dome-shaped GLASS JAR of thick, cloudy, sea-green glass on ONE broad, round, pewter-gray base plate with big rivets, closed on top with a round pewter lid with one knob. Behind the glass, large and close, is the smooth pale-violet FACE of a big grub: two big round dark eyes, slanted brow ridges and a small mouth with two short blunt jaws. Its main feature: under the base plate EXACTLY SIX thick, smooth, dark-violet, jointed LEGS have broken through and stand on the ground, three toward the left and three toward the right, evenly spread like the legs of a stool, all the same length, each with one knee and one blunt pointed foot, clearly separated from each other with gaps. The white tag hangs from the lid. Restless, creepy, quick. In all: one jar, one lid, one face, six legs. No arms, no pincers, no tail, no wings, no antennae, no nose, no hair, no spider.
short: a big round dome-shaped jar of cloudy sea-green glass on a round pewter-gray base plate with rivets, with a pewter lid with one knob; inside, large and close behind the glass, a smooth pale-violet segmented grub with two big dark eyes, slanted brows and a small mouth with two short blunt jaws; under the base plate exactly SIX thick dark-violet jointed legs, a small round white tag hanging from the lid
hands: SPECIMEN RULE, for every cell: the jar with its lid and base plate keeps exactly the same size and round shape, the grub stays INSIDE the glass; exactly SIX legs of the same thickness and length, three at the left half and three at the right half of the plate, each attached to the underside of the base plate and clearly separated. No arms, no nose. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: standing evenly on all six legs, brows slanted down, jaws closed;
(2) attack: rushing to the left, the jar tilted forward, the THREE legs at the left lifted and kicking forward to the left toward the hero, the three legs at the right standing on the ground; eyebrows slanted down, mouth open;
(3) cast: standing high on six stretched legs, the grub pressed to the front of the glass, the liquid and the glass glowing bright lime-green; brows slanted down, jaws wide open;
(4) hit: shoved back to the right, the jar tilted backward, the three legs at the left lifted off the ground, the lid hopped up a little; eyes squeezed shut drawn as > <, wavy mouth, jaws visible;
(5) down: upright, NOT turned over, the base plate sunk flat on the ground, all six legs limp and spread flat out on the ground, three to the left and three to the right, the grub slumped inside at the bottom of the glass; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth (each eye is ONE single open spiral LINE winding outward about two turns like a snail shell, never closed rings), jaws visible;
```

### 掙脫的拘束體（monster-1179）

```text
name: UNBOUND CAPTIVE
design: a huge, heavy, slow captive who has torn free from its bonds, broad and hunched, standing with legs apart, facing left. The whole big body is covered by ONE thick, off-white LINEN restraint coat with a high collar, a few big dark stitches and three broad dark-brown leather BELTS across chest and belly, one of them torn open with a loose end. The head is round and bald with smooth, pale gray-green skin, two dark eyes under heavy slanted brows, a short rounded nose; a dark-brown leather MASK with three round holes covers the mouth. Its main feature: two extremely long, thick coat SLEEVES that hang far below the hands down to the ground, without visible hands; at the end of the sleeve nearer to the left edge of the image hangs, on a short chain of four big links, ONE big round pewter-gray iron BALL lying on the ground; the other sleeve ends in one broken buckle. Bare simple big feet with one broken iron ring around one ankle. Brooding, strained, crushing. In all: one head, two long sleeves, one iron ball, three belts, two legs. No hair, no blood, no scars, no teeth, no weapon.
short: a huge hunched captive in a thick off-white linen restraint coat with a high collar, dark stitches and three dark-brown leather belts, the lowest belt torn, a bald pale gray-green head with two dark eyes, slanted brows and a short rounded nose, a dark-brown leather mask with three round holes over the mouth, two extremely long thick coat sleeves without visible hands, at the end of the sleeve at the left a pewter cuff with a short chain and ONE round iron ball, at the end of the sleeve at the right one broken buckle, bare feet and one broken ankle ring, a small round white tag
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. CAPTIVE RULE, for every cell: exactly two long sleeves of the same length, NO hands; ONE chain with ONE iron ball always at the sleeve nearer to the left; the mask ALWAYS covers the mouth, so no mouth is ever drawn, the feeling is shown by brows and eyes; three belts; two legs. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: standing hunched with legs apart, both sleeves hanging, the iron ball on the ground at the left; brows slanted down;
(2) attack: a heavy step to the left, the sleeve at the left swung forward so that the iron ball on its tight chain flies far to the left toward the hero, the other sleeve swung back to the right; brows slanted down;
(3) cast: gathering strength, legs wide apart, body straightened up, both long sleeves raised high to the left and right, the iron ball hanging from the raised sleeve at the left, the belts stretched tight; brows slanted down, eyes grim;
(4) hit: pushed back to the right on one leg, body bent backward, both sleeves flung up, the ball swinging; eyes squeezed shut drawn as > <, nose visible, mask on;
(5) down: lying flat on the BACK on the ground, the head at the RIGHT end, the feet at the LEFT end, the face turned toward the viewer in a three-quarter view, both long sleeves limp on the ground, the iron ball lying on the ground in front of him; each eye is ONE single open spiral line winding outward about two turns like a snail shell (not closed rings), nose visible, mask on;
```

### 實驗體七號（monster-1180）

```text
name: EXPERIMENT NUMBER SEVEN
design: a very big, muscular artificial GIANT, the seventh experiment of a laboratory, standing with legs apart, facing left. Smooth, matte, pale gray-GREEN skin, enormous shoulders and upper arms, big simple fists, shorter thick legs. A broad angular head with a flat forehead, short black hair cut in one straight line, heavy slanted dark eyebrows, two small dark eyes, a clearly visible short broad nose, a wide mouth with a grim line, two round pewter rivets at the neck. ONE single simple seam with four big dark stitches runs across the chest. Its main feature: on the shoulder nearer to the viewer ONE huge round pewter-gray shoulder plate with ONE big, clear, dark numeral 7, and on his back, held by dark-brown leather straps crossing on the chest, TWO upright sea-green GLASS CYLINDERS with pewter caps, filled with glowing lime-green liquid, visible above the shoulders. Off-white linen trousers, torn at the knees, with a broad leather belt with the round white tag, broad pewter wrist cuffs. Strong, sad, about to lose control. In all: two arms, two legs, one shoulder plate, two glass cylinders. No shirt, no tubes in the skin, no blood, no weapon, no other numbers, no boots.
short: a very big muscular giant with pale gray-green skin, short black hair cut in a straight line, heavy slanted dark eyebrows, two dark eyes, a short broad nose and a wide grim mouth, two pewter rivets at the neck, dark-brown leather straps crossed on the chest, ONE seam with four stitches across the chest, ONE huge round pewter shoulder plate with ONE big dark numeral 7 on the shoulder at the right, two upright sea-green glass cylinders filled with glowing lime-green liquid on his back, broad pewter wrist cuffs, off-white torn trousers, a leather belt with a small round white tag, bare feet
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. SEVEN RULE, for every cell: exactly two arms and two legs; ONE shoulder plate always on the shoulder at the RIGHT, its numeral 7 always readable, never mirrored; two glass cylinders of the same size attached to his back. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: standing with legs apart, both fists hanging; grim look, mouth closed;
(2) attack: a big step to the left, the arm at the left stretched straight forward to the left in a mighty punch with a big fist, the other arm bent back; eyebrows slanted down, mouth open;
(3) cast: losing control, legs wide apart, both arms bent upward with clenched fists at the height of the head, chest pushed out, head raised in a roar, the liquid in both cylinders glowing very bright; eyebrows slanted down, mouth wide open;
(4) hit: pushed back to the right on one leg, body bent backward, both arms flung up; eyes squeezed shut drawn as > <, wavy mouth, the nose clearly visible;
(5) down: he has fallen forward and lies on his BELLY on the ground, collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, both arms limp and stretched forward to the left, the two glass cylinders on his back pointing up to the right and nearly dark; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth (each eye is ONE single open spiral LINE winding outward about two turns like a snail shell, never closed rings), the nose clearly visible;
```

### 縫線助手（monster-1181）

```text
name: STITCHED ASSISTANT
design: an eerie, careful laboratory assistant sewn together from cloth, a slim adult DOLL woman in miniature with a big head, standing upright, facing left. Head, arms and hands are of smooth pale-gray linen with a few big dark stitches: one seam down one cheek and one around each wrist. A calm face with two normal dark oval eyes, thin slanted eyebrows, a small clearly visible nose, a small closed crooked smile. Hair of thick, dark plum-violet wool yarn tied into one big bun. A long, dark, muted violet dress with a high collar and an off-white apron with the round white tag, long sleeves, simple dark shoes. The main feature: in the raised hand nearer to the left edge of the image she holds, like a wand, ONE giant pewter-gray sewing NEEDLE as long as her arm, and from its eye ONE thick, glowing lime-green THREAD swings in one big simple loop behind her to a big wooden thread spool that she holds under the other arm. Polite, precise, sinister. In all: two arms, two legs, one needle, one thread, one spool, two normal eyes. No button eyes, no scissors, no hat, no blood, no open stuffing, no staff.
short: an eerie cloth doll woman with smooth pale-gray linen skin, a big head, TWO normal dark oval eyes, thin slanted eyebrows, a small nose and a small crooked smile, one stitched seam down the cheek at the right, dark plum-violet hair tied into one big bun, a long dark violet dress with a high collar, an off-white apron with a small round white tag, dark shoes, ONE giant pewter-gray sewing needle as long as her arm in the hand at the left, a glowing lime-green thread from its eye to ONE big wooden spool with lime-green thread that she holds under the other arm
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. ASSISTANT RULE, for every cell: two normal eyes, NO button eye; exactly two arms and two legs; ONE straight needle, always the same length, always in the hand at the left; ONE spool; ONE thread that runs from the eye of the needle to the spool; the seam always on the cheek at the right. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: standing upright, the needle held upright like a wand, the spool under the other arm; eyebrows slanted down, small crooked smile;
(2) attack: a long step to the left, the arm at the left stretched forward, the needle held level like a sword, its sharp POINT at the far left toward the hero, the spool under the other arm; eyebrows slanted down, mouth open;
(3) cast: standing upright, the needle raised high, the glowing thread swirling around her in ONE big round loop; eyebrows slanted down, mouth open;
(4) hit: pushed back to the right on one leg, body bent backward, the needle tilted in her hand, the spool still under the arm; eyes squeezed shut drawn as > <, wavy mouth, the nose clearly visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the bun squashed on the ground, the needle and the spool each lies free and flat on the SAME ground line as the body, directly in front of it and touching it, no gap, nobody holds it; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth (each eye is ONE single open spiral LINE winding outward about two turns like a snail shell, never closed rings), the nose clearly visible;
```

### 縫合獸（monster-1182）

```text
name: PATCHWORK BEAST
design: a big, powerful, four-legged BEAST sewn together from the parts of different animals, standing on all fours, facing left, taller at the shoulders than at the hips. The body is made of exactly four big clear patches of smooth short fur joined by thick, dark, simple stitches: the broad head and the neck of a warm rust-brown bear-dog, the massive shoulders and forelegs of dark slate-gray wolf fur, the middle of cream-white goat fur, the hindquarters of ochre big-cat fur with three dark stripes. Its main feature: under the seams between the patches glows a warm ORANGE ember light. ONE head with a short broad muzzle, a clear dark nose at its tip, two orange eyes under heavy slanted brows, a big mouth with exactly two strong lower fangs; ONE thick, curved, bone-white goat HORN on one side of the head and ONE round bear ear on the other. EXACTLY FOUR strong legs, two front and two back, clearly separated, big simple paws with three claws each. ONE long smooth dark-green lizard TAIL raised at the right. A broad dark-brown leather collar with a pewter ring and the white tag. Mismatched, proud, dangerous. In all: one head, four legs, one horn, one tail. No second head, no wings, no snake, no blood, no flames, no mane.
short: a big four-legged beast sewn from patches: a broad rust-brown bear-like head with a short muzzle, dark nose, two dark eyes under heavy slanted brows and exactly two lower fangs, ONE curved bone-white horn at the right side of the head and ONE round bear ear at the left side, dark slate-gray shoulders and forelegs, a cream-white middle, ochre hindquarters with three dark stripes, thick dark stitches with a warm orange glow along the seams, a long dark-green lizard tail at the right, a dark-brown leather collar with a small round white tag
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. BEAST RULE, for every cell: exactly FOUR legs, two slate-gray front legs and two ochre hind legs, all the same length as in cell 1, each with three claws; ONE horn at the right, ONE ear at the left, both also in cells 4 and 5; two lower fangs in every cell; ONE green tail that grows from the ochre rear at the right; the patches keep the same order and colors. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: standing on all four legs; brows slanted down, mouth closed with two fangs;
(2) attack: leaping forward to the left, both front paws stretched forward to the left with open claws, the big mouth wide open to bite, the hind legs pushing off the ground at the right, the tail streaming behind; brows slanted down;
(3) cast: standing on all four legs, the head thrown up to the left in a roar, all seams glowing bright orange; brows slanted down, mouth wide open;
(4) hit: shoved back to the right, the front paws lifted a little off the ground, the head thrown back; eyes squeezed shut drawn as > <, wavy mouth, nose and two fangs visible;
(5) down: collapsed flat on its belly on the ground, right side up, the head at the LEFT with the chin on the ground, the face looking at the viewer, same head size as in cell 1, the four legs limp and spread out flat, front paws pointing to the left, the tail limp on the ground at the right, the seams dark without glow; each eye is ONE single open spiral line winding outward like a snail shell (not closed rings), drawn directly on the face with no colored disc behind it, wavy mouth (each eye is ONE single open spiral LINE winding outward about two turns like a snail shell, never closed rings), nose and two fangs visible;
```

### 零號實驗體（monster-1183）

```text
name: EXPERIMENT ZERO
design: the very first and most perfect creation of a secret laboratory, the rarest and most powerful one: a tall, slender, serene, ageless ARTIFICIAL BEING, adult proportions in miniature with a big head, floating upright, facing left. Smooth, matte, porcelain-white skin, a beautiful, calm, cold face with two almond-shaped eyes glowing LIME-GREEN without pupils, thin slanted white eyebrows, a small clearly visible straight nose, a small closed mouth, no expression. Very long, heavy, pale sea-green HAIR that floats behind to the right in four or five big smooth waves as if it were still under water, its tips becoming clear glowing liquid. The main feature: behind the head and the shoulders floats, like a halo, ONE enormous, perfectly oval, upright RING of pewter-gray metal with big rivets, the shape of a ZERO, the broken frame of the tank, with four big pointed shards of sea-green glass still in it. A long, high-necked, off-white linen robe wrapped in a few broad straight bands, with one broad pewter collar with the round white tag, wide long sleeves; the hem ends in three smooth points and below it two bare porcelain feet hang down close together. The hand nearer to the left edge of the image is raised, palm up, and above it floats ONE round ball of lime-green light; the other arm hangs down, open hand. Silent, perfect, absolute. In all: two arms, two legs, one oval ring, four shards, one ball of light. No wings, no weapon, no crown, no blood, no stitches, no numbers, no bare chest.
short: a tall serene floating artificial being with porcelain-white skin, two glowing lime-green almond-shaped eyes without pupils, thin slanted eyebrows, a small straight nose and a small closed mouth, very long pale sea-green hair floating behind to the right in four big smooth waves with glowing lime-green tips, an off-white robe of broad wrapped bands with wide long sleeves, a pewter-gray collar with a small round white tag, two bare feet hanging close together, ONE enormous oval upright ring of pewter-gray metal with rivets and four pointed sea-green glass shards behind head and body, and ONE round ball of lime-green light above the raised hand at the left
hands: FACE RULE: the head keeps the same shape, size and the same nose as in cell 1 in every cell, also when hit and when lying down. EYES: this monster has two simple glowing LIME-GREEN eyes WITHOUT pupils instead of black dots, the same size and shape in cells 1, 2 and 3. ZERO RULE, for every cell: exactly two arms and two feet; ONE oval ring, always the same size and oval shape, with exactly four glass shards pointing inward; the hair always flows to the right with four waves. In cells 1 to 4 it floats in the air with the ring upright behind it. the small round white tag with the green ring stays at the same place as in image 2 in every cell. 
(1) idle: floating upright, the hand at the left raised palm up with the ball of light above it, the other arm hanging; cold calm look, mouth closed;
(2) attack: gliding fast to the left, upper body leaning forward, the arm at the left stretched straight to the left with the open palm pushing the ball of light toward the hero, the other arm swung back, the ring tilted forward behind; eyebrows slanted down, mouth a little open;
(3) cast: floating upright, both arms spread wide to the left and right with open palms, the whole ring and its four shards glowing bright lime-green, no ball; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right in the air, body bent backward, both arms flung up, the ring tilted to the right, no ball; eyes squeezed shut drawn as > <, wavy mouth, the nose clearly visible;
(5) down: knocked out, lying flat on the BACK on the ground (not on the belly, not kneeling, not sitting): the big head at the RIGHT end, the feet or hem at the LEFT end, belly and face up, the face turned a little toward the viewer in a three-quarter view with the nose clearly visible, one arm limp on the ground with the open palm up, the other arm on the belly; same big head and same short wide body as in cell 1, only laid down; the hair spread limp on the ground at the right, the ring has fallen and lies flat on the ground under and behind the body as a flat wide oval with its four shards, no ball; two eyes, each ONE single open lime-green spiral line winding outward like a snail shell (not closed rings), wavy mouth, the nose clearly visible;
```

## 修圖提示詞

### 1174-cast

```text
Image 1 is a finished battle sprite cell. Repaint it as the SAME picture and change ONLY what is written here; everything else stays exactly the same: pose, size, position, colors, outline thickness. Image 2 is the same character in its normal pose, for the correct design. CHANGE ONLY THIS: the small green cloud above the open hand at the right. In image 1 it is too small and looks like a clover leaf. Replace it with ONE clearly bigger, puffy POISON CLOUD, about as wide as the helmet, floating just above the open palm: a soft, wide, irregular cloud of five round overlapping puffs of different sizes, flat and wide at the bottom, dull olive-green with a lighter green top, with two inner curved lines like curling smoke. No stem, no symmetrical leaf shape. The head stays completely blank without a face. Background: fully transparent (PNG with a real alpha channel, alpha 0 around the figure): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1178-por

```text
Redraw image 1 exactly as it is: same specimen jar, grub, six legs, tag, pose, size, position, colors, line thickness and matte shading. Change ONLY the MOUTH of the pale-violet grub behind the glass. In image 1 remove the two pale jaw flaps that look like a moustache completely and paint the plain smooth violet skin there. Then paint ONE simple small ordinary cartoon mouth in the same place, below and between the two eyes, with the same clean dark line as the eyebrows: a short closed line curved down at the ends, grumpy. No teeth, no jaws, no moustache, no nose. Background: fully transparent (PNG with a real alpha channel, alpha 0). No shadow, no ground, no text. Aspect ratio 1:1.
```

### 1178-sheet

```text
Image 1 is a finished row of five battle poses of the same monster, a grub in a specimen jar with six legs. Redraw exactly the same row and change ONLY the MOUTH of the pale-violet grub behind the glass. In all five pictures remove the two pale jaw flaps that look like a moustache completely and paint the plain smooth violet skin there. Then paint ONE simple small ordinary cartoon mouth in the same place, below and between the two eyes, with the same clean dark line as the eyebrows: picture 1: a short closed line curved down at the ends, grumpy; pictures 2 and 3: a small open mouth, a dark rounded shape with a muted-red inside; pictures 4 and 5: a small wavy line. No teeth, no jaws, no moustache, no nose. Keep EVERYTHING else exactly as it is in image 1: the same five figures in the same order and positions, the same poses, jars, lids, tags, legs (exactly six in each), eyes, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel, alpha 0), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1, 21:9.
```

### 1179-down

```text
Image 1 is a finished battle sprite cell. Repaint it as the SAME picture and change ONLY what is written here; everything else stays exactly the same: pose, size, position, colors, outline thickness. Image 2 is the same character in its normal pose, for the correct design. CHANGE ONLY THIS: the two SLEEVES. In image 1 the pewter cuff with the chain and the iron ball is on the wrong arm: he lies on his back, the arm nearest to the viewer is his LEFT arm, but in image 2 the iron ball hangs on his RIGHT arm. Correct it: the arm NEAREST to the viewer, lying limp on the ground in front of the body, is the long off-white sleeve WITHOUT cuff, chain or ball: it ends in the dark-brown strap with the one broken pewter buckle, exactly like the sleeve at the right in image 2. His other, FAR arm comes from the far shoulder behind the body and lies limp across his belly, over the belts, toward the lower left; its sleeve ends in the pewter cuff, from the cuff the short chain hangs down over the front of the coat, and the ONE iron ball lies on the ground in front of him near the feet. Exactly two sleeves, ONE cuff, ONE chain, ONE ball, ONE broken buckle. The head, face, spiral eyes, nose, mask, feet and body stay the same. Background: fully transparent (PNG with a real alpha channel, alpha 0 around the figure): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1181-att

```text
Image 1 is a finished battle sprite cell. Repaint it as the SAME picture and change ONLY what is written here; everything else stays exactly the same: pose, size, position, colors, outline thickness. Image 2 is the same character in its normal pose, for the correct design. CHANGE ONLY THIS: the NEEDLE and its thread. In image 1 the needle is too short and has no eye. It must be the same giant pewter-gray sewing needle as in image 2, with the same full length and thickness: ONE perfectly straight, level needle, held in the fist at about one third of its length from the rear end; the sharp POINT is at the far left, and the REAR end with the long oval needle EYE comes out again behind the fist at the right, in front of the sleeve, clearly visible. The lime-green thread runs through this needle eye and from there in one loop to the spool; no thread comes out of the hand. Background: fully transparent (PNG with a real alpha channel, alpha 0 around the figure): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1181-down

```text
Image 1 is a finished battle sprite cell. Repaint it as the SAME picture and change ONLY what is written here; everything else stays exactly the same: pose, size, position, colors, outline thickness. Image 2 is the same character in its normal pose, for the correct design. CHANGE ONLY THIS: add the missing NOSE. The face of image 1 has no clearly visible nose. Paint the same small nose as in image 2, in the middle between the two eyes and directly above the mouth, following the tilt of the head: a small rounded nose with a short curved line, drawn with a clear thin dark line so that it is easy to see, in the skin color. Eyes, mouth, face shape, hair and everything else stay the same. Background: fully transparent (PNG with a real alpha channel, alpha 0 around the figure): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1181-eye

```text
Redraw image 1 exactly as it is: the same stitched cloth doll assistant, same pose, proportions, head shape, hair, dress, apron, tag, giant needle, green thread, spool, hands, shoes, colors, line thickness and matte shading, same size and position in the image.

Change ONLY ONE thing: the big round black BUTTON on her face is removed. In its place she has a normal EYE that matches her other eye exactly: the same small, simple, dark oval eye, the same size, at the same height, with a thin slanted dark eyebrow above it like the other one. Around it is plain smooth pale-gray linen skin. The two eyes sit symmetrically left and right of the small nose, following the three-quarter view of the head. The stitched seam down the cheek stays where it is, beside the eye, and does not touch the eye. Calm, polite, slightly sinister closed smile as before.

No button anywhere, no eye patch, no glossy highlights. Background: fully transparent (PNG with a real alpha channel, empty area alpha 0). No shadow, no ground, no text. Aspect ratio 1:1.
```

### 1182-hit

```text
Image 1 is a finished battle sprite cell. Repaint it as the SAME picture and change ONLY what is written here; everything else stays exactly the same: pose, size, position, colors, outline thickness. Image 2 is the same character in its normal pose, for the correct design. CHANGE ONLY THIS: two things. (1) The LEGS. In image 1 the beast has FIVE legs, which is wrong. It has exactly FOUR: remove the dark slate-gray leg that hangs down in the middle at the lower left, between the raised front paw at the far left and the hind leg. What remains: exactly TWO slate-gray front legs, both lifted off the ground, one stretched to the left from the shoulder at the left, one bent in front of the chest from the shoulder at the right; and exactly TWO ochre hind legs standing on the ground. Where the wrong leg was, paint the rust-brown chest and the cream-white belly with a clean outline, and empty background below the belly. (2) Add the missing dark NOSE: the same broad rounded dark-brown nose as in image 2, at the top of the light muzzle, between and just below the two eyes, following the tilt of the head. Background: fully transparent (PNG with a real alpha channel, alpha 0 around the figure): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1183-down

```text
Image 1 is a finished battle sprite cell. Repaint it as the SAME picture and change ONLY what is written here; everything else stays exactly the same: pose, size, position, colors, outline thickness. Image 2 is the same character in its normal pose, for the correct design. CHANGE ONLY THIS: add the missing NOSE. The face of image 1 has no clearly visible nose. Paint the same small nose as in image 2, in the middle between the two eyes and directly above the mouth, following the tilt of the head: a small, short, straight nose, drawn with a clear thin dark line so that it is easy to see, in the skin color. Eyes, mouth, face shape, hair and everything else stay the same. Background: fully transparent (PNG with a real alpha channel, alpha 0 around the figure): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```

### 1183-hit

```text
Image 1 is a finished battle sprite cell. Repaint it as the SAME picture and change ONLY what is written here; everything else stays exactly the same: pose, size, position, colors, outline thickness. Image 2 is the same character in its normal pose, for the correct design. CHANGE ONLY THIS: add the missing NOSE. The face of image 1 has no clearly visible nose. Paint the same small nose as in image 2, in the middle between the two eyes and directly above the mouth, following the tilt of the head: a small, short, straight nose, drawn with a clear thin dark line so that it is easy to see, in the skin color. Eyes, mouth, face shape, hair and everything else stay the same. Background: fully transparent (PNG with a real alpha channel, alpha 0 around the figure): no shadow, no ground, no white border, no text. The whole figure inside the image with a clear margin. Same thick dark-brown outlines with the same thickness relative to the figure, same flat colors with one soft shade tone and faint paper grain. Aspect ratio 1:1.
```
