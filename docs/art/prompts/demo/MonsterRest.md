# 黑暗沼澤、王者之路、水晶之間 32 隻新怪物：立繪與戰鬥圖（Codex，2026-12-22）

使用者原話：「其他地點的怪物圖可以接著產」。畫風、規格、流程跟中央平原定案的 11 隻一樣，見 [MonsterCentral.md](MonsterCentral.md)。

- 成品：舊畫布「EBO 畫面 Redesign」的「怪物」頁，一個地點一塊板子（`AssetsJMonster2`～`4`；產生器 `.design-work/work/assetlib/monster/build.py <swamp|road|crystal>`）。
- 狀態：黑暗沼澤、王者之路 22 隻與水晶之間 10 隻：2026-12-22 全部產完、Claude 逐格自檢過，放在素材庫畫布「怪物」頁，等使用者看。都還沒匯入 R2，也沒動內容清單。
- 造型是 Claude 照名字、屬性、定位想的。

## 做法

1. 每隻的造型、簡述、規則、5 格動作寫在 `.design-work/work/monsters-rest/specs.py`，`make.py` 套進範本產生提示詞（`prompts/`）。
2. `run.sh` 先產立繪、再照立繪產 5 格戰鬥圖，每張 70～110 秒，兩三條線並行；額度用完會停。參考圖跟中央平原相同。
3. `post.py` 後製（沿用中央平原的），`zoom.py` 放大逐格檢查：腳數、五官每格都在、手有沒有拉長、左右不對稱的部件有沒有換邊、倒下的臉有沒有跟著上下顛倒。
4. 有錯的用 `fix.sh`：附原圖，寫明「其他完全不變，只改這一處」，提示詞在 `prompts/fix/`。
5. 施法格：人型的可以舉手；動物與非人型的用自己的特徵，不伸手（使用者對中央平原的意見）。

## 修過的地方

| 編號 | 問題 | 怎麼修 |
|---|---|---|
| monster-1012 沼地毒蛛 | 第一版腳數每格不同（5～7）、倒下多一對牙；第二版固定 7 隻 | 先改提示詞寫明左右各 4 隻重產，再各修一次立繪與戰鬥圖補右側第 4 隻 |
| monster-1014 腐藤南瓜 | 立繪的藤蔓末端畫成拳頭 | 附戰鬥圖，只把拳頭換成捲曲的藤蔓尖 |
| monster-1015 沼原餓狼 | 倒下只看得到 3 隻腳 | 只補倒下格一隻腳 |
| monster-1016 腐葉甲蟲 | 戰鬥圖每格 4～5 隻腳；補完後受擊變 8 隻、再修變 5 隻 | 其他格用修圖；受擊格最後用程式從前一版取一隻遠側腳墊在後面（`beetle_foot.py`） |
| monster-1021 鏽釜骷髏兵 | 戰鬥圖沒有鼻孔，看起來像光頭的人 | 五格都補鼻孔與牙線 |
| monster-1022 盜墓者 | 受擊、倒下沒有尖鼻子；第一次補成很長的木偶鼻 | 回到原圖重修，寫明「只凸出一個眼睛高、不是長刺」 |
| monster-1030 塔樓鬥士 | 施法格左臂多一個刺青 | 程式擦掉（`tattoo.py`） |
| monster-1036 步道幽靈 | 施法多一個霧捲、受擊旁邊有多餘的圈、倒下靴子太靠裡面 | 附立繪修一次 |
| monster-1039 藍晶魔石 | 施法腳邊的小水晶變成 5 根（其他格 3 根） | 第一次只降到 4 根；第二次指明拿掉左邊上面那根才對 |
| monster-1041 礦脈晶蟲 | 立繪近側 4 隻腳、戰鬥圖腳數每格不同、施法水晶沒往前指 | 先修立繪再修戰鬥圖兩次；受擊格最後用程式墊一隻遠側的腳（`bug_foot.py`） |
| monster-1043 水晶王 | 倒下頭上和地上各一頂王冠 | 寫明只有一頂、頭是光的 |
| monster-1012 沼地毒蛛、monster-1016 腐葉甲蟲 | 使用者：倒下不適合整個翻身 | 倒下改成腿軟趴在地上、方向跟待機一樣；只換第 5 格（`down.sh`、`down.py`），缺的腳從同一格複製一隻墊在後面 |
| monster-1015 沼原餓狼 | 使用者：倒下的頭變形（頭轉向右、臉卻是正面） | 改成趴著、朝左，寫明頭的形狀與角度跟第 1 格一樣 |
| monster-1015 沼原餓狼、monster-1016 腐葉甲蟲 | 使用者：狼的眼睛、嘴巴、舌頭位置怪，白毛太多、腿變形；甲蟲的鼻子位置怪，後面兩隻腳不用硬露出來 | 先用程式把待機格的頭（甲蟲是整個身體）貼到倒下格當底稿（`down/guide-m*.png`），再請 Codex 收乾淨，提示詞寫明頭是對的、不要改；甲蟲漏畫的嘴用程式補（`eyes.py` 的 `MOUTH`） |
| monster-1014 腐藤南瓜、1025 幼火蜥、1031 熔岩蟲、1041 礦脈晶蟲 | 使用者：南瓜也不要整個翻過來；另外三隻是同樣問題，一起改 | 同樣用 `down.sh`、`down.py` 只換第 5 格；晶蟲第三隻腳用程式補 |
| 32 隻（含中央平原 8 隻） | 使用者：倒下的眼睛變成兩個圈圈，不是螺旋 | `eyes.py` 在 `post.py` 之後跑：擦掉原本的圈圈，用程式畫一條往外繞、尾端打開的螺旋；自動找不到的位置寫在 `eyes_manual.py` |
| monster-1022 盜墓者 | 使用者：受擊、倒下的鼻子不見，臉突了一塊 | 待機格的頭轉 28～32 度貼到這兩格當底稿（`down/guide-m1022.png`）再請 Codex 換表情、收邊；`nose1022.py` 只取第 4、5 格併回 |
| monster-1024 石道衛兵、monster-1030 塔樓鬥士 | 倒下漏畫圓鼻子（照盜墓者的問題回頭查出來的） | 程式補畫（`eyes.py` 的 `NOSE`） |
| monster-1022 盜墓者 | 使用者：倒下的臉感覺有點歪 | 兩眼調成一樣大、拿掉左眼上的怒眉、嘴跟兩眼連線平行（`eyes_manual.py`） |
| monster-1024 石道衛兵、monster-1030 塔樓鬥士 | 使用者：鼻子下的鬍子不見了 | 待機格的頭轉角度貼上去當底稿（`headguide.py`），提示詞寫明頭是對的、嘴不能蓋掉鬍子；`merge45.py` 只取受擊、倒下兩格併回，1030 最後跑 `trim1030.py` 收回格寬 |
| monster-1024 石道衛兵 | 使用者：鬍子還是怪怪的（變成兩片各自描邊的葉子，鼻子下空一塊），兩格重產 | 分兩步：先把待機的頭貼到兩格、請 Codex 只收邊（`down/clean-m1024.png`），再用它當圖 1、提示詞只准改眼睛（`prompts/fix/1024-eyes.txt`），不畫嘴；併回時色調對回原圖。提示詞不要寫「two-lobed mustache with its own outline」 |
| monster-1012 沼地毒蛛 | 使用者 12/23：腳應該一邊四隻（原本遠側 3、近側 5，受擊 3＋6） | 程式改立繪與五格（`legs/spider.py`）：近側拿掉一隻、照身體外框的圓弧補回來，再把一隻腳翻到遠側墊在後面；沒有重產。使用者看過：「蜘蛛的腳看起來還是有點怪」，改成使用者用 Gemini 產動作圖、再由 Codex 重畫（提示詞在 `.design-work/out/prompt-pack-monster-1012/prompt.txt`，純文字、不附圖；附參考圖的版本使用者說「會變的很怪」） |
| monster-1014、1016、1019、1022 | 12/23 立繪和五格並排查出來的：南瓜受擊兩條藤在同一邊、甲蟲觸角與角的顏色跟立繪不同、沼霧精偏灰且施法的嘴像字母 c、盜墓者每格補丁數量不同 | 都用程式改（`legs/swamp.py`），其他格沒動；改完一樣跑 `post.py`、`eyes.py`。沼原餓狼施法的遠側眼睛也改過，使用者：「原本就還行」，已換回 |
| monster-1012 沼地毒蛛 | 12/23 試了 Gemini 動作圖→Codex 重畫（low、high 各一次），再試不附動作圖；使用者：不附動作圖的「整體變型的狀況好很多」，立繪重繪「沒什麼差」維持原本 | 五格用 `prompts/fix/1012-no-pose.txt`（只附立繪與已定案的怪當畫風）；施法肚子彎太多，單格重畫兩次（`1012-cast-high.txt`、`1012-cast-high2.txt`），再用 `legs/cast_final.py` 拿掉左上那段後腳、把紫色與綠色調到跟待機格一致。提示詞不要寫「像蠍子尾巴捲過來」，肚子會變形；腳被身體遮住是正常的，不必要求每隻都露出來 |

學到的：

- 腳多的（6、8 隻）一次畫不準；修圖時寫「現在幾隻、補哪一側、最後左右各幾隻」最有效。寫「加兩隻」容易加過頭。
- 只有一兩格少一隻腳時，用程式從別版取一隻墊在身體後面，比一直重產快。
- 五官規則只寫「眼睛和嘴」時，鼻子會在受擊、倒下漏掉；王者之路起改成「圖 2 有的五官每格都要畫」，就沒再漏。
- 零件數量不對時，寫「有幾個、要幾個、拿掉哪一個（位置）」；只寫「剛好三個」常常改不到。
- 腳多或四隻腳的怪物，倒下用「腿軟趴在地上、方向跟待機一樣」，不要整隻翻過來，也不要把頭轉到另一邊。
- 只要改一格時，讓 Codex 重畫整排、只取那一格併回原圖，其他格就不會跟著變。
- 暈眼寫「swirl eyes」常畫成同心圓；提示詞要寫「一條線往外繞、尾端打開，像蝸牛殼，不是封閉的圈」，還是不準就用 `eyes.py` 畫。重跑 `post.py` 會蓋掉，之後要再跑 `eyes.py`。
- 臉常走樣時，先把待機格的頭貼上去當底稿再請 Codex 修，比只用文字形容準。
- 身體擋住、這個角度看不到的腳不用硬畫出來。
- 鼻子要看的是有沒有鼻樑線，不是臉的外框有沒有凸出來；受擊、倒下每隻都放大跟待機格比。
- 腳多的怪物，數腳要分左右兩側數，只數總數會漏（毒蛛總數 8 隻，左右卻是 3 和 5）。
- 立繪和五格並排看，逐項比：零件顏色、補丁這類小配件的數量、成對的部件有沒有跑到同一邊。

## 待機高與離地高度（輸出像素，戰士 280；舞台上乘 0.5）

| 編號 | 怪物 | 待機高 | hover |
|---|---|---|---|
| monster-1012 | 沼地毒蛛 | 160 |  |
| monster-1013 | 泥沼蛇女 | 270 |  |
| monster-1014 | 腐藤南瓜 | 230 |  |
| monster-1015 | 沼原餓狼 | 210 |  |
| monster-1016 | 腐葉甲蟲 | 170 |  |
| monster-1017 | 祭壇火靈 | 200 | 30 |
| monster-1018 | 祭火巫徒 | 260 |  |
| monster-1019 | 沼霧精 | 190 | 45 |
| monster-1020 | 墳場鏡妖 | 250 |  |
| monster-1021 | 鏽釜骷髏兵 | 250 |  |
| monster-1022 | 盜墓者 | 255 |  |
| monster-1023 | 見習劍士 | 255 |  |
| monster-1024 | 石道衛兵 | 285 |  |
| monster-1025 | 幼火蜥 | 175 |  |
| monster-1026 | 棧橋遊魂 | 220 | 45 |
| monster-1027 | 落魄貴族亡靈 | 275 | 30 |
| monster-1028 | 塔底石像 | 290 |  |
| monster-1029 | 高塔刺客 | 260 |  |
| monster-1030 | 塔樓鬥士 | 295 |  |
| monster-1031 | 熔岩蟲 | 185 |  |
| monster-1032 | 灰翼墮者 | 280 | 40 |
| monster-1033 | 熔岩幼龍 | 310 |  |
| monster-1034 | 幻影兵 | 250 | 25 |
| monster-1035 | 晶霜石人 | 315 |  |
| monster-1036 | 步道幽靈 | 230 | 20 |
| monster-1037 | 鏡面妖 | 235 |  |
| monster-1038 | 水池晶精 | 200 |  |
| monster-1039 | 藍晶魔石 | 240 |  |
| monster-1040 | 晶甲騎士 | 290 |  |
| monster-1041 | 礦脈晶蟲 | 165 |  |
| monster-1042 | 晶核人偶 | 245 |  |
| monster-1043 | 水晶王 | 350 |  |

## 範本

實際送出的全文＝範本填入下面各隻的欄位。

### 立繪（填 `name`、`design`）

```text
Image 1 is the ART STYLE reference (a hero portrait from this game) — use only its rendering, not its character: clean, confident dark ink linework, soft light watercolor-like shading with gentle color transitions, a matte finish, muted natural colors. Image 2 only shows how cute and simple a monster in this game should be (rounded shapes, simple face) — use only its level of simplicity, NOT its glossy jelly shine. Image 3 is another monster from the same set, already approved — match its rendering, line weight, roundness, level of detail and matte finish exactly, but NOT its design.

Draw a NEW monster in that style: a {name}, {design}

Keep it cute and rounded like image 3 (soft rounded shapes, a simple readable silhouette), and the surface must be MATTE like images 1 and 3: no glossy plastic shine, no bright white specular highlights, no shiny rim light. Shading is soft and painterly, with only a few subtle lighter areas. Keep the details simple: fur, hair and textures are drawn as a few clean shapes — no fine fur strands, no hatching, no sketchy scratchy lines. The eyes are small, simple and dark like image 3. Cheeky or grumpy is fine, but not scary and not gory.

Full body, completely inside the image with nothing cropped. Body turned to the LEFT in a three-quarter view so it faces the left edge of the image (the hero stands on the left). Horizontally centered, the lowest point of the creature on a line about 2% above the bottom edge (a floating or flying creature hovers just above that line), the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no gradient, no shadow, no ground, no scenery, no checkerboard pattern. No text. Aspect ratio 1:1.
```

### 戰鬥圖（填 `short`、`hands`、`poses`）

`hands` 前面都先加這段共用規則：

```text
POSE RULES, for every cell: arms, legs and vines keep the same length as in image 2; accessories (hats, helmets, scarves) keep the same angle as in cell 1 unless a cell says otherwise; every facial feature of image 2 (both eyes, mouth, and nose, nose hole, beard or fangs if it has them) is drawn in ALL five cells, including cells 4 and 5; hands, horns, wings and tails keep the same shape and number as in image 2; the attack must clearly show which body part or weapon strikes.
```

黑暗沼澤產圖時，這段共用規則裡「五官每格都要畫」那句還是舊寫法：`both eyes and the mouth are visible in every cell`。

```text
Image 1 is the art-style reference (a chibi sticker illustration) — use only its rendering style, not its character. Image 2 is the monster design: {short}. Redraw this SAME monster in the style of image 1 as a battle sprite sheet. Image 3 is only a layout reference for a monster battle sprite sheet (five poses in one row) — follow how its cells are laid out, not its design.

Keep the shapes, colors and features of image 2, but simplify the details to the level of image 1 and make it a little chibi (a bigger head, rounder body).

5 poses in ONE row of 5 cells. All cells are the same size, the monster is the same scale in every cell, it rests on the same baseline in every cell, wide empty gaps between cells, every pose (including ears, tails, wings and claws) stays fully inside its own cell with a clear margin. All poses face LEFT (the hero is on the left), three-quarter view. {hands}

FACE RULE, for every cell: the eyes are simple solid black oval dots like the eyes in image 1 — no eye whites, no irises, no pupils — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the mouth. The exceptions are only the ones written in a cell below (squeezed-shut > < eyes, swirly eyes, or sleepy line eyes).

{poses}

Style: the same rendering as image 1 — thick dark-brown outlines (bolder on the outer silhouette), flat colors with one soft shade tone and one small simple highlight, a faint paper grain, muted colors. Do not draw any effects, dust, speed lines, sweat drops, magic or extra props that are not described.

IMPORTANT: do NOT draw a white sticker border around the monster and do NOT draw a shadow under it — the dark-brown outline is the outermost edge (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the monster: no color fill, no white, no checkerboard pattern, no floor, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

## 黑暗沼澤（`AssetsJMonster2`）

### 沼地毒蛛（monster-1012）

```text
name: SWAMP POISON SPIDER
design: a small, round, fuzzy swamp spider about the size of a cat: a big round abdomen in dusky purple with three soft moss-green drop-shaped markings, a smaller round head with two dark eyes and two short pale fangs, and exactly EIGHT short sturdy legs striped purple and moss-green: FOUR legs in a row on its near side and FOUR legs in a row on its far side, spread wide apart like a fan so that all eight feet are visible on the ground and can be counted (1 to 4 to the left of and below the head, 5 to 8 to the right under the abdomen), none hidden behind the head or the body. A tiny duckweed leaf sticks to its back. Quick and sneaky, but cute.
short: a small round fuzzy spider with a big dusky-purple abdomen with moss-green drop markings, a round head with two short pale fangs and eight short legs striped purple and green
hands: LEG RULE, for every cell: exactly EIGHT striped legs, count them: four on the LEFT half of its body and four on the RIGHT half, spread apart like a fan; all eight feet are visible in every cell, none hidden behind the head or the body, none merged. FANG RULE: exactly TWO short pale fangs in every cell, never four. The big abdomen is behind the head, on the right.
(1) idle: standing on all eight legs, body low; a sly little smile with the two fangs showing;
(2) attack: springing forward to the left to BITE: the head leads, mouth wide open with the two fangs pointing straight at the hero, the two front legs thrown up and apart beside the head, the other SIX legs all visible on the ground: two on the left, four on the right; eyebrows slanted down;
(3) cast: it casts with its ABDOMEN: standing firmly on all eight legs with its head low, the big round abdomen raised high up behind and above its head and tipped forward so that its tip points LEFT toward the hero; all eight feet on the ground, four on the left and four on the right, no leg is raised; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, tipped backward, two front legs flung up, the other SIX legs all visible below: two on the left, four on the right; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying on its back with the abdomen on the ground, all EIGHT legs sticking up into the air side by side, four on the left and four on the right, every foot visible. The WHOLE creature is upside down, INCLUDING THE FACE: the wavy mouth is ABOVE the two swirly eyes; only the same two fangs, pointing up;
```

### 泥沼蛇女（monster-1013）

```text
name: MARSH SNAKE MAIDEN
design: a snake maiden of the marsh: the upper body of a young woman with pale grey-green skin and small scales on her cheeks, long wavy dark-teal hair with a reed and one small white water lily in it, a long-sleeved moss-green tunic with a high collar and a ragged brown shawl that cover her body modestly, and from the waist down one long thick snake tail in muddy blue-green with a pale belly, coiled once under her. Two arms, no legs. Mysterious, with a small secretive smile.
short: a snake maiden with pale grey-green skin, long wavy dark-teal hair with a white water lily, a long-sleeved high-collared moss-green tunic, a ragged brown shawl and one long muddy blue-green snake tail instead of legs
hands: BODY RULE, for every cell: she has two arms of normal length, NO legs, and ONE snake tail with a tapering tip. The tail tip lies on the RIGHT side of the picture in every cell.
(1) idle: resting upright on her coiled tail, hands folded in front of her; a small secretive smile;
(2) attack: lunging forward to the left, upper body leaning far forward, both hands with small claws reaching at the hero, the tail stretched out behind her to the right; eyebrows slanted down, mouth open with two tiny fangs;
(3) cast: upright on her coiled tail, leaning a little to the left, one hand cupped beside her open mouth as if whispering a spell toward the hero, the other hand held low at her side; eyebrows slanted down — no magic effect, no mist;
(4) hit: knocked back to the right, upper body bent backward, arms flung up, hair flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: collapsed on the ground on her back, head toward the right (away from the hero), tail lying loose toward the left; swirly eyes, wavy mouth;
```

### 腐藤南瓜（monster-1014）

```text
name: ROTVINE PUMPKIN
design: a big, heavy, slightly squashed old pumpkin creature: a dull orange-brown ribbed pumpkin body with a few soft greenish mouldy spots, a grumpy face directly on the pumpkin (two small dark eyes and a wide crooked mouth), a thick dry stem on top with two large wilted leaves, and two thick dark-green vines growing from its sides like arms, with small curled leaves. Two stubby root feet. Tough and stubborn.
short: a big squashed dull orange-brown pumpkin with mouldy green spots, a grumpy face, a dry stem with two large wilted leaves on top, two thick dark-green vines like arms and two stubby root feet
hands: VINE RULE, for every cell: exactly TWO vines, one growing from the left side and one from the right side of the pumpkin, the same thickness and about the same length, with curled tips, never hands or fingers. Two leaves and one stem on top in every cell.
(1) idle: squatting heavily, both vines hanging at its sides; eyebrows slanted down, a crooked closed mouth;
(2) attack: leaning forward to the left and WHIPPING its left-side vine straight at the hero, the vine stretched out toward the left; the right-side vine swung back; eyebrows slanted down, mouth wide open;
(3) cast: it casts with the LEAVES and stem on top: squatting low, the two large leaves standing straight up and spread wide open like a fan, both vines coiled tightly against its sides; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, tilted backward on one root foot, vines and leaves flung toward the left; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: rolled over on the ground, vines limp on the ground. The WHOLE creature is upside down, INCLUDING THE FACE: the wavy mouth is ABOVE the two swirly eyes, the stem and leaves are at the bottom on the ground and the root feet point up;
```

### 沼原餓狼（monster-1015）

```text
name: MARSHLAND HUNGRY WOLF
design: a lean, hungry young wolf of the marsh: rough grey-brown fur drawn as a few big soft clumps, a paler chest and belly, a narrow waist, dark mud on its four paws, a bushy tail with a dark tip, pointed ears, one of them with a small notch, and a long muzzle with small rounded fangs. Fast and fierce, always hungry.
short: a lean grey-brown wolf with fur in a few big soft clumps, a paler chest, mud-dark paws, pointed ears, a bushy tail with a dark tip and small rounded fangs
hands: LEG RULE, for every cell: exactly FOUR legs, all visible and clearly separate from each other. NO front paw ever gestures like a hand. The bushy tail is on the right in every cell.
(1) idle: standing on all four legs, head low, tail down; a hungry look, eyebrows slanted down, small fangs showing;
(2) attack: leaping forward to the left with its JAWS wide open to bite, head and fangs leading, front legs stretched forward, hind legs pushing off behind to the right; eyebrows slanted down;
(3) cast: it casts with a HOWL: standing on all four legs, chest out, neck stretched, head raised toward the upper left with the mouth open in a howl; all four paws on the ground; eyebrows slanted down;
(4) hit: knocked back to the right, rearing back, front legs off the ground, ears flat; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its side, head toward the right (away from the hero), four legs stretched out toward the left; swirly eyes, tongue out, wavy mouth;
```

### 腐葉甲蟲（monster-1016）

```text
name: ROT-LEAF BEETLE
design: a stout round beetle whose hard domed wing cases look like overlapping fallen leaves in rust-brown, ochre and dull olive, with a few holes and spots, one short thick blunt HORN on its nose, a dark-brown head with two small eyes, two short antennae, and exactly SIX short sturdy dark legs. A tiny mushroom grows on its back. Heavy armor, stubborn.
short: a stout round beetle with a domed shell that looks like overlapping rust-brown, ochre and olive fallen leaves, one short thick blunt horn on its nose, a tiny mushroom on its back and six short dark legs
hands: LEG RULE, for every cell: exactly SIX short legs, three near and three far, clearly separate. HORN RULE: exactly ONE horn on its nose, pointing LEFT in cells 1 to 4. The tiny mushroom sits on the shell in every cell.
(1) idle: standing firmly on six legs, shell closed; eyebrows slanted down, a small stubborn mouth;
(2) attack: CHARGING to the left, head lowered so that the HORN leads and points straight at the hero, body tilted forward, legs running; eyebrows slanted down, mouth open;
(3) cast: it casts with its SHELL: standing on six legs, the two leaf wing cases swung wide open to both sides like a lid, showing two short folded pale wings underneath; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, front of the body tipped up, legs waving; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: flipped over on its domed shell, six legs up in the air. The WHOLE creature is upside down, INCLUDING THE FACE: the wavy mouth is ABOVE the two swirly eyes, the shell and mushroom are at the bottom on the ground;
```

### 祭壇火靈（monster-1017）

```text
name: ALTAR FIRE SPIRIT
design: a small floating fire spirit from an old altar: a plump teardrop body made of flame, deep orange at the outside and warm pale yellow in the belly, drawn as a few big smooth flame tongues, the top flame curling like a tuft of hair, a simple mischievous face, two tiny flame hands, and a cracked grey stone altar bowl with a simple carved ring pattern that it wears around its bottom like a skirt. No legs.
short: a small plump teardrop fire spirit, orange outside and pale yellow in the belly, with a curling flame tuft on top, two tiny flame hands and a cracked grey stone bowl around its bottom
hands: It floats: the bottom of its body is the same small distance above the baseline in cells 1 to 4. The stone bowl is around its bottom in every cell; the flames are its body, not an effect.
(1) idle: floating upright, the flame tuft curling up; a mischievous little smile;
(2) attack: diving forward to the left head-first to RAM the hero with its flaming head, body stretched long, flame tuft streaming back to the right, the bowl behind; eyebrows slanted down, mouth wide open;
(3) cast: it casts with its FLAME TUFT: floating upright, the flame on its head grown tall and curved forward so that the tip points LEFT toward the hero, both tiny hands pressed to its body; eyebrows slanted down, mouth open — no separate fireball;
(4) hit: knocked back to the right, leaning back, flame tuft blown flat; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: burnt low, a small flat flame slumped over the rim of the bowl that has tipped over on the ground, head toward the right; swirly eyes, wavy mouth;
```

### 祭火巫徒（monster-1018）

```text
name: FIRE-RITE ACOLYTE
design: a young acolyte of a fire cult: a short figure in a long hooded robe of dull ember-red with a dark charcoal hem and simple painted flame shapes along the edge, a pale wooden mask pushed up on the forehead so that the face is visible, messy short dark hair, a rope belt with two small wooden charms, bandaged hands, simple sandals, and a wooden staff as tall as the figure with a small iron fire basket holding a little flame at its top. Devoted and a bit crazy.
short: a young acolyte in a long hooded ember-red robe with a charcoal hem and painted flame shapes, a pale wooden mask pushed up on the forehead, a rope belt and a wooden staff with a small iron fire basket holding a little flame at the top
hands: STAFF RULE, for every cell: the staff is always held in the arm on the LEFT side of the picture (the front arm, nearer to the hero), it is ONE straight staff, the fire basket is always at its top end. The arm on the RIGHT side of the picture (the rear arm) is always empty.
(1) idle: standing, the staff upright on the ground on the left, the empty arm at the side; a devoted little smile;
(2) attack: stepping forward to the left and swinging the staff down so that the fire basket leads and points at the hero; the empty arm thrown back; eyebrows slanted down, mouth wide open;
(3) cast: a ritual DANCE pose: standing on one foot with the other knee lifted, the staff raised high straight above the head, the empty arm spread out to the right side for balance, robe swinging; eyebrows slanted down, mouth open singing;
(4) hit: knocked back to the right, leaning back with one foot lifted, still holding the staff; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on the back, head toward the right (away from the hero), feet toward the left, the staff dropped on the ground beside; swirly eyes, wavy mouth;
```

### 沼霧精（monster-1019）

```text
name: SWAMP MIST SPRITE
design: a small floating sprite made of swamp fog: a round fluffy puff like a little pale grey-green cloud with three or four big soft lobes, a simple sleepy-sly face on the front, a thin curly wisp on top like a hair curl, a trailing fog tail that narrows toward the lower right, and two short dragonfly wings of pale mint on its back. A single small reed leaf is stuck in the curl. No arms and no legs. Light and hard to hit.
short: a small round fluffy pale grey-green cloud puff with a sly face, a thin curly wisp with a reed leaf on top, a trailing fog tail at the lower right and two short pale-mint dragonfly wings
hands: It floats: the bottom of its body is the same small distance above the baseline in cells 1 to 4. It has NO arms and NO legs. Exactly two wings, on its back, in every cell. The fog tail trails toward the right.
(1) idle: floating, wings up, tail curling; a sly little smile;
(2) attack: darting forward to the left head-first, the round body stretched into a comet shape with the face leading, tail and wings streaming back to the right; eyebrows slanted down, mouth wide open;
(3) cast: it casts by BLOWING: the body puffed up bigger and rounder, both cheeks full, lips pursed into a small round O pointing LEFT toward the hero, the curl standing up; eyebrows slanted down — no wind lines, no fog cloud;
(4) hit: knocked back to the right, body squashed flat on the left side, wings bent; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: melted into a flat little puddle of fog on the ground, wings limp, face toward the viewer; swirly eyes, wavy mouth;
```

### 墳場鏡妖（monster-1020）

```text
name: GRAVEYARD MIRROR SPOOK
design: a haunted old standing mirror: a tall oval mirror in a tarnished dark-bronze frame with simple curled ornaments and a little ivy, the glass a calm pale grey-blue with one small crack at the upper right, a pale mischievous ghost face looking out of the glass, and the frame standing on two short curled bronze feet with a bit of grave soil on them. No arms. The surface is dull and matte, only two soft diagonal lighter bands on the glass.
short: a tall oval haunted mirror in a tarnished dark-bronze frame with curled ornaments and a little ivy, pale grey-blue glass with a small crack and a pale mischievous ghost face in it, standing on two short curled bronze feet
hands: MIRROR RULE, for every cell: the same tall oval frame, two short bronze feet, NO arms, and the ghost face always inside the glass. The small crack is always at the upper right of the glass.
(1) idle: standing upright on its two feet, turned a little to the left; a mischievous closed smile;
(2) attack: jumping forward to the left and SLAMMING down with the top edge of its frame, the whole mirror tilted strongly to the left with the top leading, feet kicking behind; eyebrows slanted down, mouth wide open;
(3) cast: it casts with its GLASS: standing firmly, leaning slightly back, the mirror turned so that the glass faces the hero on the LEFT; the ghost face leans forward and fills the whole glass, eyebrows slanted down, mouth open — no light beam, no glow;
(4) hit: knocked back to the right, tilted backward on one foot; the ghost face: eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back on the ground, the top of the mirror toward the right (away from the hero), the feet toward the left, the glass facing up so the ghost face can be seen; swirly eyes, wavy mouth;
```

### 鏽釜骷髏兵（monster-1021）

```text
name: RUSTY-CAULDRON SKELETON SOLDIER
design: a short, sturdy skeleton soldier wearing a big rusty iron cauldron upside down as a helmet, the handle hanging under its chin like a strap, a round off-white skull with two dark eye sockets drawn as simple round eyes, a rusty chest plate made of an old iron pan over its ribs, a ragged dark-green cloth around the hips, a chipped short sword, and a round rusty pot lid used as a shield. Slow but well armored, comical, not scary.
short: a short sturdy skeleton soldier with a big rusty cauldron upside down as a helmet, a round off-white skull, a rusty chest plate, a ragged dark-green hip cloth, a chipped short sword and a round rusty pot lid as a shield
hands: ARMS RULE, for every cell: the short sword is always in the arm on the LEFT side of the picture (the front arm, nearer to the hero); the round pot-lid shield is always on the arm on the RIGHT side of the picture (the rear arm). They never swap. The cauldron helmet stays on its head at the same angle in cells 1 to 4.
(1) idle: standing with knees bent, sword held ready in front, shield at the side; a stubborn straight mouth, eyebrows slanted down;
(2) attack: stepping forward to the left and chopping down with the short sword, the blade pointing at the hero, the shield arm held back at the right; mouth wide open;
(3) cast: a battle-ready pose: feet planted wide, the short sword raised straight up above the helmet, the shield held in front of its belly; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, leaning back with one foot lifted, sword and shield still held; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its back, head toward the right (away from the hero), feet toward the left, the cauldron helmet lying beside its skull, sword and pot lid dropped; swirly eyes, wavy mouth;
```

### 盜墓者（monster-1022）

```text
name: GRAVE ROBBER
design: a sneaky human grave robber: a slim man in a patched dark-grey hooded coat with a dusty mustard-yellow scarf covering his chin, a worn leather cap with small round goggles pushed up on it, fingerless gloves, brown trousers tucked into muddy boots, a bulging sack of loot tied on his back with a gold candlestick sticking out, and a short iron shovel with a wooden handle. Quick and greedy, with a crooked grin.
short: a slim sneaky man in a patched dark-grey hooded coat, a mustard-yellow scarf, a leather cap with small round goggles pushed up, muddy boots, a bulging loot sack on his back with a gold candlestick sticking out and a short iron shovel
hands: SHOVEL RULE, for every cell: the shovel is always held in the arm on the LEFT side of the picture (the front arm, nearer to the hero); the arm on the RIGHT side of the picture (the rear arm) is always empty. The loot sack is always on his back, on the right side of the picture.
(1) idle: standing a little hunched, the shovel resting on his shoulder, the empty hand holding the sack strap; a crooked greedy grin;
(2) attack: dashing forward to the left with a big step and thrusting the iron shovel blade straight at the hero; coat flying behind; eyebrows slanted down, mouth open;
(3) cast: crouching low, the shovel stuck upright in the ground beside him on the left and held there, the empty hand held up in front of his chest with a small gold coin between two fingers, showing it off; eyebrows slanted down, a sly open grin — no magic effect;
(4) hit: knocked back to the right, leaning back with one foot lifted, still holding the shovel, cap slipping; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on his back on top of the loot sack, head toward the right (away from the hero), feet toward the left, shovel dropped beside him; swirly eyes, wavy mouth;
```

## 王者之路（`AssetsJMonster3`）

### 見習劍士（monster-1023）

```text
name: APPRENTICE SWORDSMAN
design: a young human apprentice swordsman, about fourteen years old: messy light-brown hair, a small plaster on one cheek, a simple cream padded tunic with a brown leather chest guard, a faded blue neckerchief, brown trousers, slightly too big leather boots, and a plain steel training sword that is a bit too long for him. Eager and a little clumsy.
short: a young apprentice swordsman with messy light-brown hair, a small plaster on one cheek, a cream padded tunic with a brown leather chest guard, a faded blue neckerchief, big boots and a plain steel training sword
hands: SWORD RULE, for every cell: there is exactly ONE sword, held in the arm on the LEFT side of the picture (the front arm, nearer to the hero); the arm on the RIGHT side of the picture (the rear arm) is empty unless a cell says both hands. He is a human with skin-colored face and hands.
(1) idle: standing with knees bent in a beginner guard, the sword pointing up and forward to the left, the empty hand in a fist at his side; an eager little smile;
(2) attack: stepping forward to the left with a big slash, the blade swung down in front and pointing at the hero, the empty arm thrown back; eyebrows slanted down, mouth wide open;
(3) cast: winding up for a strong double strike: feet wide, BOTH hands on the grip, the sword raised high above his head, blade pointing up and back to the right; eyebrows slanted down, mouth open — no glow;
(4) hit: knocked back to the right, leaning back with one foot lifted, still holding the sword; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on his back, head toward the right (away from the hero), feet toward the left, the sword dropped beside him; swirly eyes, wavy mouth;
```

### 石道衛兵（monster-1024）

```text
name: STONE-ROAD GUARD
design: a stout guard of an old stone road: a broad man whose heavy armor is made of thick grey stone slabs with rounded corners, tied together with brown leather straps, a rounded stone helmet that leaves his square bearded face open, a short dull-blue cape, a big rectangular stone slab shield with a simple carved road-arrow pattern, and a short thick stone-headed mace. Slow and hard as a wall.
short: a stout bearded guard in heavy armor made of rounded grey stone slabs tied with brown leather straps, a rounded stone helmet, a short dull-blue cape, a big rectangular stone slab shield and a short stone-headed mace
hands: ARMS RULE, for every cell: the stone-headed mace is always in the arm on the LEFT side of the picture (the front arm, nearer to the hero); the big rectangular stone shield is always on the arm on the RIGHT side of the picture (the rear arm). They never swap. The helmet stays on at the same angle in cells 1 to 4.
(1) idle: standing solid with feet wide, the mace held ready in front, the shield planted at his side; a stern straight mouth, eyebrows slanted down;
(2) attack: stepping forward to the left and smashing the mace down toward the hero, the mace head leading, the shield held back at the right; mouth wide open;
(3) cast: a defensive battle cry: crouched low, the shield pulled across in front of his body, the mace raised straight up; eyebrows slanted down, mouth open;
(4) hit: knocked back to the right, leaning back with one foot lifted, mace and shield still held; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on his back, head toward the right (away from the hero), feet toward the left, mace and shield dropped on the ground; swirly eyes, wavy mouth;
```

### 幼火蜥（monster-1025）

```text
name: FIRE SALAMANDER PUP
design: a chubby baby fire salamander standing on four short legs: smooth matte orange-red skin with a few dark-brown round spots, a cream belly and throat, a big round head with a wide mouth and two tiny blunt fangs, a small crest of three soft flame-shaped spikes on its head, and a thick tail that curls up and ends in one small flame. Hot-tempered but baby-like.
short: a chubby orange-red baby salamander with dark-brown spots, a cream belly, a big round head with a small crest of three flame-shaped spikes and a thick tail that ends in one small flame
hands: LEG RULE, for every cell: exactly FOUR legs, all visible and clearly separate from each other. NO front paw ever gestures like a hand. The tail with exactly ONE small flame at its tip is on the right in every cell.
(1) idle: standing on four short legs, tail curled up; a cheeky little smile with tiny fangs;
(2) attack: pouncing forward to the left with its wide open mouth leading, about to BITE, front legs off the ground, tail stretched back to the right; eyebrows slanted down;
(3) cast: it casts with its MOUTH: all four feet planted, chest low, both cheeks puffed out very round, lips pursed into a small round O pointing LEFT toward the hero, the tail raised straight up; eyebrows slanted down — no fire coming out;
(4) hit: knocked back to the right, rearing back, front legs off the ground; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: flipped over on its back, cream belly up, four legs in the air, the tail flame small. The WHOLE creature is upside down, INCLUDING THE FACE: the wavy mouth is ABOVE the two swirly eyes;
```

### 棧橋遊魂（monster-1026）

```text
name: PIER WANDERING SOUL
design: a small wandering ghost of an old wooden pier: a smooth pale sea-green teardrop ghost body with a round face, tiny stubby hands, a tapering ghost tail toward the lower right, an old brown rope tied around its middle with a small broken piece of wooden plank hanging from it, and on top of its head a long thin curled stalk like an anglerfish from which a small old brass ship lantern with a pale yellow light hangs in front of its face. Lonely but playful.
short: a small pale sea-green teardrop ghost with a round face, tiny stubby hands, a rope with a small piece of broken plank around its middle and a thin curled stalk on its head from which a small brass ship lantern hangs
hands: It floats: the bottom of its body is the same small distance above the baseline in cells 1 to 4. LANTERN RULE, for every cell: exactly ONE brass lantern hanging from the one stalk on top of its head. The ghost tail trails to the lower right. No legs.
(1) idle: floating upright, the lantern hanging in front; a lonely little smile;
(2) attack: swooping forward to the left and swinging its head so that the LANTERN on its stalk swings out far to the left like a flail toward the hero, body stretched, tail streaming back to the right; eyebrows slanted down, mouth wide open;
(3) cast: it casts with its LANTERN: floating upright, the stalk standing straight up with the lantern raised high above its head, both tiny hands pressed to its body; eyebrows slanted down, mouth open — no extra light, no glow;
(4) hit: knocked back to the right, body bent back, the lantern flung up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: slumped flat on the ground, head toward the right (away from the hero), the lantern lying on its side on the ground, still tied to the stalk; swirly eyes, wavy mouth;
```

### 落魄貴族亡靈（monster-1027）

```text
name: RUINED NOBLE GHOST
design: the ghost of a ruined nobleman: a thin pale lavender-grey ghost with a long sad face and a small curled moustache, a crooked old-fashioned powdered white wig with one curl coming loose, a faded wine-purple tailcoat with frayed gold trim and patched elbows, a big limp lace collar, long lace cuffs, and below the coat no legs but a wispy ghost tail in pale grey-violet. Proud, gloomy and dramatic.
short: a thin pale lavender-grey ghost nobleman with a small curled moustache, a crooked powdered white wig, a faded wine-purple tailcoat with frayed gold trim, a limp lace collar and cuffs and a wispy ghost tail instead of legs
hands: It floats: the bottom of its body is the same small distance above the baseline in cells 1 to 4. He has two arms of normal length, NO legs. The wig sits at the same angle in cells 1 to 4.
(1) idle: floating upright with a proud but tired posture, one hand on his lapel, the other at his side; a gloomy small frown;
(2) attack: swooping forward to the left, body leaning far forward, both hands with long lace cuffs reaching out to grab the hero, tail streaming back to the right; eyebrows slanted down, mouth wide open;
(3) cast: a dramatic LAMENT: floating upright, leaning slightly back, the back of one hand pressed to his forehead, the other arm stretched forward to the left with the palm up toward the hero; sad slanted eyebrows, mouth open wailing — no magic effect;
(4) hit: knocked back to the right, bent backward, arms flung up, coat tails flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: collapsed flat on the ground, head toward the right (away from the hero), the wig lying beside his bald head, the ghost tail limp toward the left; swirly eyes, wavy mouth;
```

### 塔底石像（monster-1028）

```text
name: TOWER-BASE STONE STATUE
design: a guardian beast statue come to life: a heavy, squat stone lion-dog sitting on its own square stone plinth, all carved from the same pale grey stone with a few soft cracks and patches of green moss, a big square head with a curly carved mane, a wide jaw with two blunt square teeth, two small round ears, two thick front legs planted on the plinth and a short curly tail. Very heavy, patient, grumpy.
short: a heavy squat grey stone lion-dog statue with a curly carved mane, a wide jaw with blunt square teeth, thick front legs and patches of green moss, sitting on its own square stone plinth
hands: PLINTH RULE, for every cell: the beast is always sitting on the same square stone plinth and never leaves it; the plinth moves together with it like a part of its body. Two thick front legs, both visible. NO paw gestures like a hand.
(1) idle: sitting firmly on the plinth, both front paws planted; eyebrows slanted down, closed wide mouth with two blunt teeth showing;
(2) attack: the whole statue with its plinth has hopped up and tips forward to the left to CRUSH the hero with the heavy front edge of its plinth and chest, the front edge of the plinth leading low at the left; eyebrows slanted down, mouth wide open;
(3) cast: it casts with a ROAR: sitting on the plinth with both paws planted, chest pushed out, neck stretched, the wide jaw open very wide toward the LEFT; eyebrows slanted down;
(4) hit: knocked back to the right, the statue and its plinth tilted backward on one edge; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: toppled over on its side together with its plinth, head toward the right (away from the hero), the underside of the plinth toward the left; swirly eyes, wavy mouth;
```

### 高塔刺客（monster-1029）

```text
name: HIGH-TOWER ASSASSIN
design: a slim human assassin of the high tower: a close-fitting slate-teal hooded outfit with light-grey wraps on forearms and shins, a face mask covering nose and mouth so that only the eyes show, a long pale-grey scarf with two ends that flutter behind like feathers, soft boots, a belt with small pouches, and two short curved daggers, one in each hand. Light, fast and silent.
short: a slim hooded assassin in a close-fitting slate-teal outfit with light-grey wraps, a face mask so that only the eyes show, a long pale-grey scarf with two fluttering ends and two short curved daggers, one in each hand
hands: DAGGER RULE, for every cell: exactly TWO short curved daggers, one in each hand, the same size. Because of the mask the mouth is hidden in every cell; show expressions with eyes and eyebrows only. The scarf ends flutter to the right.
(1) idle: crouched slightly on light feet, both daggers held low and ready; eyebrows slanted down;
(2) attack: dashing forward to the left in a low lunge, the dagger in the front hand stabbing straight at the hero, the other dagger held back at the right; eyebrows slanted down;
(3) cast: standing sideways in a focused stance, both daggers crossed in an X in front of the chest, scarf rising behind; eyebrows slanted down;
(4) hit: knocked back to the right, leaning back with one foot lifted, daggers still held; eyes squeezed shut drawn as > <;
(5) down: lying flat on the back, head toward the right (away from the hero), feet toward the left, both daggers dropped on the ground beside; swirly eyes;
```

### 塔樓鬥士（monster-1030）

```text
name: TOWER BRAWLER
design: a big, broad human pit fighter: tanned skin, a short reddish-brown beard, a bald head with a red headband, a sleeveless dark-brown leather vest over a bare chest with a simple orange flame tattoo on one shoulder, a wide belt with a round bronze buckle, baggy charcoal trousers, sandals, and two oversized bronze gauntlets with blunt studs, one on each hand. Loud, strong and cheerful about fighting.
short: a big broad tanned brawler with a short reddish-brown beard, a bald head with a red headband, a sleeveless dark-brown leather vest, a wide belt with a round bronze buckle, baggy charcoal trousers and two oversized bronze gauntlets with blunt studs
hands: GAUNTLET RULE, for every cell: exactly TWO oversized bronze gauntlets, one on each hand, the same size. No weapon. The arms keep normal length.
(1) idle: standing wide with both gauntlets raised in a boxing guard; a confident grin;
(2) attack: a huge straight punch: big step forward to the left, the front gauntlet thrust straight at the hero, the other pulled back at his hip; eyebrows slanted down, mouth wide open;
(3) cast: powering up: feet wide, both gauntlets knocked together knuckle to knuckle in front of his chest, shoulders raised; eyebrows slanted down, mouth open in a roar — no sparks;
(4) hit: knocked back to the right, leaning back with one foot lifted, gauntlets flung up; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on his back, big belly up, head toward the right (away from the hero), feet toward the left, gauntlets limp on the ground; swirly eyes, wavy mouth;
```

### 熔岩蟲（monster-1031）

```text
name: LAVA WORM
design: a fat, chubby worm of cooled lava: a thick short body of five big round segments like a caterpillar without legs, each covered with a smooth charcoal-grey rock plate, warm orange cracks between the segments, a round head with small dark eyes and a big round mouth with a soft orange inside, and two stubby rock horns. The rear end tapers to a blunt tip. Slow, sticky and hard to kill.
short: a fat legless caterpillar-like worm of five big round segments covered with charcoal-grey rock plates, with warm orange cracks between them, a round head with a big round mouth and two stubby rock horns
hands: BODY RULE, for every cell: the head on the LEFT side (cells 1 to 4), five round segments, NO legs and NO arms, exactly two stubby horns.
(1) idle: body lying in a low arch, the front part and the head raised; a sulky small mouth, eyebrows slanted down;
(2) attack: throwing its front half forward to the left to RAM the hero with its horned head, the head low and leading, body stretched long; eyebrows slanted down, mouth wide open;
(3) cast: it casts with its MOUTH: the front half of the body raised tall like a cobra, both cheeks puffed out very round, lips pursed into a round O pointing LEFT toward the hero; eyebrows slanted down — nothing coming out;
(4) hit: knocked back to the right, front half bent backward; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: rolled over on its back, pale orange belly up, body limp, head toward the right. The WHOLE creature is upside down, INCLUDING THE FACE: the wavy mouth is ABOVE the two swirly eyes, the horns are at the bottom;
```

### 灰翼墮者（monster-1032）

```text
name: GREY-WINGED FALLEN ONE
design: a fallen winged being: a slender young figure with pale skin, long straight ash-grey hair, a calm cold face, two large ash-grey feathered wings with slightly ragged tips, a long charcoal-and-dusty-white robe with a torn hem, a dark belt with a small broken gold ring hanging from it, bare feet, and a thin broken gold halo floating above the head. Elegant and melancholic.
short: a slender winged figure with long straight ash-grey hair, two large ash-grey feathered wings with ragged tips, a long charcoal-and-dusty-white robe with a torn hem, bare feet and a thin broken gold halo above the head
hands: The figure floats: the bare feet are the same small distance above the baseline in cells 1 to 4. WING RULE: exactly TWO wings, the same size, growing from the back, in every cell. One broken gold halo in every cell. No weapon.
(1) idle: floating upright, wings half open, hands relaxed at the sides; a calm cold face with a small straight mouth;
(2) attack: swooping forward to the left, body leaning far forward, the front wing swung forward so that its long feathers slash toward the hero, the other wing raised behind; eyebrows slanted down, mouth open;
(3) cast: floating upright, both wings raised high and spread wide, one arm of normal length stretched forward to the left with the palm open toward the hero, the other hand at the chest; eyebrows slanted down, mouth open — no magic effect;
(4) hit: knocked back to the right, bent backward, wings crumpled, hair flying; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on the back on the ground on the spread wings, head toward the right (away from the hero), feet toward the left, the halo lying on the ground; swirly eyes, wavy mouth;
```

### 熔岩幼龍（monster-1033）

```text
name: LAVA DRAGON WHELP
design: a chubby baby dragon of the lava fault: a big round head with two short curved charcoal horns, small bright fangs, matte dark-crimson scales drawn as a few simple shapes, a warm orange-cream belly with broad bands, a few charcoal rock plates along its back with soft orange cracks, two small bat-like wings, two short arms with three blunt claws, thick hind legs and a heavy tail with a rock lump at the tip. It stands upright on its hind legs. Young but powerful, proud.
short: a chubby dark-crimson baby dragon standing upright, with two short charcoal horns, an orange-cream banded belly, charcoal rock plates with orange cracks along its back, two small bat-like wings and a heavy tail with a rock lump at the tip
hands: BODY RULE, for every cell: two horns, two small wings, two short arms, two hind legs and one tail with one rock lump at its tip; the tail is on the right. NO arm gestures like a hand.
(1) idle: standing upright, wings half open, short arms in front of its belly; a proud little smirk with small fangs;
(2) attack: stomping forward to the left and BITING: neck stretched forward, the wide open jaws with small fangs leading toward the hero, arms back, wings raised, tail stretched to the right; eyebrows slanted down;
(3) cast: it casts with its BREATH: feet planted, chest and belly swollen big, head drawn back a little and turned to the LEFT, the mouth wide open toward the hero as if about to breathe fire, wings spread wide; eyebrows slanted down — no fire, no smoke;
(4) hit: knocked back to the right, leaning back with one foot lifted, wings crumpled; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back, banded belly up, head toward the right (away from the hero), feet toward the left, wings spread on the ground; swirly eyes, wavy mouth;
```

## 水晶之間（`AssetsJMonster4`）

### 幻影兵（monster-1034）

```text
name: PHANTOM SOLDIER
design: a phantom foot soldier: an empty suit of light armor in pale lilac-white with soft periwinkle shadows, a rounded open helmet with a small plume, inside the helmet only a soft dark-violet shadow with two pale dot eyes and a simple pale mouth line, a short tattered periwinkle cape, slim arms in armor, and below the waist the armor skirt fades into two soft wisps instead of legs. It carries one long slim spear with a leaf-shaped crystal tip. All in solid, pale colors, not see-through.
short: a phantom soldier, an empty suit of pale lilac-white armor with a rounded open helmet with a small plume, a dark-violet shadow face with two pale dot eyes and a pale mouth line, a short tattered periwinkle cape, two soft wisps instead of legs and one long slim spear with a leaf-shaped crystal tip
hands: FACE EXCEPTION: the face is a dark-violet shadow, so its dot eyes, eyebrows and mouth are drawn in PALE lilac instead of black, in every cell. SPEAR RULE, for every cell: exactly ONE straight spear, held in the arm on the LEFT side of the picture (the front arm, nearer to the hero), the crystal tip at its front or upper end. It floats: the bottom of its body is the same small distance above the baseline in cells 1 to 4.
(1) idle: floating upright, the spear held upright beside it on the left; a small straight mouth;
(2) attack: lunging forward to the left and thrusting the spear straight at the hero, the crystal tip leading, cape streaming back; mouth wide open;
(3) cast: floating upright, the spear raised high and held level above its head with both hands, the tip pointing LEFT; mouth open — no glow;
(4) hit: knocked back to the right, bent backward, spear still held; pale eyes squeezed shut drawn as > <, wavy mouth;
(5) down: collapsed on the ground as a loose heap of armor lying flat, helmet toward the right (away from the hero), the spear dropped beside it; swirly pale eyes, wavy mouth;
```

### 晶霜石人（monster-1035）

```text
name: FROST-CRYSTAL GOLEM
design: a big, stocky golem made of rounded pale blue-grey boulders: a wide body, a small head without a neck sunk between the shoulders, two very thick arms with blocky three-fingered fists reaching almost to the ground, short thick legs, a cluster of four short blunt ice-blue crystals on each shoulder and a little white frost on top of its head and arms. Matte stone and crystals, not glassy. Slow, heavy and calm.
short: a big stocky golem of rounded pale blue-grey boulders with a small head sunk between the shoulders, very thick arms with blocky fists, short thick legs, clusters of short blunt ice-blue crystals on both shoulders and a little white frost
hands: BODY RULE, for every cell: two thick arms and two short legs, one crystal cluster on EACH shoulder. No weapon.
(1) idle: standing heavily, both fists hanging near the ground; a calm straight mouth, eyebrows slanted down;
(2) attack: stepping forward to the left and SMASHING one huge front fist down toward the hero, the fist leading low at the left, the other arm swung back; mouth wide open;
(3) cast: it casts with its CRYSTALS: crouched low with both fists planted on the ground, the back rounded, the crystal clusters on both shoulders grown twice as long and pointing up and forward to the LEFT; eyebrows slanted down, mouth open — no loose ice, no glow;
(4) hit: knocked back to the right, leaning back with one foot lifted, arms flung out; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: fallen flat on its back, head toward the right (away from the hero), feet toward the left, arms limp on the ground; swirly eyes, wavy mouth;
```

### 步道幽靈（monster-1036）

```text
name: WALKWAY GHOST
design: a ghost that haunts a long walkway: a tall soft teardrop ghost in pale mint-white with light grey-green shading, a round friendly-spooky face, one long swirl of mist curling up from the top of its head like a breeze, two small rounded sleeves without fingers, and directly below its rounded hem a pair of old brown leather walking boots that walk by themselves, with a small dark gap between the hem and each boot. Restless, always walking.
short: a tall soft teardrop ghost in pale mint-white with a round face, one long curled swirl of mist on top of its head, two small rounded sleeves and a pair of old brown leather walking boots that walk by themselves right below its hem
hands: BOOT RULE, for every cell: exactly TWO brown boots close under the hem, no legs. One mist swirl on top of the head. In cells 1 to 4 it floats a small distance above the baseline.
(1) idle: strolling pose, one boot a little in front of the other, sleeves relaxed; a small spooky smile;
(2) attack: leaning back a little and KICKING: one boot kicked out high and straight forward to the LEFT at the hero, the sole leading, the other boot under the body, sleeves back; eyebrows slanted down, mouth wide open;
(3) cast: it casts with the MIST SWIRL on its head: both boots side by side, the body stretched tall, the swirl swept forward so that its curled tip points LEFT toward the hero, both sleeves pressed to its sides; eyebrows slanted down, mouth open — no wind lines;
(4) hit: knocked back to the right, body bent back, boots flung toward the left; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: slumped flat on the ground like a dropped sheet, head toward the right (away from the hero), the two boots lying on their sides at the left; swirly eyes, wavy mouth;
```

### 鏡面妖（monster-1037）

```text
name: MIRROR-FACE IMP
design: a small, sly imp made of polished plates: a slim little body of flat pale silver-lavender mirror plates with rounded edges, a big diamond-shaped head whose front is one smooth mirror plate with a sly face on it, two long pointed plate ears, thin dark-violet joints between the plates, small three-fingered hands, small pointed feet, and a short tail ending in a little diamond plate. Matte like painted paper: each plate has just one soft diagonal lighter band, no bright shine. Vain and tricky.
short: a small sly imp made of flat pale silver-lavender mirror plates with dark-violet joints, a big diamond-shaped mirror-plate head with a sly face, two long pointed plate ears, small hands and a short tail with a little diamond plate at its tip
hands: BODY RULE, for every cell: two arms of normal length, two legs, two long ears, one tail with a small diamond at the tip on the right. No weapon. The diamond head keeps the same shape in every cell.
(1) idle: standing with one hand on its hip, tail curled up; a vain sly smile;
(2) attack: jumping forward to the left with a HEADBUTT, the lower point of the big diamond head leading toward the hero, arms and legs trailing back to the right; eyebrows slanted down, mouth wide open;
(3) cast: standing sideways, one arm of normal length stretched forward to the left at chest height with the palm open and flat toward the hero like holding up a mirror, the other hand behind its back; eyebrows slanted down, a sly open mouth — no light beam;
(4) hit: knocked back to the right, leaning back with one foot lifted, ears bent; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on its back, head toward the right (away from the hero), feet toward the left, tail limp; swirly eyes, wavy mouth;
```

### 水池晶精（monster-1038）

```text
name: POOL CRYSTAL FAIRY
design: a small water fairy of a crystal-flower pool: a plump droplet-shaped little body of soft aqua blue with a round face, two tiny arms without fingers, sitting inside an open flower whose six broad petals are pale pink-lavender crystal, like a water lily that is its skirt, and one small crystal bud on a curved stem on top of its head. A few flat green lily pads under the flower. Gentle but stubborn. Matte, not glassy.
short: a small plump aqua-blue droplet fairy with a round face and two tiny arms, sitting in a water-lily flower with broad pale pink-lavender crystal petals and green lily pads underneath, with one small crystal bud on a curved stem on its head
hands: FLOWER RULE, for every cell: the fairy always sits in the same crystal flower, which moves together with it as its lower body; one crystal bud on its head. No legs.
(1) idle: sitting upright in the open flower, tiny arms resting on the petals; a gentle smile;
(2) attack: the flower has closed around the lower body into a pointed bud and the whole fairy TACKLES forward to the left, tilted strongly to the left, the closed pointed petals leading toward the hero; eyebrows slanted down, mouth wide open;
(3) cast: it casts with its FLOWER: sitting very upright, all crystal petals opened wide and flat to all sides like a star, the crystal bud on its head standing straight up and opened, both tiny arms pressed to its chest; eyebrows slanted down, mouth open — no water, no glow;
(4) hit: knocked back to the right, the flower tilted backward, petals ruffled; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: tipped over on its side, the flower open toward the left, the head on the ground toward the right (away from the hero); swirly eyes, wavy mouth;
```

### 藍晶魔石（monster-1039）

```text
name: BLUE CRYSTAL MAGIC STONE
design: a living magic stone: one big, thick, upright six-sided crystal in deep soft blue with a blunt pointed top, leaning a little, with three smaller blue crystals growing at its foot on the left and the right, all standing on a rough lump of dark-grey rock, a heavy grumpy face in the middle of the big crystal with thick dark-blue eyebrow ridges, and a simple pale-blue rune carved on its forehead. No arms, no legs. Matte flat facets with two or three tones, no glassy shine. Extremely slow, but full of magic.
short: a living deep-blue six-sided upright crystal with a blunt pointed top, a grumpy face, thick eyebrow ridges, a simple pale-blue rune on its forehead, a few smaller blue crystals at its foot and a base of rough dark-grey rock
hands: BODY RULE, for every cell: ONE big crystal with the face, the same small crystals at its foot, the same dark-grey rock base, which moves together with it. NO arms, NO legs.
(1) idle: standing heavy and still; eyebrows slanted down, a grumpy straight mouth;
(2) attack: the whole stone tipping forward to the left like a falling tower to HIT the hero with the pointed top of the big crystal, strongly tilted to the left, the rear edge of the rock base lifted; mouth wide open;
(3) cast: it casts with its SMALL CRYSTALS: standing upright, the small crystals at its foot grown much longer, all of them slanting and pointing toward the LEFT at the hero like spears; eyebrows slanted down, mouth open — no glow, no flying pieces;
(4) hit: knocked back to the right, tilted backward on the edge of its rock base; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: toppled over, lying flat on the ground, the pointed top toward the right (away from the hero), the rock base toward the left; swirly eyes, wavy mouth;
```

### 晶甲騎士（monster-1040）

```text
name: CRYSTAL-ARMORED KNIGHT
design: a tall, strong knight in full armor made of thick violet-grey crystal plates with flat facets and dull steel edges, a closed helmet with a narrow eye slit and one short crystal crest, broad shoulder plates like crystal clusters, a short dark-plum cloth skirt, a broad straight sword with a pale-violet crystal blade, and a round shield made of one big faceted violet crystal with a steel rim. Matte, not glassy. Strict and brave.
short: a strong knight in full armor of thick violet-grey crystal plates with dull steel edges, a closed helmet with an eye slit and a short crystal crest, crystal-cluster shoulder plates, a short dark-plum cloth skirt, a broad sword with a pale-violet crystal blade and a round faceted violet crystal shield with a steel rim
hands: ARMS RULE, for every cell: the crystal sword is always in the arm on the LEFT side of the picture (the front arm, nearer to the hero); the round shield is always on the arm on the RIGHT side of the picture (the rear arm). They never swap. FACE EXCEPTION: the helmet is closed; the eyes are two pale dots inside the dark eye slit and there is no mouth, in every cell; the helmet is the same in every cell.
(1) idle: standing upright with feet apart, the sword held ready in front pointing up, the shield at the side;
(2) attack: stepping forward to the left with a big slash, the crystal blade swung down and pointing at the hero, the shield arm held back at the right;
(3) cast: a knight salute: standing straight, the sword held upright close in front of the helmet, the blade pointing straight up, the shield at the side — no glow;
(4) hit: knocked back to the right, leaning back with one foot lifted, sword and shield still held; the pale eyes in the slit squeezed shut drawn as > <;
(5) down: lying flat on the back, head toward the right (away from the hero), feet toward the left, sword and shield dropped on the ground; swirly pale eyes in the slit;
```

### 礦脈晶蟲（monster-1041）

```text
name: ORE-VEIN CRYSTAL BUG
design: a stout bug that eats ore: a long low oval body like a woodlouse with five smooth overlapping dark plum-grey armor plates, one short blunt teal-green crystal growing from the middle of each plate in a row along its back, a round head with two small eyes, two curved dark pincer jaws with a tiny drop of green venom color at the tips, two short antennae, and exactly SIX short thick legs. Tough and always chewing.
short: a stout low bug like a woodlouse with five overlapping dark plum-grey armor plates, a row of short blunt teal-green crystals along its back, a round head with two curved pincer jaws and six short thick legs
hands: LEG RULE, for every cell: exactly SIX short legs, three near and three far, clearly separate. JAW RULE: exactly TWO curved pincer jaws at the front of the head, pointing LEFT in cells 1 to 4. Five crystals in a row along its back in every cell.
(1) idle: standing low on six legs, jaws a little open; eyebrows slanted down, a small stubborn mouth;
(2) attack: springing forward to the left to BITE, the two pincer jaws wide open and leading toward the hero, front legs off the ground; eyebrows slanted down, mouth open;
(3) cast: it casts with the CRYSTALS on its back: head low, the back arched up high like a cat, the row of crystals grown longer and all slanting forward so that they point LEFT toward the hero; all six legs on the ground; eyebrows slanted down, mouth open — no glow;
(4) hit: knocked back to the right, the front of the body tipped up, legs waving; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: flipped over on its back, six legs up in the air. The WHOLE creature is upside down, INCLUDING THE FACE: the wavy mouth is ABOVE the two swirly eyes, the armor plates and crystals are at the bottom on the ground;
```

### 晶核人偶（monster-1042）

```text
name: CRYSTAL-CORE DOLL
design: a jointed porcelain doll moved by a crystal: a small girl-like doll with a smooth pale porcelain face, simple round rosy cheeks, straight chin-length silver-blue hair with a flat fringe, visible ball joints at elbows and wrists, a high-collared long-sleeved dark-navy dress with a wide knee-length skirt and white trim, white stockings, black shoes, a big wind-up brass key on her back, and a round window on her chest in which one pink-violet crystal core sits. Calm and expressionless.
short: a small jointed porcelain doll with a pale face, chin-length silver-blue hair with a flat fringe, a high-collared long-sleeved dark-navy dress with white trim, white stockings, a big wind-up brass key on her back and a round window on her chest with a pink-violet crystal core
hands: DOLL RULE, for every cell: two arms and two legs of normal length with ball joints, the round pink-violet crystal core on the middle of her chest, ONE brass key on her back on the right side. No weapon.
(1) idle: standing stiffly upright, arms a little away from the body; expressionless small straight mouth;
(2) attack: tipping forward to the left and swinging one stiff straight arm down like a chop at the hero, the other arm back at the right; eyebrows slanted down, small open mouth;
(3) cast: she casts with her CORE: leaning slightly back with the chest pushed forward to the left, both hands held open on either side of the crystal core on her chest, framing it, the core fully visible; eyebrows slanted down, small open mouth — no glow, no beam;
(4) hit: knocked back to the right, leaning back with one foot lifted, arms flung up stiffly; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on her back like a dropped puppet, head toward the right (away from the hero), feet toward the left, arms limp, the brass key beside her on the ground; swirly eyes, wavy mouth;
```

### 水晶王（monster-1043）

```text
name: CRYSTAL KING
design: the king of the crystals, a boss: a big, broad, majestic figure made of thick pale rose-and-amethyst crystal blocks, a square bearded face whose long beard is a bundle of blunt crystal prisms, a tall crown of five pointed golden-amber crystals, huge shoulder crystals, a heavy royal cloak of deep purple cloth with a cream fur collar, thick arms and short thick legs, and a long golden scepter topped with one large clear-blue crystal. Matte flat facets, not glassy. Dignified and a little grumpy. Much bigger than all other monsters.
short: a big broad crystal king made of thick pale rose-and-amethyst crystal blocks, with a beard of blunt crystal prisms, a tall crown of five golden-amber crystals, huge shoulder crystals, a deep-purple cloak with a cream fur collar and a long golden scepter topped with a large blue crystal
hands: SCEPTER RULE, for every cell: exactly ONE straight scepter, always held in the arm on the LEFT side of the picture (the front arm, nearer to the hero), the blue crystal at its top end; the arm on the RIGHT side of the picture (the rear arm) is always empty. The crown with five points stays on his head at the same angle in cells 1 to 4.
(1) idle: standing broad and majestic, the scepter upright on the ground on the left, the empty hand on his hip; a dignified straight mouth, eyebrows slanted down;
(2) attack: a heavy step forward to the left, the scepter swung down so that its blue crystal leads and strikes toward the hero, the empty arm back, the cloak flying; mouth wide open;
(3) cast: standing tall, the scepter raised high straight up above his head, the empty hand in a fist at his chest, the cloak spread behind him; eyebrows slanted down, mouth open in a command — no glow, no flying crystals;
(4) hit: knocked back to the right, leaning back with one foot lifted, still holding the scepter; eyes squeezed shut drawn as > <, wavy mouth;
(5) down: lying flat on his back on his cloak, head toward the right (away from the hero), feet toward the left, the crown lying on the ground beside his head, the scepter dropped beside him; swirly eyes, wavy mouth;
```

## 修圖提示詞

### 1012-cast-high

```text
Image 1 is a finished battle sheet of a swamp spider: idle, attack, cast, hit, defeated. Draw ONE new picture: a replacement for the third pose, the CAST pose, of exactly the same spider. Copy its design, colors, outline thickness, shading and proportions from the first pose of image 1.

THE CAST POSE: the spider crouches with its head low at the lower left, and lifts its big abdomen up high, so it rises above and behind the head and leans a little forward to the left. The abdomen keeps exactly the shape it has in the first pose: one simple round ball, the same size, only raised and tilted. It is NOT bent, NOT curled, NOT a hook, NOT stretched, and it has no pointed tip. Its bottom sits on the body behind the head. The three drop-shaped markings and the two-leaf sprout tilt with it.
Angry eyebrows, small open mouth with exactly two short white fangs, simple solid dark eyes.

LEGS: eight, four on each side of the body, all standing on the ground, spread like a fan and braced. Legs on the far side may be partly hidden by the head or the body, as in real perspective.

Do not copy the third pose of image 1: its abdomen is bent wrongly. Draw only this one spider, facing left, full body, nothing cropped, centered, about 85% of the image height or as wide as fits. Matte surfaces, no glossy highlights.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no shadow, no ground, no effects, no white sticker border, no text. Aspect ratio 1:1.
```

### 1012-cast-high2

```text
Image 1 is a swamp spider in its casting pose. Redraw the same picture and correct only the legs on the RIGHT side of the image. Keep everything else as it is in image 1: the head, hair and face, the big round raised abdomen with its three markings and leaf sprout, the two legs on the left side, the outline thickness, the matte shading, the view and the size. Use the slightly cooler, grayer purple of image 2.

What is wrong in image 1: only three legs are visible on the right side, and the front one grows straight out of the side of the head, next to the cheek.

RIGHT SIDE, correct: exactly FOUR legs, all visible, with four separate feet on the ground, spread like a fan from front to back. All four grow from the small furry body BEHIND the head and under the abdomen, one behind the other, never from the head, the cheek or the hair. There is a clear gap between the cheek and the front leg, and the head fur overlaps in front of the leg roots. Each leg arches up in one soft bend and comes down to the ground; all have the same length, thickness and purple and moss-green stripes. Image 2 shows the same spider in other poses: in its first pose the four legs on the right side are attached correctly, one after the other behind the head; follow that arrangement.

Ignore the bent abdomen in the third pose of image 2. Draw only the one spider of image 1, full body, nothing cropped, centered.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no shadow, no ground, no effects, no white sticker border, no text. Aspect ratio 1:1.
```

### 1012-down

```text
Image 1 is a finished row of five battle poses of the same swamp spider; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: the spider is NOT turned over any more. It stands the right way up, facing LEFT like in pose 1, and has collapsed flat onto its belly: the legs gave way, so the big purple abdomen (behind, on the right) sags low on the ground like a deflated ball, slightly flattened, the duckweed leaf on top hanging limp, and the fuzzy green head rests with its chin on the ground at the left. The head has the same shape and the same tuft as in pose 1. All EIGHT striped legs lie limp and flat on the ground, sprawled out to the sides, four on the left half and four on the right half, every foot visible and separate.
Face, the right way up: two swirly eyes, a wavy mouth below them, the same two short fangs pointing down.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. In pose 5 the creature keeps the same scale as in pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1012-down3

```text
Image 1 is a finished row of five battle poses of the same swamp spider; image 2 is its portrait. Redraw exactly the same row and correct ONE thing in pose 5, the last one (collapsed flat on its belly, swirly eyes): only SIX legs are visible there, two at the left of the head and four at the right. It must have EIGHT.
Add exactly TWO more limp striped legs, in the same style and size, lying flat on the ground behind the body: one more at the LEFT, coming out from behind the head above the two that are already there, its foot pointing up-left; and one more at the far RIGHT, coming out from behind the purple abdomen above the last one, its foot pointing right. Final count in pose 5: three at the left, five at the right, every foot visible and separate.
Everything else in pose 5 stays: the sagging abdomen, the head, the face with two fangs, the other six legs.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1012-from-gemini

```text
Redraw the spider battle sheet of image 1 in the exact art style and character design of image 2. 

Image 1 is the POSE sheet: five poses in one row, in this order: idle, attack, cast, hit, defeated. For every cell copy from image 1: the pose, the body angle, the position of the head and the abdomen, and every leg — how many there are, where each one starts, how it bends and where its foot stands.
Image 2 is the CHARACTER: the same swamp spider as it already looks in the game. Copy from image 2: the face, the two eyes, the two short white fangs, the fluffy moss-green head, the dusky-purple abdomen with three moss-green drop-shaped markings, the tiny two-leaf sprout, the striped purple and moss-green legs with small rounded green feet, and all colors. Do NOT copy the leg arrangement of image 2, it is wrong; the legs come only from image 1.
Image 3 only shows the finish of a battle sheet in this game: thick dark-brown outlines, flat matte colors with one soft shade tone. Do not copy its monster.

Image 1 is a rough paste-up: clean up its cut edges, flat patches and seams. The pale, washed-out leg on the left side in some cells is a normal leg farther back; draw it with the same solid stripes and outline as the others.
CAST cell: the spider crouches with its head low and curls its big abdomen up and forward over its head like a scorpion, aiming it at the hero on the left. The abdomen is clearly the thing it attacks with. All eight feet stay on the ground.

LEG RULE, for every cell: exactly eight legs, FOUR on the left side of the body and FOUR on the right side, raised legs included. All eight are separate and can be counted. No leg grows out of the hair, the face or the abdomen.

FACE RULE: the eyes are simple solid dark ovals. Exceptions: in the hit cell the eyes are squeezed shut like > <; in the defeated cell each eye is a spiral, one single line winding outward and open at its end, not closed rings. Exactly two fangs in every cell.

LAYOUT: one row of 5 cells of equal size, the spider at the same scale in every cell, on the same ground line, with wide empty gaps between the cells; nothing cropped. All poses face left. Aspect ratio 21:9.

Do NOT draw a white sticker border, a shadow, effects, text, numbers, frames or grid lines. Background: fully transparent (PNG with a real alpha channel), nothing behind the spider.
```

### 1012-no-pose

```text
Draw a battle sheet of the swamp spider of image 1: the same spider in five poses, in one row, in this order: idle, attack, cast, hit, defeated.

Image 1 is the CHARACTER. Copy from it: the face, the two eyes, the two short white fangs, the fluffy moss-green head with tousled fur, the big round dusky-purple abdomen with three moss-green drop-shaped markings, the tiny two-leaf sprout on top of the abdomen, the short chubby legs striped purple and moss green with small rounded green feet, all colors, and the matte watercolor-like shading. Do not copy its leg arrangement; the legs are described below.
Image 2 only shows the finish of a battle sheet in this game: thick dark-brown outlines, matte colors with one soft shade tone. Do not copy its monster.

LEGS, in every pose: exactly eight, FOUR on the left side of the body and FOUR on the right side, raised legs included. They grow from the body just behind the head, close to the ground, and spread out like a fan on each side. Each leg arches up in one soft bend and comes down to the ground. All eight are the same length and thickness, all eight feet can be seen, with a little space between them. No leg grows out of the hair, the face or the abdomen.

VIEW: seen from the front and slightly from the side. The face looks toward the lower left; the abdomen sits behind the head, higher and a little to the right. Both groups of four legs are clearly visible.

THE FIVE POSES
1. Idle: standing on all eight legs, body low, a sly little smile showing the two fangs.
2. Attack: lunging to the left to bite, head pushed forward, mouth wide open with only the two upper fangs, angry eyebrows. The front leg on each side is raised next to the head; the other six stand on the ground, three on each side.
3. Cast: crouching with the head low, all eight feet on the ground, the big abdomen curled up and forward over the head like a scorpion's tail, aimed at the hero on the left. Angry eyebrows, small open mouth.
4. Hit: knocked back, leaning to the right, eyes squeezed shut like > <, wavy mouth with the two fangs. The front leg on each side is flung up; the other six stand on the ground, three on each side.
5. Defeated: collapsed flat on its belly, not turned over, head resting on the ground. All eight legs are limp and lie flat, four spread out to the left and four to the right. Each eye is a spiral: one single line winding outward, open at its end, not closed rings. Wavy mouth with the two fangs.

FACE RULE: apart from poses 4 and 5 the eyes are simple solid dark ovals. Exactly two fangs in every pose, never any lower teeth. Matte surfaces, no glossy highlights.

LAYOUT: one row of 5 cells of equal size, the spider at the same scale in every cell, on the same ground line, with wide empty gaps between the cells; nothing cropped. Aspect ratio 21:9.

Do NOT draw a white sticker border, a shadow, effects, text, numbers, frames or grid lines. Background: fully transparent (PNG with a real alpha channel), nothing behind the spider.
```

### 1012-portrait-high

```text
Redraw the portrait of the swamp spider of image 1 as one clean, freshly drawn picture. Image 1 has been patched together and its legs look stiff; draw the whole creature again from scratch.

Keep from image 1: the character and its charm: the cheeky grin with exactly two short white fangs, the small dark eyes and thin eyebrows, the fluffy moss-green head with tousled fur, the big ROUND dusky-purple abdomen with three moss-green drop-shaped markings, the tiny two-leaf sprout on top, the chubby legs striped purple and moss green with small rounded green feet, and all colors.
Image 2 is another approved monster from the same set: match its rendering, line weight, level of detail and matte finish, but not its design.

LEGS: a spider has eight legs, four on each side of the body. They grow from the body just behind the head, close to the ground, and spread out like a fan. They look relaxed and natural: each arches up in one soft bend and comes down to the ground, with slightly different angles, and they overlap the way they would in real perspective. Legs on the far side may be partly hidden by the head or the body. No leg grows out of the hair, the face or the abdomen.

STYLE: clean, confident dark ink linework, soft light watercolor-like shading, muted natural colors, matte: no glossy shine, no highlights. Simple clean shapes, no fine fur strands, no hatching.

VIEW: full body, nothing cropped, standing, body turned to the left in a three-quarter view, face toward the lower left, abdomen behind the head, higher and to the right. Horizontally centered, feet about 2% above the bottom edge, the creature about 85% of the image height or as wide as fits.

Background: fully transparent (PNG with a real alpha channel). Nothing behind the creature: no backdrop color, no shadow, no ground, no effects, no white sticker border, no text. Aspect ratio 1:1.
```

### 1012-portrait

```text
Image 1 is a finished monster illustration of a small round spider. Redraw exactly the same picture and correct ONE mistake: it has only SEVEN legs, a spider must have EIGHT.
Add ONE more leg on the RIGHT side: right now three legs come out on the right side under the big purple abdomen; there must be FOUR on the right side, the new one being the farthest to the right and a little behind the others, with the same purple and moss-green stripes, the same thickness, the same round green foot standing on the ground, clearly separate from its neighbours with a visible gap. The four legs on the left side stay as they are. Final count: four feet on the left half and four feet on the right half, eight in total.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1012-sheet

```text
Image 1 is a finished row of five battle poses of the same spider. Image 2 shows the spider's correct design with EIGHT legs. Redraw exactly the same row and correct ONE mistake: in poses 1, 2, 3 and 4 the spider has only seven legs, it must have EIGHT.
In each of poses 1, 2, 3 and 4 add ONE more leg on the RIGHT side, coming out from under the big purple abdomen: right now three legs stand on the ground on the right side, there must be FOUR standing there, the new one the farthest to the right, a little behind the others, same stripes, same thickness, same round green foot, clearly separate with a visible gap. Pose 5 (lying on its back) stays exactly as it is.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1014-down

```text
Image 1 is a finished row of five battle poses of the same vine pumpkin; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: it is NOT turned over any more. It is the right way up, facing LEFT like in pose 1, the stem on top, and has slumped down onto the ground: the orange pumpkin sits directly on the ground, sagging wide and a little flattened, tilted slightly to the right. The two brown root feet poke out limply at the front, soles forward. The two big leaves hang down flat and wilted over its sides, the brown stem droops to the right, both green vines lie limp along the ground, one to the left and one to the right. The green moldy patches stay where they are in pose 1.
Face, the right way up, where pose 1's face is: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles.
A wavy mouth BELOW the eyes, no eyebrows.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1014-portrait

```text
Image 1 is a finished monster illustration of an old pumpkin creature. Image 2 shows the same creature in battle poses. Redraw exactly the same picture as image 1 and correct ONE mistake: its two vines end in clenched fists, but it has no hands.
Replace both fists: each of the two thick dark-green vines hangs down at its side and ends in one simple curled spiral tip, like the vines of the first figure in image 2, with one or two small curled leaves on it. No hand, no fist, no fingers anywhere.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1015-down-v1

```text
Image 1 is a finished row of five battle poses of the same marsh wolf; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: the wolf has collapsed flat onto its belly, facing LEFT like in pose 1: chest, belly and chin on the ground, the head lying at the LEFT, the bushy tail lying limp on the ground at the RIGHT. The head must have exactly the same shape and the same three-quarter view as in pose 1: one long muzzle pointing to the lower left with the nose at its end, a pointed ear on each side (the notched one as in pose 1), the ears now drooping; do not twist or deform the head and do not turn it to the right. The two front legs lie stretched forward to the left on the ground, on either side of the muzzle, the two hind legs are splayed out behind; exactly FOUR legs, all visible and separate, dark paws.
Face: two swirly eyes, a wavy mouth on the muzzle, a small pink tongue hanging out at the front.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. In pose 5 the creature keeps the same scale as in pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1015-down

```text
Image 1 is a row of five battle poses of the same marsh wolf; image 2 is its portrait. Poses 1 to 4 are finished. Pose 5, the last one (defeated, collapsed on the ground), is only a rough cut-and-paste guide: finish it as a clean drawing.
The head in pose 5 is copied from pose 1 and is CORRECT: keep its shape, size, position, view, fur markings, ears, forelock, muzzle and nose exactly. Grey-brown fur around both eyes and on the forehead; cream fur ONLY where the guide has it, on the side of the muzzle and the cheek. Do not add any more cream or white fur.
Change only the expression: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles.
The eyes sit exactly where pose 1's two eyes are, on the grey-brown fur. No angry eyebrows. The mouth stays where the guide has it, along the lower edge of the muzzle behind the nose, now a limp wavy line; a small pink tongue hangs out of the FRONT end of that mouth, just below the nose. The chin and the chest tuft rest on the ground.
Finish the body like a tired dog lying flat: the back low, the belly on the ground, the bushy tail limp on the ground at the right. Legs well formed, normal thickness, like in pose 1: the two front legs stretched forward to the left along the ground, the far paw showing in front of the chest below the muzzle, the near one lying beside it a little to the right; the near hind leg folded with a round thigh and ONE paw on the ground. The far hind leg is hidden behind the body, do not draw it. Dark paws, cream only on a short band above each paw as in pose 1.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1015-sheet

```text
Image 1 is a finished row of five battle poses of the same wolf. Redraw exactly the same row and correct ONE mistake: in pose 5 (fallen on its side, at the far right) only three legs are visible, a wolf has FOUR.
In pose 5 add the missing second FRONT leg: next to the front leg that lies on the ground beside its head, one more front leg, slightly behind it, stretched out toward the left, same pale fur and same mud-dark paw. The two hind legs at the far left stay as they are. Final count in pose 5: two front paws and two hind paws, four paws clearly separate. Poses 1 to 4 stay exactly as they are.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1016-down-v1

```text
Image 1 is a finished row of five battle poses of the same leaf beetle; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: the beetle is NOT turned over any more. It stands the right way up, facing LEFT like in pose 1, and has collapsed flat onto its belly: the legs gave way, the domed leaf shell sits low on the ground, tilted a little to one side, the tiny mushroom on top drooping to the right. The dark-brown head lies with its chin on the ground at the left, the same shape as in pose 1, ONE horn on its nose pointing left, the two antennae hanging limp. Exactly SIX short legs sprawled out flat on the ground around the body, three near and three far, every foot visible and separate.
Face, the right way up: two swirly eyes, a wavy mouth below them.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. In pose 5 the creature keeps the same scale as in pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1016-down

```text
Image 1 is a row of five battle poses of the same leaf beetle; image 2 is its portrait. Poses 1 to 4 are finished. Pose 5, the last one (defeated, collapsed on the ground), is only a rough cut-and-paste guide: finish it as a clean drawing.
Everything in the guide is copied from pose 1 and is CORRECT: the round dark-brown head in three-quarter view, the cream horn growing out of the NOSE between the eyes and the mouth exactly as in pose 1, the olive hood, the leaf shell with its two rust-colored leaves, the mushroom. Keep all of that, the same size and the same view; only let the shell sag a little lower and flatter, the mushroom lean to the right, and the two antennae hang limp to the sides on top of the hood.
Change the expression: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles.
No angry eyebrows; a wavy mouth where pose 1's mouth is.
Finish the bottom edge: the belly and the chin rest flat on the ground with a clean outline. The legs gave way: exactly THREE short dark near legs with pale toes lie sprawled flat on the ground in front of the body, one next to the head, one in the middle, one toward the back, all below the shell. The far legs are hidden behind the body: draw NO other legs, nothing sticking out behind the shell at the right end.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1016-down2

```text
Image 1 is a finished row of five battle poses of the same leaf beetle; image 2 is its portrait. Redraw exactly the same row and correct ONLY the HEAD in pose 5, the last one (collapsed flat on its belly, swirly eyes). Two things are wrong there: the HORN is missing and the head is a square box.
In pose 5 draw the head exactly like the head in pose 1: a ROUND dark-brown ball of the same size, olive leaf hood on top, and ONE thick, blunt, cream-colored HORN on its nose, curving out to the LEFT past the edge of the face, as big as in pose 1. The round head simply rests with its chin on the ground at the left. The two antennae with pale round tips hang limp from the top of the head, both on the hood, not in front of the eyes. Face: two swirly eyes, a wavy mouth below them.
Everything else in pose 5 stays: the low leaf shell, the drooping mushroom, and exactly SIX short legs sprawled flat on the ground, three near and three far, every foot visible.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1016-down3

```text
Image 1 is a finished row of five battle poses of the same leaf beetle; image 2 is its portrait. Redraw exactly the same row and correct ONE thing in pose 5, the last one (collapsed flat on its belly, swirly eyes): only FIVE feet are visible there, one at the far left under the horn, three in front, one at the far right. It must have SIX.
Add exactly ONE more limp dark leg with a pale-toed foot, in the same style and size, lying flat on the ground at the far RIGHT end behind the shell, a little above and to the right of the one that is already there. Final count in pose 5: one at the left, three in front, two at the right, every foot visible and separate.
Everything else in pose 5 stays: the round head, the cream horn, the antennae, the face, the leaf shell, the mushroom, the other five legs.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1016-sheet-v1

```text
Image 1 is a finished row of five battle poses of the same leaf beetle. Image 2 shows its correct design with SIX legs. Redraw exactly the same row and correct ONE mistake: some legs are missing, an insect must have exactly SIX short legs in every pose.
Count for every pose: THREE legs on its near side (front, middle, rear, in full color, in front) and THREE legs on its far side (front, middle, rear, slightly darker, partly behind), all six feet visible and clearly separate. Pose 1 and pose 3: add the missing sixth leg on the near side at the right end, under the rear of the shell. Pose 2 (charging): add TWO legs, one between the front pair and the rear pair on the near side and one darker one on the far side. Pose 4 (knocked back): add ONE more leg on the ground at the right, next to the rear one. Pose 5 (on its back): add ONE more leg pointing up, at the right end.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1016-sheet

```text
Image 1 is a finished row of five battle poses of the same leaf beetle. Redraw exactly the same row and correct ONE mistake: in pose 4 (knocked back, eyes shut) the beetle has EIGHT legs, it must have exactly SIX.
In pose 4 REMOVE the two small darker feet standing on the ground in the middle, between the big front foot and the foot at the far right; only empty transparent background and the belly outline remain there. What stays in pose 4: the two raised front legs, the one leg kicking to the left, and three feet on the ground (one at the left, the big one in the middle, one at the right). Final count in pose 4: six.
Poses 1, 2, 3 and 5 already have six legs and stay exactly as they are.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1021-sheet

```text
Image 1 is a finished row of five battle poses of the same skeleton soldier. Image 2 shows its correct design. Redraw exactly the same row and correct ONE mistake: the face looks like a bald person because the skull's nose is missing.
In EVERY one of the five poses add the small black upside-down-heart-shaped NOSE HOLE of a skull in the middle of the face between and just below the eyes, exactly like in image 2, and a few short simple tooth lines at the mouth so that it clearly reads as a skull. Eyes, eyebrows and mouth shapes stay as they are.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1022-down

```text
Image 1 is a row of five battle poses of the same grave robber; image 2 is his portrait. Poses 1, 2 and 3 are finished. Poses 4 (knocked back) and 5 (lying on the ground) are only a rough cut-and-paste guide: his head was copied from pose 1 and tilted. Finish poses 4 and 5 as clean drawings.
The copied head in both poses is CORRECT: keep its shape, size, position and tilt, the cap with its goggles, the hair, the ear, and above all the NOSE: a small pointed nose growing out of the middle of the face, between and just below the eyes, pointing to the left past the cheek, with its own dark line along the top edge and the bottom edge, exactly as in poses 1, 2 and 3. The face outline behind the nose is a smooth round cheek; there is no other bump on the face.
Change only the expression. Pose 4: both eyes squeezed shut like > <, no eyebrows, a wavy mouth below the nose where the grin is now, no teeth. Pose 5: each eye is ONE spiral line winding outward from the center with an open end, like a snail shell, NOT closed rings; no eyebrows; a wavy mouth below the nose where the grin is now, no teeth.
Clean up the cut edges around the head: the yellow scarf sits under the chin, the sack with the gold candlestick, the pearls and the red book stays behind the shoulder, no grey shovel leftovers behind the ear, one cap only. Bodies, arms, legs, sack and shovel stay as they are.
Poses 1, 2 and 3 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1022-sheet

```text
Image 1 is a finished row of five battle poses of the same grave robber. Image 2 shows his correct design with a small pointed nose. Redraw exactly the same row and correct ONE mistake: in pose 4 (knocked back) and pose 5 (lying on the ground) his small pointed nose is missing.
In pose 4 and pose 5 add exactly the same nose as in pose 1, pose 2 and pose 3: a SMALL pointed bump on the face outline side, skin-colored with a dark outline, sticking out only about as far as one of his eyes is tall. It is NOT a long spike, NOT a Pinocchio nose, NOT a beak. In pose 4 it sits between the eyes and the wavy mouth and points to the lower left; in pose 5 it sits between the swirly eyes and the wavy mouth and points to the left. Poses 1, 2 and 3 stay exactly as they are.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1024-down

```text
Image 1 is a row of five battle poses of the same stone-road guard; image 2 is his portrait. Poses 1, 2 and 3 are finished. Poses 4 (knocked back) and 5 (lying on the ground) are only a rough cut-and-paste guide: his head was copied from pose 1 and tilted.
The copied head in both poses is CORRECT: helmet, ear, round nose, mustache and beard stay as pasted, same shape, size, position and tilt. Do not redraw the mustache.
His MUSTACHE in poses 1, 2 and 3 is ONE single bushy piece the same brown as the beard: it starts directly under the round nose, touches the nose with no gap, spreads over both cheeks and hangs down at both ends. Only its lower edge has a thin dark line, with one small peak in the middle under the nose; its upper edge has no thick outline. It is NOT two separate leaves, lips or sausages, and there is no hole or gap between the halves.
Change ONLY the eyes. Pose 4: both eyes squeezed shut like > <, no eyebrows. Pose 5: each eye is ONE spiral line winding outward from the center with an open end, like a snail shell, NOT closed rings, both the same size, no eyebrows. Draw NO mouth at all in poses 4 and 5: the mustache hides it, as in pose 1.
Bodies, arms, legs and gear stay as they are. Clean up all cut edges and gaps around the heads so that head, neck, cape and body join naturally with clean dark outlines.
Poses 1, 2 and 3 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1024-eyes

```text
Image 1 is a row of five battle poses of the same stone-road guard; image 2 is his portrait. Everything in image 1 is finished and correct except the EYES of poses 4 and 5.
Change only the eyes and eyebrows there:
Pose 4 (knocked back): remove both eyes and both eyebrows; draw both eyes squeezed shut like > <, bold dark lines.
Pose 5 (lying on the ground): remove both eyes and both eyebrows; each eye becomes ONE spiral line winding outward from the center with an open end, like a snail shell, NOT closed rings, both the same size.
The round nose, the mustache and the beard stay exactly as they are in all poses. The mustache is one single bushy piece directly under the nose with a thin line only at its lower edge. Do not outline it, do not split it into two leaves. Draw NO mouth in poses 4 and 5: the mustache hides it.
Everything else stays exactly as it is: helmet, armor, cape, mace, shield, number of figures, order, positions, colors, sizes, dark outlines, soft matte shading and empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1024-redraw

```text
Image 1 is a row of five battle poses of the same stone-road guard; image 2 is his portrait. Poses 1, 2 and 3 are finished and correct.
Redraw poses 4 and 5 from scratch with the same body pose, gear and place as now, but with the head of pose 1: same helmet, ear, round nose, mustache and beard, same proportions, simply tilted with the body.
Pose 4: knocked back, leaning backward on one leg, stone mace on the left side, big shield on the right side. Pose 5: lying on his back on the ground, head to the right, mace and shield on the ground.
His MUSTACHE in poses 1, 2 and 3 is ONE single bushy piece the same brown as the beard: it starts directly under the round nose, touches the nose with no gap, spreads over both cheeks and hangs down at both ends. Only its lower edge has a thin dark line, with one small peak in the middle under the nose; its upper edge has no thick outline. It is NOT two separate leaves, lips or sausages, and there is no hole or gap between the halves. In poses 4 and 5 the mustache looks exactly like in pose 1.
Pose 4: both eyes squeezed shut like > <, no eyebrows. Pose 5: each eye is ONE spiral line winding outward from the center with an open end, like a snail shell, NOT closed rings, both the same size, no eyebrows. Draw NO mouth at all in poses 4 and 5: the mustache hides it, as in pose 1.
Poses 1, 2 and 3 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1025-down

```text
Image 1 is a finished row of five battle poses of the same little fire lizard; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: it is NOT turned over any more. It is the right way up, facing LEFT like in pose 1, collapsed flat onto its belly: the chin rests on the ground at the left, the head has exactly the same round shape, view and markings as in pose 1, the flame crest on top hangs limp and small, the belly lies on the ground, the tail lies limp along the ground to the right with a small weak flame at its tip. Exactly FOUR short legs sprawled flat, two front ones forward to the left, two hind ones back, every paw visible.
Face, the right way up, where pose 1's face is: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles.
A wavy mouth BELOW the eyes, with the same two small fangs pointing down.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1030-down

```text
Image 1 is a row of five battle poses of the same tower brawler; image 2 is his portrait. Poses 1, 2 and 3 are finished. Poses 4 (knocked back) and 5 (lying on the ground) are only a rough cut-and-paste guide: his head was copied from pose 1 and tilted.
The copied head in both poses is CORRECT: keep its shape, size, position and tilt, the red headband with its knot, the ear, the round nose, the beard, and above all the MUSTACHE: the red-brown mustache directly under the nose, running to both cheeks, exactly as in poses 1, 2 and 3.
Change only the expression. Pose 4: both eyes squeezed shut like > <, no eyebrows; the open grin becomes a closed wavy mouth line just below the mustache, no teeth, no tongue. Pose 5: each eye is ONE spiral line winding outward from the center with an open end, like a snail shell, NOT closed rings, both the same size, no eyebrows; the open grin becomes a closed wavy mouth line just below the mustache. The skin-colored area around the mouth between mustache and beard stays as in pose 1. The mouth line never crosses the mustache.
In pose 5 the orange flame tattoo on the near upper arm stays complete.
Bodies, arms, legs and gear stay as they are. Clean up all cut edges and gaps around the head so that head, neck and body join naturally with clean dark outlines.
Poses 1, 2 and 3 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1031-down

```text
Image 1 is a finished row of five battle poses of the same lava grub; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: it is NOT turned over any more. It is the right way up, facing LEFT like in pose 1, lying completely flat on its belly: the round orange head rests with its chin on the ground at the left, with the dark-grey rock hood and its two blunt grey horns on TOP of the head as in pose 1, tilted a little to one side; the body segments stretch out limp and flat behind it to the right, each segment with the grey plate on top and orange below.
Face, the right way up, where pose 1's face is: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles.
A wavy mouth BELOW the eyes, no eyebrows.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1036-sheet

```text
Image 1 is a finished row of five battle poses of the same walkway ghost. Image 2 shows its correct design with exactly ONE curl of mist on top of its head. Redraw exactly the same row and correct THREE mistakes:
- Pose 3 (standing straight, mouth open): it has TWO curls on its head. It must have only ONE: the long one that sweeps forward to the LEFT and ends in a small curled tip. Remove the other curl at the upper right completely.
- Pose 4 (knocked back, eyes shut): remove the two little bubbles floating beside its head.
- Pose 5 (slumped on the ground): move the two fallen brown boots to the right so that they lie directly in front of the ghost and touch the left edge of its body; there is a wide empty gap between the boots and pose 4.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1039-sheet-v1

```text
Image 1 is a finished row of five battle poses of the same living magic stone; image 2 is its portrait. Redraw exactly the same row and correct ONE mistake: in pose 3 (casting, mouth open, upright) there are FIVE small crystals at its foot; there must be exactly THREE, as in every other pose.
In pose 3 draw exactly three small crystals growing from the rock base, one at the left, one in the middle in front, one at the right. All three have grown long like spears and slant to the LEFT, tips pointing left toward the enemy. No other small crystals, no upright one.
Poses 1, 2, 4 and 5 stay exactly as they are.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1039-sheet

```text
Image 1 is a finished row of five battle poses of the same living magic stone. Redraw exactly the same row and correct ONE mistake: in pose 3 (upright, mouth open) there are FOUR slanted crystal spears at its foot, it must have exactly THREE.
In pose 3 there are two spears at the far left, one above the other. REMOVE the UPPER one of these two completely; where it was, only empty transparent background and the plain blue side of the big crystal remain. What stays in pose 3: the lower left spear, the middle spear and the right spear. Final count in pose 3: three.
Poses 1, 2, 4 and 5 stay exactly as they are.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1041-down-v2

```text
Image 1 is a finished row of five battle poses of the same ore-eating bug; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: it is NOT turned over any more. It is the right way up, facing LEFT like in pose 1, collapsed flat onto its belly: the round head has exactly the same shape and view as in pose 1 and rests with its chin on the ground at the left, the two curved pincer jaws lie open on the ground, the two antennae hang limp to the sides; the armored back with exactly FOUR green crystals on top sags low. The legs gave way: exactly THREE short light near legs (the same three big near legs pose 1 has, not two) lie sprawled flat on the ground in a row along the bottom edge of the body: the FIRST right behind the near pincer jaw, the SECOND under the middle of the shell, the THIRD under the last shell plate at the right; the far legs are hidden behind the body, do not draw them.
Face, the right way up, where pose 1's face is: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles.
A wavy mouth BELOW the eyes, no eyebrows.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1041-down

```text
Image 1 is a finished row of five battle poses of the same ore-eating bug; image 2 is its portrait. Redraw the same row and change ONLY pose 5, the last one (defeated).
New pose 5: it is NOT turned over any more. It is the right way up, facing LEFT like in pose 1, collapsed flat onto its belly: the round head has exactly the same shape and view as in pose 1 and rests with its chin on the ground at the left, the two curved pincer jaws lie open on the ground, the two antennae hang limp to the sides; the armored back with exactly FOUR green crystals on top sags low. The legs gave way: exactly THREE short light near legs lie sprawled flat on the ground in front of the body; the far legs are hidden behind the body, do not draw them.
Face, the right way up, where pose 1's face is: The dizzy eyes: in the place of each of pose 1's eyes, ONE spiral line winding outward from the center with an open end, like a snail shell; NOT closed rings, NOT a target of circles.
A wavy mouth BELOW the eyes, no eyebrows.
Poses 1, 2, 3 and 4 stay exactly as they are. Keep the number of figures, their order and positions, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Pose 5 keeps the same scale as pose 1 (same head size, same body size). Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1041-portrait

```text
Image 1 is a finished portrait of an ore-eating bug. Redraw exactly the same picture and correct ONE mistake: it has too many legs. On the near side there are now FOUR big light legs in a row; there must be exactly THREE.
Remove one of the four near legs and space the remaining three evenly under the body: one behind the head, one in the middle, one near the tail end. On the far side show exactly THREE darker feet peeking out below the belly in the gaps between the near legs. Final count: three near legs plus three far feet, six in total.
Keep EVERYTHING else exactly as it is in image 1: the same head, face, two pincer jaws with green drops, two antennae, plum-grey armor plates, exactly FOUR green crystals in a row on the back, pose, colors, thin outlines and soft shading. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1041-sheet-v1

```text
Image 1 is a finished row of five battle poses of the same ore-eating bug; image 2 is its portrait. Redraw the same row and correct these mistakes.
LEGS: this bug has exactly SIX short legs, three near (lighter) and three far (darker). In poses 1, 2 and 3 show the three near legs plus three darker far feet peeking out below the belly in the gaps between them. In pose 4 (knocked back, eyes shut) exactly six legs in total. In pose 5 (upside down) there are now too many legs: draw exactly six legs up in the air, a front row of three lighter legs and three darker ones behind them.
CRYSTALS: exactly FOUR green crystals in a row on the back in every pose, as in image 2. In pose 3 (casting) there are five now; draw four, each about twice as long as in pose 1 and all slanting strongly forward so that their tips point LEFT, over the head, toward the enemy.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1041-sheet

```text
Image 1 is a finished row of five battle poses of the same ore-eating bug. Redraw exactly the same row and correct TWO mistakes.
1. Pose 3 (mouth open, long green crystals on the back) has FIVE long crystals, it must have exactly FOUR. REMOVE the last one, the shortest, at the tail end on the right; there only the smooth rounded plum-grey armor plate remains. The other four long crystals stay, slanting to the left. Leave a clear empty gap between their tips and pose 2.
2. Pose 4 (knocked back, eyes shut) has SEVEN legs, it must have exactly SIX. REMOVE the small dark foot in the middle of the belly, the one squeezed between the raised front leg and the next light leg; only the belly outline remains there. Final count in pose 4: three light near legs, three far legs.
Poses 1, 2 and 5 already are correct and stay exactly as they are.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```

### 1043-sheet

```text
Image 1 is a finished row of five battle poses of the same crystal king; image 2 is his portrait. Redraw exactly the same row and correct ONE mistake: in pose 5 (lying on his back) there are TWO crowns, one still on his head and one on the ground. There is only ONE crown.
In pose 5 remove the crown from his HEAD: his head is bare there, a smooth rounded head made of the same rose-pink crystal with a few flat facets. The golden five-pointed crown lying on the ground beside his head stays, and so does the scepter on the ground.
Poses 1 to 4 stay exactly as they are, with the crown on his head.
Keep EVERYTHING else exactly as it is in image 1: the same number of figures in the same order and positions, the same poses, faces, colors, sizes, thick dark outlines, soft matte shading and wide empty gaps. Background: fully transparent (PNG with a real alpha channel), no backdrop color, no checkerboard, no shadow, no text. Same aspect ratio as image 1.
```
