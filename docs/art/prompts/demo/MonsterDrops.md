# 怪物專屬掉落素材道具圖（2027-01-01）

使用者要求「我想讓每個怪物都有自己獨特的掉落物，然後移掉看起來沒相關的掉落物」，看過名單後「可以，也可以先出圖了」；看過兩輪重畫後「上傳並封存」。共 228 張：怪物素材 207 張、星髓 21 張。

- 工具：Codex（思考程度 low），直接出透明底；一張放 6 個（星髓與各區最後一張有 3、4 個）。
- 造型：怪物素材畫從那隻怪身上來的物件，顏色、材質、紋樣對照現行立繪，不畫整隻怪、臉或血肉。星髓是同一個基本造型（四角星晶體＋金環＋圓窗），只換主色與窗裡的圖案。
- 參考圖：圖 1＝`ref-style.png`（同精鍊石、魔石、寵物蛋）；怪物素材的圖 2＝`ref-drops.png`（禁區稀有怪素材，見 `RestrictedKeys.md`）、圖 3＝`look/<張>.png`（那一張的怪物立繪，有編號）；`star1` 的圖 2＝`ref-drops.png`，其他星髓的圖 2＝`raw/star1.png`。
- 重畫：第一次產完後使用者決定「兩邊列的都修」（19 張，`fix1`～`fix3`、`starfix`），再「修這兩張」（風刃弓弦、食屍鬼指甲，`fix4`），最後食屍鬼指甲「可以照你的建議」再修一次（`fix5`）。
- 備用：被換下的圖在 `v1/`（第一次的 19 張）、`v2/`（弓弦、指甲的第二版）、`v3/`（指甲的第三版）；提示詞見最後一節。
- 教訓：
  - 一列三顆的寬版紙會把星髓畫窄，要排成 3×2（`starfix` 下排是同三顆再畫一次，在 `alt/`）。
  - 弧形護甲縮小後像頭盔、橢圓石頭像蛋、圓頭釘像蘑菇、太陽加月牙像笑臉；在提示詞寫明「clearly NOT …」並換輪廓才改得掉。
- 定案時知道、沒有改的：泥魔黏土偏紅磚色；水母后觸鬚像一隻完整的水母；巨鯰長鬚線條細；食屍鬼指甲外框線比其他細一點。
- 工作檔：`.design-work/work/monster-drops/`。`d_*.py` 是逐項設計，`make.py`（重畫的是 `makefix.py`、`makefix2.py`、`makefix3.py`）寫提示詞，`gen.sh` 產圖，`cut.py` 切圖與檢查，`board.py` 做總覽；成品 `out/item-<編號>.png`（原尺寸）、`out160/item-<編號>.png`（160×160，長邊 88%），總覽在 `boards/`。

重跑（在工作檔資料夾；已存在的 `raw/<張>.png` 會略過，要重產先改名）：

```bash
zsh gen.sh central1 star1
uv run -q --with pillow --with numpy --with scipy python cut.py central1 star1
```

重切全部時，重畫的張要最後切、照順序一張一張來（`fix1`～`fix3`、`starfix`、`fix4`、`fix5`），不然會被舊圖蓋掉。`fix4`、`fix5` 的參考圖不同，要直接呼叫 `codex_image.sh`：`fix4` 多附圖 4＝`v1/out/item-3575.png`；`fix5` 的圖 3＝`v3/out/item-3575.png`。

## 共用的提示詞

怪物素材（以 `central1` 為例；數量與格子排法依張數改）：

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is an approved sheet of four monster trophies from this same set: match their outline weight, size in the cell, lighting and amount of detail. Do NOT repeat them.
Image 3 shows 6 monsters of this game, numbered 1 to 6. Icon number N is an object left behind by monster number N: take its colours, materials and patterns from that monster. Do NOT draw the monsters, no faces, no whole bodies, no hands, no blood or flesh.

Create ONE wide landscape sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 6 separate icons in a grid of 3 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
In order, left to right, top to bottom:
<逐項，見下表>

Rules: they will be displayed as small as 32 pixels, so each icon needs a bold chunky silhouette that fills its cell, one clearly dominant colour, strong light-dark contrast and NO tiny details. All icons have the same visual size and the same outline thickness. Every icon is ONE connected object. No text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

`fix3` 因為有無名神指節，`no hands` 改成 `no whole hands (a single carved stone finger is asked for in number 4)`。

星髓（`star2`～`star4`；`star1` 的圖 2 說明是 `Image 2 is an approved sheet of four monster trophies from this same game: match their outline weight, lighting and amount of detail. Do NOT repeat them.`）：

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is an approved sheet of six STAR MARROW icons from this same set: copy their body shape, gold setting, size in the cell, viewing angle, outline weight and lighting exactly. Do NOT repeat any of those six designs.

Create ONE wide landscape sheet on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 6 separate icons in a grid of 3 columns by 2 rows, generous empty gaps, nothing overlapping or touching the sheet edge.
Every icon is one STAR MARROW, the rarest material of one region: the precious glowing core of a fallen star. All of them have exactly the same body, same size, same angle, seen straight from the front: a big, plump, faceted FOUR-POINTED STAR crystal, the vertical points a little longer than the side points, held by a slim, polished gold setting: a gold ring in the middle and four small gold claws that run out along the points. Inside the gold ring is a round, smooth, domed window that looks into the glowing marrow. What differs is the crystal colour and the ONE bold picture inside the round window. They must look clearly more precious than ordinary materials.
In order, left to right, top to bottom:
<逐項，見下表>

Rules: they will be displayed as small as 32 pixels, so each icon needs a bold chunky silhouette that fills its cell, one clearly dominant colour, strong light-dark contrast and NO tiny details. All icons have the same visual size and the same outline thickness. Every icon is ONE connected object. No text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

`starfix` 在圖 2 說明後多一句：`In particular copy the WIDTH of their side points: the star is almost as wide as it is tall (width about 92% of the height).`，逐項後多一句 `The bottom row shows the same three designs a second time.`

食屍鬼指甲最後一版（`fix5`，單張，全文）：

```text
Use case: inventory item icons for a cosy storybook medieval-fantasy RPG. Image 1 shows two finished icons from the same game (a potion bottle and a cut red gem): copy their rendering exactly - dark-brown hand-inked outline, soft transparent watercolor washes with gentle colour bleeding, a little paper grain, clean crisp outer edge.
Image 2 is an approved sheet of four monster trophies from this same set: match their outline weight, lighting and amount of detail. Do NOT repeat them.
Image 3 is the previous version of this icon: keep its curved claw-like outline, its diagonal placement and its angle (root at the lower left, tip at the upper right), but change the shape and surface as described.

Create ONE square image on a fully TRANSPARENT background (real alpha channel; do not paint any backdrop colour and do not draw a checkerboard), with exactly 1 icon, large and centred, not touching the edge:
GHOUL'S FINGERNAIL: one long, overgrown, torn-off fingernail of a ghoul. A THIN, FLAT, slightly curved plate of horn, like a real fingernail that grew into a claw, clearly not a plump or rounded body: about half as thick as in image 3, with the thin edge of the plate visible along one side and a shallow hollow on the underside. It narrows steadily to ONE sharp, pointed tip, with one or two small chips in the edge near the tip. Colour: dull grey-brown, like old horn, darker brown-grey toward the tip, a pale dirty-cream half-moon at the root and a thin ragged rim of dry grey-green skin. NO purple, no violet. Surface completely MATTE and dry, soft watercolor shading only: no highlight spot, no shine, no gloss. No lengthwise stripes, no grain, nothing like wood, bark, stone or a vegetable. No cloth, no binding, no handle, no blood, no hand or finger.

Rules: they will be displayed as small as 32 pixels, so the icon needs a bold chunky silhouette that fills its cell, one clearly dominant colour, strong light-dark contrast and NO tiny details. All icons have the same visual size and the same outline thickness. Every icon is ONE connected object. No text, letters or numbers, no frame, no ground, no drop shadow, no glow or sparkles outside the object, no watermark. The objects are fully opaque.

IMPORTANT: save the file as an RGBA PNG whose empty area has alpha 0. A painted white, cream or checkerboard backdrop is wrong.
```

# 現用的逐項提示詞

## 中央大陸（43 張）

| 道具 | 名稱 | 出處 | 張 | 提示詞 |
|---|---|---|---|---|
| `item-373` | 黏稠液體 | 香茅史萊姆 | central1 | STICKY LIQUID: one fat blob of glossy lemongrass-green slime, dripping in two thick drops, a darker green core and one small blade of grass stuck in it. |
| `item-3445` | 草帽菇傘 | 草帽菇 | central1 | STRAW MUSHROOM CAP: only the hat of the monster, a wide golden woven straw mushroom cap tilted a little, pale mushroom gills visible under the brim, one red ribbon with a bow. |
| `item-374` | 昆蟲翅膀 | 綠風蜂 | central1 | INSECT WING: one pair of two rounded, pale mint-green insect wings joined at a small dark root, with one big curled vein in each wing. |
| `item-3446` | 飛兔絨毛 | 草原飛兔 | central1 | HARE FLUFF: one round, thick tuft of sandy-beige fur with a cream-white tip, tied at the bottom with a small green leaf-scarf knot. |
| `item-3447` | 哥布林布袋 | 草地哥布林 | central1 | GOBLIN POUCH: one plump dark-brown leather drawstring bag with one big tan patch sewn on with thick stitches, closed with a cord, a green leaf skirt fringe under the cord. |
| `item-3448` | 泥蟾黏皮 | 泥蟾 | central1 | TOAD SKIN: one folded piece of thick olive-green toad skin with big round warts, its lower edge dripping with dark brown mud. |
| `item-3449` | 白沙蟹螯 | 白沙蟹 | central2 | WHITE CRAB CLAW: one single big, rounded, cream-white crab pincer, slightly open, with pale orange speckles. |
| `item-3450` | 淺灣水珠 | 淺灣水妖 | central2 | SHALLOW-BAY WATER BEAD: one big round bead of turquoise sea water with a curling white wave inside, a small orange starfish clinging to its side. |
| `item-3451` | 棕熊利爪 | 洞穴棕熊 | central2 | BROWN BEAR CLAW: three big curved ivory claws in a row growing from one tuft of dark-brown fur. |
| `item-3452` | 幽影薄紗 | 眠洞幽影 | central2 | SHADOW GAUZE: one floating, folded piece of smoky violet veil cloth, its lower edge dissolving into three soft wisps. |
| `item-3453` | 謎語紙條 | 謎語貓 | central2 | RIDDLE NOTE: one small cream paper scroll half unrolled, showing ONE simple dark-blue cat paw mark, tied with a navy ribbon with tiny yellow stars. |
| `item-3454` | 毒蝠翼膜 | 沼地毒蝠 | central2 | BAT WING MEMBRANE: one single detached bat wing, olive-green membrane with three scalloped points, plum-purple finger bones, one small drop of bright green poison at a point. |
| `item-3455` | 蛇女蛻皮 | 泥沼蛇女 | central3 | SHED SNAKE SKIN: one empty, curled, translucent-looking but opaque snake skin in pale grey-green with big dark-teal diamond scales, rolled up in one loose spiral. |
| `item-3456` | 腐藤南瓜籽 | 腐藤南瓜 | central3 | ROTVINE PUMPKIN SEED: one big, plump, pointed cream pumpkin seed with an orange rim, a dark-green curly vine sprouting from its tip. |
| `item-330` | 狼牙齒 | 沼原餓狼 | central3 | WOLF FANG: one single long curved white fang with a dark grey-brown root wrapped once by a tuft of grey-brown fur. |
| `item-3457` | 腐葉蟲殼 | 腐葉甲蟲 | central3 | ROTLEAF BEETLE SHELL: one single domed wing case that looks like a rust-brown dead leaf with thick veins and two small bite holes, edge olive-green. |
| `item-3458` | 祭壇餘火 | 祭壇火靈 | central3 | ALTAR EMBER: one glowing orange ember flame sitting in a small broken piece of grey carved stone bowl. |
| `item-3459` | 祭火燭台 | 祭火巫徒 | central3 | RITUAL CANDLESTICK: one short dark-iron candle holder with a round drip plate and one thick red candle, one orange flame, a cream mask-shaped tag hanging from the plate. |
| `item-3460` | 沼霧瓶 | 沼霧精 | central4 | SWAMP MIST BOTTLE: one small round glass bottle filled with swirling grey-green mist, brown cork, one tiny pale leaf wing on each side of the neck. |
| `item-3461` | 墳場鏡片 | 墳場鏡妖 | central4 | GRAVEYARD MIRROR SHARD: one jagged piece of pale blue mirror glass still held at one side by a curved piece of old carved brown wood frame with one ivy leaf. |
| `item-3462` | 鏽釜碎片 | 鏽釜骷髏兵 | central4 | RUSTY CAULDRON SHARD: one thick curved fragment of a rusty orange-brown iron cauldron with the rim, one rivet and the small ring handle still attached. |
| `item-3463` | 盜墓鏟 | 盜墓者 | central4 | GRAVE ROBBER'S SHOVEL: one short, stubby spade with a wide worn steel blade with a bit of dirt, brown wooden handle with a D-shaped grip, a mustard-yellow cloth strip tied round it; placed diagonally. |
| `item-3464` | 見習劍穗 | 見習劍士 | central4 | APPRENTICE'S SWORD TASSEL: one thick sky-blue sword tassel hanging from a round brass ring, a wooden bead above the fringe. |
| `item-3465` | 石衛盾片 | 石道衛兵 | central4 | STONE GUARD'S SHIELD PIECE: one broken corner of a thick grey stone shield with a brown leather strap with rivets across it and ONE carved upward arrow. |
| `item-3466` | 幼蜥火鱗 | 幼火蜥 | central5 | YOUNG SALAMANDER FIRE SCALE: one single big, rounded, orange-red scale with a dark-red spot pattern, a small flame licking up from its top edge. |
| `item-3467` | 棧橋繩結 | 棧橋遊魂 | central5 | PIER ROPE KNOT: one thick tan ship rope tied in one big round knot, two short frayed ends, a small broken wooden sign hanging from it, pale mint ghost mist round the lower end. |
| `item-3468` | 褪色家徽 | 落魄貴族亡靈 | central5 | FADED FAMILY CREST: one small, old, oval plum-purple brooch with a tarnished gold scroll rim, a pale faded flower emblem, a scrap of old cream lace under it. |
| `item-3469` | 石像石心 | 塔底石像 | central5 | STONE HEART OF THE STATUE: one rough, heart-shaped grey stone with one big carved lion-mane curl on it, a patch of green moss at the lower side. |
| `item-3470` | 刺客面巾 | 高塔刺客 | central5 | ASSASSIN'S FACE CLOTH: one folded dark-teal mask cloth, pointed at the bottom like a triangle bandana, its two long pale-grey tie ends streaming to the right. |
| `item-3471` | 鬥士綁手帶 | 塔樓鬥士 | central5 | FIGHTER'S HAND WRAP: one thick roll of worn red cloth bandage, its end hanging loose, with two round brass studs on a brown leather piece. |
| `item-3472` | 熔岩蟲顎 | 熔岩蟲 | central6 | LAVA WORM JAW: one pair of short, thick, black volcanic-rock mandibles curved towards each other, glowing orange cracks at their root. |
| `item-3473` | 墮者灰羽 | 灰翼墮者 | central6 | FALLEN ONE'S GREY FEATHER: one single large ash-grey feather, tattered at two places, dark charcoal tip, a small broken piece of old gold halo round its quill. |
| `item-3474` | 熔岩幼龍角 | 熔岩幼龍 | central6 | LAVA DRAGON HORN: one single thick, ridged, dark charcoal horn bent in one strong curve, glowing orange lava cracks near the root, red scales round the root. |
| `item-3475` | 幻影肩章 | 幻影兵 | fix1 | PHANTOM EPAULETTE: a ceremonial military shoulder board, clearly NOT a helmet: one long flat strap of pale lavender steel, seen from above and placed diagonally, with one leaf emblem; its outer end widens into a flat half-moon pad edged with a thick row of long periwinkle-blue rope fringe hanging straight down. |
| `item-3476` | 晶霜石塊 | 晶霜石人 | central6 | FROST CRYSTAL ROCK: one chunky blue-grey boulder piece with a cap of white frost and two short light-blue crystals growing from its top. |
| `item-3477` | 步道銀鈴 | 步道幽靈 | central6 | SILVER BELL OF THE PATH: one round silver sleigh bell with a cross slit, hanging from a short brown leather boot strap with a buckle, a wisp of pale mint ghost mist below. |
| `item-3478` | 鏡妖銀框 | 鏡面妖 | central7 | MIRROR IMP SILVER FRAME: one small, empty, diamond-shaped hand-mirror frame of shiny lilac-silver, with two pointed ear-like corners at the top, half of its pale glass left inside. |
| `item-3479` | 池晶露珠 | 水池晶精 | central7 | POOL CRYSTAL DEWDROP: one big aqua-blue dewdrop, pointed on top, resting in two faceted pink crystal lotus petals. |
| `item-3480` | 藍晶核 | 藍晶魔石 | central7 | BLUE CRYSTAL CORE: one deep royal-blue, upright, six-sided crystal with ONE pale glowing diamond-shaped mark in its centre, a little dark rock at its foot. |
| `item-3481` | 晶甲護片 | 晶甲騎士 | fix1 | CRYSTAL KNIGHT'S ARMOUR PLATE: one flat, tall, kite-shaped thigh guard of grey steel, pointed at the bottom, clearly NOT a helmet; a short leather strap with a buckle at its flat top edge; a bold cluster of three big faceted amethyst-purple crystals grows out of its middle. |
| `item-3482` | 晶蟲觸角 | 礦脈晶蟲 | central8 | CRYSTAL WORM ANTENNA: two long, curved, segmented mauve-brown antennae crossing at the base like a V, each one tipped with an emerald-green crystal. |
| `item-3483` | 人偶發條 | 晶核人偶 | central8 | DOLL'S WINDING KEY: one old brass clockwork winding key with a butterfly-shaped handle with two round holes and a short square shaft, a small black lace bow on the shaft, one pink gem in its centre. |
| `item-3484` | 水晶王冠 | 水晶王 | central8 | CRYSTAL KING'S CROWN: one heavy gold crown with five tall points made of faceted pink-violet crystal, one light-blue diamond-shaped gem in front, a strip of white fur at the bottom; clearly the most precious. |

## 魔法王國（40 張）

| 道具 | 名稱 | 出處 | 張 | 提示詞 |
|---|---|---|---|---|
| `item-3485` | 燈影蝠翼 | 燈影蝙蝠 | magic1 | LANTERN BAT WING: one single detached bat wing with glowing amber-orange membrane like lantern paper and dark grey bones, a small round red paper lantern with a tassel hanging from its lowest point. |
| `item-3486` | 侏儒燈油 | 提燈侏儒 | magic1 | DWARF'S LAMP OIL: one squat dark-iron oil can with a short spout and a round handle, a window in front showing golden oil, a mustard-yellow scarf strip knotted round its neck. |
| `item-3487` | 咬痕書頁 | 書頁怪 | magic1 | BITTEN BOOK PAGE: one single old cream page with a big semicircular bite with tooth marks missing from its right edge, a few plain grey lines, one corner held by a forest-green leather book corner with brass, a red ribbon. |
| `item-3488` | 晶礦原石 | 晶礦石人 | magic1 | RAW CRYSTAL ORE: one lumpy grey-brown rock split open at the top, a row of four short amber-yellow crystals growing out like a comb. |
| `item-3489` | 礦蜥尾巴 | 礦坑蜥蜴 | magic1 | MINE LIZARD TAIL: one curled lizard tail, yellow with broad black-brown bands, ending in a dark grey iron pickaxe head. |
| `item-3490` | 寶箱獠牙 | 擬態寶箱 | magic1 | MIMIC FANG: one big, short, thick cream-white fang still bolted into a small dark-iron hinge plate with a splinter of dark-red chest wood. |
| `item-3491` | 腐屍繃帶 | 地道腐屍 | magic2 | CORPSE BANDAGE: one untidy roll of dirty off-white linen bandage with a purple patch, two small violet mushrooms growing out of its top. |
| `item-3492` | 魔女髮絲 | 空洞魔女 | magic2 | WITCH'S HAIR: one thick curled lock of bright orange-red hair tied in the middle with a black ribbon that has a square gold buckle. |
| `item-3493` | 石牛角 | 試鍊石牛 | magic2 | STONE BULL HORN: one single massive, short, terracotta-brown stone horn curved upward, one turquoise spiral painted on its broad base, a few flat chipped planes. |
| `item-327` | 召喚石 | 喚獸師 | fix1 | SUMMONING STONE: one rough-hewn, angular standing stone of navy-blue rock with a flat base, straight chipped sides and a slanted broken top, clearly NOT an egg and with no rounded outline; ONE big golden paw print carved in the front; a red cord with one big gold bell tied round its lower part. |
| `item-3494` | 幼獸乳牙 | 迷途幼獸 | magic2 | CUB'S MILK TOOTH: one tiny, round, chubby white baby tooth with two short roots, hanging on a thin brown cord loop with one fresh green leaf. |
| `item-3495` | 走鳥尾羽 | 長腿走鳥 | magic2 | RUNNER BIRD TAIL FEATHER: one fan of three long, slim, teal-green tail feathers with dark tips, bound together at the bottom with an orange band. |
| `item-3496` | 苔背土塊 | 苔背土獸 | magic3 | MOSS-BACK CLOD: one round lump of dark-brown earth covered on top with thick bright-green moss, one small fern and one white daisy on it. |
| `item-3497` | 焰色鬃毛 | 焰鬃獸 | magic3 | FLAME-COLOURED MANE: one thick tuft of wavy mane hair running from deep red at the bottom through orange to yellow at the pointed tips, like a fire, bound with a dark-brown leather band. |
| `item-3498` | 霜鹿角 | 霜角鹿 | fix1 | FROST ANTLER: one single very THICK, chunky, branching antler with four blunt points, saturated medium ice blue with deep blue shading on its lower half and white frosty tips, a wide dark-blue rough burr at its base, two fat icicles. Bold and dark enough to read on a cream background. |
| `item-3499` | 雷紋羽毛 | 雷羽鳥 | magic3 | LIGHTNING FEATHER: one single broad, indigo-violet feather whose tip and one zigzag stripe down the middle are bright lightning-yellow. |
| `item-3500` | 白虎皮 | 草原白虎 | magic3 | WHITE TIGER PELT: one rolled-up white fur pelt with bold black-brown stripes, its end hanging down, tied with a green leaf cord. |
| `item-3501` | 精靈花冠 | 花冠精靈 | magic3 | FAIRY FLOWER CROWN: one round wreath of green leaves with three big flowers, two pink and one white, with yellow centres. |
| `item-417` | 夢魔之書 | 食夢獸 | magic4 | NIGHTMARE BOOK: one thick closed book with a deep-purple fluffy cover, a wide cream band across the middle, ONE yellow crescent moon and two small stars on the cover, lilac smoke curl as bookmark. |
| `item-3502` | 月光獨角 | 月光獨角獸 | magic4 | MOONLIGHT HORN: one single long, straight, slim spiral horn, golden cream to white, placed diagonally, a pale-lilac silky hair ribbon and a small gold star charm at its base. |
| `item-3503` | 哨鳥鳴哨 | 雲端哨鳥 | magic4 | SENTRY BIRD'S WHISTLE: one chunky golden pea whistle hanging from a sky-blue neckerchief knot, one small blue-white feather beside it. |
| `item-3504` | 城門門環 | 城門衛士 | magic4 | CITY GATE DOOR KNOCKER: one heavy round brass ring hanging from a square pale-stone plate with crenellations on its top edge and four rivets. |
| `item-3505` | 浮雲棉 | 浮雲精 | magic4 | CLOUD COTTON: one soft, round, white and pale-lavender ball of cloud fluff like cotton candy, one single blue raindrop hanging from it, a thin gold ring round its top. |
| `item-3506` | 巡城令牌 | 巡城武者 | magic4 | PATROL TOKEN: one thick, red-lacquered wooden token plate with cut corners and a gold rim, ONE gold five-pointed star in the middle, hanging from a white sash knot. |
| `item-3507` | 鐘樓銅片 | 鐘樓石像 | magic5 | BELL TOWER BRONZE PIECE: one thick curved broken fragment of a greenish bronze bell with its rolled rim, a crack and one carved band, a small ivy leaf on it. |
| `item-3508` | 見習光環 | 見習天使 | magic5 | APPRENTICE HALO: one plump shiny golden halo ring seen slightly from above, a tiny white wing on its left and right side, a small bent dent on top. |
| `item-338` | 天堂羽毛 | 持槍天使 | magic5 | HEAVEN FEATHER: one single large pure-white feather with a soft mint-green tip, a small silver winged clasp round its quill. |
| `item-3509` | 怨靈燭淚 | 聖堂怨靈 | magic5 | SPIRIT'S CANDLE TEARS: one short, thick, pale grey-green candle with long frozen wax drips shaped like tears, a small green ghost flame, a wooden prayer bead string round its foot. |
| `item-3510` | 審判木槌 | 殿堂審判者 | magic5 | JUDGE'S GAVEL: one short, heavy judge's mallet with a dark-red and black head with gold bands and a short black handle, placed diagonally. |
| `item-3511` | 六翼聖羽 | 六翼使者 | magic5 | SIX-WING HOLY FEATHER: one splendid wide feather in cream, peach and rose-pink, with one small gold sun-wheel ornament with a blue gem at its quill. |
| `item-3512` | 毛蟹絨螯 | 沙灘毛蟹 | magic6 | HAIRY CRAB CLAW: one single chunky olive-brown crab pincer, closed, covered with a thick, shaggy collar of golden-brown fur. |
| `item-3513` | 淺灘鱷皮 | 淺灘鱷 | magic6 | SHALLOWS CROCODILE HIDE: one thick square piece of teal-green crocodile leather with big rectangular scales and a row of golden-yellow back spikes along the top edge. |
| `item-3514` | 椰影果殼 | 椰影妖精 | magic6 | COCONUT SHADOW SHELL: one half of a hairy brown coconut shell, open side up, white rim, a green sprout with two leaves growing from the edge. |
| `item-3515` | 人馬箭羽 | 巡林人馬 | fix1 | CENTAUR'S ARROW FLETCHING: the back end of one thick wooden arrow, placed diagonally, with the forked nock clearly visible at the very end; along the shaft two long, straight-cut arrow vanes, one on each side, olive-green with two broad cream bands and slit, separated barbs like real bird feathers; they must NOT look like plant leaves, no leaf veins. |
| `item-3516` | 人馬蹄鐵 | 人馬戰士 | magic6 | CENTAUR'S HORSESHOE: one heavy dark-iron horseshoe with nail holes, its points up, a strip of red cloth with a jagged edge tied on the left side. |
| `item-565` | 火樹精華 | 火樹 | magic6 | FIRE TREE ESSENCE: one big drop of glowing orange-yellow sap held in a forked piece of dark-brown bark with lava-red cracks. |
| `item-3517` | 電鰻電囊 | 湖泊電鰻 | magic7 | EEL'S ELECTRIC SAC: one oval, plump, dark-blue sac with three glowing yellow round spots in a row, a wavy aqua fin along its top, a small zigzag spark-shaped yellow tail end. |
| `item-3518` | 深水凝珠 | 深水元素 | magic7 | DEEP WATER PEARL: one perfectly round, glowing pale-aqua pearl held by a ring of dark blue-black pebbles, one dark-blue wave curl round it. |
| `item-3519` | 長嘴鷹喙 | 山峰長嘴鷹 | magic7 | LONG-BILLED EAGLE'S BEAK: one single very long, slim, pointed bright-orange bird beak, slightly open, a ruff of short brick-red feathers at its root, placed diagonally. |
| `item-3520` | 島龜王甲 | 島龜王 | magic7 | ISLAND TURTLE KING'S SHELL: one single thick, domed hexagonal shell plate of slate-blue rock with a wide ornate gold rim and ONE red diamond-shaped gem, a small coral branch on top. |

## 蠻荒邊境（40 張）

| 道具 | 名稱 | 出處 | 張 | 提示詞 |
|---|---|---|---|---|
| `item-3521` | 靈狐尾毛 | 霧隱靈狐 | wild1 | SPIRIT FOX TAIL HAIR: one big, soft, curved tail tuft, white with a pale-blue smoky tip, tied at the root with a teal braided cord and one small silver bell. |
| `item-3522` | 風鈴花瓣 | 風鈴花仙 | wild1 | BELLFLOWER PETAL: one single hanging, violet bell-shaped flower with five pointed petal tips, on a short curved green stem with one leaf. |
| `item-3523` | 風刃弓弦 | 林梢風刃獵手 | fix4 | WIND-BLADE BOWSTRING: a spare bowstring wound into one neat, compact round coil, like a hank of cord: five or six turns of one THICK, chunky, tightly twisted cord in dark forest green with lighter green highlights, the turns lying close together as a fat ring; the middle of the coil is bound with a wide brown leather wrap, and the two ends of the string stick out at the lower right, each finished with a small looped eye. One small silver arrow-feather-shaped charm hangs from the wrap. NO bow, no blade, no curved metal, no sickle shape, no thin lines. |
| `item-3524` | 古城磚雕 | 古城守護像 | wild1 | OLD CASTLE BRICK CARVING: one thick square sandstone-olive brick, a bold square spiral carved in its face, one round amber stone in the centre, moss at a corner. |
| `item-3525` | 騎士枯藤 | 藤纏騎士 | wild1 | KNIGHT'S DRY VINE: one ring of thick, twisted, dry brown vine with two thorns, a rusty bronze rivet plate caught in it, one last small green leaf. |
| `item-3526` | 噬魂花蜜 | 噬魂妖花 | wild1 | SOUL-EATER NECTAR: one small round glass flask shaped like a drop, filled with thick glowing yellow-green nectar, its stopper a wine-red flower with five round petals. |
| `item-3527` | 蝶后鱗粉 | 幻夢蝶后 | wild2 | BUTTERFLY QUEEN'S SCALE POWDER: one small open gold shell-shaped powder box heaped with glowing magenta-orange powder, its lid a small pink butterfly wing with one cream spot. |
| `item-3528` | 幻境琴弦 | 幻境吟遊者 | wild2 | DREAMLAND HARP STRING: one small crescent-shaped golden harp frame with three thick silver strings, one broken and curling outward, a dark-red scarf ribbon at the end. |
| `item-3529` | 鹿王巨角 | 霧林鹿王 | wild2 | STAG KING'S GREAT ANTLER: one single huge, broad, palm-shaped brown antler with six points, green moss hanging from two of them, a gold band round its root. |
| `item-3530` | 霧織紗線 | 霧織魔女 | wild2 | MIST-WOVEN YARN: one big silver spindle wound with thick pale-aqua glowing yarn, its loose end floating like a strip of white mist. |
| `item-3531` | 妖魔獠牙 | 妖魔戰士 | wild2 | DEMON'S TUSK: one short, thick, upward-curved yellowed tusk, its root capped with a bronze cap with round studs and a strip of dark-red leather. |
| `item-3532` | 薩滿骨符 | 妖魔薩滿 | wild2 | SHAMAN'S BONE CHARM: one flat cream-white round bone disc with ONE red zigzag line painted across it, three orange wooden beads and two small bone teeth hanging below. |
| `item-3533` | 骸甲殼片 | 骸甲巨蟲 | wild3 | BONE-ARMOUR SHELL PIECE: one thick, curved, smooth ivory-white shell segment, shaped like a crescent roof tile with two overlapping ridges, mauve-pink inner side. |
| `item-3534` | 蟾王毒腺 | 毒沼蟾王 | wild3 | TOAD KING'S POISON GLAND: one round, bulging, bright lime-green sac with a purple, warty skin base, one tiny gold crown-shaped clasp at the top. |
| `item-3535` | 瘴氣結晶 | 瘴氣怨靈 | wild3 | MIASMA CRYSTAL: one cluster of three murky yellow-green crystals growing from a dark purple root, a curl of green vapour round the largest one. |
| `item-3536` | 熔岩核心 | 熔岩巨像 | wild3 | LAVA CORE: one round ball of glowing yellow-orange lava, caged in four thick curved plates of dark-brown basalt. |
| `item-3537` | 深淵爪尖 | 深淵魔爪 | wild3 | ABYSS CLAW TIP: one single long, sickle-shaped, sharp cream claw with a darkening purple root, wrapped in shaggy black-violet fur with one reddish stripe. |
| `item-3538` | 騎士長殘盔 | 亡靈騎士長 | wild3 | KNIGHT COMMANDER'S BROKEN HELM: one cracked black iron helmet with gold edges, one big cream horn on the left and a broken stump on the right, a short dark-red plume, empty and dark inside. |
| `item-3539` | 獻祭骨刀 | 獻祭大祭司 | wild4 | SACRIFICIAL BONE KNIFE: one short curved dagger carved from ivory bone with a jagged edge, a black and dark-red wrapped grip and a round orange gem in the pommel, placed diagonally, clean. |
| `item-3540` | 伯爵紅酒杯 | 無淵伯爵 | wild4 | COUNT'S WINE GOBLET: one elegant gold goblet with a wide bowl filled with dark ruby-red wine, a cream lace collar and a red gem on the stem. |
| `item-3541` | 霜狼毛皮 | 苔原霜狼 | wild4 | FROST WOLF PELT: one folded, thick fur pelt, white with a wide slate-blue back stripe, two small light-blue ice crystals stuck in the fur. |
| `item-3542` | 蠻族骨飾 | 霜原蠻族戰士 | wild4 | BARBARIAN'S BONE ORNAMENT: one big round braided ring of rust-orange hair and brown leather, with three ivory bone spikes pointing down and one blue painted bead. |
| `item-3543` | 凍土魂晶 | 凍土怨靈 | wild4 | FROZEN SOUL CRYSTAL: one teardrop-shaped, pale periwinkle crystal with a soft white spirit wisp curled inside, wrapped at the foot by a torn piece of dark indigo veil. |
| `item-3544` | 冰甲熊掌 | 冰甲巨熊 | wild4 | ICE-ARMOURED BEAR PAW: one big round white bear-paw glove shape with four black claws, a thick light-blue ice plate covering its back; a fur trophy, clean, no wound. |
| `item-3545` | 冰晶關節 | 冰晶魔像 | wild5 | ICE CRYSTAL JOINT: one mechanical ball joint: a faceted bright-aqua crystal ball held between two polished silver rings with short aqua crystal stubs at both sides. |
| `item-3546` | 獅鷲雪羽 | 暴雪獅鷲 | wild5 | GRYPHON SNOW FEATHER: one single wide, white feather with two slate-blue bands, snow crystals on its edge, a small silver collar piece with a blue gem at the quill. |
| `item-329` | 巨人毛髮 | 霜巨人 | wild5 | GIANT'S HAIR: one huge, thick, white braided beard plait, ice-blue at the tip, tied at top and bottom with rough tan rope. |
| `item-376` | 巫女髮簪 | 霜衣巫女 | wild5 | SHRINE MAIDEN'S HAIRPIN: one long silver hairpin with a big ice-blue six-pointed snowflake flower head and two short chains with small silver bells, placed diagonally. |
| `item-3547` | 飛龍冰鱗 | 冰峰飛龍 | wild5 | ICE DRAGON SCALE: one single big, shield-shaped cobalt-blue scale with a raised ridge, light-blue ice crystals growing along its top edge. |
| `item-1277` | 天雷導引 | 冰峰雷獸 | fix2 | SKY-THUNDER CONDUCTOR: one lightning rod: a short upright polished gold staff whose top forks into two curved prongs that hold a deep-violet round gem; ONE big bold yellow lightning bolt strikes diagonally across the gem; a tuft of indigo mane hair tied at the foot of the staff. No spiral, no ribbed horn. |
| `item-554` | 星隕石 | 隕星魔像 | wild6 | METEORITE: one round, dark charcoal-violet meteor rock with three round craters and ONE golden four-pointed star mark, an orange flame tail sweeping to the upper right. |
| `item-3548` | 觀星羅盤 | 觀星賢者 | wild6 | STARGAZER'S COMPASS: one round navy-blue and gold astrolabe with two crossed gold rings round a small blue globe and ONE gold crescent pointer. |
| `item-3549` | 亞龍火囊 | 隕火亞龍 | wild6 | DRAKE'S FIRE SAC: one plump wine-purple leathery sac, glowing orange through its belly, two short orange spikes on top, a small flame coming from its neck. |
| `item-3550` | 河妖銀鱗 | 銀鱗河妖 | wild6 | RIVER IMP'S SILVER SCALES: three overlapping round, shiny silver-grey fish scales arranged as a fan, a coral-pink webbed fin behind them. |
| `item-3551` | 蟹將鉗甲 | 銀砂蟹將 | wild6 | CRAB GENERAL'S PINCER ARMOUR: one big silver-grey steel-like crab pincer, wide open, dark blue tips, a broad gold cuff with a red crescent emblem at its root. |
| `item-3552` | 水母后觸鬚 | 蘆澤水母后 | fix2 | JELLYFISH QUEEN'S TENTACLES: a bunch of four long, slim, wavy coral-pink tentacles hanging down side by side, each with a yellow-green curled tip, all growing from one small domed, frilly, pale-pink jellyfish cap with yellow-green spots and a tiny gold crown on top. |
| `item-3553` | 巨鯰長鬚 | 吞河巨鯰 | fix1 | GIANT CATFISH WHISKER: one single very long, soft, rubbery whisker like a whip, thick at the root and thin at the end, lying in two loose overlapping loops with a wavy, drooping tip; the root is a round pad of moss-green fish skin with pale spots; one small gold ring near the tip. Golden tan. Clearly limp and flexible, NOT horns, not symmetrical. |
| `item-3554` | 星輝水滴 | 星輝水靈 | wild7 | STARLIGHT WATER DROP: one big drop, violet at the bottom and aqua at the top, ONE golden four-pointed star inside, a thin gold ring round its middle like a planet. |
| `item-3555` | 獸王星晶 | 星晶獸王 | wild7 | BEAST KING'S STAR CRYSTAL: one large, faceted, golden five-pointed star crystal set in a dark-teal and gold collar piece, a purple gem in its centre. |
| `item-3556` | 河神玉璧 | 墜星河神 | wild7 | RIVER GOD'S JADE DISC: one flat round jade disc with a round hole in the middle, pale blue-green jade with a carved wave pattern, a gold star and a royal-blue tassel hanging below. |

## 末日王城（50 張）

| 道具 | 名稱 | 出處 | 張 | 提示詞 |
|---|---|---|---|---|
| `item-3557` | 巨蠍尾針 | 沙海巨蠍 | doom1 | GIANT SCORPION STINGER: one scorpion tail end: two round brown segments with cream bands and a big curved, purple-tipped stinger. |
| `item-3558` | 蜃樓幻沙 | 蜃樓幻靈 | doom1 | MIRAGE SAND: one small round aqua-glass bowl-shaped vial with pastel sand in waves of peach and mint green, the sand rising out of it in one curling wisp, a tiny gold dome-shaped cap. |
| `item-3559` | 鷲王翎羽 | 沙暴鷲王 | doom1 | VULTURE KING'S PLUME: one single long dark-brown feather with a wide golden edge, a round gold collar piece with a red gem at its quill. |
| `item-3560` | 流沙沙漏 | 流沙巨像 | doom1 | QUICKSAND HOURGLASS: one chunky hourglass with a frame of two thick blocks of carved yellow sandstone, golden sand in the glass and sand spilling from a crack at the bottom. |
| `item-3561` | 乾屍裹布 | 乾屍祭司 | doom1 | MUMMY WRAPPING: one neat cylinder roll of cream linen strips with a long end, a small turquoise and gold scarab-like clasp holding it. |
| `item-3562` | 沙盜頭巾 | 沙盜頭目 | doom1 | BANDIT'S TURBAN: one wound black turban with a wide gold band, a red jewel in front and one short black feather. |
| `item-3563` | 聖甲蟲殼 | 聖甲蟲將 | doom2 | SCARAB SHELL: one pair of closed, glossy royal-blue beetle wing cases with a gold middle line and gold edge, ONE red sun disc between two small gold horns on top. |
| `item-316` | 火砂 | 熔砂炎獅 | doom2 | FIRE SAND: one small heap of glowing orange-red sand grains in an open fan-shaped piece of dark-brown leather, little flames on top of the heap. |
| `item-375` | 阿拉丁壺 | 蜃樓燈神 | doom2 | ALADDIN'S LAMP: one classic golden oil lamp with a long spout, a round lid and a curved handle, one curl of purple smoke coming out of the spout. |
| `item-3564` | 獅身獸石板 | 黃沙獅身獸 | doom2 | SPHINX TABLET: one thick upright slab of golden sandstone with a rounded top, ONE big winged red sun disc in relief, blue and gold stripes along its lower edge. |
| `item-3565` | 灰雨念珠 | 灰雨祭司 | doom2 | GREY RAIN ROSARY: one ring of big ash-grey round beads with one gold bead, a large sky-blue raindrop-shaped pendant hanging below. |
| `item-3566` | 機兵齒輪 | 暴走機兵 | doom2 | MACHINE SOLDIER'S GEAR: one thick cream-white cogwheel with eight broad teeth, gold rim, a glowing red-orange round lens in its hub. |
| `item-3567` | 石像鬼尖角 | 祭壇石像鬼 | doom3 | GARGOYLE HORN: one single short, conical, pale-grey stone horn, straight and pointed, with three gold rings round it and a broken stone base. |
| `item-3568` | 獵影斗篷扣 | 古道獵影者 | doom3 | SHADOW HUNTER'S CLOAK CLASP: one gold cloak clasp shaped as three curved claws holding a bright-blue round gem, a folded piece of black-blue cloth hanging from it. |
| `item-3569` | 神像怒目 | 忿怒神像 | doom3 | ANGRY STATUE'S EYE: one almond-shaped eye made of cream stone and gold, glowing bright-blue round iris, one heavy angry gold brow plate above it with three short flame-like points. |
| `item-3570` | 黑衛鎧片 | 遺跡黑衛 | doom3 | BLACK GUARD'S ARMOUR PIECE: one broken, pointed black breastplate piece with thick gold edges and ONE gold eight-rayed sun emblem with a blue centre. |
| `item-3571` | 泥魔黏土 | 地底泥魔 | fix2 | MUD DEMON'S CLAY: one chunky, angular, brick-like block of warm reddish terracotta clay with flat cut faces, a few wide dry cracks and one corner broken off; a thick gold bracelet is stuck round it like a band and one big round bright-blue gem in a gold rim sits in its front. NOT a pile, no swirl, no dripping. |
| `item-3572` | 火蜥熔核 | 熔核火蜥 | doom3 | MOLTEN SALAMANDER CORE: one domed, glowing orange-yellow core seated in a flower-like ring of cream stone plates, black base. |
| `item-3573` | 魔導迴路 | 古代魔導球 | doom4 | MAGIC CIRCUIT: one small cream-white round tablet with bold gold lines branching like a circuit from a bright-blue crystal in the centre, a blue crystal spike pointing down. |
| `item-3574` | 機神動力爐 | 古代機神 | doom4 | MACHINE GOD'S POWER FURNACE: one barrel-shaped gold and white engine heart with a big round glowing blue window, a half cogwheel crown on top and two short pipes at the sides. |
| `item-3575` | 食屍鬼指甲 | 戰場食屍鬼 | fix5 | 見上面 `fix5` 全文 |
| `item-3576` | 亡國槍尖 | 亡國槍兵 | doom4 | FALLEN KINGDOM'S SPEARHEAD: one broad, leaf-shaped dark-iron spearhead on a short broken wooden shaft, a small torn brick-red pennant tied below it, placed upright. |
| `item-1512` | 黑羽毛 | 墮落戰天使 | doom4 | BLACK FEATHER: one single large pitch-black feather with cream-white tips at the barbs, a faint green ghost light at its quill. |
| `item-3577` | 鬼火車輪 | 鬼火戰車 | doom4 | GHOST FIRE WHEEL: one wooden chariot wheel with six thick brown spokes and an iron tyre, green ghost flames burning round its upper half. |
| `item-3578` | 亡國箭袋 | 亡國遊俠 | doom5 | FALLEN KINGDOM'S QUIVER: one dark-brown leather quiver with a cream diamond emblem and a shoulder strap, three arrows with white feathers sticking out. |
| `item-3579` | 巨獸鎖鏈 | 攻城巨獸 | doom5 | SIEGE BEAST'S CHAIN: three huge, thick, dark-iron chain links, the last one broken open, a brown leather buckle strap through the first. |
| `item-3580` | 殘破軍旗 | 殘旗軍魂 | doom5 | TORN WAR BANNER: one tattered brick-red banner with a tan border and ONE cream diamond, hanging from a short broken wooden pole placed diagonally. |
| `item-3581` | 無首馬鞍 | 無首騎士 | doom5 | HEADLESS KNIGHT'S SADDLE: one worn dark-brown horse saddle with bronze edges, seen from the side, a red blanket under it, one iron stirrup. |
| `item-3582` | 軍師羽扇 | 血旗軍師 | doom5 | STRATEGIST'S FEATHER FAN: one wide fan of seven white-grey feathers with dark-red tips, a short black handle with a red tassel and a cream diamond at the joint. |
| `item-1256` | 龍之淚 | 千古戰龍 | doom5 | DRAGON'S TEAR: one large, clear, pear-shaped ruby-red drop gem with a bright core, held from below by two small dark-bronze dragon claws. |
| `item-333` | 硬殼 | 礁岩巨龜 | fix3 | HARD SHELL: one thick turtle shell lying flat and seen straight from ABOVE, a broad round oval: a few big hexagonal plates in grey-green and moss green, a wide pale stone-grey rim made of chunky scallops, two cream-white barnacles on it. No coral, no dark blue, no gold, not a side view. |
| `item-392` | 魚鱗 | 人魚槍衛 | doom6 | FISH SCALE: one single big, fan-shaped teal-green fish scale with curved ridges and a pale shiny edge. |
| `item-3583` | 歌姬貝殼 | 賽蓮歌姬 | doom6 | SIREN'S SEASHELL: one spiral conch shell in pearly white and pale teal, pink opening, two small gold harp strings stretched across the opening. |
| `item-3584` | 水手吊牌 | 溺亡水手 | doom6 | SAILOR'S TAG: one oval brass-green metal tag with ONE engraved four-pointed star, hanging from a loop of thick tan rope with a white-and-navy striped cloth knot. |
| `item-3585` | 沉錨鐵環 | 沉錨潛者 | doom6 | SUNKEN ANCHOR RING: the top of one dark iron anchor: a big thick round ring through the anchor eye and the short crossbar, broken off below, green patina and one barnacle. |
| `item-3586` | 鮟鱇燈球 | 深海鮟鱇 | doom6 | ANGLERFISH LAMP: one glowing pale-aqua round bulb inside a small dark-teal lantern cage, hanging from a curved, thick, dark-teal stalk. |
| `item-3587` | 珊瑚枝 | 珊瑚巨像 | doom7 | CORAL BRANCH: one thick, chunky, salmon-pink coral branch with five round-ended arms, a band of green-grey metal round its foot. |
| `item-3588` | 砲手引信 | 幽船砲手 | fix2 | CANNONEER'S FUSE: one thick tan fuse rope coiled into a big flat round coil like a ship's rope, seen from slightly above; its loose end rises up at the right and burns with a bright orange flame and a glowing red tip; a strip of sea-green cloth ties the coil. NO cannonball, no bomb, no dark ball. |
| `item-3589` | 幽靈海圖 | 幽靈航海士 | doom7 | GHOST SEA CHART: one half-rolled old parchment map with pale-aqua sea, ONE dotted line and a cross mark, a small dark-teal compass star in the corner, its lower edge fading into pale mist. |
| `item-3590` | 海賊王眼罩 | 幽靈海賊王 | doom7 | PIRATE KING'S EYEPATCH: one black-teal leather eyepatch with ONE silver four-pointed star, gold stitched edge, two straps ending in a small skull-free gold coin. |
| `item-3591` | 瘟疫藥瓶 | 瘟疫屍鬼 | doom7 | PLAGUE MEDICINE BOTTLE: one fat, crooked dark-purple glass bottle with green bubbling liquid, a dirty cloth stopper, green fume curl, a plain cream label with a green drop on it. |
| `item-3592` | 巫妖命匣 | 血魂巫妖 | doom7 | LICH'S PHYLACTERY: one small, upright, black coffin-shaped box with silver corners and ONE red crescent moon, its lid slightly open with red soul fire glowing inside. |
| `item-3593` | 血月狼爪 | 血月魔狼 | doom8 | BLOOD-MOON WOLF CLAW: one curved black claw with a glossy dark-red edge on a tuft of crimson fur, a broad silver ring cuff round the tuft. |
| `item-3594` | 血鎧甲片 | 血鎧武士 | doom8 | BLOOD ARMOUR PLATE: one layered crimson samurai-like shoulder plate with three horizontal plates, silver-grey edges, ONE bright-red crescent emblem. |
| `item-3595` | 血怒頭帶 | 血怒狂戰士 | doom8 | BERSERKER'S HEADBAND: one dark-red cloth headband tied in a knot, long ends flying like flames to the right, a round black buckle with a red crescent in the middle. |
| `item-3596` | 牛魔鼻環 | 牛頭魔將 | doom8 | DEMON BULL'S NOSE RING: one very thick, open silver-grey iron ring with two round ball ends, heavy and worn, a short broken chain link on it. |
| `item-3597` | 主教黑經 | 魔域主教 | doom9 | BISHOP'S BLACK SCRIPTURE: one thick closed black book with silver corners, ONE red crescent on the cover, a dark-red ribbon and a small silver censer chain as its lock. |
| `item-3598` | 煉獄火種 | 煉獄術士 | doom9 | PURGATORY EMBER SEED: one seed-shaped, dark charcoal husk split open in the middle, bright orange-red fire inside, one thin silver ring floating around it and touching the husk. |
| `item-3599` | 炎魔焦角 | 煉獄炎魔 | doom9 | FLAME DEMON'S CHARRED HORN: one single curved, burnt-black, cracked horn whose tip burns with a red-orange flame, a broken iron shackle round its root. |
| `item-3600` | 魔君血印 | 上古魔君 | doom9 | DEMON LORD'S BLOOD SEAL: one round dark-crimson wax seal with a dripping edge, in it ONE black pair of curved horns over a small bright-red gem, two tiny black bat wings at its sides; clearly the most precious. |

## 禁區（34 張）

| 道具 | 名稱 | 出處 | 張 | 提示詞 |
|---|---|---|---|---|
| `item-3601` | 無臉頭燈 | 無臉礦工 | restricted1 | FACELESS MINER'S HEADLAMP: one round pewter-grey miner's lamp with a glowing pale-green lens, fixed on a worn brown leather head strap with a buckle. |
| `item-3602` | 礦車斷軸 | 礦車殘骸 | restricted1 | MINE CART'S BROKEN AXLE: one thick pewter-grey iron axle broken off jagged at the right end, one spoked cart wheel still on its left end, placed diagonally. |
| `item-3603` | 漏光燈罩 | 漏光提燈 | restricted1 | LEAKING LAMPSHADE: one hexagonal pewter-grey lantern shade with sea-green glass panes, one pane broken, thick glowing orange light dripping out of the hole like honey. |
| `item-3604` | 培養液殘瓶 | 溢出的培養液 | restricted1 | BROKEN CULTURE BOTTLE: the lower half of one thick sea-green glass jar with a jagged broken rim, glowing lime-green liquid inside and one drip over the edge, pewter-grey base ring with rivets. |
| `item-3605` | 標本針 | 多足標本 | restricted1 | SPECIMEN PIN: one huge pewter-grey pin with a round mauve glass head, stuck diagonally through a small white enamel tag with a plain green ring. |
| `item-3606` | 斷裂拘束帶 | 掙脫的拘束體 | restricted1 | TORN RESTRAINT STRAP: one thick dark-brown leather strap with a big pewter-grey square buckle, torn off at the other end, a scrap of off-white linen with two black stitches stuck to it. |
| `item-3607` | 七號手環 | 實驗體七號 | restricted2 | NUMBER SEVEN'S WRISTBAND: one wide round pewter-grey metal wrist cuff with big rivets and ONE large dark numeral 7 on its front (the only number allowed on this sheet), a little lime-green glowing tube along its top. |
| `item-3608` | 助手縫線 | 縫線助手 | restricted2 | ASSISTANT'S THREAD: one wooden spool thickly wound with glowing lime-green thread, one big silver needle stuck diagonally through it. |
| `item-3609` | 縫合皮塊 | 縫合獸 | restricted2 | SEWN HIDE PATCH: one square piece made of three different furs, brown, cream and orange with black stripes, sewn together with thick black cross stitches. |
| `item-3610` | 哨兵巡邏表 | 巡邏哨兵 | restricted2 | SENTRY'S PATROL BOARD: one small indigo-blue iron clipboard with a brass clip, a cream sheet with four plain rows of brass check marks, a short brick-red ribbon. |
| `item-3611` | 探照鏡片 | 探照眼 | restricted2 | SEARCHLIGHT LENS: one thick round glowing orange glass lens in an indigo-blue and brass ring, two small brass fins at the sides, one narrow dark slit in the glass. |
| `item-3612` | 弩臺絞盤 | 城牆弩臺 | restricted2 | BALLISTA WINCH: one brass and indigo-blue winch drum wound with thick tan rope, a crank handle with a wooden grip at the right side. |
| `item-3613` | 處刑鋸齒 | 處刑機 | restricted3 | EXECUTION SAW TOOTH: one single big, curved steel blade segment with three large triangular saw teeth, its edge glowing sunset orange, an indigo-blue riveted mount at its root. |
| `item-3614` | 清掃鐵鉤 | 鎖鏈清掃者 | restricted3 | SWEEPER'S IRON HOOK: one heavy dark-iron hook hanging from three chain links, a small round iron ball at the hook's back, a brass and indigo collar. |
| `item-3615` | 塔心齒輪 | 齒輪塔心 | restricted3 | TOWER HEART GEAR: one indigo-blue cogwheel with eight broad teeth and brass rim, a smaller brass cogwheel meshed in front at the lower right, a glowing orange centre. |
| `item-3616` | 爐底餘燼 | 焚化爐 | restricted3 | FURNACE EMBERS: one small indigo-blue iron ash shovel piled with black coals and bright orange embers, one short flame, short handle to the lower left. |
| `item-3617` | 反射甲板 | 反射裝甲 | restricted3 | REFLECTING ARMOUR PLATE: one round, polished pale-blue mirror plate with a white reflection stripe, thick brass rim with rivets, one broken indigo-blue armour corner attached. |
| `item-3618` | 司令密令 | 司令迴路 | restricted3 | COMMANDER'S SECRET ORDER: one rolled cream document tied with a brick-red ribbon, sealed with a big round brass half-sun seal with exactly five short rays. |
| `item-3619` | 衛兵鞋釘 | 停步的衛兵 | fix3 | GUARD'S SHOE NAILS: three short, thick, dark iron nails with SQUARE, flat-topped, faceted pyramid heads like forged hobnails, hard edges, steel-grey with a small pale violet highlight, fanned out and bound together with a strip of dark slate-blue cloth. Nothing round, no domed caps. |
| `item-3620` | 先到的車票 | 先到者 | restricted4 | THE EARLY TICKET: one old ivory ticket with two round notches at the sides, one punched hole and ONE plain clock-face mark with two hands, its right edge dissolving into two violet after-images attached to it. |
| `item-3621` | 無聲鐘舌 | 敲鐘人 | restricted4 | SILENT BELL CLAPPER: one heavy silver bell clapper: a thick rod with a big round ball at the lower end and a ring on top, the ball wrapped tightly in dark slate-blue cloth. |
| `item-3622` | 沉澱泥晶 | 沉澱物 | restricted4 | SEDIMENT CRYSTAL: one layered lump of dark slate-blue mud with a smooth ivory crystal dome growing out of it, a thin violet light line between the layers, two round dark bubbles on top. |
| `item-3623` | 封口布條 | 無聲者 | restricted4 | SEALED-LIPS CLOTH: one folded strip of dark slate-blue cloth held together by ONE large silver safety-pin-like clasp, a tiny silver bell hanging from it. |
| `item-3624` | 昨日相片 | 昨日的殘影 | restricted4 | YESTERDAY'S PHOTOGRAPH: one old ivory-framed small picture showing only the soft violet silhouette of a long-haired person from behind, one corner folded, a slightly shifted violet shadow copy behind it. |
| `item-3625` | 懸空雨滴 | 未落的雨 | restricted5 | HANGING RAINDROP: one big slate-blue and violet raindrop, perfectly still, held inside a thin silver ring, a small dark cloud tuft on top. |
| `item-3626` | 蝕孔錶盤 | 蝕時蟲 | restricted5 | MOTH-EATEN DIAL: one round ivory clock dial with only four plain hour marks, two dark hands, and three round bite holes at its edge, a slate-blue moth wing piece at the left side. |
| `item-3627` | 行者鐘擺 | 鐘擺行者 | restricted5 | WALKER'S PENDULUM: one large pale-violet round pendulum bob in a silver ring on a short, thick silver chain, a slate-blue ribbon at the top, hanging slightly to the left. |
| `item-3628` | 黑曜碑文 | 黑曜碑 | restricted5 | OBSIDIAN INSCRIPTION: one thick, broken slab of matte black obsidian with ONE thin gold crescent and three plain gold lines carved in it, a strip of ash-white linen round its foot. |
| `item-3629` | 無名神指節 | 無名神的手 | fix3 | NAMELESS GOD'S FINGER JOINT: one single finger broken off a black stone statue, bent like a hook at the knuckle in the middle, so that two finger segments and the wrinkled knuckle are clear; a golden fingernail at the tip, thin gold cracks, a flat broken stone base; a short ash-white linen ribbon round its lower part. Carved stone relic, no flesh. |
| `item-3630` | 低語面紗 | 低語 | restricted5 | WHISPER VEIL: one floating, folded matte-black veil hanging from a thin old-gold half ring, an ash-white lower edge, one thin gold smoke line. |
| `item-3631` | 殘響音叉 | 祈禱的殘響 | restricted6 | ECHO TUNING FORK: one big, chunky old-gold tuning fork with two thick prongs, its stem wrapped in ash-white linen, one prong tip chipped. |
| `item-3632` | 祭壇供碗 | 飢餓的祭壇 | restricted6 | ALTAR OFFERING BOWL: one wide matte-black stone bowl with an old-gold rim and a gold crescent on its front, dark inside with glowing amber embers, one short dripping ash-white candle stuck to its rim. |
| `item-3633` | 千眼瞳石 | 千眼 | restricted6 | THOUSAND-EYE PUPIL STONE: one smooth, round, matte-black stone with ONE large amber eye and two smaller amber eyes around it, a thin gold half ring behind it. |
| `item-3634` | 使徒黑蠟印 | 黑曜使徒 | fix3 | APOSTLE'S BLACK WAX SEAL: one round matte-black wax seal with an uneven melted edge and ONE gold emblem: a solar eclipse, a plain thick gold ring with eight short equal rays all the way round it and an empty black centre; no crescent, no half sun, nothing that could look like a smile or face. Pressed on two hanging ash-white linen ribbons with gold borders. |

## 星髓（21 張）

| 道具 | 名稱 | 出處 | 張 | 提示詞 |
|---|---|---|---|---|
| `item-3635` | 平原星髓 | 中央平原 | star1 | Crystal fresh grass-green; in the window: one big pale-green leaf with a simple vein. |
| `item-3636` | 沼澤星髓 | 黑暗沼澤 | star1 | Crystal murky dark purple and olive; in the window: thick purple slime bubbles, three big round ones. |
| `item-3637` | 王道星髓 | 王者之路 | star1 | Crystal royal blue; in the window: one bold golden crown shape. |
| `item-3638` | 水晶星髓 | 水晶之間 | star1 | Crystal icy pink and lilac; in the window: one fan of long straight pink crystal spikes. |
| `item-3639` | 試鍊星髓 | 試鍊洞窟 | star1 | Crystal warm copper brown; in the window: one golden miner's lantern flame between two rock layers. |
| `item-3640` | 幻獸星髓 | 幻獸森林 | star1 | Crystal deep teal; in the window: one pale-yellow paw print. |
| `item-3641` | 天空星髓 | 天空之城 | star2 | Crystal white and light sky blue; in the window: one pair of small white wings over a round cloud. |
| `item-3642` | 最果星髓 | 最果之島 | star2 | Crystal coral orange above, bright turquoise below; in the window: one curling white ocean wave. |
| `item-3643` | 迷霧星髓 | 迷霧森林 | star2 | Crystal pale lavender and mint; in the window: one large white spiral of mist. |
| `item-3644` | 無淵星髓 | 無淵洞窟 | star2 | Crystal near-black violet; in the window: jagged acid-green glowing cracks in a star burst. |
| `item-3645` | 冷峰星髓 | 冷峰寒地 | star2 | Crystal light ice blue; in the window: one big white six-armed snowflake, simple and bold. |
| `item-3646` | 星落星髓 | 星落河谷 | star2 | Crystal deep indigo; in the window: one golden comet with a curved tail. |
| `item-3647` | 荒漠星髓 | 灼熱荒漠 | star3 | Crystal golden sand yellow; in the window: three bold wavy ochre dunes under a turquoise sun disc. |
| `item-3648` | 遺跡星髓 | 古代遺跡 | star3 | Crystal weathered grey-green stone; in the window: one square spiral (meander) carved line in gold. |
| `item-3649` | 戰場星髓 | 久遠戰場 | star3 | Crystal rusty burnt orange; in the window: two crossed broken sword blades in dark steel. |
| `item-3650` | 古船星髓 | 失落古船 | star3 | Crystal dark navy; in the window: one pale brass ship anchor. |
| `item-3651` | 血域星髓 | 血之魔域 | star3 | Crystal deep crimson; in the window: one black thorn vine curled round a red drop. |
| `item-3652` | 洞窟星髓 | 廢棄洞窟 | star3 | Crystal sickly yellow-green; in the window: one round bubbling lime-green drop with black cross stitches beside it. |
| `item-3653` | 碉堡星髓 | 日沒碉堡 | starfix | Crystal dusky indigo and sunset orange; in the window: one brass half sun with five short broad rays. |
| `item-3654` | 靜止星髓 | 靜止之城 | starfix | Crystal ivory and slate blue; in the window: two bold dark clock hands that form an L, four plain hour marks. |
| `item-3655` | 黑曜星髓 | 黑曜神廟 | starfix | Crystal matte black; in the window: one vertical amber-gold eye with gold cracks. |

## 被換下的版本（備用）

| 道具 | 名稱 | 張 | 提示詞 |
|---|---|---|---|
| `item-3475` | 幻影肩章 | central6 | PHANTOM EPAULETTE: one rounded, layered shoulder plate of pale lavender steel with one leaf emblem, a fringe of periwinkle-blue cloth that fades into mist below. |
| `item-3481` | 晶甲護片 | central7 | CRYSTAL KNIGHT'S PLATE: one curved armour plate of dark grey steel with a thick rim and rivets, in which one large faceted amethyst-purple crystal is set. |
| `item-327` | 召喚石 | magic2 | SUMMONING STONE: one smooth, upright, oval navy-blue stone with ONE big golden paw print on it, a cord with two small gold bells and a cream bone bead tied round its middle. |
| `item-3515` | 人馬箭羽 | magic6 | CENTAUR'S ARROW FLETCHING: the back end of one thick wooden arrow with three broad leaf-green feathers and a brown leather binding, placed diagonally. |
| `item-3498` | 霜鹿角 | magic3 | FROST ANTLER: one single slim, branching, pale ice-blue antler with four points, tiny icicles hanging from two branches. |
| `item-3553` | 巨鯰長鬚 | wild7 | GIANT CATFISH WHISKER: two long, thick, tan whiskers curling outward in a big S shape, joined at a small piece of dark moss-green skin, a small gold ring on one of them. |
| `item-1277` | 天雷導引 | wild5 | SKY-THUNDER CONDUCTOR: one golden ram-horn spiral coiled round a deep-violet round gem, ONE bold yellow lightning bolt sticking out from the gem at the upper right. |
| `item-3552` | 水母后觸鬚 | wild6 | JELLYFISH QUEEN'S TENTACLE: one single thick, wavy, coral-pink tentacle with a yellow-green curled tip, a frilly pale-pink skirt ruffle and a small gold crown ring at its top. |
| `item-3523` | 風刃弓弦 | wild1 | WIND-BLADE BOWSTRING: one neat coil of thin silver-white bowstring, its two ends fixed to a small curved silver blade-shaped bow tip, one green leaf tied to it. |
| `item-3523` | 風刃弓弦 | fix2 | WIND-BLADE BOWSTRING: the upper limb of a bow, broken off: one thick, curved, dark steel-grey blade-shaped bow limb with a dark brown leather grip at its lower end, and ONE thick cream-white bowstring hooked over its tip, hanging down and curling into a loop at the end; one bright green leaf tied to the string. High contrast, no thin lines. |
| `item-3588` | 砲手引信 | doom7 | CANNONEER'S FUSE: one coil of thick tan fuse cord, its end burning with an orange spark-shaped flame, a small round dark cannonball sitting in the coil. |
| `item-3571` | 泥魔黏土 | doom3 | MUD DEMON'S CLAY: one dripping lump of thick chocolate-brown wet clay, a broken piece of a gold bracelet and a small blue gem stuck in it. |
| `item-3575` | 食屍鬼指甲 | doom4 | GHOUL'S FINGERNAIL: one single broad, thick, chipped grey-purple nail, shaped like a blunt spade, tied to a scrap of brick-red cloth with a cream diamond shape. |
| `item-3575` | 食屍鬼指甲 | fix2 | GHOUL'S FINGERNAIL: one single, big, broad, torn-off FINGERNAIL seen from the front: a smooth curved nail plate with a rounded pale half-moon (lunula) at its base, fine lengthwise ridges, dirty purple-grey shading to dark at the tip, and a jagged, chipped, overgrown free edge at the top. No cloth, no handle, not a stone, not a claw, no blood. |
| `item-3575` | 食屍鬼指甲 | fix4 | GHOUL'S FINGERNAIL: image 4 is the earlier version of this icon. Keep its curved claw-like nail: same shape, same angle, same dark purple-grey colour, blunt chipped tip. Remove the red cloth and the binding completely, and finish the root that the cloth was hiding: a wide, rounded nail root with a pale half-moon and a thin ragged edge of dry grey-green skin. Smooth, slightly shiny, hard horn surface with soft shading and one clear highlight; no grain, no lengthwise stripes, nothing like wood, bark or stone. No handle, no cloth, no blood. |
| `item-333` | 硬殼 | doom6 | HARD SHELL: one thick, domed, dark slate-blue turtle shell with five big plates, a sea-green rim and a tiny pink coral at one side. |
| `item-3634` | 使徒黑蠟印 | restricted6 | APOSTLE'S BLACK WAX SEAL: one round matte-black wax seal with a dripping edge and ONE gold sun-and-crescent emblem, pressed on a folded strip of ash-white linen with gold borders. |
| `item-3619` | 衛兵鞋釘 | restricted4 | GUARD'S SHOE NAILS: three thick silver hobnails with wide round heads, crossed and bound together with a strip of dark slate-blue cloth, pale violet light on the heads. |
| `item-3629` | 無名神指節 | restricted5 | NAMELESS GOD'S KNUCKLE: one single finger joint carved of matte black stone with a gold cap at the tip and gold cracks, an ash-white linen ribbon round it; a stone relic, not flesh. |
| `item-3653` | 碉堡星髓 | star4 | Crystal dusky indigo and sunset orange; in the window: one brass half sun with five short broad rays. |
| `item-3654` | 靜止星髓 | star4 | Crystal ivory and slate blue; in the window: two bold dark clock hands that form an L, four plain hour marks. |
| `item-3655` | 黑曜星髓 | star4 | Crystal matte black; in the window: one vertical amber-gold eye with gold cracks. |
