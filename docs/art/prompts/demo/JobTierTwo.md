# 二階職業立繪與職業背景（改版後名單，2026-12-12）

使用者：「改版後的，先做好可以看看」「背景圖就是職業頁會用到的背景，男女版都有」「可能額度會不夠，不夠就先準備好 promp」（經 EBO 轉達）。

2026-12-13「魔劍士」改名「元素劍士」（使用者：「技能也有元素感」）；本檔與素材庫只換顯示名稱，檔名、代號（`spellblade`）與實際送出的英文提示詞不變。名單照機制成品「職業與技能」頁（`.design-work/work/mechanics/skilldata.py`）的二階 10 個；遊戲內容檔還是舊的 8 個，鍵名（`job-<id>`）等內容檔改好再對。

- 立繪：Gemini（`agy`，附 `create-jobs/ref-warrior.png`），男用 `.design-work/work/tier2-portraits/gen-m.sh`（`create-jobs/gen-job.sh` 換成可用的模型 gemini-4-hydrogen-low，原本的 gemini-3.8-flash-low 已失效），女用 `portrait-gemini/soft/gen-job-f.sh`；`run.sh <線> [outfits 檔]` 兩條線輪流跑。
- 去背：一般用 keyclean `--all`；紫色衣物（魔導師）keyclean 會吃掉袍子與水晶，改用 `tier2-portraits/key-purple.py`（只去接近純洋紅的像素，粉邊只修邊緣 3px）。
- 成品：`.design-work/out/tier2-jobs/`（`m-*`、`f-*` 去背立繪、`jobbg-*` 背景原圖 1672×941）；預覽 `.design-work/shots/tier2-jobs-preview.png`（照職業詳細頁裁中間）。
- 背景：Codex（`tier2-bg/run.sh`，附戰士職業背景只當畫風參考），16:9；匯入照 `job-backgrounds`（1008×576）與 `job-scenes`（734×236）規格。

## 進度（第一輪，見文末第二輪）

| 職業 | 男立繪 | 女立繪 | 職業背景 |
|---|---|---|---|
| 劍士 | 產出 | 只備提示詞（Gemini 額度用完） | 新產（Codex） |
| 騎士 | 只備提示詞（Gemini 額度用完） | 現有 job-11-female | 沿用騎士 job-11 |
| 魔導師 | 產出 | 產出（上一輪） | 沿用魔導師 job-12 |
| 元素劍士 | 產出 | 只備提示詞（Gemini 額度用完） | 新產（Codex） |
| 咒術師 | 產出 | 只備提示詞（Gemini 額度用完） | 新產（Codex） |
| 刺客 | 只備提示詞（Gemini 額度用完） | 只備提示詞（Gemini 額度用完） | 沿用刺客 job-14 |
| 吟遊詩人 | 只備提示詞（Gemini 額度用完） | 只備提示詞（Gemini 額度用完） | 新產（Codex） |
| 格鬥家 | 只備提示詞（Gemini 額度用完） | 只備提示詞（Gemini 額度用完） | 沿用武術家 job-15 |
| 祈禱師 | 產出 | 只備提示詞（Gemini 額度用完） | 新產（Codex） |
| 馴獸師 | 產出 | 只備提示詞（Gemini 額度用完） | 沿用獸師 job-17 |

Gemini 額度：2026-12-12 產到第 7 張後回 429 RESOURCE_EXHAUSTED，訊息說約 5 小時或 116 小時後恢復。恢復後：`zsh tier2-portraits/run.sh 0` 與 `run.sh 1` 補男性（已產出的會重產，先把 outfits.tsv 裡已產出的列拿掉），`run.sh 0 outfits-f.tsv`／`run.sh 1 outfits-f.tsv` 產女性。

## 提示詞：立繪範本

男（【job】【outfit】換成下表）：

```text
Using the attached warrior illustration as the exact style and character reference, draw the SAME young man as a 【job】. Match the reference's art style precisely: hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture showing through, gentle light-and-shadow, muted natural palette, the same face, same short messy dark teal-green hair, same amber eyes, same proportions and line weight. Do not make it more polished, digital or saturated than the reference. Outfit: 【outfit】. Full body, head to boots fully visible, standing three-quarter view, confident relaxed pose, centered with a small margin around the figure. Background: a perfectly flat, solid magenta #FF00FF filling the whole image, one single color with no gradient, no vignette, no noise, no speckles, no checkerboard, no shadow, no ground. No text. Portrait aspect ratio 2:3.
```

女：

```text
Use the attached warrior illustration ONLY as the reference for the art style and for the hair and eye colors. Do NOT copy his outfit, his silhouette, his body shape or his pose. Draw a NEW character: a young woman 【job】, the female counterpart of that hero, with the same dark teal-green hair (hers is long voluminous hair in big loose waves, worn down, flowing past her shoulders to mid-back, with soft side-swept bangs) and the same amber eyes, a soft, gentle Japanese-illustration face with clearly feminine features: slightly round, full cheeks, a soft small chin, slightly large round eyes with eyeliner that has no sharp pointed corners, a faint light nose line, a gentle light smile — subtle, not a chibi or big-eyed moe face. Body: a clearly feminine figure, distinctly different from the man in the reference: narrower shoulders, slender waist, softer curves at the hips, slimmer arms and legs, a little shorter and lighter-built than him; modest, practical medieval-fantasy adventurer clothing in the same world as the reference, nothing modern (no pleated school-style skirts, no tights or stockings, no modern cuts). Match the reference's art style precisely: hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture showing through, gentle light-and-shadow, muted natural palette, same line weight and level of detail. Do not make it more polished, digital or saturated than the reference. Outfit: 【outfit】. Full body, head to boots fully visible, the body standing in a natural, relaxed three-quarter view facing right, weight on one leg, the face turned toward the viewer and the eyes looking at the viewer, a pose different from the reference as described in the outfit, centered with a small margin around the figure. Background: a perfectly flat, solid magenta #FF00FF filling the whole image, one single color with no gradient, no vignette, no noise, no speckles, no checkerboard, no shadow, no ground. No text. Portrait aspect ratio 2:3.
```

## 提示詞：每個職業的 job 與 outfit

### 男

**劍士**（`m-swordsman`）job：swordsman

```text
a lean swordsman outfit, lighter than a warrior's: a fitted dark red gambeson jacket with a high collar under a light steel breastplate, a single steel pauldron on his left shoulder, leather bracers, a brown leather belt with an empty scabbard at his hip, dark trousers and tall brown boots; no shield; a long straight two-handed longsword held in both hands, angled low in a ready guard
```

**騎士**（`m-knight`）job：knight

```text
full steel plate armor with rounded pauldrons, a deep navy-blue surcoat with a simple white shield emblem falling to the knees, a brown leather sword belt, steel greaves over brown boots, a short navy half-cape fastened at one shoulder with a brass clasp, no helmet; a heater shield painted navy with a white diagonal stripe on his left forearm, and a straight longsword held point-down at his right side, his right hand on the grip; a calm, upright, dignified stance
```

**魔導師**（`m-archmage`）job：archmage

```text
a long deep violet wizard robe with fine silver star embroidery along the hems, a high-collared midnight-blue mantle over the shoulders, a wide leather belt with small pouches and a thick grimoire hanging on a chain, soft dark leather boots; a tall dark wooden staff topped with a violet crystal held in a carved claw, held upright in his right hand (no glow, no sparkles, no light effects around it), his left hand open at chest height
```

**元素劍士**（`m-spellblade`）job：spellblade, a swordsman who also casts magic

```text
a dark indigo long coat with silver rune trim over light chainmail, a steel pauldron on his right shoulder, a leather sword belt with a small spellbook in a pouch, dark trousers and boots; a slim straight sword with rune engravings along the blade held in his right hand (no glow, no sparkles, no light effects around it), his left hand open at his side with fingers spread as if channeling a spell
```

**咒術師**（`m-hexer`）job：hexer, a caster of poisons and curses

```text
a dark plum-purple robe-coat with the hood down, a ragged dark green half-cape over one shoulder, bone-and-bead charms and small corked poison vials hanging on cords at his belt, a worn leather satchel, cloth-wrapped forearms, dark trousers and soft boots; a short crooked black wooden wand tipped with a small carved skull in his right hand (no glow, no smoke, no light effects around it), a small stoppered green glass vial in his left hand
```

**刺客**（`m-assassin`）job：assassin

```text
a fitted dark charcoal-grey hooded leather coat with the hood down, a dusky purple scarf pulled down around his neck, dark leather armor with many slim straps and buckles, fingerless black gloves, slim dark trousers tucked into soft knee boots; two short curved daggers, one held in a reverse grip in each hand, and a row of small throwing knives on a chest strap; a low, ready stance
```

**吟遊詩人**（`m-minstrel`）job：minstrel

```text
a travelling minstrel outfit: a wide-brimmed hat with a long feather, a teal doublet with slashed sleeves showing gold lining, a short burgundy cape over one shoulder, a leather belt with a pouch, brown trousers and boots; a small wooden lap harp held in the crook of his left arm, his right hand plucking the strings
```

**格鬥家**（`m-fighter`）job：martial-arts fighter

```text
a sleeveless off-white fighter's tunic with a crossed collar, tied with a long dark red sash whose ends hang at his side, loose dark brown trousers wrapped at the calves with cloth bands, leather knuckle guards over cloth hand wraps, light cloth shoes; no weapon, both fists raised in a relaxed fighting guard, weight on the balls of his feet
```

**祈禱師**（`m-priest`）job：priest, a healer who prays

```text
a long white and pale-gold priest robe, a deep blue stole embroidered with small sun motifs, a short white hooded capelet with the hood down, a rope belt with a small prayer book and a silver sun pendant, soft brown boots; a slender silver staff topped with a sun-shaped ornament held in his right hand (no glow, no sparkles, no light effects around it), his left hand raised in a gentle blessing
```

**馴獸師**（`m-tamer`）job：beast tamer

```text
a forest-green hooded hunting tunic with the hood down, a brown leather jerkin, a short fur-trimmed shoulder cape, a coiled leather whip and feed pouches at his belt, a carved bone whistle on a cord around his neck, a thick leather falconry glove on his left forearm, sturdy boots; a brown hawk perched on his raised left forearm
```

### 女

**劍士**（`f-swordsman`）job：swordsman

```text
a lean swordswoman outfit: a fitted dark red gambeson jacket with a high collar under a light steel breastplate shaped for a woman, a single steel pauldron on her left shoulder, leather bracers, a knee-length split leather tasset skirt over dark trousers, tall brown boots; no shield; a long straight longsword held in both hands, angled low in a ready guard
```

**元素劍士**（`f-spellblade`）job：spellblade, a swordswoman who also casts magic

```text
a dark indigo fitted long coat with silver rune trim, split at the front for movement, over light chainmail, dark leather trousers and tall boots, a leather sword belt with a small spellbook in a pouch; a slim straight sword with rune engravings along the blade held in her right hand (no glow, no sparkles, no light effects around it), her left hand open at her side with fingers spread as if channeling a spell
```

**咒術師**（`f-hexer`）job：hexer, a caster of poisons and curses

```text
an ankle-length dark plum-purple robe dress with the hood down, a ragged dark green shawl over her shoulders, bone-and-bead charms and small corked poison vials on cords at her belt, a worn leather satchel, cloth-wrapped forearms, soft boots; a short crooked black wooden wand tipped with a small carved skull in her right hand (no glow, no smoke, no light effects around it), a small stoppered green glass vial in her left hand, a faint knowing smile
```

**刺客**（`f-assassin`）job：assassin

```text
a fitted dark charcoal-grey hooded leather coat reaching mid-thigh with the hood down, a dusky purple scarf around her neck, dark leather armor with slim straps and buckles, fingerless black gloves, dark leather trousers tucked into tall soft boots; two short curved daggers, one held in a reverse grip in each hand
```

**吟遊詩人**（`f-minstrel`）job：minstrel

```text
a travelling minstrel outfit: a small feathered cap tilted on her head, a teal bodice with slashed puffed sleeves showing gold lining over a cream blouse, a long burgundy skirt reaching the ankles, a short burgundy cape on one shoulder, soft boots; a small wooden lap harp held in the crook of her left arm, her right hand plucking the strings
```

**格鬥家**（`f-fighter`）job：martial-arts fighter

```text
a sleeveless off-white fighter's tunic with a high collar and side slits, tied with a long dark red sash, loose dark brown trousers wrapped at the calves with cloth bands, leather knuckle guards over cloth hand wraps, light cloth shoes; no weapon, one fist raised in a light fighting guard
```

**祈禱師**（`f-priest`）job：priest, a healer who prays

```text
a long white and pale-gold priestess robe reaching the ankles, a deep blue stole embroidered with small sun motifs, a short white hooded capelet with the hood down, a rope belt with a small prayer book and a silver sun pendant, soft brown boots; a slender silver staff topped with a sun-shaped ornament held in her right hand (no glow, no sparkles, no light effects around it), her left hand at her chest in a gentle prayer
```

**馴獸師**（`f-tamer`）job：beast tamer

```text
a knee-length forest-green hooded hunting tunic with the hood down over brown leather trousers, a brown leather jerkin, a short fur-trimmed shoulder cape, a coiled leather whip at her belt, a carved bone whistle on a cord around her neck, a thick leather falconry glove on her left forearm, sturdy boots; a brown hawk perched on her raised left forearm
```

女魔導師是上一輪（照舊內容檔名單時）產的，outfit：

```text
a long flowing deep violet robe with wide bell sleeves and fine silver star embroidery along the hems, a fitted midnight-blue bodice over it, a short high-collared capelet, a thin silver circlet, soft dark boots; a tall dark wooden staff topped with a violet crystal held in a carved claw, held upright in her right hand (no glow, no sparkles, no light effects around it)
```

## 提示詞：職業背景（Codex）

**劍士**（`jobbg-swordsman`，附 `ref-warrior-bg.jpg`＝戰士職業背景）

```text
Use the attached painting ONLY as the reference for the painting style, palette, softness and level of detail; do not copy its scene, buildings or composition. Fantasy RPG background painting, hand-drawn ink linework with soft transparent watercolor washes, paper texture, muted warm natural palette, gentle light, colors as soft and desaturated as the reference, low contrast, no people, no characters, no animals, no text, wide panoramic composition with the main subject in the middle third of the width and the middle horizontal band (the game shows a character portrait standing in front of it and often crops to the center), nothing glowing. Scene: a windswept highland dueling ground at sunrise: a ring of weathered flat stones on a grassy ridge, an old sword planted in the earth at its center, red pennants on tall poles, distant blue mountains. Aspect ratio 16:9, landscape.
```

**元素劍士**（`jobbg-spellblade`，附 `ref-warrior-bg.jpg`＝戰士職業背景）

```text
Use the attached painting ONLY as the reference for the painting style, palette, softness and level of detail; do not copy its scene, buildings or composition. Fantasy RPG background painting, hand-drawn ink linework with soft transparent watercolor washes, paper texture, muted warm natural palette, gentle light, colors as soft and desaturated as the reference, low contrast, no people, no characters, no animals, no text, wide panoramic composition with the main subject in the middle third of the width and the middle horizontal band (the game shows a character portrait standing in front of it and often crops to the center), nothing glowing. Scene: a ruined ancient shrine on a battlefield at twilight: broken stone pillars carved with rune patterns, old swords stuck in the ground among long grass, an indigo evening sky with the first stars. Aspect ratio 16:9, landscape.
```

**咒術師**（`jobbg-hexer`，附 `ref-warrior-bg.jpg`＝戰士職業背景）

```text
Use the attached painting ONLY as the reference for the painting style, palette, softness and level of detail; do not copy its scene, buildings or composition. Fantasy RPG background painting, hand-drawn ink linework with soft transparent watercolor washes, paper texture, muted warm natural palette, gentle light, colors as soft and desaturated as the reference, low contrast, no people, no characters, no animals, no text, wide panoramic composition with the main subject in the middle third of the width and the middle horizontal band (the game shows a character portrait standing in front of it and often crops to the center), nothing glowing. Scene: a misty swamp at dusk: a crooked wooden hut on stilts among twisted dead trees, bone charms and bundles of dried herbs hanging from the eaves, an iron cauldron on a small fire, murky green water and purple-grey fog. Aspect ratio 16:9, landscape.
```

**吟遊詩人**（`jobbg-minstrel`，附 `ref-warrior-bg.jpg`＝戰士職業背景）

```text
Use the attached painting ONLY as the reference for the painting style, palette, softness and level of detail; do not copy its scene, buildings or composition. Fantasy RPG background painting, hand-drawn ink linework with soft transparent watercolor washes, paper texture, muted warm natural palette, gentle light, colors as soft and desaturated as the reference, low contrast, no people, no characters, no animals, no text, wide panoramic composition with the main subject in the middle third of the width and the middle horizontal band (the game shows a character portrait standing in front of it and often crops to the center), nothing glowing. Scene: a lively town square at golden hour: a small wooden stage under a striped awning, bunting flags strung between timber-framed houses, a stone fountain, warm lanterns being lit. Aspect ratio 16:9, landscape.
```

**祈禱師**（`jobbg-priest`，附 `ref-warrior-bg.jpg`＝戰士職業背景）

```text
Use the attached painting ONLY as the reference for the painting style, palette, softness and level of detail; do not copy its scene, buildings or composition. Fantasy RPG background painting, hand-drawn ink linework with soft transparent watercolor washes, paper texture, muted warm natural palette, gentle light, colors as soft and desaturated as the reference, low contrast, no people, no characters, no animals, no text, wide panoramic composition with the main subject in the middle third of the width and the middle horizontal band (the game shows a character portrait standing in front of it and often crops to the center), nothing glowing. Scene: a quiet stone chapel interior: tall arched windows letting soft morning light fall across rows of candles, a simple altar with a sun emblem, white stone and pale gold tones. Aspect ratio 16:9, landscape.
```

## 第二輪：加寬畫布、透明背景、裝備拉開（2026-12-12，只備提示詞）

使用者看了第一輪預覽：「立繪的寬度是不是不高，看有些武器都被切掉了」「加寬好了，並讓提示詞產的背景直接是透明背景就好，然後我發現有些裝備風格有點接近，大多都是皮靴」。

- 劍士的劍尖、劍鞘與元素劍士的劍尖在產圖時就出界（2:3 直式、人物佔滿高度，中線左右只剩約 400px）。
- 範本改成正方形 1:1、要求透明背景、武器與手完整在畫面內；並加一句「只畫 outfit 列出的裝備，沒寫就不要皮帶、腰包、皮靴」。腳本 `tier2-portraits/gen-m2.sh`、`gen-f2.sh`，輸出原檔到 `raw2/`（不轉檔，才看得出有沒有透明）；`run2.sh <線> [outfits2.tsv]`。
- 每個職業的衣料、護具、鞋子、腰帶逐項寫（FABRIC／ARMOR／FEET／BELT／WEAPON），鞋子各不相同：劍士與騎士鋼製護脛與鐵靴、魔導師布拖鞋、元素劍士綁帶短靴加鋼護脛、咒術師與祈禱師涼鞋（咒術師纏布）、刺客軟底布鞋、吟遊詩人尖頭布鞋、格鬥家赤腳綁布、馴獸師毛皮軟靴。
- 第一輪 6 張男性立繪全部要照第二輪重產（都是棕色皮靴加皮帶腰包）；女魔導師沒出界、靴子是黑的，沿用並補寬畫布。
- 2026-12-12 試產劍士仍回 429（約 116 小時後恢復），所以 18 張都還沒產；透明背景能不能真的產出還沒驗證（第一輪 Gemini 回的原檔是 jpg）。

### 範本（男）

```text
Using the attached warrior illustration as the exact style and character reference, draw the SAME young man as a 【job】. Match the reference's art style precisely: hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture showing through, gentle light-and-shadow, muted natural palette, the same face, same short messy dark teal-green hair, same amber eyes, same proportions and line weight. Do not make it more polished, digital or saturated than the reference. Outfit: 【outfit】. Rank: this is a second-rank job, one step up from a beginner: refined, practical steel, cloth and leather with only modest decoration — no gold trim, no ornate filigree, no jewels beyond what the outfit names, no glowing parts — so that higher ranks of the same line can later look grander. Any armor is worn symmetrically on both sides unless the outfit says otherwise. The character must read at a glance as this specific job, clearly different from a plain warrior or swordsman. Draw only the gear listed in the outfit: no extra leather belts, belt pouches, satchels or brown leather boots unless the outfit names them. Full body, head to boots fully visible, standing three-quarter view, confident relaxed pose,  Background: fully transparent (a PNG with a real alpha channel); no background color, no backdrop, no checkerboard pattern drawn in, no shadow, no ground. No text. Square aspect ratio 1:1: the figure fills about 90% of the image height, feet near the bottom edge, body centered horizontally, and the wide empty space on both sides is there so that every part of the weapon, staff, shield, cape, held animal and both hands stays fully inside the image with a clear margin; nothing may touch or be cut off by any edge.
```

### 範本（女）

```text
Use the attached illustration of a young woman warrior ONLY as the reference for the art style, her face, and her hair and eye colors: draw the SAME woman with the same face. Do NOT copy her outfit, her armor or her pose. Draw her as a 【job】, with the same dark teal-green hair (hers is long voluminous hair in big loose waves, worn down, flowing past her shoulders to mid-back, with soft side-swept bangs; keep any hair tie or braid the outfit names) and the same amber eyes, a soft, gentle Japanese-illustration face with clearly feminine features: slightly round, full cheeks, a soft small chin, slightly large round eyes with eyeliner that has no sharp pointed corners, a faint light nose line, a gentle light smile — subtle, not a chibi or big-eyed moe face. Body: a clearly feminine figure, narrower shoulders, slender waist, softer curves at the hips, slimmer arms and legs, a little shorter and lighter-built than him; a feminine outfit designed for a woman (not a man's outfit resized): a clearly female silhouette with a fitted waist and skirt panels, softer cuts and small feminine details, still modest, practical medieval-fantasy adventurer clothing in the same world as the reference, nothing modern (no pleated school-style skirts, no tights or stockings, no modern cuts). Match the reference's art style precisely: hand-drawn ink linework with visible pen strokes, soft transparent watercolor washes with paper texture showing through, gentle light-and-shadow, muted natural palette, same line weight and level of detail. Do not make it more polished, digital or saturated than the reference. Outfit: 【outfit】. Rank: this is a second-rank job, one step up from a beginner: refined, practical steel, cloth and leather with only modest decoration — no gold trim, no ornate filigree, no jewels beyond what the outfit names, no glowing parts — so that higher ranks of the same line can later look grander. Any armor is worn symmetrically on both sides unless the outfit says otherwise. The character must read at a glance as this specific job, clearly different from a plain warrior or swordsman. Draw only the gear listed in the outfit: no extra leather belts, belt pouches, satchels or brown leather boots unless the outfit names them. Full body, head to boots fully visible, the body standing in a natural, relaxed three-quarter view facing right, weight on one leg, the face turned toward the viewer and the eyes looking at the viewer, a pose different from the reference as described in the outfit,  Background: fully transparent (a PNG with a real alpha channel); no background color, no backdrop, no checkerboard pattern drawn in, no shadow, no ground. No text. Square aspect ratio 1:1: the figure fills about 90% of the image height, feet near the bottom edge, body centered horizontally, and the wide empty space on both sides is there so that every part of the weapon, staff, shield, cape, held animal and both hands stays fully inside the image with a clear margin; nothing may touch or be cut off by any edge.
```

### 每個職業的 job 與 outfit（第二輪）

**劍士・男**（`m-swordsman`）job：swordsman

```text
FABRIC a fitted, quilted dark-red cotton gambeson jacket with a high collar, dark grey wool trousers; ARMOR a polished light steel breastplate and a single steel pauldron on his left shoulder, steel vambraces; FEET knee-high articulated steel greaves over steel sabatons (no leather boots); BELT a plain wide red cloth sash knotted at the hip (no leather belt, no pouches); WEAPON no shield, a long straight two-handed longsword held in a natural two-handed grip, right hand just below the crossguard and left hand near the pommel, hands not crossed, the blade raised diagonally in front of his body with the tip up and to the left, the whole sword visible
```

**騎士・男**（`m-knight`）job：knight

```text
FABRIC a deep navy-blue wool surcoat with a simple white shield emblem falling to the knees; NO cape, no half-cape, no cloak on the shoulders or back (the surcoat is the only cloth layer); ARMOR full steel plate armor with rounded pauldrons, steel gauntlets, no helmet; FEET full steel plate sabatons and greaves (no leather boots); BELT a white cloth sword belt; WEAPON a heater shield painted navy with a white diagonal stripe on his left forearm, and a straight longsword held point-down at his right side, his right hand on the grip; a calm, upright, dignified stance
```

**魔導師・男**（`m-archmage`）job：archmage

```text
FABRIC a floor-length deep violet velvet wizard robe with fine silver star embroidery along the hems and wide sleeves, a high-collared midnight-blue mantle over the shoulders; ARMOR none; FEET soft pointed midnight-blue cloth slippers just visible under the robe hem (no boots); BELT a thin silver chain belt with a thick grimoire hanging from it (no leather belt, no pouches); WEAPON a tall dark wooden staff topped with a violet crystal held in a carved claw, held upright in his right hand (no glow, no sparkles, no light effects around it), his left hand open at chest height
```

**元素劍士・男**（`m-spellblade`）job：spellblade, a swordsman who also casts magic

```text
FABRIC a fitted, high-collared midnight-indigo long coat that opens below the waist into long split tails, its front edges and hems lined with a band of silver rune embroidery, worn over a cream fencing doublet, a short indigo shoulder cape, slim black trousers; ARMOR light and symmetrical: a small engraved steel gorget, matching small steel pauldrons on BOTH shoulders and matching steel vambraces on BOTH forearms, all plain steel with fine etched rune lines, no gold; FEET black knee-high riding boots with small steel knee cops; BELT a narrow black sword belt with a rapier scabbard on the left hip; MAGIC his left hand raised open at shoulder height with a small, simple magic circle above the palm, drawn in thin ink lines with a light pale-violet watercolor tint (no glow, no bloom, no sparkles); WEAPON a slender rapier with an elegant steel swept-hilt guard and a small violet gem at the guard, held in his right hand in a relaxed fencer's stance, the long thin blade pointing forward and down, the whole blade visible; overall a refined, practical second-rank look, elegant but not ornate (no gold trim, no jewels besides the one small gem), so that higher ranks can later look grander; he must read at a glance as a fencer-mage, not as a plain swordsman
```

**咒術師・男**（`m-hexer`）job：hexer, a caster of poisons and curses

```text
FABRIC ragged, layered plum-purple and moss-green linen robes with frayed, uneven hems, the hood down, a tattered dark shawl; ARMOR none; FEET bare feet wrapped in grey linen bandages, in simple rope-soled sandals (no boots); BELT a knotted rope cord hung with bone charms, wooden beads and small corked glass vials (no leather belt, no satchel); WEAPON a short crooked black wooden wand tipped with a small carved skull in his right hand (no glow, no smoke, no light effects around it), a small stoppered green glass vial in his left hand
```

**刺客・男**（`m-assassin`）2026-12-24 定案：大衣單劍版（完整提示詞在 [JobTierTwoManual.md](JobTierTwoManual.md)）

```text
FABRIC a tailored matte black long coat with a tall open standing collar, dusky purple lapels and dusky purple lining, worn open in front, fitted at the waist, its skirts reaching just below the knee and hanging quietly; under it a fitted dusky plum waistcoat with a row of small dark buttons over a pale off-white linen shirt with a small soft cravat, close-fitting dark charcoal breeches, thin black gloves; ARMOR none; FEET tall, soft, plain matte black leather boots reaching just below the knee, no laces, no buckles, no brown anywhere; BELT one narrow plain black belt; WEAPON exactly one sword and nothing else: a short, slender, straight thrusting sword held in his right hand, its narrow plain steel blade about as long as his forearm and only about one finger wide, a tiny simple steel crossguard, a short black-wrapped grip, no scabbard, no second blade, no gems, no glow.
```

**刺客・男・第三版**（`m-assassin-v3`，已換掉）job：assassin

```text
FABRIC a close-fitting matte black and charcoal cloth wrap top that ends at the hips (no coat, no tabard, no coat tails or skirt panels, nothing hanging below the hips except the sash ends), over fitted black trousers, wrapped tight with cloth bindings, a dusky purple cloth face mask pulled up over his nose and mouth so only his eyes and brows show, the hood down; ARMOR no hard armor at all (no breastplate, no metal or lacquered plates): only snug layered dark cloth and soft dark leather wraps on the forearms and shins, so he stays light and silent; FEET soft black cloth shoes with silent felt soles, the shins wrapped tightly in black cloth (no leather boots); BELT a dark purple cloth sash with a row of small throwing knives tucked in it (no pouches); WEAPON two short curved daggers, one held in a reverse grip in each hand; a low, ready stance
```

**吟遊詩人・男**（`m-minstrel`）job：minstrel

```text
FABRIC a wine-red velvet doublet with slashed puffed sleeves showing mustard-yellow linen lining, cream linen shirt cuffs, short burgundy cape over one shoulder, striped burgundy-and-cream hose; ARMOR none; FEET pointed burgundy cloth shoes with brass buckles (no boots); HAT a wide-brimmed hat with a long feather; BELT a thin yellow braided cord (no leather belt, no pouches); WEAPON a small wooden lap harp held in the crook of his left arm, his right hand plucking the strings
```

**格鬥家・男**（`m-fighter`）job：martial-arts fighter

```text
FABRIC a sleeveless off-white cotton fighter's tunic with a crossed collar, loose dark brown cotton trousers; ARMOR leather knuckle guards over cloth hand wraps on both fists, cloth wraps on the forearms; FEET bare feet, the ankles and shins wrapped in white cloth bands (no shoes, no boots); BELT a long dark red cloth sash whose ends hang at his side; WEAPON no weapon, both fists raised in a relaxed fighting guard, weight on the balls of his feet
```

**祈禱師・男**（`m-priest`）job：priest, a healer who prays

```text
FABRIC a long white linen priest robe with a plain pale-yellow ochre border, a deep blue stole embroidered with small sun motifs, a short white hooded capelet with the hood down; ARMOR none; FEET simple tan leather sandals with thin straps, bare toes showing (no boots); BELT a white rope belt with a small prayer book and a silver sun pendant (no leather belt, no pouches); WEAPON a slender silver staff topped with a sun-shaped ornament held in his right hand (no glow, no sparkles, no light effects around it), his left hand raised in a gentle blessing
```

**馴獸師・男**（`m-tamer`）job：beast tamer

```text
FABRIC a soft fringed deerskin tunic in light tan, a forest-green wool hood down on his shoulders, a short shaggy grey wolf-fur cape; ARMOR a thick leather falconry glove on his left forearm only; FEET soft fur-wrapped moccasin boots laced up the calf with cord (no tall brown leather boots); BELT a woven green cloth belt with a coiled whip, a carved bone whistle on a cord around his neck (no pouches); WEAPON a brown hawk perched on his raised left forearm, the whole hawk visible
```

**劍士・女**（`f-swordsman`）job：swordswoman

```text
FABRIC a fitted dark-red quilted bodice-jacket with a small stand collar that flares below the waist into a mid-calf split skirt of layered dark-red and cream linen panels that swing as she moves, worn over a cream linen blouse with softly gathered sleeves and slim dark grey trousers, a thin dark-red ribbon tying a small side braid in her hair; ARMOR a light steel breastplate shaped for a woman with a gently curved lower edge, small rounded steel pauldrons on BOTH shoulders, slim steel vambraces on both forearms; FEET slim knee-high steel greaves over pointed steel sabatons (no leather boots); BELT a narrow red cloth sash tied in a bow at her hip (no leather belt, no pouches); WEAPON a slim hand-and-a-half longsword held in her right hand, the blade lowered diagonally across the front of her body toward the lower left, the tip near the ground, her left hand resting lightly on her hip, a graceful, poised stance; the whole sword visible
```

**元素劍士・女**（`f-spellblade`）job：spellblade, a swordswoman who also casts magic

```text
FABRIC a fitted midnight-indigo riding coat with a flared knee-length skirt that opens at the front, its edges and hem lined with a band of silver rune embroidery, worn over a cream high-necked blouse with a small soft ruffle at the throat and slim black trousers, a short indigo shoulder cape, her hair half tied up with an indigo ribbon; ARMOR light and symmetrical: matching small steel pauldrons on BOTH shoulders and matching slim steel vambraces on BOTH forearms, plain steel with fine etched rune lines, no gold; FEET black knee-high riding boots with small steel knee cops; BELT a narrow black sword belt with a rapier scabbard on the left hip; MAGIC her left hand raised open at shoulder height with a small, simple magic circle above the palm, drawn in thin ink lines with a light pale-violet watercolor tint (no glow, no bloom, no sparkles); WEAPON a slender rapier with an elegant steel swept-hilt guard and a small violet gem at the guard, held in her right hand in a light, elegant fencer's stance, the long thin blade pointing forward and down, the whole blade visible; elegant but not ornate (no gold trim, no jewels besides the one small gem); she must read at a glance as a fencer-mage, not as a plain swordsman
```

**咒術師・女**（`f-hexer`）job：hexer, a caster of poisons and curses

```text
FABRIC an ankle-length ragged, layered plum-purple and moss-green linen robe dress with a laced bodice and frayed, uneven hems, a tattered dark shawl draped over her shoulders, the hood down, her long hair loosely braided at one side with small bone beads; ARMOR none; FEET bare feet wrapped in grey linen bandages, in simple rope-soled sandals (no boots); BELT a knotted rope cord hung with bone charms, beads and small corked glass vials (no satchel); WEAPON a short crooked black wooden wand tipped with a small carved skull in her right hand (no glow, no smoke, no light effects around it), a small stoppered green glass vial held up in her left hand, a faint knowing smile
```

**刺客・女**（`f-assassin`）2026-12-24 定案：大衣短裙單劍版（完整提示詞在 [JobTierTwoManual.md](JobTierTwoManual.md)；內裙另請 Gemini 改短）

```text
FABRIC a matte black coat-dress: a fitted long-sleeved black coat bodice, close at the waist, with a tall open standing collar and dusky purple lapels, flowing without a break into a full, softly gathered black skirt; the skirt has a high-low hem, reaching the knees in front and falling lower at the sides to the middle of the calves behind her, and it is open down the center front, so that a second, plain dusky plum underskirt of the same knee length shows between the two black front edges and the dusky purple lining shows inside the longer back part; narrow sleeves slightly gathered at the shoulders with turned-back cuffs; at the chest a fitted dusky plum bodice front with a row of small dark buttons, over a pale off-white blouse with a high collar and a small soft ruffle at the throat; thin black gloves; ARMOR none; FEET tall, soft, plain matte black leather boots that reach above the knee and disappear under the skirt hem, so no bare skin shows between boot and skirt, with a low heel, no laces, no buckles, no brown anywhere; BELT one narrow plain black belt at the waist; WEAPON exactly one weapon and nothing else: a SHORT slender thrusting blade held in her right hand, like a long needle-thin dagger: the whole blade is no longer than her own forearm and only one finger wide, plain steel, with a tiny simple crossguard and a short black-wrapped grip; no scabbard, no second blade, no gems, no glow.
```

**刺客・女・第二版**（`f-assassin-v2`，已換掉）job：assassin

```text
FABRIC a close-fitting black cloth wrap top that ends at the hips (no tabard, no skirt panels, no coat tails, nothing hanging below the hips except the sash ends), fitted to her waist, over fitted black trousers, wrapped with cloth bindings, a dusky purple cloth face mask pulled up over her nose and mouth so only her eyes and brows show, the hood down, her long hair tied back in a high ponytail with a purple cord; ARMOR no hard armor at all (no breastplate, no metal or lacquered plates): only snug layered dark cloth and soft dark leather wraps on the forearms and shins, so she stays light and silent; FEET soft black cloth shoes with silent felt soles, the shins wrapped in black cloth (no leather boots); BELT a dark purple cloth sash tied at the side with long trailing ends (no pouches); WEAPON two short curved daggers, one held in a reverse grip in each hand, a light, agile crouching stance
```

**吟遊詩人・女**（`f-minstrel`）job：minstrel

```text
FABRIC a wine-red velvet bodice with slashed puffed sleeves showing mustard-yellow linen lining over a cream linen blouse, a long burgundy velvet skirt reaching the ankles, a short burgundy cape on one shoulder; ARMOR none; FEET pointed burgundy cloth shoes with brass buckles (no boots); HAT a small feathered cap tilted on her head; BELT a thin yellow braided cord (no pouches); WEAPON a small wooden lap harp held in the crook of her left arm, her right hand plucking the strings
```

**格鬥家・女**（`f-fighter`）job：martial-arts fighter

```text
FABRIC a fitted sleeveless off-white cotton fighter's tunic with a small stand collar and long front and back panels split at the sides down to her knees, loose dark brown cotton trousers gathered at the ankles, her long hair in a single thick braid tied with red cord; ARMOR leather knuckle guards over cloth hand wraps, cloth wraps on the forearms; FEET bare feet, the ankles and shins wrapped in white cloth bands (no shoes, no boots); BELT a long dark red cloth sash tied at the waist with long trailing ends; WEAPON no weapon, a light, graceful fighting stance: one open palm pushed forward and the other fist held back at her waist, weight on the back leg
```

**祈禱師・女**（`f-priest`）job：priest, a healer who prays

```text
FABRIC a long white linen priestess robe with a plain pale-yellow ochre border reaching the ankles, a deep blue stole embroidered with small sun motifs, a short white hooded capelet with the hood down; ARMOR none; FEET simple tan leather sandals with thin straps (no boots); BELT a white rope belt with a small prayer book and a silver sun pendant (no pouches); WEAPON a slender silver staff topped with a sun-shaped ornament held in her right hand (no glow, no sparkles, no light effects around it), her left hand at her chest in a gentle prayer
```

**馴獸師・女**（`f-tamer`）job：beast tamer

```text
FABRIC a light tan deerskin dress with a laced bodice and a fringed, flared hem at mid-calf, slim dark green wool trousers tucked into her boots, a forest-green wool hood down on her shoulders, a short shaggy grey wolf-fur capelet, small brown feathers braided into her hair; ARMOR a thick leather falconry glove on her left forearm only; FEET soft fur-wrapped moccasin boots laced up the calf with cord (no tall brown leather boots); BELT a woven green cloth belt with a coiled whip, a carved bone whistle on a cord around her neck (no pouches); WEAPON a brown hawk perched on her raised left forearm, the whole hawk visible
```


### 手動產圖紀錄

- 2026-12-12 使用者在 Gemini 手動產了男劍士、男騎士、男魔導師，都是真的透明背景（RGBA，邊緣乾淨），存在 `tier2-portraits/raw2/`。
- 男元素劍士第一版（`raw2/m-spellblade-v1.png`）使用者說「跟劍士感覺會分不出來差異」，改寫男女元素劍士：法師披風與高領短斗篷、滿身符文刺繡、左手旁浮著攤開的魔法書與墨線符文（不發光）、護手鑲紫寶石的符文劍，並寫明要一眼看出是用劍的法師。
- 男元素劍士第二版（`raw2/m-spellblade-v2.png`）：使用者說「還是有點怪，由其是單臂是護甲」，另給兩張參考圖（較華麗，只參考方向、不附給產圖工具；存在 `tier2-portraits/refs-user/`），並說「要考慮後面還有幾個階級，也要能看出來不同階級的升級感」「可以考慮拿的武器換成西洋劍」。第三版提示詞：護甲改左右對稱（兩肩護肩、兩手護臂、頸甲），高領長外套＋擊劍短上衣，西洋劍（帶護手），左手掌上墨線淡紫魔法陣（不發光），長騎靴；明寫「二階要俐落不華麗：不加金邊、只有一顆小寶石，留給高階變華麗」。
- 升階原則（2026-12-12 使用者確認：「照這個分法」）：二階＝實用的鋼與布、少裝飾；三階加金或銀邊與較多寶石；四階整套華麗紋飾、披風加長；五階（稱號）再加光環或特殊材質。同一條路線沿用主色與武器類型，讓人看得出是同一條線往上升。
- 使用者：「不過所有職業也都會有這個問題」——升階感與一眼認出職業不只元素劍士要顧。範本（男女）加一段「二階：俐落實用、少裝飾，不加金邊、華麗紋飾、額外寶石、發光；護甲左右對稱；要一眼看出是這個職業、跟普通戰士或劍士分得開」；吟遊詩人的金色內襯與金繩、祈禱師的淡金邊改成芥黃、黃繩、淡赭邊。已手動產出的劍士（單肩護肩）、騎士、魔導師使用者已看過，沿用。
- 男刺客第一版（`raw2/m-assassin-v1.png`）使用者說「好像有面罩會好一點」：男女刺客的紫圍巾改成拉到鼻樑的紫色布面罩，只露眼睛與眉毛。
- 同一張使用者又說「好像不用硬甲」：男女刺客拿掉胸甲與漆面護臂，只留貼身多層布衣與前臂、小腿的軟皮綁帶，保持輕裝。
- 男吟遊詩人（`raw2/m-minstrel.png`）衣服上仍有少量金色滾邊與金繩，略超出二階規則；使用者決定「保留這張」。男格鬥家（`raw2/m-fighter.png`）照提示詞產出、沿用。
- 男祈禱師（`raw2/m-priest.png`）鑲邊偏淡金；使用者：「保留吧 這個也不算太金」。
- 女劍士第一版（`raw2/f-swordsman-v1.png`）使用者說「想讓整體服裝再女性一點，不要只是男生的換個頭和身型而已」，並要確認臉跟其他女性立繪一致。比對臉（`.design-work/shots/f-face-compare.png`）：線條較細、臉型略尖、頭髮光澤較少，跟現用柔和版有落差。
  - 女性範本改附現用女戰士立繪 `ref-warrior-f.png`（取自 `portrait-gemini/soft/jobf-warrior-soft-gemini-k.png`），明寫「畫同一個女生、同一張臉，不照抄服裝、盔甲、姿勢」；加「女性專屬設計：收腰、裙片、較柔和的剪裁與小細節，不是把男裝縮小」；髮型允許服裝欄寫的綁髮或辮子。
  - 女性服裝重寫：劍士（收腰夾克展開成及小腿的紅米色分片裙、兩肩圓護肩、單手持劍劍尖朝地、紅緞帶側辮）、元素劍士（前開及膝裙擺騎裝、領口小荷葉邊、半紮髮）、咒術師（綁帶上身、骨珠側辮）、刺客（及膝分片長擺、高馬尾）、格鬥家（及膝開衩長擺、單根粗辮、推掌架勢）、馴獸師（綁帶鹿皮洋裝、流蘇喇叭下擺、羽毛編髮）；吟遊詩人、祈禱師原本就是裙裝，不改。
- 女刺客第一版（`raw2/f-assassin-v1.png`）使用者：「感覺好像不應該有下擺？」——拿掉及膝分片長擺，改成到臀部的貼身交領上衣，明寫不要任何垂到臀部以下的布（腰帶尾端除外）；高馬尾、面罩、反手雙刀不變。
- 女刺客第二版（`raw2/f-assassin-v2.png`）沒有下擺，使用者接受；使用者說男刺客也要重產：男刺客提示詞同樣明寫到臀部的貼身上衣、不要外套下擺（現有 `raw2/m-assassin.png` 有長下擺）。
- 女騎士重產（使用者：「她還是用皮靴」）：沿用現用女騎士的設計（藍色罩袍、白盾紋、半披風、藍白鳶盾、長劍劍尖朝下），腿腳改成全身鋼甲靴、不要皮靴，皮腰帶改白布劍帶（跟男騎士一致），雙肩護肩。
- 男刺客第三版（`raw2/m-assassin-v3.png`）沒有下擺，取代第二版。
- 騎士的半披風只垂在一側，使用者覺得怪、「二階先不要披風」：男女騎士的提示詞都拿掉半披風，明寫不要披風（罩袍是唯一的布層）。使用者決定只有騎士不要披風，其他職業的披風、披肩照舊。
- 男女騎士沒有披風的版本（`raw2/m-knight.png`、`raw2/f-knight.png`）取代前一版。2026-12-12 二階男女 20 張都有了（`raw2/`），素材庫「職業」頁成對排好；都還沒匯入遊戲。

### 男刺客第四版（2026-12-24 定案）

- 起因：畫戰鬥圖時使用者想把面罩拿掉、換另一種武器，立繪先重做，戰鬥圖之後照新造型重出。
- 試過而沒採用：露臉輕裝＋袖劍（「沒有刺客的感覺」）、兜帽、長圍巾、高領短外套、大衣雙劍張開站（「好像沒有暗殺者的感覺」，問題在姿勢）。安靜站著、劍垂在身側的姿勢才對。
- 雙劍改單劍：第二把在圖裡沒有手拿著；使用者說單手拿劍也可以。
- 提示詞要求「更瘦、窄肩」的那版頭顯得大，使用者說身形不應該變太多；用程式把身體拉寬會變胖。最後照其他職業的做法，只附 `ref-warrior.png` 當畫風、臉、身形的基準，造型全用文字寫，比例就對了。**之後的職業立繪都照這個做法，不附別版的刺客圖。**
- Gemini 的劍還是畫成長劍、眼睛偏橘紅，產完用程式修：劍長 ×0.60、寬 ×0.52，舊劍的影子一起清掉，虹膜調回金黃（`.design-work/work/tier2-portraits/hb/` 的 `thin4.py` → `eye3.py` → `fix3.py`，原圖 `hb/user-v3.webp`）。
- 定稿：`raw2/m-assassin.png`（1036×1036）與 `out/tier2-lib/m-assassin.png`（1000×1000），真透明；第三版留 `-v3`。

### 女刺客第三版（2026-12-24 定案）

- 跟男刺客一對：同樣的黑大衣、紫領、紫紅馬甲、白領口、單把細短劍；高馬尾、過膝靴、側身回頭的姿勢是她自己的。
- 第一份提示詞是前短後長的燕尾大衣配長褲，使用者：「我想要裙裝」；改成大衣裙加及膝內裙，使用者：「長裙感覺有點不夠利落」，保留外層大衣裙、請 Gemini 把內裙改成短裙。另外寫的膝上短大衣裙版沒有用到。
- 劍比男刺客長約三成，產完用程式縮成 0.79 倍（`hb/fshort.py`，原圖 `hb/user-f1.webp`）。劍擺在身體外側、不擋衣服，縮短就不會留影子；之後拿武器的立繪可以照這樣寫。
- 定稿：`raw2/f-assassin.png`（1036×1036）與 `out/tier2-lib/f-assassin.png`（1000×1000）；第二版留 `-v2`。
- 男女刺客的戰鬥圖已照新造型重畫（2026-12-24），見 [BattleGeminiToCodex.md](BattleGeminiToCodex.md) 最後兩節。
