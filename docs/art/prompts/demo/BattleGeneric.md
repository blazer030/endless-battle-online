# 通用替代圖：還沒有專屬戰鬥圖的職業與地點用（Codex，2026-12-23）

使用者原話：「職業和怪物都先出一個還沒產好的替代品」、「可以，產動作圖吧，怪物的也是」、「可以先這樣」。

- 用在：目前是祈禱師、格鬥家、馴獸師、咒術師男女 8 組（使用者：「舊的也先用替代圖」）；重畫並定案後各自換掉。
- 樣子：灰褐兜帽斗篷、臉在陰影裡只露淡黃點眼、空手，看不出男女與職業。跟通用怪物（黑色煙團＋淡黃眼）成一對；通用怪物沿用 2026-12-13 的 5 格，沒有重產，提示詞在 [BattleCodex.md](BattleCodex.md)。
- 成品：`.design-work/work/battlemock/generic/out/`（`generic-rim.webp` 11 格、`drink-generic-rim.webp` 喝藥、`generic.json`）；素材庫「戰鬥圖」頁 `AssetsJBattle1` 的「共用」。

## 做法

1. 單人圖：附戰士待機格當畫風參考，Codex low 一次就對（60 秒），先給使用者看。
2. 動作：三張 2×2，圖 1 是已定案的男盜賊動作格（只當姿勢，寫明匕首不存在），圖 2 是單人圖。三張並行各 80 秒，都一次就對。行走 A 沿用行走格。
3. 後製 `generic/post.py`：切格、三張統一大小、照男盜賊同一格對位置與腳底、加 6 px 白邊。統一大小用「帽頂到釦子」與站直身高折衷；量帽寬會被舉起的拳頭、瓶子影響。

## 單人圖（全文）

```
Image 1 is the ART STYLE and BODY PROPORTION reference only: our warrior drawn as a chibi sticker. Do NOT copy his face, hair, armor, scarf, sword or colors.

Draw ONE full-body chibi sticker of an anonymous hooded traveler, a neutral stand-in character whose gender and profession cannot be told. The traveler wears a plain gray-brown hooded cloak: the large soft hood is up and covers the whole head, no hair is visible at all. Inside the hood the face is a flat very dark brown shadow with ONLY two small solid pale-yellow oval dot eyes — no nose, no mouth, no eyebrows, no blush, no skin on the face. The cloak closes at the chest with one simple round wooden button, falls to the knees in a few big simple folds and opens a little at the front, showing a plain darker brown long-sleeved tunic and loose plain trousers. Plain brown mitten-like gloves and plain brown boots. The body shape is neutral and straight, no waist and no muscles. No belt pouches, no emblem, no jewelry, no pattern, no weapon, no tool: both hands are EMPTY.

Pose: standing three-quarter view facing RIGHT, relaxed ready stance, feet apart, knees slightly bent, both arms coming out of the cloak and held loosely in front at waist height, both hands loosely closed and clearly visible. Overall height including the hood, head size and body proportions the same as image 1 (about 3 heads tall). The whole figure centered with a wide margin. Do not mirror; the traveler faces right.

Style: exactly image 1's rendering — simple chibi cartoon with few details, thick dark-brown outlines of the same thickness as image 1 (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, muted warm colors, matte. The gray-brown cloak must be clearly lighter than the dark face shadow so the hood opening reads at small size.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw a shadow under the feet — the dark-brown outline is the outermost edge. No scenery, no smoke, no glow, no effects, no text.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

## 動作 A：待機、行走、舉起、揮擊（全文）

```
Image 1 is a POSE TEMPLATE only: poses of another character in a 2-column x 2-row grid. Image 2 shows how the character must LOOK: our game's anonymous hooded traveler. Draw ONE new 2x2 sprite sheet of the traveler of image 2 in the poses of image 1, one pose per cell in the same cell positions.

LOOK, identical in every cell and exactly like image 2: the large soft gray-brown hood is UP and covers the whole head, no hair ever visible; inside the hood a flat very dark brown shadow with ONLY two small solid pale-yellow oval dot eyes, no nose, no mouth, no eyebrows, no blush, no skin; the same knee-length gray-brown cloak with one round wooden button, darker brown tunic, plain trousers, brown mitten-like gloves, brown boots. Same head size, body height and proportions as image 2 (about 3 heads tall), same outline thickness, same flat matte colors. Neutral body, no gender or profession. No belt, no pouches, no emblem.

The dagger of image 1 does NOT exist: never draw a dagger, any weapon or sheath. The hand that holds it in image 1 is simply a closed empty fist. Copy from image 1 only the body, arm, leg and head direction. Every character has exactly two arms and two legs. All poses face right.

CELLS:
top-left, idle: relaxed ready stance, both empty fists held in front at waist height.
top-right, walking: a calm step to the right, arms at the sides.
bottom-left, wind-up: a low wide stance, the fist on the left side of the picture pulled back beside the ribs, ready to punch, the other hand reaching forward low.
bottom-right, strike: a straight punch to the right, one arm fully stretched forward at chest height with a closed fist, the other fist at the waist, front knee bent.

The figure is the same scale in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear gap to its neighbors. No grid lines, no text, no white sticker border, no shadow under the feet, no smoke, glow, sweat or effect marks. Background: fully transparent (PNG with a real alpha channel).
```

## 動作 B：集氣、受擊、閃避、勝利（全文）

```
Image 1 is a POSE TEMPLATE only: poses of another character in a 2-column x 2-row grid. Image 2 shows how the character must LOOK: our game's anonymous hooded traveler. Draw ONE new 2x2 sprite sheet of the traveler of image 2 in the poses of image 1, one pose per cell in the same cell positions.

LOOK, identical in every cell and exactly like image 2: the large soft gray-brown hood is UP and covers the whole head, no hair ever visible; inside the hood a flat very dark brown shadow with ONLY two small solid pale-yellow oval dot eyes, no nose, no mouth, no eyebrows, no blush, no skin; the same knee-length gray-brown cloak with one round wooden button, darker brown tunic, plain trousers, brown mitten-like gloves, brown boots. Same head size, body height and proportions as image 2 (about 3 heads tall), same outline thickness, same flat matte colors. Neutral body, no gender or profession. No belt, no pouches, no emblem.

The dagger of image 1 does NOT exist: never draw a dagger, any weapon or sheath. The hand that holds it in image 1 is simply a closed empty fist. Copy from image 1 only the body, arm, leg and head direction. Every character has exactly two arms and two legs. All poses face right.

CELLS:
top-left, gathering power: standing firm, both fists clenched, one raised in front of the chest.
top-right, hit: thrown backwards to the left, leaning back, arms flung out, one foot off the ground; the eyes are squeezed shut, drawn as two small pale-yellow marks > <.
bottom-left, dodging: hopping back to the left, body leaning back, one knee raised, arms in front for balance.
bottom-right, victory: standing upright, one closed fist raised high above the head, the other fist on the hip; the eyes are two small pale-yellow happy upward arcs ^ ^.

The figure is the same scale in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear gap to its neighbors. No grid lines, no text, no white sticker border, no shadow under the feet, no smoke, glow, sweat or effect marks. Background: fully transparent (PNG with a real alpha channel).
```

## 動作 C：倒下、施法、喝藥（全文）

```
Image 1 is a POSE TEMPLATE only: poses of another character in a 2-column x 2-row grid. Image 2 shows how the character must LOOK: our game's anonymous hooded traveler. Draw ONE new 2x2 sprite sheet of the traveler of image 2 in the poses of image 1, one pose per cell in the same cell positions.

LOOK, identical in every cell and exactly like image 2: the large soft gray-brown hood is UP and covers the whole head, no hair ever visible; inside the hood a flat very dark brown shadow with ONLY two small solid pale-yellow oval dot eyes, no nose, no mouth, no eyebrows, no blush, no skin; the same knee-length gray-brown cloak with one round wooden button, darker brown tunic, plain trousers, brown mitten-like gloves, brown boots. Same head size, body height and proportions as image 2 (about 3 heads tall), same outline thickness, same flat matte colors. Neutral body, no gender or profession. No belt, no pouches, no emblem.

The dagger of image 1 does NOT exist: never draw a dagger, any weapon or sheath. The hand that holds it in image 1 is simply a closed empty fist. Copy from image 1 only the body, arm, leg and head direction. Every character has exactly two arms and two legs. All poses face right.

CELLS:
top-left, defeated: down on one knee, the body slumped forward, one hand on the ground, the cloak spread on the floor; both eyes are identical small pale-yellow spirals.
top-right, casting: a firm stance, one arm stretched forward to the right at chest height with an OPEN palm facing right and all five fingers visible, the other fist drawn back.
bottom-left, drinking a potion: standing, one hand tilting a small round glass bottle with red liquid and NO cork to the shadowed face inside the hood, the other hand relaxed and empty at the side; the eyes are two small pale-yellow happy upward arcs ^ ^.
bottom-right: completely EMPTY.

The figure is the same scale in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear gap to its neighbors. No grid lines, no text, no white sticker border, no shadow under the feet, no smoke, glow, sweat or effect marks. Background: fully transparent (PNG with a real alpha channel).
```

# 通用三層背景

使用者原話：「新產一個通用的吧」、「通用背景可以」（2026-12-23）。中央平原以外的 20 個地點用，之後有專屬三層圖再逐一換掉。

- 成品：`.design-work/work/battlemock/generic/out/` 的 `bg-far.webp`、`bg-mid.webp`、`bg-ground.webp`，1914×822；站立線 y 742、視差 0.12／0.35／1，同中央平原。素材庫 `AssetsJBattle1` 的「共用」。
- 每層各附中央平原同一層當畫風與構圖參考，Codex low，三張並行 50～60 秒，都一次就對。
- 接縫：提示詞要求兩端 8% 留空、輪廓同高；後製 `generic/bg.py` 把右端 260 px 的線條往左端對齊（最多差 6 px）後直接相接。不用兩端淡化，那會留下半透明殘影。
- 遠景 2026-12-24 改由 `seamfix/fix.py`＋`farpaint.py` 產：線條雖然接上了，左端那段山稜線比右端淡、接的地方有折角，看起來是一道斷差，所以接縫左右各 75 px 的兩條稜線與底色用程式重畫。中央平原三層同日改用同一套（見 `BattleMock.md`）。

## 遠景（全文）

```
Image 1 is the ART STYLE and COMPOSITION reference: one layer of our 2D game's parallax background for a grassland. Draw the matching layer for an ANONYMOUS place: a neutral stand-in background that fits a cave, a forest, a desert, ruins or a sky castle equally well, so nothing in it may identify a place. No grass, no trees, no flowers, no buildings, no ruins, no water, no snow, no crystals, no creatures.

Same rendering as image 1: thick soft dark-brown cartoon outlines, flat colors with one soft shade tone, a faint paper grain, few details. Palette: muted, low-saturation, warm gray-brown and dusty taupe, clearly calmer than the characters who stand in front of it.

THIS LAYER, the FAR layer, fully opaque: a pale misty sky in warm gray-cream, a little lighter toward the horizon, with two or three soft flat mist clouds; behind them low, rounded, featureless distant ridge silhouettes in pale dusty gray with softer thin outlines, their tops at about 45-50% of the image height. The horizon is at about 60% of the image height; everything below it is one plain flat pale taupe mist color.

It scrolls sideways and repeats: the left edge and the right edge must join. Keep the outermost 8% on both sides plain, with no object there, and the contour at exactly the same height at the left and the right edge, running horizontally. Same wide canvas, aspect ratio 21:9. No text, no border, no characters.
```

## 中景（全文）

```
Image 1 is the ART STYLE and COMPOSITION reference: one layer of our 2D game's parallax background for a grassland. Draw the matching layer for an ANONYMOUS place: a neutral stand-in background that fits a cave, a forest, a desert, ruins or a sky castle equally well, so nothing in it may identify a place. No grass, no trees, no flowers, no buildings, no ruins, no water, no snow, no crystals, no creatures.

Same rendering as image 1: thick soft dark-brown cartoon outlines, flat colors with one soft shade tone, a faint paper grain, few details. Palette: muted, low-saturation, warm gray-brown and dusty taupe, clearly calmer than the characters who stand in front of it.

THIS LAYER, the MIDDLE layer: a low, gently rolling bare earth ridge in muted taupe, its contour at about 72-77% of the image height, filled plain down to the bottom edge. On it stand four or five simple rounded boulder groups and a few low, leafless-looking rounded scrub silhouettes of different sizes, none higher than 57% of the image height, spaced irregularly, with calm gaps between. A thin cream-white cut-paper edge runs along the outer contour like in image 1. Everything above the contour is fully transparent (PNG with a real alpha channel).

It scrolls sideways and repeats: the left edge and the right edge must join. Keep the outermost 8% on both sides plain, with no object there, and the contour at exactly the same height at the left and the right edge, running horizontally. Same wide canvas, aspect ratio 21:9. No text, no border, no characters.
```

## 地面條（全文）

```
Image 1 is the ART STYLE and COMPOSITION reference: one layer of our 2D game's parallax background for a grassland. Draw the matching layer for an ANONYMOUS place: a neutral stand-in background that fits a cave, a forest, a desert, ruins or a sky castle equally well, so nothing in it may identify a place. No grass, no trees, no flowers, no buildings, no ruins, no water, no snow, no crystals, no creatures.

Same rendering as image 1: thick soft dark-brown cartoon outlines, flat colors with one soft shade tone, a faint paper grain, few details. Palette: muted, low-saturation, warm gray-brown and dusty taupe, clearly calmer than the characters who stand in front of it.

THIS LAYER, the GROUND strip, occupying ONLY the bottom 22% of the image: a plain packed-earth road seen from the side, in light dusty brown, with a low uneven rim of bare earth clods and small pebbles along its top edge and a darker earth rim along the bottom edge. A few short flat dashes and two or three small round stones on the road. No grass at all. A thin cream-white cut-paper edge runs along the top contour like in image 1. Everything above the strip is fully transparent (PNG with a real alpha channel).

It scrolls sideways and repeats: the left edge and the right edge must join. Keep the outermost 8% on both sides plain, with no object there, and the contour at exactly the same height at the left and the right edge, running horizontally. Same wide canvas, aspect ratio 21:9. No text, no border, no characters.
```
