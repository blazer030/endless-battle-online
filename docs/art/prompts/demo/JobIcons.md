# 14 張職業圖示（Codex，2026-12-22）

使用者原話：「5張職業圖示可以現在產，不過只需要產五張嗎？有些舊的圖示是舊的職業用的」；看過第一輪後：「格鬥家我覺得用整隻手感覺怪怪的」「元素劍士的劍歪歪的」「不用換的我也有點想重產」；EBO 轉述：「一階的也重產好了」。

- 舊圖示是 2026-10-25 用 Gemini 產的（`AssetsJJob.md` 的 `jp-job-icons-a`、`b`），job-10、13、15、16、17 畫的是舊職業，18、19 沒有圖示。
- 規格：`job-icons` 96×96、圖案長邊 88% 置中、12 KB 以內（`docs/art/README.md`）。來源圖 `.design-work/work/job-icons/out/job-<編號>.png`，匯入清單 `import-list.tsv`（job-6～9 是換掉線上現用的）。
- 狀態：不匯入，圖檔留著備用。2026-12-22 產完、14 張都試轉過之後，使用者決定職業圖示從遊戲畫面全部拿掉（「是覺得這個好像有點多餘」）。
- 後製：`post.py` 切開、去掉透明處的淡霧；`sheet3.py` 排成 14 張對照圖（大圖、96、40 px）。

| 編號 | 職業 | 圖案 |
|---|---|---|
| job-6 | 戰士 | 一把斜放的直長劍 |
| job-7 | 術士 | 翻開的皮革魔法書＋小藍水晶 |
| job-8 | 盜賊 | 波浪刃匕首（照立繪）＋錢袋 |
| job-9 | 樂手 | 魯特琴 |
| job-10 | 劍士 | 交叉雙劍＋紅腰帶 |
| job-11 | 騎士 | 立繪那面藍底白斜帶的盾 |
| job-12 | 魔導師 | 紫水晶木杖上半＋星墜 |
| job-13 | 祈禱師 | 太陽法杖＋藍披帶 |
| job-14 | 刺客 | 空兜帽＋紫面罩圍巾＋彎匕首 |
| job-15 | 格鬥家 | 一雙空的露指拳套，紅布條綁在一起 |
| job-16 | 吟遊詩人 | 豎琴＋羽毛 |
| job-17 | 馴獸師 | 老鷹＋鞭子 |
| job-18 | 元素劍士 | 直立的細劍＋紫色魔法環 |
| job-19 | 咒術師 | 骷髏杖＋綠藥瓶 |

學到的：

- 圖示不要畫手或人體的一部分，只畫道具。
- 劍要寫「劍首、握把、護手、劍尖在同一條直線上」；直立比斜放不容易歪。交叉的劍要寫哪把在前、都是完整直線。
- 長道具只畫上半時要寫清楚末端怎麼收，不然會淡掉。

## 提示詞

### 第一張（劍士、祈禱師、吟遊詩人用這張；元素劍士後來重產）

附圖：現用的六張舊圖示、四個職業立繪。

```text
Image 1 shows six existing job class icons of this game (slightly blurry because they are enlarged): use it as the STYLE reference: hand-painted watercolor, delicate dark ink outlines, Japanese storybook illustration, muted natural colors, one simple isolated object per icon. Image 2 shows four characters of the game: use it ONLY to copy the design, shape and colors of the items they carry. Do NOT draw the characters.

Draw FOUR new job class icons in the style of image 1, in ONE horizontal row, in this order from left to right:
1) SWORDSMAN: two steel longswords crossed in an X, points up, brown leather grips, with a crimson red cloth sash tied around the crossing point and its two short ends hanging down (sword and red sash of the first character).
2) PRIEST: the round silver sunburst head of the second character's staff, shown large: a ring with short pointed sun rays all around, on a short piece of silver staff, with a blue cloth stole with golden edges draped around the staff below it.
3) MINSTREL: the small wooden harp of the third character, with strings, and the single long brown-and-cream feather from the hat tucked diagonally behind it, a wine-red ribbon tied to the harp.
4) SPELLBLADE: the slender silver sword with the swept ring hilt of the fourth character, held diagonally with the point at the upper right, and one glowing violet magic circle ring with simple runes around the middle of the blade.

They will be shown very small (about 40 to 90 pixels), so every icon needs a bold, simple, instantly readable silhouette, strong light-dark contrast and few details. All four have the same visual size: each fills a square cell of the same size, compact rather than long and thin. Wide empty gaps between the icons; nothing touches or overlaps the neighbouring icon. Crisp clean outlines.

No frame, no badge, no circle behind the icon, no border, no people, no text, no letters, no drop shadow. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard pattern. Aspect ratio 21:9.
```

### 第二張（咒術師、騎士、馴獸師用這張；格鬥家後來重產）

附圖：同上。

```text
Image 1 shows six existing job class icons of this game (slightly blurry because they are enlarged): use it as the STYLE reference: hand-painted watercolor, delicate dark ink outlines, Japanese storybook illustration, muted natural colors, one simple isolated object per icon. Image 2 shows four characters of the game: use it ONLY to copy the design, shape and colors of the items they carry. Do NOT draw the characters.

Draw FOUR new job class icons in the style of image 1, in ONE horizontal row, in this order from left to right:
1) HEXER: the short crooked black wooden wand with the small cream-colored skull at its end from the first character, crossed in front of a round-bellied corked glass bottle filled with glowing green liquid. A cute, not scary, skull.
2) KNIGHT: the kite-shaped shield of the second character, seen from the front, upright: steel rim with rivets, blue field, one broad white diagonal band.
3) FIGHTER: one clenched fist of the third character raised upright, wearing the brown leather fingerless glove, with white bandages wrapped around the wrist and forearm, and a red cloth strip tied at the wrist with two short fluttering ends.
4) BEAST TAMER: the head and chest of the brown hawk of the fourth character in profile facing left, alert and proud with a hooked beak, with the coiled brown leather whip in a loop below it.

They will be shown very small (about 40 to 90 pixels), so every icon needs a bold, simple, instantly readable silhouette, strong light-dark contrast and few details. All four have the same visual size: each fills a square cell of the same size, compact rather than long and thin. Wide empty gaps between the icons; nothing touches or overlaps the neighbouring icon. Crisp clean outlines.

No frame, no badge, no circle behind the icon, no border, no people, no text, no letters, no drop shadow. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard pattern. Aspect ratio 21:9.
```

### 劍士重畫（現用）

附圖：第一張。

```text
Image 1 is a set of four job class icons. Redraw ONLY the first one (two crossed swords with a red sash) as a single icon, in exactly the same style: hand-painted watercolor, dark ink outlines, muted natural colors.

Two steel longswords crossed in an X, points up. SWORD RULE: both blades are complete, straight and unbroken from the crossguard to the point. At the crossing, one sword lies IN FRONT and its blade is fully visible with its outline running straight through; the other sword passes BEHIND it and continues in a straight line on the other side. They do not merge into a V. The blades cross in the middle of their length. Brown leather grips, simple crossguards, round pommels at the lower left and lower right. A crimson red cloth sash is tied in a small knot around the crossing point, small enough that the crossing of the blades is still readable, with two short ends hanging down.

It will be shown very small (about 40 to 90 pixels): bold, simple, compact silhouette, broad blades, strong light-dark contrast. The icon fills about 85% of the image height, centered, nothing cropped.

No frame, no badge, no text, no drop shadow, no glow. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard pattern. Aspect ratio 1:1.
```

### 第三張（格鬥家、元素劍士、刺客現用；魔導師後來補杖尾）

附圖：五張新圖示、四個職業立繪。

```text
Image 1 shows five approved new job class icons of this game: use it as the STYLE reference: hand-painted watercolor, delicate dark ink outlines, Japanese storybook illustration, muted natural colors, one simple isolated object per icon. Image 2 shows four characters of the game: use it ONLY to copy the design, shape and colors of the items they carry. Do NOT draw the characters.

Draw FOUR new job class icons in the exact style of image 1 (same outline weight, same soft shading, same level of detail), in ONE horizontal row, in this order from left to right:
1) FIGHTER: a PAIR of empty brown leather fingerless fighting gloves with studded wrist straps, seen from the back of the hand, side by side and slightly overlapping, tied together at the wrists with one crimson red cloth strip whose two short ends hang down, a bit of white bandage showing at the cuffs. They are only gloves: NO hand, NO fingers, NO skin, NO arm inside.
2) SPELLBLADE: ONE slender silver sword standing perfectly VERTICAL, point straight up. SWORD RULE: pommel, grip, guard and blade tip all lie on one straight vertical line; the blade is perfectly straight, symmetrical, a little broader than a real rapier, with a centre ridge, and grows exactly from the middle of the guard; the guard is a neat symmetrical swept ring guard, level, not tilted. Around the middle of the blade floats one violet magic circle ring with a few simple runes, seen slightly from above as a wide flat ellipse, its front half passing in front of the blade and its back half behind it.
3) ARCHMAGE: the upper part of the third character's wizard staff, shown large and thick: a twisted dark-brown wooden staff whose claw-like wooden prongs hold one big faceted violet crystal, standing diagonally with the crystal at the upper right, with a short silver chain with a small star charm hanging from the prongs.
4) ASSASSIN: an empty dark charcoal hood with the violet cloth face mask and scarf of the fourth character, with only deep shadow inside the hood (no face, no skin, no eyes), and in front of it, at the lower right, one curved steel dagger with a dark wrapped grip held by nobody, placed diagonally.

They will be shown very small (about 40 to 90 pixels), so every icon needs a bold, simple, instantly readable silhouette, strong light-dark contrast and few details. All four have the same visual size: each fills a square cell of the same size, compact rather than long and thin. Wide empty gaps between the icons; nothing touches or overlaps the neighbouring icon. Crisp clean outlines.

No frame, no badge, no circle behind the icon, no border, no people, no text, no letters, no drop shadow. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard pattern. Aspect ratio 21:9.
```

### 魔導師補杖尾（現用）

附圖：第三張。

```text
Image 1 is a row of four job class icons. Redraw ONLY the third one (the twisted wooden staff with a violet crystal and a silver star charm) as a single icon, in exactly the same style, design, shape and colors: hand-painted watercolor, dark ink outlines, muted natural colors.

Change ONE thing: the lower end of the staff must be finished. The staff ends at the lower left in a neat rounded silver metal cap with a dark ink outline all around it, completely inside the picture. It does NOT fade out and is NOT cut off.

It will be shown very small (about 40 to 90 pixels): bold, simple, compact silhouette, thick staff, big crystal, strong light-dark contrast. The icon fills about 85% of the image height, centered, nothing cropped.

No frame, no badge, no text, no drop shadow, no glow. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard pattern. Aspect ratio 1:1.
```

### 第四張：一階（戰士、術士、盜賊、樂手，現用）

附圖：五張新圖示、四個職業立繪。

```text
Image 1 shows five approved new job class icons of this game: use it as the STYLE reference: hand-painted watercolor, delicate dark ink outlines, Japanese storybook illustration, muted natural colors, one simple isolated object per icon. Image 2 shows four characters of the game: use it ONLY to copy the design, shape and colors of the items they carry. Do NOT draw the characters.

Draw FOUR new job class icons in the exact style of image 1 (same outline weight, same soft shading, same level of detail), in ONE horizontal row, in this order from left to right:
1) WARRIOR: ONE sturdy steel longsword with a straight crossguard, brown leather grip and round pommel, held by nobody, placed diagonally with the point at the upper right. The blade is broad, perfectly straight and symmetrical and lies on exactly the same straight line as the grip and pommel. No sash, no second sword.
2) SORCERER: ONE thick open magic book with a brown leather cover, metal corners and cream pages with a few simple blue rune marks, seen from the front slightly above, and one small light-blue crystal floating just above the middle of the pages. No glow haze.
3) THIEF: ONE short steel dagger with a slightly wavy blade, a silver crossguard and a dark-brown grip, placed diagonally with the point at the lower left, in front of a small brown leather coin pouch tied with a cord, one gold coin peeking out.
4) BARD: the round-bellied wooden lute of the fourth character, with strings, a carved sound hole and a bent-back peg head, placed diagonally with the neck at the upper right. No feather, no ribbon.

They will be shown very small (about 40 to 90 pixels), so every icon needs a bold, simple, instantly readable silhouette, strong light-dark contrast and few details. All four have the same visual size: each fills a square cell of the same size, compact rather than long and thin. Wide empty gaps between the icons; nothing touches or overlaps the neighbouring icon. Crisp clean outlines.

No frame, no badge, no circle behind the icon, no border, no people, no text, no letters, no drop shadow. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard pattern. Aspect ratio 21:9.
```
