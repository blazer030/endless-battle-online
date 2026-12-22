# 中央平原 11 隻新怪物：立繪與戰鬥圖（Codex，2026-12-22）

使用者原話：「先產中央平原的11隻，並把圖像職業那樣建一個成品」。畫法照 [MonsterCodexTrial.md](MonsterCodexTrial.md) 的「定案」段。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物（審查中）」頁，板子 `AssetsJMonster1`（產生器 `.design-work/work/assetlib/monster/build.py`）。
- 還沒匯入 R2，也沒動內容清單。
- 草地哥布林（monster-1005）的立繪沿用樣本；戰鬥圖原本也沿用，後來照立繪重產（見「重產」）。
- 其他 10 隻沒有造型圖，造型是 Claude 照名字、屬性、定位想的；立繪與戰鬥圖各一張，20 張都一次就成（每張 70～90 秒，兩條線並行）。

## 做法

1. 提示詞由 `.design-work/work/monsters-central/make_prompts.py` 產生，每隻填造型、戰鬥圖簡述、待機高、5 格動作。
2. 立繪附三張圖：馴獸師（男）立繪看畫法、草原史萊姆看簡化程度、定案的哥布林立繪對齊同一套的線條與霧面。
3. 戰鬥圖附三張圖：戰士貼紙圖看畫風、剛產好的立繪看造型、通用怪物 5 格看排法。
4. `run.sh` 產圖，`post.py` 後製（立繪 540×540、腳底 y=529；戰鬥圖切格、對齊腳底、加白邊）。

施法格寫明單手（或前肢）往前伸；倒下格寫明頭朝右，這批都沒有翻轉。沒有手的史萊姆寫成身體往前凸出一塊。

## 待機高（輸出像素，戰士 280，Claude 定的）

| 編號 | 怪物 | 待機高 |
|---|---|---|
| monster-1001 | 香茅史萊姆 | 190 |
| monster-1002 | 草帽菇 | 220 |
| monster-1003 | 綠風蜂 | 170 |
| monster-1004 | 草原飛兔 | 190 |
| monster-1005 | 草地哥布林 | 250 |
| monster-1006 | 泥蟾 | 200 |
| monster-1007 | 白沙蟹 | 170 |
| monster-1008 | 淺灣水妖 | 230 |
| monster-1009 | 洞穴棕熊 | 320 |
| monster-1010 | 眠洞幽影 | 220 |
| monster-1011 | 謎語貓 | 190 |

## 已知的小問題

- 綠風蜂：撲擊格的尾針收在身下，不太明顯。
- 淺灣水妖：撲擊與施法都是單手往前伸，輪廓比較像。
- 會飛、會飄的（綠風蜂、淺灣水妖、眠洞幽影）後製時一律貼齊腳底線，離地高度要由程式加。

## 重產（2026-12-22）

使用者：「重產吧，另外白沙蟹倒下的時候，身體是反過來的，但臉是正的，還有的確大螫會換來換去，要維持是同一邊」。

- 草地哥布林戰鬥圖：改附第 3 版立繪重產整張，膚色與長鼻子跟立繪一致。
  - 整張裡的施法格還是把棍子換到另一隻手，所以單獨重產那一格：只附待機格，寫明「只改畫面右側那隻手，橫過胸前往左伸」，棍子對了，但使用者說「手也伸的太長了」。
    - 只寫「手縮短」：手縮到胸口，看不出往前伸，不用。
    - 改成「身體側過來、近側肩膀在身體中間、手跟待機格一樣長、伸到鼻尖附近」，一次就對（現用）。原因是身體正面時手要橫過整個胸口，才會被拉長。
  - 倒下格漏畫長鼻子（使用者：「還有倒下的鼻子不見了」）：附那一格與待機格，寫「只補鼻子」，一次就對。
  - 換格在 `post.py` 的 `SWAP`：站姿縮到跟待機格同高，倒下縮到跟原本那格同寬。
- 白沙蟹戰鬥圖：整張重產，一次就對。
  - 加 `CLAW RULE`：大螯一律在畫面右側（跟立繪一樣）、小螯在左側。撲擊改成大螯舉高往下砸，施法改成小螯往前伸。
  - 倒下格寫成「像把待機格上下翻轉，連臉一起」：嘴在眼睛上面、眼柄朝下。
- 之後其他地點照這樣寫：左右不對稱的部位（大螯、武器、單邊飾品）每格都寫固定在畫面哪一側；翻肚子的倒下格要寫明臉也上下顛倒；要用離怪物較遠的手往前伸時，寫明身體側過來、手跟待機格一樣長；有長鼻子這類臉部特徵的，每格都寫一次。
- 舊版留在 `.design-work/work/monsters-central/raw/v627/`。

## 實際送出的提示詞

白沙蟹、草地哥布林是重產後的版本。

### 香茅史萊姆（monster-1001）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a LEMONGRASS SLIME, a small round slime with a soft pale yellow-green jelly body, a lighter creamy belly patch, and a little bundle of three or four long slender lemongrass blades sprouting from the top of its head, tied at the base with a thin straw-colored band. No limbs. A simple sleepy-but-grumpy face. The smallest, weakest monster of the meadow.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 香茅史萊姆（monster-1001）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a small pale yellow-green round slime with a creamy belly patch and a bundle of long lemongrass blades tied on top of its head. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. 

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: sitting round and plump, lemongrass blades upright; eyebrows slanted down in a small grumpy frown, small pouting mouth;
(2) attack: leaping forward to the left, body stretched long and leaning to the left, lemongrass blades bent back to the right; eyebrows slanted down, mouth wide open;
(3) cast: body leaning forward toward the left with a little bump of its jelly pushed out toward the hero like a reaching hand, lemongrass blades standing straight up; eyebrows slanted down, mouth open — no magic effect;
(4) hit: squashed flat and wide and pushed back to the right, two or three small droplets flying off close to the body; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: melted into a flat puddle, lemongrass blades drooping to the right; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 草帽菇（monster-1002）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a STRAW-HAT MUSHROOM, a chubby walking mushroom whose wide cap looks exactly like a woven straw sun hat — pale golden straw texture with a faded red ribbon band around it and a slightly frayed brim. Under the cap, a short thick cream-white stalk body with a round soft belly, two tiny stubby arms with three rounded fingers, and two short stubby feet. A calm, stubborn little face on the stalk just under the brim. Sturdy and hard to knock over.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 草帽菇（monster-1002）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a chubby walking mushroom with a cap that looks like a woven straw sun hat with a faded red band, a thick cream-white stalk body, tiny stubby arms and short feet. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing planted on its stubby feet, little arms at its sides, the straw-hat cap tilted slightly; calm stubborn face with a small flat mouth;
(2) attack: diving forward to the left head-first, the cap leading like a battering ram, body tilted strongly to the left, feet kicking behind; eyebrows slanted down, mouth wide open;
(3) cast: standing firm, one little arm thrust straight forward toward the left with its three-fingered hand open toward the hero, the other arm at its side; eyebrows slanted down, mouth open — no magic effect, no spores;
(4) hit: knocked back to the right, leaning back with one foot lifted, the cap knocked askew; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back with its head toward the right (away from the hero), the straw-hat cap lying flat behind it, little arms and feet up; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 綠風蜂（monster-1003）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a GREEN-WIND BEE, a round fuzzy bee about the size of a cat, with a fluffy body striped in leaf-green and soft cream, a round head with two curly antennae, four small translucent pale-mint wings with a faint swirl pattern like a little gust of wind, six short dark legs tucked under its body, and a small dark stinger at the tip of its striped abdomen. Quick and nimble, a bit cheeky.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 綠風蜂（monster-1003）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a round fuzzy cat-sized bee striped in leaf-green and cream, with curly antennae, translucent pale-mint wings with a wind-swirl pattern and a small dark stinger. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It hovers in the air in every cell except cell 5: the bottom of its body is the same small distance above the baseline in cells 1 to 4.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: hovering, wings spread, body slightly tilted, stinger pointing down-right; a cheeky little smile;
(2) attack: darting forward to the left, body tipped forward and the abdomen swung under it so the stinger points straight at the left, wings swept back; eyebrows slanted down, mouth open;
(3) cast: hovering upright facing the left, its two front legs reaching forward toward the hero, wings spread wide; eyebrows slanted down, mouth open — no magic effect, no wind lines;
(4) hit: knocked back to the right and tumbling in the air, one wing bent, antennae flung back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying on its back on the ground with its head toward the right (away from the hero), legs curled up, wings flat on the ground; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 草原飛兔（monster-1004）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a MEADOW HOPPER RABBIT, a plump light-tan wild rabbit with very long upright ears (pale pink inside, the tips a little darker brown), a fluffy cream chest and belly, a white cotton tail, strong hind legs with big feet, short front paws, and a small tuft of grass stuck in its fur behind one ear. A light-green leaf-shaped scarf knotted around its neck flutters a little. Quick, alert and ready to spring first.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 草原飛兔（monster-1004）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a plump light-tan wild rabbit with very long ears, a cream chest, strong hind legs and a light-green leaf-shaped scarf around its neck. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: crouched on its big hind feet ready to spring, front paws held up close to its chest, ears upright; an alert, confident little smile;
(2) attack: in mid-leap forward to the left, body stretched long, both hind feet kicking out behind it to the right and the front paws reaching forward to the left, ears streaming back; eyebrows slanted down, mouth open;
(3) cast: sitting up tall on its hind legs, one front paw thrust straight forward toward the left with the pad open toward the hero, ears upright; eyebrows slanted down, mouth open — no magic effect;
(4) hit: knocked back to the right, leaning back with one hind foot lifted, ears flung back; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its side with its head toward the right (away from the hero), ears flopped on the ground, feet out; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 泥蟾（monster-1006）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a MUD TOAD, a big, fat, squat toad with lumpy olive-brown skin covered in patches of wet grey-brown mud that drip a little from its sides, a pale muddy-yellow throat and belly, wide webbed feet, heavy-lidded sleepy eyes, and a very wide mouth. A few small bubbles of murky water sit on its back. Slow and heavy but tough, and it can spit poisonous froth.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 泥蟾（monster-1006）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a big fat squat olive-brown toad covered in wet patches of dripping grey-brown mud, with a pale muddy-yellow belly, heavy-lidded eyes and a very wide mouth. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: squatting low and heavy, front feet planted, throat slightly puffed; heavy-lidded eyes drawn as dot eyes with a flat lid line above each, a wide flat mouth;
(2) attack: lunging forward to the left in a heavy belly-flop leap, body low and long, mud flicking off its back; eyebrows slanted down, very wide open mouth;
(3) cast: sitting up a little, cheeks and throat puffed up round, wide mouth open toward the left as if about to spit, one webbed front foot raised forward toward the hero — no froth, no magic effect;
(4) hit: knocked back to the right, squashed and tilted backward, a few small mud drops flying off close to the body; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: flipped over on its back with its head toward the right (away from the hero), pale belly up, legs limp; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 白沙蟹（monster-1007）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a WHITE-SAND CRAB, a stout crab with a thick, rounded shell the color of pale white beach sand with soft warm-beige speckles, two big heavy claws (one clearly bigger than the other), four pairs of short pointed legs, and two eyes on short stalks. A small spiral seashell and a bit of seaweed stuck on top of its shell. Very hard shell, stubborn look.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 白沙蟹（monster-1007）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a stout crab with a thick rounded pale sand-white shell with beige speckles, two big heavy claws (one bigger), eyes on short stalks and a little spiral seashell on its shell. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. CLAW RULE, for every cell: the crab has ONE big claw and ONE small claw, exactly as in image 2. The BIG claw is always on the RIGHT side of the picture, the SMALL claw is always on the LEFT side of the picture (closer to the hero). They never swap sides and never change size, in all five cells.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing turned toward the left, small claw on the left and big claw on the right both raised a little in a guard; eyebrows slanted down, a small stubborn mouth;
(2) attack: scuttling forward to the left, body tilted toward the left, the BIG claw on the right side raised high above its shell and about to smash down toward the left, the small claw on the left held low; eyebrows slanted down, mouth open;
(3) cast: standing firm, the SMALL claw on the left side stretched straight forward toward the left with its pincer wide open toward the hero, the BIG claw on the right side held low beside the body; eyebrows slanted down, mouth open — no magic effect, no bubbles;
(4) hit: knocked back to the right, tilted up on its back legs, small claw flung up on the left, big claw flung up on the right; eye stalks bent back, eyes squeezed shut drawn as > <, wavy mouth;
(5) down: the WHOLE crab is upside down, lying on its shell — as if the idle drawing had been flipped top to bottom, INCLUDING THE FACE: the shell, the spiral seashell and the seaweed are at the bottom on the ground, the legs stick up into the air at the top, and in the face the wavy mouth is ABOVE the two swirly eyes, with the eye stalks pointing DOWN. The face must not be upright. The big claw hangs limp on the right side, the small claw on the left side;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 淺灣水妖（monster-1008）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SHALLOW-BAY WATER SPRITE, a small, mischievous water sprite shaped like a little girl made of clear pale-aqua sea water, her body semi-transparent only in its colors (clean light-aqua with lighter highlights and a slightly deeper teal toward the edges), long wavy hair made of flowing water and strands of green seaweed, a tiny starfish clip in her hair, and her lower body ending in a swirl of water like a small wave instead of legs. Two small hands. A sly smile. She floats a little above the ground.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 淺灣水妖（monster-1008）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a small mischievous water sprite shaped like a little girl made of pale-aqua sea water, with long flowing water-and-seaweed hair, a tiny starfish clip and a lower body that ends in a swirl of water like a small wave. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. She floats: the bottom of her water swirl is the same small distance above the baseline in cells 1 to 4.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: floating upright, hands clasped loosely in front of her, hair flowing; a sly little smile;
(2) attack: swooping forward to the left, body leaning far forward, one hand slapping forward like a splashing wave, hair streaming back; eyebrows slanted down, mouth open;
(3) cast: floating upright facing the left, one arm thrust straight forward toward the hero with the palm open and five fingers spread, the other hand at her side; eyebrows slanted down, mouth open — no magic effect, no water splash;
(4) hit: knocked back to the right, leaning back, hair flung forward, the water swirl bent; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: collapsed into a small shallow puddle on the ground with her upper body lying in it, head toward the right (away from the hero), hair spread out; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 洞穴棕熊（monster-1009）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a CAVE BROWN BEAR, a big, heavy brown bear that lives in a sleepy cave: thick shaggy dark-brown fur drawn as a few big soft clumps, a lighter tan muzzle and chest, small round ears, a big round belly, heavy paws with short blunt pale claws, and a few small bits of cave moss and a pebble or two stuck in its fur. Slow and strong, a grumpy just-woke-up look. Much bigger and taller than the other meadow monsters.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 洞穴棕熊（monster-1009）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a big heavy dark-brown bear with shaggy fur in a few big soft clumps, a lighter tan muzzle and chest, small round ears and heavy paws with short blunt claws. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing up on its hind legs, slightly hunched, heavy front paws hanging in front of its belly; grumpy face, eyebrows down, small mouth;
(2) attack: lunging forward to the left in a big heavy swipe, one front paw swung forward and down toward the left with its claws leading, body leaning far forward; eyebrows slanted down, mouth wide open roaring;
(3) cast: standing tall and firm, one front paw thrust straight forward toward the left with the pad open toward the hero, the other paw at its side; eyebrows slanted down, mouth open — no magic effect;
(4) hit: knocked back to the right, leaning back with one foot lifted, paws flung up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back with its head toward the right (away from the hero), big belly up, paws limp; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 眠洞幽影（monster-1010）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a SLEEPY CAVE SHADE, a small floating ghost of the sleeping cave: a soft, rounded body of dusky grey-violet shadow shaped like a little figure wrapped in a long drooping hooded blanket, the hood falling over its head, the hem trailing off into three soft wisps instead of legs, two small rounded hands peeking out of the blanket, a tiny long nightcap-like tip at the top of the hood ending in a small pale-blue pompom. Inside the hood, a pale lavender face with sleepy half-closed eyes and a tiny mouth. Quiet and eerie, but cute.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 眠洞幽影（monster-1010）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a small floating ghost made of dusky grey-violet shadow, shaped like a little figure wrapped in a long drooping hooded blanket with a nightcap tip and pale-blue pompom, the hem trailing into soft wisps, a pale lavender sleepy face inside the hood. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It floats: the bottom of its wisps is the same small distance above the baseline in cells 1 to 4.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: floating upright, hands tucked together in front, hood drooping, wisps curling; sleepy face with eyes drawn as two short flat lines, a tiny mouth;
(2) attack: swooping forward to the left, body stretched long and leaning to the left, one small hand reaching forward to grab, wisps streaming back to the right; eyebrows slanted down, eyes as black dots, mouth open;
(3) cast: floating upright facing the left, one small hand thrust straight forward toward the hero with the palm open, the hood blown back a little; eyebrows slanted down, eyes as black dots, mouth open — no magic effect, no glow;
(4) hit: knocked back to the right, body bent back, hood flung forward over half its face; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: slumped flat on the ground like a dropped blanket, head toward the right (away from the hero), wisps limp; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 謎語貓（monster-1011）立繪

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a RIDDLE CAT, a rare, mysterious small cat with soft dusky lavender-grey fur, a cream face and chest, big pointed ears with pale tufts, a long tail whose tip curls into the shape of a question mark, a deep-blue silk scarf with tiny pale-gold star patterns tied around its neck, and a sly, knowing half-smile. It walks on its hind legs like a little person and moves very lightly, almost impossible to hit.

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 謎語貓（monster-1011）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a small mysterious cat with dusky lavender-grey fur, a cream face, big pointed ears with pale tufts, a long tail whose tip curls into a question mark and a deep-blue scarf with tiny gold stars; it stands on its hind legs. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. It has no weapon.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing on its hind legs, one front paw on its hip, tail curled into a question mark above it; a sly knowing half-smile;
(2) attack: pouncing forward to the left, body stretched long, both front paws reaching forward with claws out toward the left, tail streaming back; eyebrows slanted down, mouth open;
(3) cast: standing on its hind legs facing the left, one front paw thrust straight forward toward the hero with the pad open, the scarf fluttering; eyebrows slanted down, mouth open — no magic effect, no sparkles;
(4) hit: knocked back to the right, leaning back with one foot lifted, ears flattened, tail fluffed up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back with its head toward the right (away from the hero), paws limp, the question-mark tail drooping; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 草地哥布林（monster-1005）戰鬥圖

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: a grassland goblin with bright moss-green skin, long pointed ears, a LONG pointy nose, a wide grin with two small lower fangs, smooth leafy-green hair with a small tuft of grass and grain behind one ear, a patched brown leather vest, a skirt of green meadow-grass bundles, a rope belt with a small pouch, bare three-toed feet and a short wooden club with a grey stone bound to its head. Copy its skin color, its long nose and its colors exactly from image 2. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. CLUB RULE, for every cell: the club is always held in the SAME hand as in image 2 — the hand of the arm on the LEFT side of its chest in the picture (its own right hand). It never changes hands. The other hand (its own left hand, the arm on the RIGHT side of its chest in the picture, nearer to the viewer) is always empty.

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

(1) idle: standing with knees a little bent, the club held like in image 2, resting back over its shoulder, the empty hand in a loose fist at its side; a cheeky grin showing two small lower fangs;
(2) attack: lunging forward to the left with a big step, the club (same hand) swung over and down in front of it toward the left, the stone head lowest and furthest left; the empty hand thrown back behind it; eyebrows slanted down, mouth wide open shouting;
(3) cast: body turned more sideways toward the left, the club still in the same hand and resting back over its shoulder exactly as in cell 1; the EMPTY hand (the arm nearer to the viewer) reaches across in front of its chest and stretches straight forward toward the left at chest height, palm open toward the hero, five fingers spread; eyebrows slanted down, mouth open — no magic effect, no glow;
(4) hit: knocked back to the right, leaning back with one foot lifted, the club still in the same hand; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its back on the ground with its head toward the RIGHT (away from the hero) and its feet toward the left, the club dropped on the ground beside it; swirly eyes, wavy mouth;

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 草地哥布林（monster-1005）施法格（現用）

```text
Image 1 is a goblin in its idle pose (chibi battle sprite). Draw the SAME goblin in the SAME art style, size, proportions, colors, outfit and line weight, in a NEW spell-casting pose, turned MORE SIDEWAYS: its torso is now almost in profile, chest facing the LEFT edge of the image (the enemy is on the left), so we mainly see the side of its body that is nearer to the viewer.

ARMS (exactly two arms, two hands):
- The NEAR arm (nearer to the viewer, its left arm, EMPTY hand): its shoulder is now in the MIDDLE of the torso because the body is turned sideways. The arm is stretched straight forward to the LEFT at chest height, elbow slightly bent, palm pushed toward the enemy, five fingers spread. The arm is SHORT and stubby: exactly the same length and thickness as the hanging empty arm in image 1. The open hand ends only a little in front of the chest, roughly below the tip of the long nose — clearly in front of the body, but not farther left than the nose tip by more than half a hand.
- The FAR arm (its right arm, on the other side of the body, partly hidden behind the chest): its fist still holds the wooden club by the handle, the club resting back over the far shoulder, the grey stone head showing behind the head and ear on the right. The fist is visible just in front of the chin or upper chest, ABOVE the outstretched near arm. The club is never in the near hand.

Head: same as image 1, facing left in three-quarter view, same long nose, ears and grass tuft; eyebrows slanted down, mouth open shouting with the small lower fangs; eyes are the same solid black oval dots. Feet apart, the front foot a small step forward to the left. The vest seen from the side (the side panel with the square patch faces the viewer), rope belt with the small pouch on the near hip, green grass skirt, bare three-toed feet.

No magic effect, no glow, no speed lines, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 草地哥布林（monster-1005）倒下格補鼻子（現用）

```text
Image 1 is a battle sprite of a goblin lying knocked out on its back, but its LONG POINTY NOSE is missing. Image 2 is the same goblin standing, showing the correct nose: a big, long, pointed green nose, about as long as half its head, drawn with a dark outline.

Redraw image 1 with ONE correction: add the long pointy nose. It grows from the middle of the face, between the two swirly eyes and just above the wavy mouth, and points toward the UPPER LEFT, sticking up out of the face (the goblin lies on its back with its face turned up and toward the viewer). It has the same size, length, thickness, skin color, soft shading and dark outline as the nose in image 2, and its tip reaches past the edge of the face so it is clearly visible in the silhouette. It must not cover the swirly eyes; move the wavy mouth slightly lower if needed.

KEEP EXACTLY as in image 1 everything else: the lying pose with the head on the RIGHT and feet on the LEFT, both swirly eyes, the wavy mouth, ears, hair with the grass tuft, vest with the square patch, rope belt, pouch, grass skirt, both hands, both feet, the club lying on the ground at the right, all colors, outlines, size and art style.

No effects, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 3:2.
```

### 草地哥布林（monster-1005）施法格第一次重產（手太長，不用）

```text
Image 1 is a battle sprite of a goblin in its idle pose. Draw the SAME goblin again in the SAME art style, size, proportions, colors, outfit and line weight, changing ONLY the arm on the RIGHT side of the picture and the expression.

KEEP EXACTLY as in image 1: the arm on the LEFT side of the picture still holds the wooden club by its handle in its fist in front of the shoulder, with the club resting back over that shoulder and the grey stone head showing behind the head on the right; the head, the long nose, both ears, the hair with the grass tuft, the vest with its square patch on the RIGHT side panel, the rope belt, the small pouch on the RIGHT side of the belt, the grass skirt and both feet.

CHANGE 1: the empty arm on the RIGHT side of the picture (the arm nearer to the viewer) no longer hangs down. It bends across the front of the chest and stretches straight toward the LEFT at chest height, below the fist that holds the club, passing in front of the vest. Its open hand, five fingers spread, palm facing the enemy, reaches out clearly past the left side of the body. The shoulder of this arm stays on the RIGHT side of the body, so the upper arm and forearm are visible crossing the chest from right to left.
CHANGE 2: eyebrows slanted down, mouth open shouting; the eyes stay the same solid black oval dots.

There are exactly two arms and two hands: one fist on the club (left side), one open hand stretched forward (arm coming from the right shoulder). The club must NOT move to the other hand.

No magic effect, no glow, no speed lines, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```

### 草地哥布林（monster-1005）施法格第二次重產（手太短，不用）

```text
Image 1 is a battle sprite of a goblin casting a spell. Image 2 is the same goblin in its idle pose, showing how SHORT its arms really are. Redraw image 1 with ONE correction: the stretched-out arm is far too long.

CORRECTION: the empty arm (coming from the shoulder on the RIGHT side of the picture) must have the same short, stubby length and the same thickness as the hanging arm in image 2 — from shoulder to fingertips no longer than from its shoulder down to the bottom of the belt pouch in image 2. The arm is bent at the elbow: the short upper arm goes down and forward beside the chest, and the short forearm points toward the LEFT in front of the chest. Because the arm is short, the open hand ends IN FRONT OF THE CHEST, around the middle-left edge of the vest, just below the fist that holds the club. The hand must NOT reach past the end of the club handle or past the left side of the body by more than half a hand. The hand is the same small size as in image 2, open, five fingers spread, palm pushed toward the enemy on the left.

KEEP EXACTLY as in image 1: the other arm holding the club in the fist on the LEFT side of the picture with the club resting back over the shoulder, the stone head behind the head, the head, the angry eyebrows, solid black dot eyes, shouting mouth, long nose, ears, hair with the grass tuft, vest with the square patch, rope belt, pouch, grass skirt, feet, colors, outlines, size and art style.

Exactly two arms and two hands. No magic effect, no glow, no speed lines, no white sticker border, no shadow, no scenery. Background fully transparent (PNG with a real alpha channel), no text. Aspect ratio 1:1.
```
