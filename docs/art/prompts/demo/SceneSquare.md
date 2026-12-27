# 場景背景・正方形母檔（16 張）

2026-12-28 定案。鐵舖、七家店與其他頁的背景原本有直式、橫式，比例不一樣，放到手機上有的顯得特別大。改成每張都出正方形，重點放中間，直式、橫式都從同一張裁。

使用者原話：「鐵舖的背景圖好像有點大」「重產比例好了，不過我在想要不要出正方型的圖，這樣要直的要橫的都沒問題」「十張都重產」「都可以」。

- 工具：Codex（思考程度 low），`.claude/skills/ebo-character-art/scripts/codex_image.sh`。輸出 1254×1254。
- 工作檔：`.design-work/work/shopbg/`。`specs.py`（鐵舖與店）、`pages.py`（其他頁與三張重修）產生提示詞；`raw/` 原圖、`final/` 轉成 webp 的成品。
- 兩種做法：
  - 重新構圖（鐵舖、店、旅館大廳、公會大廳）：圖 1＝舊背景（只留內容與顏色），圖 2＝畫風與取景參考。鐵舖與店第一輪的圖 2 是背包房間；三張重修、旅館大廳、公會大廳的圖 2 是冒險者補給站的成品。
  - 往兩側延伸（神殿、任務板、商店街、背包房間、獸欄、傭兵所）：只附一張正方形畫布，中間是定案的直式圖，左右是灰色空白，請 Codex 補滿。
- 學到的：
  - 鏡頭寫「約五公尺外、天花板只留一條窄邊」，不然小店會畫成大廳。
  - 顏色會往米色、粉色跑。冷色或昏暗的店要逐項寫牆、地、天花板的顏色，並寫明不要米色、不要粉色。
- 角色頁的房間、公會不重產：新版角色頁改用職業背景。城外、城鎮全景也不動。

## 鐵舖（`forge`）

```text
Background painting for a cosy storybook medieval-fantasy RPG shop screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same place: keep its identity - the same kind of furniture, objects, colours and mood - but NOT its framing. Image 2 is an approved room from the same game: copy its painting style, line weight, softness, and above all how SMALL and calm the objects are in the picture and how much of the room is visible.
Style: hand-drawn dark-brown ink linework, soft transparent watercolor washes, paper texture, muted warm palette, gentle contrast.
Scene: a blacksmith forge workshop. CENTRE: a big rounded stone furnace with glowing orange coals under a stone chimney hood that rises to the ceiling; in front of it an iron anvil on a tree stump. AROUND: hammers, tongs and a few unfinished sword blades hang on timber rails on both sides of the furnace, a wooden quench barrel, a pair of leather bellows, a stack of firewood and a rack of iron bars further out. Stone slab floor, timber beams above, warm orange firelight on rosy-grey stone.
Framing, very important: a wide view of a small, intimate room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams or vault shows at the very top (no big open roof), and calm floor fills the bottom 30 percent. The room is a cosy shop, not a huge hall. Nothing is close to the camera; there is no foreground object cut off by the picture edge.
The picture will be cropped in two ways and both crops must work by themselves: (a) only the middle vertical strip, 56 percent of the width and full height; (b) only the middle horizontal strip, full width and 56 percent of the height. So the CENTRE items must sit completely inside the middle 50 percent of the width and the middle 50 percent of the height, while the AROUND items continue the room naturally to all four edges. Above the centre there is wall and ceiling, below the centre there is open calm floor.
Painted completely to all four edges and corners: no blank paper, no fading out, no vignette, no border or frame. The bottom third stays calm because a character and a dialogue box stand there.
No people, no animals, no text, no readable letters or numbers, no logo.
```

## 轉角雜貨鋪（`shop-1`）

```text
Background painting for a cosy storybook medieval-fantasy RPG shop screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same place: keep its identity - the same kind of furniture, objects, colours and mood - but NOT its framing. Image 2 is an approved room from the same game: copy its painting style, line weight, softness, and above all how SMALL and calm the objects are in the picture and how much of the room is visible.
Style: hand-drawn dark-brown ink linework, soft transparent watercolor washes, paper texture, muted warm palette, gentle contrast.
Scene: a cosy cluttered village general store. CENTRE: tall wooden shelves of glass jars with a small wooden counter and a brass scale in front. AROUND: barrels of grain and flour sacks, coiled ropes, hanging lanterns and bundles of dried herbs from the ceiling beams, more shelves with crocks and baskets further out, a small window on one side. Plank floor, warm honey-coloured afternoon light.
Framing, very important: a wide view of a small, intimate room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams or vault shows at the very top (no big open roof), and calm floor fills the bottom 30 percent. The room is a cosy shop, not a huge hall. Nothing is close to the camera; there is no foreground object cut off by the picture edge.
The picture will be cropped in two ways and both crops must work by themselves: (a) only the middle vertical strip, 56 percent of the width and full height; (b) only the middle horizontal strip, full width and 56 percent of the height. So the CENTRE items must sit completely inside the middle 50 percent of the width and the middle 50 percent of the height, while the AROUND items continue the room naturally to all four edges. Above the centre there is wall and ceiling, below the centre there is open calm floor.
Painted completely to all four edges and corners: no blank paper, no fading out, no vignette, no border or frame. The bottom third stays calm because a character and a dialogue box stand there.
No people, no animals, no text, no readable letters or numbers, no logo.
```

## 鐵砧鍛冶屋（`shop-2`）

```text
Background painting for a cosy storybook medieval-fantasy RPG shop screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same shop: keep its identity, objects, colours and mood - but NOT its framing. Image 2 is another shop of the same game: copy its painting style, line weight, object size and framing; do not copy its objects or its colours.
Scene: a blacksmith armoury shop that SELLS finished weapons and helmets. CENTRE: a mossy-grey block-stone wall with a neat display of swords and steel helmets on two wooden rails, and a small arched forge glowing low below it, with an anvil on a stump. AROUND: wooden racks of spears and axes, a round shield on the wall, a chest of blades, a weapon stand further out. Stone floor, cool grey-green stone with a warm orange glow.
Important: the ceiling is LOW. The back wall is large and near: it starts at 12 percent from the top and reaches down to 68 percent, so swords, helmets and forge are clearly visible, about the same size as the jars and counter in image 2. Only a thin band of ceiling. Colours: cool mossy grey-green stone, dark iron, orange only close to the fire; not peach, not pink.
Framing: a wide view of the room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams shows at the very top, and calm floor fills the bottom 30 percent. Nothing is close to the camera; no foreground object is cut off.
The picture will be cropped in two ways and both must work: only the middle vertical strip, 56 percent of the width; or only the middle horizontal strip, 56 percent of the height. So the CENTRE items sit completely inside the middle 50 percent of the width and height, the AROUND items continue the room to all edges. The bottom third stays calm because a character and a dialogue box stand there.
Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 月銀細工坊（`shop-3`）

```text
Background painting for a cosy storybook medieval-fantasy RPG shop screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same shop: keep its identity, objects, colours and mood - but NOT its framing. Image 2 is another shop of the same game: copy its painting style, line weight, object size and framing; do not copy its objects or its colours.
Scene: an elegant silversmith boutique. CENTRE: a tall arched gothic window with moonlight, and in front of it one ornate glass display case with a silver breastplate on a stand. AROUND: slimmer glass cases with engraved silver rune staffs and circlets, a jeweller's table with small tools, silver wall brackets and pale blue curtains, more arched windows further out. Pale stone floor, airy silver-blue and cream colours.
Colours, very important: moonlit and COOL. Walls, floor and ceiling in pale silver-grey, soft blue and a little lavender, like image 1; silver metal; no beige or peach walls, no brown timber beams: the ceiling is a light stone rib vault. Moonlight falls in pale blue beams through the windows.
Framing: a wide view of the room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams shows at the very top, and calm floor fills the bottom 30 percent. Nothing is close to the camera; no foreground object is cut off.
The picture will be cropped in two ways and both must work: only the middle vertical strip, 56 percent of the width; or only the middle horizontal strip, 56 percent of the height. So the CENTRE items sit completely inside the middle 50 percent of the width and height, the AROUND items continue the room to all edges. The bottom third stays calm because a character and a dialogue box stand there.
Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 冒險者補給站（`shop-4`）

```text
Background painting for a cosy storybook medieval-fantasy RPG shop screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same place: keep its identity - the same kind of furniture, objects, colours and mood - but NOT its framing. Image 2 is an approved room from the same game: copy its painting style, line weight, softness, and above all how SMALL and calm the objects are in the picture and how much of the room is visible.
Style: hand-drawn dark-brown ink linework, soft transparent watercolor washes, paper texture, muted warm palette, gentle contrast.
Scene: an adventurer supply depot. CENTRE: a big wooden-framed notice board with pinned papers above a sturdy long wooden counter. AROUND: hand-drawn maps on the plaster wall above, shelves of potion bottles, coils of rope, hanging lanterns, stacked leather backpacks and bedrolls, crates, a rack of walking staffs further out. Plank floor, warm tan and olive colours.
Framing, very important: a wide view of a small, intimate room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams or vault shows at the very top (no big open roof), and calm floor fills the bottom 30 percent. The room is a cosy shop, not a huge hall. Nothing is close to the camera; there is no foreground object cut off by the picture edge.
The picture will be cropped in two ways and both crops must work by themselves: (a) only the middle vertical strip, 56 percent of the width and full height; (b) only the middle horizontal strip, full width and 56 percent of the height. So the CENTRE items must sit completely inside the middle 50 percent of the width and the middle 50 percent of the height, while the AROUND items continue the room naturally to all four edges. Above the centre there is wall and ceiling, below the centre there is open calm floor.
Painted completely to all four edges and corners: no blank paper, no fading out, no vignette, no border or frame. The bottom third stays calm because a character and a dialogue box stand there.
No people, no animals, no text, no readable letters or numbers, no logo.
```

## 魔導具工房（`shop-5`）

```text
Background painting for a cosy storybook medieval-fantasy RPG shop screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same place: keep its identity - the same kind of furniture, objects, colours and mood - but NOT its framing. Image 2 is an approved room from the same game: copy its painting style, line weight, softness, and above all how SMALL and calm the objects are in the picture and how much of the room is visible.
Style: hand-drawn dark-brown ink linework, soft transparent watercolor washes, paper texture, muted warm palette, gentle contrast.
Scene: a magic tool workshop. CENTRE: a heavy alchemy table with a large softly glowing violet crystal orb on a brass stand and a few flasks with teal and violet liquid. AROUND: two or three open spell books floating in the air with a soft violet or teal glow, brass astrolabe and curled copper pipes, shelves of flasks and books on the back wall, hanging dried herbs, a round window further out. Plank floor, warm wood with violet and teal accents.
Framing, very important: a wide view of a small, intimate room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams or vault shows at the very top (no big open roof), and calm floor fills the bottom 30 percent. The room is a cosy shop, not a huge hall. Nothing is close to the camera; there is no foreground object cut off by the picture edge.
The picture will be cropped in two ways and both crops must work by themselves: (a) only the middle vertical strip, 56 percent of the width and full height; (b) only the middle horizontal strip, full width and 56 percent of the height. So the CENTRE items must sit completely inside the middle 50 percent of the width and the middle 50 percent of the height, while the AROUND items continue the room naturally to all four edges. Above the centre there is wall and ceiling, below the centre there is open calm floor.
Painted completely to all four edges and corners: no blank paper, no fading out, no vignette, no border or frame. The bottom third stays calm because a character and a dialogue box stand there.
No people, no animals, no text, no readable letters or numbers, no logo.
```

## 星鐵商會（`shop-6`）

```text
Background painting for a cosy storybook medieval-fantasy RPG shop screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same place: keep its identity - the same kind of furniture, objects, colours and mood - but NOT its framing. Image 2 is an approved room from the same game: copy its painting style, line weight, softness, and above all how SMALL and calm the objects are in the picture and how much of the room is visible.
Style: hand-drawn dark-brown ink linework, soft transparent watercolor washes, paper texture, muted warm palette, gentle contrast.
Scene: a grand merchant guild trading hall. CENTRE: a marble display niche with gold trim and parted wine-red velvet curtains, holding one dark blue star-steel suit of armour on a stand, with a big candle chandelier hanging above. AROUND: matching curtained niches on both sides with shelves of treasure boxes and rolled cloth, gilded frames, marble pillars, another suit of armour further out. Cream marble floor, cream, wine-red and gold colours.
Framing, very important: a wide view of a small, intimate room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams or vault shows at the very top (no big open roof), and calm floor fills the bottom 30 percent. The room is a cosy shop, not a huge hall. Nothing is close to the camera; there is no foreground object cut off by the picture edge.
The picture will be cropped in two ways and both crops must work by themselves: (a) only the middle vertical strip, 56 percent of the width and full height; (b) only the middle horizontal strip, full width and 56 percent of the height. So the CENTRE items must sit completely inside the middle 50 percent of the width and the middle 50 percent of the height, while the AROUND items continue the room naturally to all four edges. Above the centre there is wall and ceiling, below the centre there is open calm floor.
Painted completely to all four edges and corners: no blank paper, no fading out, no vignette, no border or frame. The bottom third stays calm because a character and a dialogue box stand there.
No people, no animals, no text, no readable letters or numbers, no logo.
```

## 龍鱗秘庫（`shop-7`）

```text
Background painting for a cosy storybook medieval-fantasy RPG shop screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same shop: keep its identity, objects, colours and mood - but NOT its framing. Image 2 is another shop of the same game: copy its painting style, line weight, object size and framing; do not copy its objects or its colours.
Scene: an ancient dragon treasure vault shop. CENTRE: a great stone arch with faint glowing ember cracks, and in it a dragon-scale armour on a stand beside one black sword upright on a red-draped pedestal, with heaps of gold coins behind. AROUND: more stone arches going back, braziers with embers, a war hammer and a spear leaning on the pillars, open chests, gold spilling along the walls further out. Worn stone floor, dusky stone, gold and ember-red colours.
Colours and light, very important: a DIM old vault. Dusky grey-brown and dark umber stone, deep shadows between the arches, the only light is ember-red from the cracks and braziers and the golden shine of the coins. Clearly darker than image 2; not pink, not peach.
Framing: a wide view of the room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams shows at the very top, and calm floor fills the bottom 30 percent. Nothing is close to the camera; no foreground object is cut off.
The picture will be cropped in two ways and both must work: only the middle vertical strip, 56 percent of the width; or only the middle horizontal strip, 56 percent of the height. So the CENTRE items sit completely inside the middle 50 percent of the width and height, the AROUND items continue the room to all edges. The bottom third stays calm because a character and a dialogue box stand there.
Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 神殿（`temple`）

```text
Extend this game background to a full SQUARE 1:1 painting, highest resolution available.
Image 1 is a square canvas: the painted vertical strip in the middle is the finished, approved picture; the plain grey areas left and right are empty. Paint the grey areas so that the picture becomes one wide seamless scene. Keep the middle strip as it is: the same objects at the same place and size, the same horizon, perspective, line weight, colours and light. Nothing in the middle moves, shrinks or is redrawn differently. No visible seam where the new parts begin; lines, beams, floor boards and stones run on across it.
Scene: the round stone sanctuary of a temple: outside the centre strip the curved stone wall goes on with tall pillars, narrow dark-blue stained-glass windows, hanging pale banners with a star emblem, wall candles and low stone ledges with rows of candles. The wide round steps and the paved floor go on to both sides.
The new side parts are calmer than the middle. Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 任務板的牆（`mission`）

```text
Extend this game background to a full SQUARE 1:1 painting, highest resolution available.
Image 1 is a square canvas: the painted vertical strip in the middle is the finished, approved picture; the plain grey areas left and right are empty. Paint the grey areas so that the picture becomes one wide seamless scene. Keep the middle strip as it is: the same objects at the same place and size, the same horizon, perspective, line weight, colours and light. Nothing in the middle moves, shrinks or is redrawn differently. No visible seam where the new parts begin; lines, beams, floor boards and stones run on across it.
Scene: the notice wall of a guild hall: outside the centre strip the plaster-and-timber wall goes on with a wooden post, an arched window with soft evening light on one side, coat pegs and a rolled map on the other side, a wooden bench below. The wooden wainscot and plank floor go on to both sides at the same height.
The new side parts are calmer than the middle. Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 商店街（`street`）

```text
Extend this game background to a full SQUARE 1:1 painting, highest resolution available.
Image 1 is a square canvas: the painted vertical strip in the middle is the finished, approved picture; the plain grey areas left and right are empty. Paint the grey areas so that the picture becomes one wide seamless scene. Keep the middle strip as it is: the same objects at the same place and size, the same horizon, perspective, line weight, colours and light. Nothing in the middle moves, shrinks or is redrawn differently. No visible seam where the new parts begin; lines, beams, floor boards and stones run on across it.
Scene: a cobbled shopping street at dawn: outside the centre strip more half-timbered shop fronts stand on both sides with awnings, blank hanging signs, flower boxes, barrels and crates, seen in the same one-point perspective.
The new side parts are calmer than the middle. Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 背包房間（`armory`）

```text
Extend this game background to a full SQUARE 1:1 painting, highest resolution available.
Image 1 is a square canvas: the painted vertical strip in the middle is the finished, approved picture; the plain grey areas left and right are empty. Paint the grey areas so that the picture becomes one wide seamless scene. Keep the middle strip as it is: the same objects at the same place and size, the same horizon, perspective, line weight, colours and light. Nothing in the middle moves, shrinks or is redrawn differently. No visible seam where the new parts begin; lines, beams, floor boards and stones run on across it.
Scene: an adventurer's small store room: outside the centre strip the wooden wall on the left goes on with a shelf of folded blankets and boots below it, and the pale green plaster wall on the right goes on with a simple cupboard, a round shield and a coil of rope. The plank floor goes on to both sides.
The new side parts are calmer than the middle. Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 獸欄（`barn`）

```text
Extend this game background to a full SQUARE 1:1 painting, highest resolution available.
Image 1 is a square canvas: the painted vertical strip in the middle is the finished, approved picture; the plain grey areas left and right are empty. Paint the grey areas so that the picture becomes one wide seamless scene. Keep the middle strip as it is: the same objects at the same place and size, the same horizon, perspective, line weight, colours and light. Nothing in the middle moves, shrinks or is redrawn differently. No visible seam where the new parts begin; lines, beams, floor boards and stones run on across it.
Scene: a tidy wooden stable: outside the centre strip the plank wall goes on with timber posts, half-open stall doors, hanging tack, a water bucket, a pitchfork and more straw bales. The straw-covered plank floor goes on to both sides.
The new side parts are calmer than the middle. Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 傭兵所（`guild`）

```text
Extend this game background to a full SQUARE 1:1 painting, highest resolution available.
Image 1 is a square canvas: the painted vertical strip in the middle is the finished, approved picture; the plain grey areas left and right are empty. Paint the grey areas so that the picture becomes one wide seamless scene. Keep the middle strip as it is: the same objects at the same place and size, the same horizon, perspective, line weight, colours and light. Nothing in the middle moves, shrinks or is redrawn differently. No visible seam where the new parts begin; lines, beams, floor boards and stones run on across it.
Scene: a mercenary guild office: outside the centre strip the stone-and-timber wall goes on with more round shields, weapon racks, a rolled banner and a small window. The long wooden counter in front goes on to both sides at the same slant.
The new side parts are calmer than the middle. Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 旅館大廳（`inn`）

```text
Background painting for a cosy storybook medieval-fantasy RPG game screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same place: keep its identity - the same kind of furniture, objects, colours and mood - but NOT its framing. Image 2 is another room of the same game: copy its painting style, line weight, how small and calm the objects are, and how much of the room is visible; do not copy its objects or its colours.
Scene: the lobby of a small warm inn. CENTRE: a stone fireplace with a gentle fire, a mantel shelf with a kettle, and a rug in front of it. To the right of it, still near the centre, a wooden reception counter with an open guest book, a quill and a brass bell, a board with hanging keys behind it. AROUND: a wooden staircase going up on the right, a round table with two chairs, oil lamps on the walls, a window with blue evening light on the left, ivy, a coat stand further out. Plank floor. Colours: honey-brown wood, warm grey stone, amber lamplight with small touches of evening blue.
Framing: a wide view of the room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams shows at the very top, and calm floor fills the bottom 30 percent. Nothing is close to the camera; no foreground object is cut off.
The picture will be cropped in two ways and both must work: only the middle vertical strip, 56 percent of the width; or only the middle horizontal strip, 56 percent of the height. So the CENTRE items sit completely inside the middle 50 percent of the width and height, the AROUND items continue the room to all edges. The bottom third stays calm because a character and a dialogue box stand there.
Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```

## 公會大廳（`hall`）

```text
Background painting for a cosy storybook medieval-fantasy RPG game screen. SQUARE 1:1 picture, highest resolution available.
Image 1 is the current background of this same place: keep its identity - the same kind of furniture, objects, colours and mood - but NOT its framing. Image 2 is another room of the same game: copy its painting style, line weight, how small and calm the objects are, and how much of the room is visible; do not copy its objects or its colours.
Scene: the great hall of an adventurers' guild, a dignified place where medals are given. CENTRE: a pale block-stone wall with soft diagonal sunlight falling on it, one tall blue banner with a golden griffin on the left and one tall wine-red banner with a golden crown and laurel on the right, both completely inside the middle half of the width, candle sconces beside them, and dark wooden wainscot below. AROUND: stone pillars, more plain banners in blue and wine red, an arched window high on one side, a long bench, a stand with polished shields further out. Stone floor with a long carpet. Colours: cream stone, deep blue, wine red, dark walnut, old gold. Keep the drawing as light and simple as image 2, less photographic than image 1.
Framing: a wide view of the room, seen straight on at eye level from about five metres away. The back wall with its furniture fills the picture from about 12 percent to 68 percent of the height; only a narrow band of ceiling beams shows at the very top, and calm floor fills the bottom 30 percent. Nothing is close to the camera; no foreground object is cut off.
The picture will be cropped in two ways and both must work: only the middle vertical strip, 56 percent of the width; or only the middle horizontal strip, 56 percent of the height. So the CENTRE items sit completely inside the middle 50 percent of the width and height, the AROUND items continue the room to all edges. The bottom third stays calm because a character and a dialogue box stand there.
Style: cosy storybook medieval-fantasy RPG background; hand-drawn dark-brown ink linework with fine clear lines, soft transparent watercolor washes, paper texture, muted palette, gentle contrast.
Painted completely to all four edges and corners: no blank paper, no fading out, no torn or washed-out edge, no vignette, no border or frame. No people, no animals, no text, no readable letters or numbers, no logo.
```
