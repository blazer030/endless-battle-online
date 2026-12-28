# 行進背景・21 個地點各三層（2026-12-28）

戰鬥行進用的遠景／中景／地面，Codex 產，取代「中央平原一組＋通用一組」。素材庫在畫布「EBO 畫面 Redesign」的「行進背景」板子。

## 使用者的決定

- 「趁空檔來產一下每個地區的戰鬥圖好了，現在應該只有中央平原／不過我覺得現在的第三層背景有點空太多了」
- 遠景出了三種樣本，「用乙」：山間有薄雲、一兩個遠方地標、田地，顏色最淡。
- 「黑暗神廟可能要有一座像地圖上那樣的城堡，其他我覺得都OK」→ 黑曜神廟出兩版，「用乙」：城堡立在岩石上、紫霧較濃、天色較深。

## 規格

- 三層都是高 822、左右可接，寬照各圖自己的（1842～1915，接縫裁掉的量不同）。站立線 y 742，視差 0.12／0.35／1。
- 成品 `.design-work/work/marchbg/out/<地點編號>-far|mid|ground.webp`，63 個檔。中央平原的中景、地面沿用 2026-12-11 定稿。

## 做法

1. `specs.py` 寫各地點內容並產生提示詞；`run.sh <編號…>` 先產遠景，再產中景與地面。
2. 參考圖：遠景＝乙樣本（畫風）＋該地點的方形戰鬥背景 `bg-place-NN`（配色）；中景、地面＝中央平原定稿的同一層＋該地點的新遠景。
3. `finish.py <編號…>`：`seam.py` 對齊左右邊的線條後相接，輸出 webp 與預覽。02、17、18 用較小的位移（`finish.py` 的 `T`），不然洞頂與雲會變形；18 另外放寬可淡化的色差。
4. 14、21 右邊的地形被切斷，用 Codex 補完整（提示詞在下面）。
5. 20 的城堡參考圖是世界地圖右下角的裁切；接縫處被切斷的霧由 `fix20.py` 往兩端淡掉。請 Codex 改兩端的霧會連山一起換掉，不採用。

## 學到的

- 遠景要寫「比範本更細的淡色線、不得比角色深」，不然會搶角色。
- 提示詞寫了「兩端等高、物件不碰邊」仍會有地形被切斷，要逐張看接縫。

## 遠景樣本乙（中央平原現用遠景）

```
Image 1 is the current FAR background layer of our 2D side-scrolling game (a grassland). Its problem: it looks EMPTY - two lonely clouds, a few flat mountains and one bare green band. Draw a NEW, richer version of the same layer, with the same rendering as image 1: soft gray-brown cartoon outlines, flat colors with one soft shade tone, a faint paper grain, soft and slightly pale daylight colors.

LAYOUT, from top to bottom, on a wide 21:9 canvas, fully opaque:
- 0-35%: light blue sky with four or five puffy clouds of clearly different sizes, some overlapping.
- 28-58%: two overlapping mountain ranges, pale blue and blue-gray, with uneven peaks, the highest reaching 28%; soft low clouds lie between the two ranges.
- 55-100%: rolling farmland going back into the distance: overlapping gentle hills in patchwork fields of pale green, yellow-green and straw, rounded clumps of forest, ONE small far-away walled town with a few simple towers and red-brown roofs on a hill at one third of the width, and two small windmills at three quarters of the width. The richest part lies between 55% and 78%; below 80% plain green hills only, because other layers cover it.

DENSITY: the picture should feel full and layered from top to bottom, with no large bare area, but every object is a SIMPLE shape: no single leaves, no grass blades, no texture strokes, no tiny details. It lies far away BEHIND the characters: outlines thinner than in image 1 and in a soft gray-blue or gray-green instead of dark brown, low contrast, pale and slightly hazy, the farther the paler. Nothing in it may be darker or stronger than a character standing in front.

Spread the objects unevenly over the whole width, with different sizes; no two alike, no regular rhythm.
It scrolls sideways and repeats: the left edge and the right edge must join. In the outermost 6% on both sides the ridge lines, cloud bank and field lines run horizontally and at exactly the same heights on the left and the right edge, and no single object touches an edge.
No road, no people, no animals, no text, no border, no white cut-paper edge.
```

## 完整範例：03 黑暗沼澤

### 遠景

```
Image 1 is the ART STYLE, DENSITY and DEPTH reference: the finished far background layer of our 2D side-scrolling game, for a grassland. Image 2 shows the place and its COLORS (ignore its watercolor technique, its white paper edges and its composition). Draw the matching far layer for another place: Dark Swamp, a gloomy wide marsh.

Same rendering as image 1: soft thin cartoon outlines in a paler tint of the local color, flat colors with one soft shade tone, a faint paper grain, pale and hazy.

LAYOUT, from top to bottom, on a wide 21:9 canvas, fully opaque, the scene continues over the whole width:
- 0-35%: an overcast sky in pale gray-violet with long flat overlapping cloud bands.
- 25-60%: two or three hazy depths of dead forest: slender bare trees with crooked branches and hanging moss in pale gray-violet and gray-green, behind them low flat hills; ONE far-away ruined stone altar with a small pale orange fire on a mound, and a few crooked grave markers on another mound.
- 55-100%: a flat marsh going back into the distance: winding murky green pools, reed belts and mud banks in muted olive, with low flat mist strips between them. The richest part lies between 55% and 78%; below 80% only plain ground, because other layers cover it.

DENSITY as in image 1: full and layered from top to bottom, no large bare area, but every object is a SIMPLE shape: no texture strokes, no tiny details. It lies far away BEHIND the characters: low contrast, the farther the paler. Even if the place is dark, keep it in light-to-middle tones and slightly hazy; nothing may be darker or stronger than a character standing in front, and nothing is pure black or saturated.

Spread the objects unevenly over the whole width, in different sizes; no two alike, no regular rhythm.
It scrolls sideways and repeats: the left edge and the right edge must join. In the outermost 6% on both sides all contours run horizontally and at exactly the same heights on the left and the right edge, and no single object touches an edge.
No road in front, no people, no animals, no monsters, no text, no numbers, no frame, no border, no white cut-paper edge.
```

### 中景

```
Image 1 is the ART STYLE and COMPOSITION reference: the MIDDLE layer of our 2D side-scrolling game's background, for a grassland. Image 2 is the finished far layer of another place: Dark Swamp, a gloomy wide marsh. Draw the middle layer that stands in front of image 2, in colors that match it but a little stronger.

Same rendering as image 1: thick soft dark-brown cartoon outlines, flat colors with one soft shade tone, a faint paper grain, few details, and a thin cream-white cut-paper edge along the whole outer contour, also around the objects.

THIS LAYER: a low muddy bank in muted olive, gently rolling, its contour at 71-76% of the image height, filled down to the bottom edge with the same material and a few simple marks. On it stand: three crooked bare trees with hanging moss of different heights, three clumps of cattail reeds, one half-sunken log. The objects have different sizes, none higher than 55% of the image height, spaced irregularly over the whole width with calm gaps between them. Everything above the contour is fully transparent (PNG with a real alpha channel): do not draw anything of image 2.
Colors muted and low in contrast, calmer than the characters who stand in front of it.

It scrolls sideways and repeats: the left edge and the right edge must join. In the outermost 6% on both sides all contours run horizontally and at exactly the same heights on the left and the right edge, and no single object touches an edge.
Wide canvas, aspect ratio 21:9. No text, no numbers, no border, no characters, no animals.
```

### 地面

```
Image 1 is the ART STYLE and COMPOSITION reference: the GROUND strip of our 2D side-scrolling game's background, for a grassland. Image 2 is the finished far layer of another place: Dark Swamp, a gloomy wide marsh. Draw the ground strip for that place, in colors that match image 2.

Same rendering as image 1: thick soft dark-brown cartoon outlines, flat colors with one soft shade tone, a faint paper grain, few details.

THIS LAYER occupies ONLY the bottom 22% of the image, exactly like image 1: a path seen from the side, made of damp gray-brown mud with two or three flat shallow puddles, with a low uneven rim along its top edge made of muted olive moss and short reed tufts, and a slightly darker rim of the same kind along the bottom edge. A few short flat dashes and two or three small stones on the path. The path itself is LIGHT and calm, because the characters stand on it. A thin cream-white cut-paper edge runs along the top contour like in image 1. Everything above the strip is fully transparent (PNG with a real alpha channel): do not draw anything of image 2.
Follow the material of the place: green grass only if it is named above.

It scrolls sideways and repeats: the left edge and the right edge must join. In the outermost 6% on both sides all contours run horizontally and at exactly the same heights on the left and the right edge, and no single object touches an edge.
Wide canvas, aspect ratio 21:9. No text, no border, no characters.
```

## 各地點換掉的內容

其餘文字跟範例相同。

### 02 試鍊洞窟

- 主題：Trial Cavern, inside a lantern-lit tunnel cave
- 遠景上段：the high cave ceiling in soft mauve-brown rock, with uneven rows of short rounded stalactites in two depths
- 遠景中段：the back wall of a huge cavern: three overlapping layers of rock in warm mauve and dusty lilac, with FOUR arched tunnel openings of different sizes that glow pale lavender or pale amber inside; a wooden rope bridge hangs between two rock ledges; small warm hanging lanterns at different heights
- 遠景近處：low rounded rock shelves one behind the other in paler brown, with a few small clusters of pale pink and pale blue crystals
- 中景輪廓：a low uneven ridge of warm brown cave rock
- 中景物件：two short wooden lantern posts with a warm lantern, three small groups of pink and pale-blue crystals, three rounded stalagmite groups
- 路面：packed warm-brown cave earth
- 路緣：small brown rock lumps and pebbles

### 03 黑暗沼澤

- 主題：Dark Swamp, a gloomy wide marsh
- 遠景上段：an overcast sky in pale gray-violet with long flat overlapping cloud bands
- 遠景中段：two or three hazy depths of dead forest: slender bare trees with crooked branches and hanging moss in pale gray-violet and gray-green, behind them low flat hills; ONE far-away ruined stone altar with a small pale orange fire on a mound, and a few crooked grave markers on another mound
- 遠景近處：a flat marsh going back into the distance: winding murky green pools, reed belts and mud banks in muted olive, with low flat mist strips between them
- 中景輪廓：a low muddy bank in muted olive
- 中景物件：three crooked bare trees with hanging moss of different heights, three clumps of cattail reeds, one half-sunken log
- 路面：damp gray-brown mud with two or three flat shallow puddles
- 路緣：muted olive moss and short reed tufts

### 04 迷霧森林

- 主題：Misty Forest, tall trees in fog
- 遠景上段：pale warm cream light coming through soft green tree crowns that hang in from the top edge in two depths
- 遠景中段：four depths of very tall straight tree trunks of different thickness, pale green-gray, the farther the paler, with bands of white-lilac fog between them; between the trunks a few far-away arches and broken walls of an old overgrown city
- 遠景近處：low mossy mounds, rounded ferns and bushes one behind the other in soft green, fog strips between them
- 中景輪廓：a gentle mossy bank in soft muted green
- 中景物件：three round bushes, two big mossy tree stumps, three groups of simple ferns, one leaning mossy standing stone
- 路面：soft gray-brown forest soil
- 路緣：soft green moss cushions and short ferns

### 05 古代遺跡

- 主題：Ancient Ruins, an overgrown old stone city
- 遠景上段：a pale gray-blue cloudy sky with many overlapping soft clouds
- 遠景中段：a far-away ruined stone city over the whole width in three hazy depths: broken towers, domes with holes, stepped temples, a long broken aqueduct with arches, all pale gray and gray-green, behind them low hills
- 遠景近處：overgrown terraces and low walls going down in steps, with rounded bushes and vines between them in muted green
- 中景輪廓：a low grassy rise in muted gray-green with a few old paving stones in it
- 中景物件：one short broken column pair, one low broken arch with vines, two lying column drums, three round bushes
- 路面：worn pale gray paving slabs with a few gaps
- 路緣：short muted-green grass and small broken stones

### 06 久遠戰場

- 主題：Ancient Battlefield, a reddish wasteland
- 遠景上段：a hazy dusty salmon-pink sky with wide overlapping dust clouds
- 遠景中段：three depths of flat-topped reddish mesas and ridges, the farther the paler; on them far-away remains of a war: two broken siege towers, rows of tilted spears and banner poles with torn flags, a ruined fort wall
- 遠景近處：cracked ochre plains going back in low overlapping rises, with old earth walls, trenches and a few boulders
- 中景輪廓：a low ridge of reddish ochre earth
- 中景物件：two tilted torn banners of different heights, one broken wooden wagon wheel, two groups of stuck old spears, three worn boulders
- 路面：packed reddish ochre earth with a few flat dashes
- 路緣：small dry ochre earth clods, pebbles and two dry grass tufts

### 07 王者之路

- 主題：Road of Kings, an ancient mountain road
- 遠景上段：a light teal-blue sky with several soft clouds of different sizes
- 遠景中段：rows of rocky cliffs in pale lilac-gray in three depths; ONE very tall slender ancient tower far away at one third of the width, reaching high into the sky; a long stone bridge with arches over a gorge at two thirds of the width; in one far chasm a soft pale orange lava glow
- 遠景近處：rocky terraces with pale green slopes, an old stone road winding back into the distance, small watch posts beside it
- 中景輪廓：a low rocky ridge in pale lilac-gray with some muted green grass
- 中景物件：two old stone road pillars of different heights, one worn seated-king statue without details, three rounded rock groups, two low bushes
- 路面：large worn pale beige-gray paving stones
- 路緣：short muted-green grass and flat stone edges

### 08 幻獸森林

- 主題：Phantom Beast Forest, an enchanted woodland
- 遠景上段：a soft mint and pale teal glow between big rounded tree crowns that hang in from the top edge in two depths
- 遠景中段：three depths of huge round-crowned trees in pale teal, mint and soft green; between them several giant mushrooms with pale pink and pale blue caps, a pale glowing spring, soft round light motes of different sizes in the air
- 遠景近處：rolling meadow clearings one behind the other in light green, with rounded bushes, small mushroom rings and a narrow pale stream
- 中景輪廓：a gentle grassy bank in soft blue-green
- 中景物件：three giant mushrooms of different sizes with muted pink and pale-blue caps, two round trees, three round bushes
- 路面：soft beige-brown forest path
- 路緣：soft blue-green grass tufts and two tiny mushrooms

### 09 星落河谷

- 主題：Starfall Valley, a night valley under falling stars
- 遠景上段：a soft lavender-blue night sky full of simple stars of different sizes, a wide pale galaxy band across it, three falling meteors with pale tails
- 遠景中段：floating rocks of different sizes at different heights, some with a little grass; three depths of rounded lavender and blue hills, a crater with a softly glowing pale-blue meteor in it
- 遠景近處：a wide valley with a winding silver river that splits into several arms, pale sand banks and low hills in soft violet-blue
- 中景輪廓：a gentle hill ridge in muted violet-blue
- 中景物件：three star-shaped pale-blue ore groups of different sizes, two rounded dark-violet bushes, two meteor stones with a soft pale glow
- 路面：pale silvery lavender sand
- 路緣：short blue-violet grass tufts and small smooth stones

### 10 灼熱荒漠

- 主題：Scorching Desert, wide dunes
- 遠景上段：a pale warm hazy sky in cream and apricot with thin long clouds and a big pale sun disc
- 遠景中段：three depths of long curved sand dunes and pale rose rock mesas; far away ONE desert town with domes and slim towers, slightly blurred like a mirage, two stone pyramids, and a natural rock arch
- 遠景近處：overlapping golden sand dunes going back into the distance, with a small oasis of palm trees and a pale pond
- 中景輪廓：a low smooth sand dune ridge in muted golden beige
- 中景物件：two rounded cactus groups of different sizes, one half-buried broken stone column, three sandstone rocks, two dry shrubs
- 路面：light golden sand with a few flat wind dashes
- 路緣：small sand mounds, dry grass tufts and pebbles

### 11 無淵洞窟

- 主題：Abyssal Cavern, a deep cave with poisonous mist
- 遠景上段：a dusky violet cave ceiling with many stalactites of different lengths in three depths
- 遠景中段：a vast cavern in pale gray-violet: huge rock pillars in three depths, a wide crack in the back wall that glows soft pale green, far-away tribal huts of bone and hide on a rock ledge, a stone sacrifice table with two small torches
- 遠景近處：rock shelves one behind the other with pools of pale green mist and flat green poison ponds
- 中景輪廓：a low uneven ridge of muted gray-violet rock
- 中景物件：three stalagmite groups of different sizes, one simple tribal totem pole with a skull shape, three groups of small pale green glowing mushrooms
- 路面：gray-violet cave stone with two thin cracks
- 路緣：small violet-gray rock lumps and pebbles

### 12 天空之城

- 主題：Sky City, a white city above the clouds
- 遠景上段：a bright pale blue sky with soft cream clouds in many sizes
- 遠景中段：several floating islands at different heights and in three depths, with white marble spires, domes, stairs and small golden roofs, thin waterfalls falling from two islands, slim white bridges between them
- 遠景近處：a thick sea of soft rolling clouds in cream, pale pink and pale lilac, one cloud ridge behind the other, a few white towers coming out of it
- 中景輪廓：a low bank of soft cream and pale lilac clouds with a white marble terrace edge in it
- 中景物件：three white marble columns of different heights, two of them with a small golden cap, one low marble balustrade piece, two round trimmed bushes in stone bowls
- 路面：pale cream marble tiles
- 路緣：a carved white marble edge with small puffs of cloud on it

### 13 水晶之間

- 主題：Crystal Hall, a bright crystal cavern
- 遠景上段：a pale icy-blue cavern ceiling with hanging crystal points of different lengths in two depths
- 遠景中段：a huge bright cavern in three depths of pale blue and lavender: tall crystal clusters of very different sizes, a natural crystal arch, ONE far-away crystal throne on steps, soft beams of pale light
- 遠景近處：crystal terraces one behind the other with still pale-blue ponds, small crystal flowers and low clusters
- 中景輪廓：a low ridge of smooth pale blue-lilac stone
- 中景物件：five crystal clusters of clearly different sizes in muted pale blue, lavender and pale pink, two smooth round stones
- 路面：smooth pale blue-gray crystal stone with a few flat facets
- 路緣：small pale lavender crystals and flat stones

### 14 失落古船

- 主題：Lost Ancient Ship, a wreck shore at dusk
- 遠景上段：a dusky evening sky in pale peach, rose and lilac, long overlapping clouds, a few first small stars
- 遠景中段：a calm sea with ONE huge ghostly sailing ship with torn sails far away in pale violet haze, five wrecked wooden ship hulls and broken masts of different sizes in two depths, a rocky headland with a tide cave at one side
- 遠景近處：wet sand flats and shallow tide pools going back to the water, with ship ribs, crates and low dunes
- 中景輪廓：a low dune ridge in muted dusky beige
- 中景物件：one row of curved wooden ship ribs, one tilted broken mast with a torn sail, one big rusty anchor, two barrels, two rocks
- 路面：damp dusky beige sand
- 路緣：small shells, pebbles, a rope piece and dry beach grass

### 15 最果之島

- 主題：Island of the End, a wild tropical island
- 遠景上段：a pale turquoise sky with several puffy clouds of different sizes
- 遠景中段：a rugged island far away: one big rocky peak and two lower ones in gray-lilac haze, three depths of rounded jungle in soft green, a high waterfall, a few old stone heads between the trees
- 遠景近處：a pale turquoise lagoon with small islands, sand bars and groups of palm trees along the shore
- 中景輪廓：a low sandy rise in muted golden beige with some green plants
- 中景物件：three palm trees of different heights and leaning differently, three groups of big round tropical leaves, two rocks
- 路面：light golden beach sand
- 路緣：short green beach plants, one starfish and small shells

### 16 冷峰寒地

- 主題：Cold Peak Land, a snowy tundra
- 遠景上段：a pale icy-blue sky with soft snow clouds and simple falling snow dots of different sizes
- 遠景中段：three depths of tall jagged snow mountains in pale blue and lilac-white, one with an ice cliff, a pale green aurora band above them, a far-away small wooden mountain hut with a warm window
- 遠景近處：snow fields going back in overlapping gentle slopes, with rows of small snow-covered fir trees and a frozen pale-blue river
- 中景輪廓：a gentle snow drift ridge in soft blue-white
- 中景物件：four snow-covered fir trees of different sizes, two ice-crystal groups, two snowy rocks
- 路面：packed pale blue-white snow with a few flat dashes
- 路緣：soft snow lumps and two small dry grass tufts

### 17 廢棄洞窟

- 主題：Abandoned Cave, an old mine with a forbidden laboratory
- 遠景上段：a dusky blue-gray rock ceiling with wooden support beams across it in two depths
- 遠景中段：a big mine hall in pale blue-gray and dusty brown: three depths of rock galleries with timber supports, ladders and rail bridges; a mine lift; far away a laboratory niche with tall glass tanks that glow soft pale teal, pipes on the wall
- 遠景近處：rock ledges one behind the other with rails, heaps of ore and two mine carts, wet spots in pale blue
- 中景輪廓：a low ridge of muted blue-gray rock
- 中景物件：one old wooden support frame with a dim lantern, one rusty mine cart, two heaps of pale ore, one cracked glass tank with a soft teal glow, two rocks
- 路面：damp gray-brown mine floor with flat short plank ties of an old rail
- 路緣：small blue-gray rock lumps and pebbles

### 18 日沒碉堡

- 主題：Sunset Fortress, a mechanical stronghold
- 遠景上段：a sunset sky in pale orange, peach and lilac with long overlapping clouds
- 遠景中段：a gigantic fortress far away over the whole width in three depths of dusty violet-brown: spiky battlement walls at different heights, ONE very tall tower with big visible gears, two smaller towers, chains and a drawbridge, a few chimneys with soft pale smoke
- 遠景近處：stepped stone courtyards and lower walls one behind the other, with small gates and spiral ramps
- 中景輪廓：a low broken stone wall in muted violet-brown with some earth in front
- 中景物件：one big half-buried gear wheel, two spiked wooden barriers, one short stone lantern pillar with a soft orange light, two heaps of stone blocks
- 路面：large dusty beige-violet stone slabs with two metal plates
- 路緣：flat stone edges, small cogs and pebbles

### 19 靜止之城

- 主題：Still City, a city where time has stopped
- 遠景上段：a pale sepia-cream sky with motionless soft clouds; stone blocks, roof tiles and window frames of different sizes hang still in the air
- 遠景中段：an abandoned city far away over the whole width in three depths of pale sepia and gray-beige: ONE big clock tower with a plain dial with two hands and no numbers, crooked houses with gable roofs, one house broken in two with its upper half floating, a stopped fountain of water in the air
- 遠景近處：empty streets and roofs going down in steps, low stone bridges and street lamps, thin pale mist
- 中景輪廓：a low rise of old cobbled ground in muted sepia-gray
- 中景物件：two old street lamps of different heights, one tilted plain clock face half in the ground, one broken bench, two floating stone blocks just above the ground, two heaps of rubble
- 路面：pale sepia-gray cobblestones
- 路緣：small broken stones and dry grass tufts

### 20 黑曜神廟

- 主題：Obsidian Temple, a sacred place of black stone
- 遠景上段：a pale lilac and dusty pink sky with thin soft clouds and a large pale ring of light
- 遠景中段：a far-away temple complex in three depths of hazy slate-violet: ONE big stepped temple with thick pillars, gates with curved lintels, tall obelisks of different heights, violet torch flames, soft mountains behind
- 遠景近處：wide polished stone terraces and stairs one behind the other in pale violet-gray, still reflecting pools, rows of small lanterns
- 中景輪廓：a low terrace edge in muted slate-violet stone
- 中景物件：two obsidian pillars of different heights, two fire bowls with soft violet flames, one low broken gate, two pointed obsidian rocks
- 路面：polished pale violet-gray stone tiles
- 路緣：a carved slate-violet stone edge with small obsidian splinters

### 21 血之魔域

- 主題：Blood Demon Realm, a crimson land
- 遠景上段：a hazy muted dusty-red sky with wide overlapping clouds in rose and brick
- 遠景中段：three depths of pointed crimson-gray mountains; ONE far-away demon temple with curved horn-shaped roofs, two broken towers, a hill with many tilted cross-shaped grave markers, a pale orange lava fall
- 遠景近處：scorched plains going back in low overlapping rises in dusty rose-brown, with a few flat pale-orange lava ponds and dead trees
- 中景輪廓：a low ridge of scorched dusty red-brown earth
- 中景物件：three tilted cross-shaped gravestones of different sizes, two dead crooked trees, two pointed dark-red rocks, one stone bowl with a small fire
- 路面：scorched dusty rose-brown ground with two thin cracks that glow pale orange
- 路緣：small dark-red rock lumps and dry thorns

## 修圖提示詞

### 14 失落古船遠景

```
Redraw image 1, the far background layer of our 2D side-scrolling game, with the same composition, drawing style, line thickness, colors, objects and canvas size. Change ONLY this: the rocky headland with the sea cave at the right end is cut off by the right edge. Draw it complete and a little smaller: it slopes down gently to the sea on BOTH sides and ends well before the right edge, so the outermost 8% at the right shows only open sea, horizon, clouds, far hills and beach. The horizon, the shoreline and the dune lines meet the right edge at exactly the same heights as at the left edge. Fully opaque, 21:9, no text.
```

### 21 血之魔域遠景

```
Redraw image 1, the far background layer of our 2D side-scrolling game, with the same composition, drawing style, line thickness, colors, objects and canvas size. Change ONLY this: the dark mountain with the lava fall at the right end is cut off by the right edge. Draw it complete: its right flank slopes down gently and ends well before the right edge, so the outermost 8% at the right shows only the paler mountain ranges, sky and plains. All mountain and plain lines meet the right edge at exactly the same heights as at the left edge. Also make the upper sky a little lighter and dustier, less saturated red. Fully opaque, 21:9, no text.
```

### 20 黑曜神廟遠景（乙，現用）

```
Redraw image 1, the far background layer of our 2D side-scrolling game (a sacred place of black obsidian), so that it looks more mysterious. Remove the big temple gate in the middle and its stairs. In its place, on a dark rocky crag, stands ONE large castle, the black castle of image 2: a massive square keep that rises in stepped tiers with battlements, a tall steep pointed spire on top, four slim corner towers with pointed roofs, a big arched gate and a few narrow windows with a faint violet light. Take only its architecture from image 2, not its ink-and-watercolor technique. Draw it with simple shapes in dark slate-violet, one or two steps darker than everything else in this layer but still hazy, never black, so the characters in front stay the strongest. Its spire reaches about 10% of the image height and its foot stands at about 60%; it is about one quarter of the image wide. Wide, soft, slowly curling bands of violet mist, like the mist in image 2 but in flat simple shapes, drift through the whole valley at several depths, around the castle and between the obelisks. The sky becomes a dusky violet with a soft pale ring of light behind the castle and a few long mist-like clouds instead of the round puffy clouds. Keep the obelisks, the small gates, the violet flames and the lanterns, a little more hidden in mist. Middle tones, not dark. The rest keeps its style, soft thin outlines, line thickness, colors and canvas size. Everything still meets the left and the right edge at the same heights, and no single object touches an edge. Fully opaque, 21:9, no text, no characters.
```

### 20 黑曜神廟遠景（甲，沒用：比較像原本的淡色天空）

```
Redraw image 1, the far background layer of our 2D side-scrolling game (a sacred place of black obsidian), with the same composition. Change ONLY this: remove the big temple gate in the middle and its stairs. In its place, on a wide rocky hill with a few stairs, stands ONE castle, the black castle of image 2: a massive square keep that rises in stepped tiers with battlements, a tall steep pointed spire on top, four slim corner towers with pointed roofs, a big arched gate and a few narrow windows with a faint violet light. Take only its architecture from image 2, not its ink-and-watercolor technique. Draw it with simple shapes in dark slate-violet, one or two steps darker than everything else in this layer but still hazy, never black, so the characters in front stay the strongest. Its spire reaches about 14% of the image height and its foot stands at about 58%; it is about one fifth of the image wide. The pale ring of light stays behind the castle. Thin strips of soft violet mist drift around its foot. The rest keeps its style, soft thin outlines, line thickness, colors and canvas size. Everything still meets the left and the right edge at the same heights, and no single object touches an edge. Fully opaque, 21:9, no text, no characters.
```
