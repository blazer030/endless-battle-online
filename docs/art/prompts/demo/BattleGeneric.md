# 通用職業替代圖：給還沒有定案戰鬥圖的職業用（Codex，2026-12-23）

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
