# 戰鬥貼紙風：一階其餘五組（2026-12-13）

使用者（經 EBO 轉達）：「design 那邊可以讓他先產目前1、2階職業的戰鬥圖」。
流程、規則照 [BattleCodex.md](BattleCodex.md)（兩步法、武器固定右手、施法格、勝利格換左手）；這份只收這次實際送出的全文。
由 `.design-work/work/battlemock/codex/make_tier1_doc.py` 產生，提示詞來源 `make_prompts.py`＋`jobs_tier1.py`（姿勢表）、`make_drink.py`（喝藥格）。

- 戰士（男）、術士（男）、盜賊（女）先前已產（見 BattleCodex.md），這次補另一性別與樂手兩性。
- 第 1 步單人圖：附 `ref-sticker-warrior.png`（畫風）＋該職業水彩立繪（造型），並寫明武器在右手（立繪拿武器的手不一定對）。五張都一次就對。
- 第 2 步姿勢表：只附第 1 步那張。
  - 戰士（女）、盜賊（男）第一次的倒下格把武器換到左手、插在畫面右側；加強倒下格寫法後重產，第二次 10 格全對。
  - 樂手兩性第一次就全對，但 Codex 回的背景是一層半透明雜訊（alpha 1～127 佔六成）；alpha < 200 歸零後就乾淨，不用重產。
  - 〔判〕樂手的武器是魯特琴：平常右手握琴頸、琴身朝下；施法、待機、集氣是雙手彈奏，琴頸朝怪物；揮擊格把琴身當棍子揮（樂手普攻是魔法，揮擊格只有物理技能會用到）。
- 樂手修正（2026-12-13 使用者：「樂手在舉起的動作，琴都跑掉了，有些握琴把的也歪了」）：第一版的舉起格琴頸與琴身斷開或只吊在手上、揮擊格握太靠琴身、單手握的格握在琴頭或琴頸歪斜。提示詞加琴的形狀規則（一整支不變形、單手握琴頸中段、琴頸筆直穿過拳頭）、舉起與揮擊改雙手像揮球棒；每組重產兩次，都用第一次那張（10 格全對）。前後對照 `.design-work/shots/bard-fix-compare.png`。喝藥格沒有問題，沿用。
- 術士施法修正（2026-12-13 使用者：「女術士舉起的動作手怪怪的，另外就是男女術士施法都有點像是在刺槍」）：施法格改成站穩不前衝、右手把杖直立略前傾（杖頭在頭頂上方）、左手往前伸掌心朝怪物，寫明杖不要像長槍對著怪物；舉起格改右手單手把杖舉到頭後方、左手張開在胸前（雙手舉杖容易畫歪）。男女各重產一次就對；法杖職業（術士、魔導師、祈禱師）共用這個寫法。前後對照 `.design-work/shots/staff-castfix-compare.png`。
- 術士施法第二次修正（使用者：「拿法杖的角色應該還是要用法杖施法，單手持杖，杖頭往斜前方，如圖示意」）：施法格改成單手握杖身中段、手臂前伸、杖頭指向斜前上方約 45°、另一手往後張開，法術從杖頭出來；舉起格維持上一次。男女各重產一次就對。三版對照 `.design-work/shots/staff-cast2-compare.png`。
- 術士空手修正（使用者：「拿法杖的那幾個職業另外一隻手都呈現很奇怪的方向」，確認是施法格）：施法格空手改在腰前、手肘彎、掌心朝下，不往身後伸；舉起格空手改握拳。板子改用 `job-sorcerer-m-sheet8-codex-clean.png`、`job-sorcerer-f-sheet-codex-cf3-clean.png`。前後對照 `.design-work/shots/staff-freehand-compare.png`。術士（男）的提示詞原文在 BattleCodex.md，文末附改了的兩行。喝藥格沿用。
- 喝藥格：只附該主角板子用的姿勢表；武器照右手規則，左手拿瓶。
- 後製：`prep.py job <鍵> <姿勢表>` → `sticker/out/codex/heroes/<鍵>-plain|rim.webp`、`<鍵>.json`；喝藥格 `prep_extra.py` → `out/codex/extra/drink-<鍵>-*.webp`。
- 2026-12-13 喝藥格不畫塞子（使用者：「藥罐上都多了一個藥塞子，藥塞子不用留」）：範本那句「with a cork stopper」換成瓶子已打開、不畫塞子（`make_drink.py` 的 `NO_CORK`；戰士男、術士男、盜賊女另存 `extra/drink-<鍵>-nocork.txt`）。這一階只有戰士（男）畫了塞子，換上重產的喝藥格；這頁五組原本就沒畫塞子，保留舊圖，下面列的喝藥格全文是新的寫法，舊圖用的是含 cork 那句的舊寫法。詳見 BattleCodexTier2.md。
- 2026-12-13 盜賊（女）閃避格四指（使用者確認）：`make_prompts.py` 加 HAND RULE（張開的手五指）重產 `job-thief-f-sheet6-codex.png`，只取閃避格拼進 sheet5（`codex/hybrid.py` → `job-thief-f-sheet-hybrid.png`），其他格與臉不變。下面的盜賊（女）姿勢表全文已含 HAND RULE。

| 鍵 | 職業 | 立繪 | 板子用的姿勢表 |
|---|---|---|---|
| warrior-f | 戰士（女） | job-6-female | `job-warrior-f-sheet-codex-r2.png（第二次）` |
| sorcerer-f | 術士（女） | job-7-female | `job-sorcerer-f-sheet-codex-cf3-clean.png（空手修正版）` |
| thief-m | 盜賊（男） | job-8-male | `job-thief-m-sheet-codex-r2.png（第二次）` |
| bard-m | 樂手（男） | job-9-male | `job-bard-m-sheet2-codex-clean.png（修正版，去掉半透明背景）` |
| bard-f | 樂手（女） | job-9-female | `job-bard-f-sheet2-codex-clean.png（修正版，去掉半透明背景）` |

## 戰士（女）（`warrior-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female warrior: long wavy dark-teal hair reaching the waist, a silver steel breastplate with round shoulder guards over a navy-blue sleeveless tunic dress that reaches the knees with red trim, a red sash tied at the waist with two long ends, brown leather gauntlet gloves, brown leggings, brown knee-high buckled boots, and a long straight steel sword with a simple cross guard, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the sword, the whole figure centered with a wide margin. The sword is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the sword held low and forward with the tip pointing forward. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female warrior: long wavy dark-teal hair reaching the waist, a silver steel breastplate with round shoulder guards over a navy-blue sleeveless tunic dress that reaches the knees with red trim, a red sash tied at the waist with two long ends, brown leather gauntlet gloves, brown leggings, brown knee-high buckled boots, and a long straight steel sword with a simple cross guard — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the sword tip, the red sash ends, the tunic hem and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the red sash ends, the tunic hem and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the sword is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) holds nothing: it is open or a fist as each cell says. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the sword tip points; follow it exactly. Note: the reference image may show the sword in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: feet apart, knees slightly bent, the right hand holds the sword forward at waist height with the tip pointing forward and up at the enemy (to the right), the left hand open in a guard in front of the chest; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the sword low at her side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, red sash ends, the tunic hem and the long hair swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the sword low at her side with the tip pointing down and back; feet planted wide, front knee slightly bent, red sash ends, the tunic hem and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the sword high above the head, the tip pointing up and back, the left fist in front of the chest, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) swings across the front of her body so the sword cuts down and forward with the tip pointing forward at the enemy, the left fist pulled back by the far hip, front knee bent, red sash ends, the tunic hem and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the sword at her side with the tip pointing down at the ground, the left fist clenched, chest out, the red sash ends, the tunic hem and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the sword with the tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the sword up in front of the chest defensively with the tip pointing up, the left hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee and leaning on the sword planted in the ground with the right hand, on the LEFT side of her body in the picture, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the sword in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the sword high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步重產：只改倒下格那一行

```text
(9) down: knocked out, kneeling on one knee, head hanging; the sword is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of her body, head hanging; swirly eyes, wavy mouth;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The sword stays in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), lowered at her side with the blade pointing down and slightly forward. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 術士（女）（`sorcerer-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female sorcerer: long wavy dark-teal hair reaching the middle of the back, a navy-blue hooded short cape (hood down) over a long navy-blue dress with wide bell sleeves lined in cream, a brown leather corset belt with buckles, a brown leather satchel at the hip, brown ankle boots, and a tall twisted wooden staff topped with a white crystal, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the staff, the whole figure centered with a wide margin. The staff is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the staff stands upright on the LEFT side of her body in the picture, base on the ground, crystal head pointing straight up. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female sorcerer: long wavy dark-teal hair reaching the middle of the back, a navy-blue hooded short cape (hood down) over a long navy-blue dress with wide bell sleeves lined in cream, a brown leather corset belt with buckles, a brown leather satchel at the hip, brown ankle boots, and a tall twisted wooden staff topped with a white crystal — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the staff tip, the dress hem, cape and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the dress hem, cape and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the staff is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it where a cell says "both hands", otherwise it is empty. The hand wraps fully around the wooden shaft a little below the crystal head; the crystal head is always at the top end. Each cell below says where the staff crystal head points; follow it exactly. Note: the reference image may show the staff in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the staff held upright in the right hand, on the LEFT side of her body in the picture (behind him, away from the enemy), its base on the ground and the crystal head pointing straight up; the left hand (on the right side of the picture) relaxed and empty, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the staff used like a walking stick in the right hand, on the LEFT side of her body in the picture, crystal head pointing up; the left hand empty, dress hem, cape and the long hair swaying behind to the left; small smile;
(3) casting a spell: the staff thrust forward with both hands (right hand behind, left hand in front) so the crystal tip points straight at the enemy; feet planted wide, front knee slightly bent, dress hem, cape and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the staff raised high above the head with both hands, crystal head pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) swings across the front of her body so the crystal head points down and forward at the enemy like a club, the left hand empty, front knee bent, dress hem, cape and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the staff held upright in the right hand, on the LEFT side of her body in the picture, crystal head pointing up, the left fist (on the right side of the picture) clenched, chest out, the dress hem, cape and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the staff still in the right hand, on the LEFT side of her body in the picture, crystal head pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the staff held across the body defensively with both hands, crystal head pointing up and forward, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee and leaning on the staff planted in the ground with the right hand, on the LEFT side of her body in the picture, crystal head pointing up, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the staff in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the staff high, crystal head pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步施法修正：改了的行

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of her body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the crystal head points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of her head, and the bottom end of the staff angles down and back past her front knee; the LEFT hand (the far arm, on the right side of the picture) is held low in front of the stomach at waist height, elbow bent, palm facing DOWN with the fingers relaxed and slightly spread, pressing down for balance — it does NOT reach backward, does NOT stick out behind the body and is NOT on the left side of the picture; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, dress hem, cape and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of her body in the picture), crystal head pointing up and back, ready to swing it down; the LEFT hand a relaxed loose fist held in front of the stomach, elbow bent and close to the body (no raised open palm), body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The staff stays upright in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), its base on the ground and the crystal head pointing straight up. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 盜賊（男）（`thief-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male thief: short messy dark-teal hair, a dark-grey hooded short cloak (hood down) reaching the thighs, a brown leather vest crossed by several belts with buckles over a dark long-sleeved shirt, fingerless brown gloves, dark-grey trousers, dark-grey knee-high boots, and one short straight dagger, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the dagger, the whole figure centered with a wide margin. The dagger is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the dagger held low and forward with the tip pointing forward. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male thief: short messy dark-teal hair, a dark-grey hooded short cloak (hood down) reaching the thighs, a brown leather vest crossed by several belts with buckles over a dark long-sleeved shirt, fingerless brown gloves, dark-grey trousers, dark-grey knee-high boots, and one short straight dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the dagger tip, the cloak — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the cloak trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the dagger is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) holds nothing: it is open or a fist as each cell says. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the dagger tip points; follow it exactly. Note: the reference image may show the dagger in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a low crouched stance, the right hand holds the dagger forward at waist height with the tip pointing forward at the enemy (to the right), the left hand open in a guard in front of the chest; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the dagger low at his side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, cloak swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the dagger low at his side with the tip pointing down and back; feet planted wide, front knee slightly bent, cloak fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the dagger high above the head, the tip pointing up and back, the left fist in front of the chest, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings across the front of his body so the dagger cuts down and forward with the tip pointing forward at the enemy, the left fist pulled back by the far hip, front knee bent, cloak flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the dagger at his side with the tip pointing down at the ground, the left fist clenched, chest out, the cloak and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger with the tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the dagger up in front of the chest defensively with the tip pointing up, the left hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee and leaning on the dagger planted in the ground with the right hand, on the LEFT side of his body in the picture, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the dagger high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步重產：只改倒下格那一行

```text
(9) down: knocked out, kneeling on one knee, head hanging; the dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes, wavy mouth;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The dagger stays in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), held in a normal forward grip, lowered at his side with the tip pointing down. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 樂手（男）（`bard-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male bard: short messy dark-teal hair, a wine-red beret with a long cream feather, a doublet with vertical mustard-yellow and wine-red stripes and puffed sleeves, a short cream cape over the shoulders, a brown belt with pouches, taupe trousers, brown knee-high boots, and a round-bodied wooden lute, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the lute, the whole figure centered with a wide margin. The lute is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the right hand holds the lute by its neck, the round body hanging down beside the leg. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair under the beret, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male bard: short messy dark-teal hair, a wine-red beret with a long cream feather, a doublet with vertical mustard-yellow and wine-red stripes and puffed sleeves, a short cream cape over the shoulders, a brown belt with pouches, taupe trousers, brown knee-high boots, and a round-bodied wooden lute — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the lute tip, the cape and the beret feather — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the cape and the beret feather trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair under the beret, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the lute is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it in the cells that say "playing hold", otherwise it is empty. When not playing, the right hand holds the lute by the top of its neck and the round body hangs down. In the "playing hold" the lute lies across the chest: the round body against the right hip under the right arm, the neck pointing forward toward the enemy (to the right) and slightly up, the left hand on the neck, the right hand strumming the strings. Each cell below says where the lute neck points; follow it exactly. Note: the reference image may show the lute in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the lute in the playing hold, relaxed, the neck pointing forward and slightly up toward the enemy, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand carries the lute by its neck, on the LEFT side of his body in the picture, the round body hanging down behind; the left hand swinging naturally, cape and the beret feather swaying behind to the left; small smile;
(3) casting a spell: the lute in the playing hold, strumming energetically, the neck pointing straight at the enemy, leaning forward; feet planted wide, front knee slightly bent, cape and the beret feather fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the lute by its neck high above the shoulder on the LEFT side of his body in the picture, the round body up and back, ready to swing, the left fist in front of the chest, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings across the front of his body so the round body of the lute swings down and forward at the enemy like a club, the left fist pulled back, front knee bent, cape and the beret feather flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the lute in the playing hold, strumming hard, chest out, the neck pointing up and forward, the cape and the beret feather and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the lute by its neck, the round body swinging out); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the lute hugged to the chest with both arms, the neck pointing up, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, sitting slumped on the ground, the lute lying across the lap, the right hand still on its neck, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the lute in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the lute high by its neck, round body up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步修正版：改了的行

```text
WEAPON RULE, for every cell: the lute is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it in the cells that say "playing hold", otherwise it is empty. LUTE SHAPE: the lute is ONE rigid wooden object, always drawn whole and the same size in every cell: a pear-shaped round body, one straight neck, and a small bent-back peghead at the end of the neck. The neck is never bent, broken, crossed, hidden or duplicated, and the lute never floats free of the hands. ONE-HAND HOLD: the fist wraps around the middle of the neck (between the round body and the peghead, never on the peghead and never on the round body); the neck passes straight through the fist in one continuous line, so the peghead sticks out on one side of the fist and the round body on the other. PLAYING HOLD: the lute lies across the chest: the round body against the right hip under the right arm, the neck pointing forward toward the enemy (to the right) and slightly up, the left hand on the neck, the right hand strumming the strings. Each cell below says where the lute neck points; follow it exactly. Note: the reference image may show the lute in the other hand — ignore that and follow this rule.
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand carries the lute in the one-hand hold, on the LEFT side of his body in the picture: the neck points straight up out of the fist and the round body hangs straight down below the fist; the left hand swinging naturally, cape and the beret feather swaying behind to the left; small smile;
(4) wind-up: BOTH hands grip the middle of the neck together like a baseball bat (right hand below, left hand above), the lute swung back over his right shoulder on the LEFT side of the picture, the round body behind and above his head pointing back and up, the peghead below the hands; body twisted and leaning back, ready to swing; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, BOTH hands still gripping the middle of the neck like a baseball bat, the lute swung all the way forward so the round body is in front of his body at chest height, at the far end of the straight neck, hitting toward the enemy on the right, front knee bent, cape and the beret feather flying behind; eyebrows slanted down, mouth open in a short yell.
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still holds the lute in the one-hand hold, neck pointing up out of the fist, round body below the fist); eyes squeezed shut drawn as > <, mouth open and wavy;
(10) victory: standing tall, the ONLY cell with the lute in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the lute high in the one-hand hold, the neck straight through the fist, peghead up and round body below the fist, the right fist on the hip; eyebrows raised, big open happy smile.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The lute hangs from his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), held by the top of its neck with the round body hanging down beside his leg. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 樂手（女）（`bard-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female bard: long wavy dark-teal hair reaching the middle of the back, a wine-red beret with a long cream feather, a cream blouse with puffed sleeves under a laced mustard-yellow bodice, a long mustard-yellow skirt with wine-red side panels reaching the ankles, a short cream shawl over the shoulders, brown ankle boots, and a round-bodied wooden lute, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the lute, the whole figure centered with a wide margin. The lute is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the right hand holds the lute by its neck, the round body hanging down beside the leg. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair under the beret: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female bard: long wavy dark-teal hair reaching the middle of the back, a wine-red beret with a long cream feather, a cream blouse with puffed sleeves under a laced mustard-yellow bodice, a long mustard-yellow skirt with wine-red side panels reaching the ankles, a short cream shawl over the shoulders, brown ankle boots, and a round-bodied wooden lute — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the lute tip, the skirt, shawl and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the skirt, shawl and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair under the beret: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the lute is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it in the cells that say "playing hold", otherwise it is empty. When not playing, the right hand holds the lute by the top of its neck and the round body hangs down. In the "playing hold" the lute lies across the chest: the round body against the right hip under the right arm, the neck pointing forward toward the enemy (to the right) and slightly up, the left hand on the neck, the right hand strumming the strings. Each cell below says where the lute neck points; follow it exactly. Note: the reference image may show the lute in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the lute in the playing hold, relaxed, the neck pointing forward and slightly up toward the enemy, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand carries the lute by its neck, on the LEFT side of her body in the picture, the round body hanging down behind; the left hand swinging naturally, skirt, shawl and the long hair swaying behind to the left; small smile;
(3) casting a spell: the lute in the playing hold, strumming energetically, the neck pointing straight at the enemy, leaning forward; feet planted wide, front knee slightly bent, skirt, shawl and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the lute by its neck high above the shoulder on the LEFT side of her body in the picture, the round body up and back, ready to swing, the left fist in front of the chest, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) swings across the front of her body so the round body of the lute swings down and forward at the enemy like a club, the left fist pulled back, front knee bent, skirt, shawl and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the lute in the playing hold, strumming hard, chest out, the neck pointing up and forward, the skirt, shawl and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the lute by its neck, the round body swinging out); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the lute hugged to the chest with both arms, the neck pointing up, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, sitting slumped on the ground, the lute lying across the lap, the right hand still on its neck, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the lute in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the lute high by its neck, round body up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步修正版：改了的行

```text
WEAPON RULE, for every cell: the lute is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it in the cells that say "playing hold", otherwise it is empty. LUTE SHAPE: the lute is ONE rigid wooden object, always drawn whole and the same size in every cell: a pear-shaped round body, one straight neck, and a small bent-back peghead at the end of the neck. The neck is never bent, broken, crossed, hidden or duplicated, and the lute never floats free of the hands. ONE-HAND HOLD: the fist wraps around the middle of the neck (between the round body and the peghead, never on the peghead and never on the round body); the neck passes straight through the fist in one continuous line, so the peghead sticks out on one side of the fist and the round body on the other. PLAYING HOLD: the lute lies across the chest: the round body against the right hip under the right arm, the neck pointing forward toward the enemy (to the right) and slightly up, the left hand on the neck, the right hand strumming the strings. Each cell below says where the lute neck points; follow it exactly. Note: the reference image may show the lute in the other hand — ignore that and follow this rule.
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand carries the lute in the one-hand hold, on the LEFT side of her body in the picture: the neck points straight up out of the fist and the round body hangs straight down below the fist; the left hand swinging naturally, skirt, shawl and the long hair swaying behind to the left; small smile;
(4) wind-up: BOTH hands grip the middle of the neck together like a baseball bat (right hand below, left hand above), the lute swung back over her right shoulder on the LEFT side of the picture, the round body behind and above her head pointing back and up, the peghead below the hands; body twisted and leaning back, ready to swing; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, BOTH hands still gripping the middle of the neck like a baseball bat, the lute swung all the way forward so the round body is in front of her body at chest height, at the far end of the straight neck, hitting toward the enemy on the right, front knee bent, skirt, shawl and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still holds the lute in the one-hand hold, neck pointing up out of the fist, round body below the fist); eyes squeezed shut drawn as > <, mouth open and wavy;
(10) victory: standing tall, the ONLY cell with the lute in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the lute high in the one-hand hold, the neck straight through the fist, peghead up and round body below the fist, the right fist on the hip; eyebrows raised, big open happy smile.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The lute hangs from her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), held by the top of its neck with the round body hanging down beside her leg. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 術士（男）施法修正（`sorcerer-m`）

姿勢表改了的行（其餘同 BattleCodex.md）：

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of his body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the crystal head points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of his head, and the bottom end of the staff angles down and back past his front knee; the LEFT hand (the far arm, on the right side of the picture) is held low in front of the stomach at waist height, elbow bent, palm facing DOWN with the fingers relaxed and slightly spread, pressing down for balance — it does NOT reach backward, does NOT stick out behind the body and is NOT on the left side of the picture; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem and cape fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of his body in the picture), crystal head pointing up and back, ready to swing it down; the LEFT hand a relaxed loose fist held in front of the stomach, elbow bent and close to the body (no raised open palm), body leaning back; eyebrows slanted down, mouth a short firm line;
```
