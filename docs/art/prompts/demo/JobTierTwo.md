# 二階職業立繪與職業背景（改版後名單，2026-12-12）

使用者：「改版後的，先做好可以看看」「背景圖就是職業頁會用到的背景，男女版都有」「可能額度會不夠，不夠就先準備好 promp」（經 EBO 轉達）。名單照機制成品「職業與技能」頁（`.design-work/work/mechanics/skilldata.py`）的二階 10 個；遊戲內容檔還是舊的 8 個，鍵名（`job-<id>`）等內容檔改好再對。

- 立繪：Gemini（`agy`，附 `create-jobs/ref-warrior.png`），男用 `.design-work/work/tier2-portraits/gen-m.sh`（`create-jobs/gen-job.sh` 換成可用的模型 gemini-4-hydrogen-low，原本的 gemini-3.8-flash-low 已失效），女用 `portrait-gemini/soft/gen-job-f.sh`；`run.sh <線> [outfits 檔]` 兩條線輪流跑。
- 去背：一般用 keyclean `--all`；紫色衣物（魔導師）keyclean 會吃掉袍子與水晶，改用 `tier2-portraits/key-purple.py`（只去接近純洋紅的像素，粉邊只修邊緣 3px）。
- 成品：`.design-work/out/tier2-jobs/`（`m-*`、`f-*` 去背立繪、`jobbg-*` 背景原圖 1672×941）；預覽 `.design-work/shots/tier2-jobs-preview.png`（照職業詳細頁裁中間）。
- 背景：Codex（`tier2-bg/run.sh`，附戰士職業背景只當畫風參考），16:9；匯入照 `job-backgrounds`（1008×576）與 `job-scenes`（734×236）規格。

## 進度

| 職業 | 男立繪 | 女立繪 | 職業背景 |
|---|---|---|---|
| 劍士 | 產出 | 只備提示詞（Gemini 額度用完） | 新產（Codex） |
| 騎士 | 只備提示詞（Gemini 額度用完） | 現有 job-11-female | 沿用騎士 job-11 |
| 魔導師 | 產出 | 產出（上一輪） | 沿用魔導師 job-12 |
| 魔劍士 | 產出 | 只備提示詞（Gemini 額度用完） | 新產（Codex） |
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

**魔劍士**（`m-spellblade`）job：spellblade, a swordsman who also casts magic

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

**魔劍士**（`f-spellblade`）job：spellblade, a swordswoman who also casts magic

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

**魔劍士**（`jobbg-spellblade`，附 `ref-warrior-bg.jpg`＝戰士職業背景）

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
