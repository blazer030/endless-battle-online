# 戰鬥貼紙風：二階十職業（2026-12-13）

使用者（經 EBO 轉達）：「二階用新的10個職業做，立繪昨天就都產好了」。
流程、規則照 [BattleCodex.md](BattleCodex.md)、[BattleCodexTier1.md](BattleCodexTier1.md)；這份只收實際送出的全文。
由 `.design-work/work/battlemock/codex/make_tier2_doc.py` 產生，提示詞來源 `make_prompts.py`＋`jobs_tier2.py`（姿勢表）、`make_drink.py`（喝藥格）。

- 立繪：`.design-work/work/tier2-portraits/raw2/<m|f>-<職業>.png`（沒有 -v 後綴的是定稿）；魔導師（女）用 `.design-work/out/tier2-lib/f-archmage.png`。服裝見 [JobTierTwo.md](JobTierTwo.md) 第二輪。
- 第 1 步單人圖十二張都一次就對（武器在畫面左側那隻手；騎士的盾在左前臂）。
- 〔判〕武器拿法：
  - 劍士：雙手長劍，舉起與揮擊雙手握。
  - 騎士：盾綁在左前臂、每格都在；勝利格劍仍在右手（盾在左臂，換手會很怪）。
  - 魔導師、祈禱師：法杖，同術士。
  - 元素劍士：細劍、擊劍式前刺；魔法陣不畫（交給特效）。
  - 咒術師：右手短骷髏杖，藥瓶掛腰帶、左手空著；施法是雙臂前推。
- 法杖職業施法修正（2026-12-13 使用者對術士說「施法都有點像是在刺槍」「女術士舉起的動作手怪怪的」）：
  - 第一次：施法格改成站穩、杖直立略前傾、左手掌心朝怪物；舉起格改右手單手舉杖。前後對照 `.design-work/shots/staff-castfix-compare.png`。
  - 第二次（使用者：「拿法杖的角色應該還是要用法杖施法，單手持杖，杖頭往斜前方，如圖示意」）：施法格改成單手握杖身中段、手臂前伸、杖頭指向斜前上方約 45°、另一手往後張開、低而穩的站姿，寫明杖不是水平、不像長槍、不前衝；法術從杖頭出來。舉起格維持第一次。使用者附的示意圖只參考姿勢，沒有送給 Codex。三版對照 `.design-work/shots/staff-cast2-compare.png`。
  - 第三次（使用者：「拿法杖的那幾個職業另外一隻手都呈現很奇怪的方向」，確認是施法格）：施法格的空手原本寫「往身後張開」，畫出來像從背後伸出一隻手；改成空手放在腰前、手肘彎、掌心朝下、手指微張，寫明不往後伸、不在畫面左側。舉起格的空手原本張開舉在胸前像在揮手，順手改成握拳。握杖姿勢不動。前後對照 `.design-work/shots/staff-freehand-compare.png`。
  - 魔導師、祈禱師每次都跟術士一起改；咒術師在第三次一起改（短杖斜指前上方、空手在腰前）。每組都是重產一次就對。
- Codex 回的圖常帶一層半透明雜訊背景：一律 alpha < 200 歸零（`*-clean.png`）再切格。
- 喝藥格：只附該主角板子用的姿勢表（法杖職業用修正前那張，造型一樣，沿用）。
- 後製：`prep.py job <鍵> <姿勢表>`；喝藥格 `prep_extra.py`。總覽 `.design-work/shots/tier2-battle-sprites-batch1.png`。
- 使用者審查後的修正（2026-12-13，素材庫 v546）：
  - 吟遊詩人（女）「琴的弦都不見了」：Codex 畫的弦是半透明的，被 alpha < 200 歸零去掉了；這組改用 alpha < 100 歸零重新去背（`job-minstrel-f-sheet-codex-clean.png`，舊的存成 `-clean-a200.png`），姿勢表沒重產。男的弦本來就不透明，沒動。
  - 吟遊詩人（男女）喝藥格「拿琴的手也直接不見一半」：`make_drink.py` 改寫成整隻左臂露出、弦不透明（下面喝藥格全文是新的；舊的存成 `extra/drink-minstrel-<m|f>-v1.txt`）。女的一次對；男的第一次左右手對調（近側手抱琴），第二次對。
  - 刺客（男女）「只要拿一把武器就好」「有一些動作嘴巴都出現在面罩上」「喝藥的時候還是帶著面罩喝」（素材庫 v547）：
    - 舊圖待機、揮擊兩格有第二把匕首；面罩上畫了嘴的格：男的揮擊，女的施法、舉起、揮擊、受擊、閃避、倒下、勝利（喝藥格兩人都是戴著面罩喝）。
    - `jobs_tier2.py` 改成全程只有右手一把（勝利格照舊換左手舉起），外觀寫 ONE dagger；`make_prompts.py` 加 `masked` 旗標：MASK RULE（面罩一律蓋住口鼻、上面不畫嘴，表情只靠眉眼），並拿掉各格「mouth …」的描述。單人圖本來就只有一把，沒重產。
    - 嘴巴出現在大半的格子，所以整組重產；重產後和舊圖逐格比對臉（眼睛、眉毛、髮型）沒有跑掉，整張換上。男的第三次才全對（見下面各次差異），女的第一次就對、只去掉施法格的特效。
    - 第二輪（素材庫 v548）使用者看原圖：女的「除了受擊、勝利、喝藥外 武器全部都是變型的，舉起的動作更是很怪，左右手跟本變成異型」，男的「待機 集氣 受擊 閃避 倒下 勝利以外是變型的」。原因：彎刃＋「刃貼著前臂」的寫法在手垂下時被畫成分岔、在揮擊格畫成往前的鉤爪；舉起格持刀手橫過身體到對側肩膀。改法：匕首寫死成同一把單刃直刀（`jobs_tier2.py` 的 `DAGGER`），反手握一律刃從小指那側直直伸出，各格只寫刃朝上或朝下；舉起改右拳收到耳旁、左手往前，兩臂不交錯。單人圖不重產（臉會跑），用 Codex 附原圖只換匕首（`jobs/assassin-<m|f>-ref-edit.txt`）。男女姿勢表都一次就對、臉沒跑掉，整張換上（男的原本沒問題的六格也換，因為匕首形狀變了，混用會一格彎一格直）。喝藥格也照新匕首重產。對照 `.design-work/shots/assassin-dagger-compare.png`。
    - 第三輪（素材庫 v549，試做）使用者：「雖然有好不少，但我覺得反手握還是有點問題，試看看正手握小刀好了，像一階的賊那樣」。匕首外形不變（單刃直刀），只把 `DAGGER` 的握法改成正手（刃從拇指那側伸出），各格改回盜賊的寫法（`blade()` 預設：待機刀尖朝前、舉起高舉過頭、揮擊往前直刺、勝利左手舉刀刃朝上）。單人圖用 Codex 附 v548 的單人圖只改握法（`jobs/assassin-<m|f>-ref-fwd.txt`）。反手版的提示詞留在 `jobs/assassin-<m|f>-sheet-d1.txt`、`jobs_tier2-before-forward.py`，圖片原檔都沒覆蓋。對照 `.design-work/shots/assassin-forward-compare.png`。
    - 第四輪（素材庫 v550）使用者：「男刺客集氣和喝藥水的表情不太對，跟其他人都不一樣，然後舉起的動做應該要像元素劍士一樣是向後拉，短劍應該也是用刺的而不是劈的」。舉起照元素劍士改成持刀手往後拉到腰旁、刀身水平朝前；揮擊寫明直刺；男的集氣格原本閉眼 > <，寫明維持黑點眼；男的喝藥格原本是平靜閉眼加嘟嘴，改寫成跟其他人一樣的 ^ ^ 開心閉眼（`make_drink.py` 的 `HAPPY_EYES`，只套男刺客）。整張重產後只取要改的格換進去，其他格維持 v549。對照 `.design-work/shots/assassin-pullback-compare.png`。
    - 第五輪（素材庫 v551）使用者：「女刺客待機的眼睛，施法右手拿刀的握法，勝利姿勢的眼睛跟別人不同，男刺客受擊時右手手套沒了，只差這幾個」。女待機、勝利的眼睛比其他格大且看不到眉毛；女施法手指沒握實；男受擊近側前臂少了護腕。四格各自切出來，附單格請 Codex 只改那一處（`codex/cellfix/*.txt`、`cellfix.sh`），再用 `cellswap.py` 依原格高度縮放換回姿勢表（`-sheet-codex-f4.png`），其他格不動。對照 `.design-work/shots/cellfix-compare.png`、`assassin-cellfix-compare.png`。
    - 第六輪（素材庫 v552）使用者：「眼睛大小都變了…」。量過才發現原本各格眼睛一樣大（約 10×18 像素），第五輪判斷「眼睛比較大」是錯的，真正不同的是眉毛被瀏海蓋住；Codex 單格修圖又照提示詞把眼睛畫小（待機 6×12、勝利 7×14）。用 `codex/eyefix.py` 把兩格的眼睛依原格平均高度、同一倍率放大回去（保留眉毛），再用 cellswap 換回（`-sheet-codex-f5.png`）。教訓：說「眼睛不同」時先量各格眼睛的像素大小再下判斷；單格修圖的提示詞不要叫它改眼睛大小。對照 `.design-work/shots/assassin-f-eyes-compare.png`。
    - 喝藥格：面罩拉到下巴下、圍在脖子上，嘴露出來直接就瓶喝（`make_drink.py` 的 `MASK_DOWN`）。選這個而不是側身遮嘴或從面罩下緣喝，是因為 Q 版正側面看得最清楚，也最像「拉下來喝」。
  - 喝藥格「藥罐上都多了一個藥塞子，藥塞子不用留」（素材庫 v547）：喝藥格的範本寫了「with a cork stopper」，28 組裡有 16 組畫出塞子（大法師男女、刺客男女、格鬥家女、咒術師男女、騎士男、吟遊詩人男女、祈禱師男、元素劍士男、劍士男、馴獸師男女、戰士男）。`make_drink.py` 把那句換成瓶子已打開、不畫塞子（`NO_CORK`），28 組全部重產，只換上原本有塞子的 16 組；另外 12 組原本就沒畫塞子，保留舊圖（它們是用含 cork 那句的舊提示詞產的，舊句子見 `extra/drink-warrior.txt`）。對照 `.design-work/shots/drink-nocork-compare.png`。
  - 馴獸師（女）閃避格四指：`make_prompts.py` 加 HAND RULE（張開的手五指，閃避格的空手五指張開）重產整張（`job-tamer-f-sheet-codex-r2.png`），只取閃避格拼進原本那張（`codex/hybrid.py` → `job-tamer-f-sheet-hybrid.png`），其他格與臉不變。
- 刺客、吟遊詩人、格鬥家、馴獸師：拿法由使用者同意（「可以」，照設計 session 提的傾向）：
  - 刺客：原本右手一把反手彎匕首為主、左手第二把只在待機與揮擊出現；2026-12-13 使用者改成只拿一把（見下）。
  - 吟遊詩人：小豎琴固定在左臂（武器右手規則的例外），右手撥弦；施法是撥弦，揮擊是左手抓琴框敲；喝藥改右手拿瓶。
  - 格鬥家：整段武器規則換成「不拿任何東西」，施法左掌前推、揮擊右拳直拳、勝利左拳高舉。
  - 馴獸師：右手拿鞭（鞭身長約一個身高、平常捲著），老鷹只在待機、勝利兩格停在左前臂皮手套上，勝利格鞭不換手。
  - 產生器（make_prompts.py）為此加了可選欄位 `weaponRule`（整段換掉武器規則）、`gridItem`、`refPose`；其他職業的提示詞逐字不變（md5 比對過）。
  - 八張單人圖、八張姿勢表都一次就對。
- 2026-12-13 18:3x 曾碰到 Codex 額度上限（「You’ve hit your usage limit. … try again at 6:54 PM.」），停下回報後等恢復再續產。

| 鍵 | 職業 | 板子用的姿勢表 |
|---|---|---|
| swordsman-m | 劍士（男） | `job-swordsman-m-sheet-hybrid.png（第一次＋第三次的四格）` |
| swordsman-f | 劍士（女） | `job-swordsman-f-sheet-codex-r2-clean.png（第二次）` |
| knight-m | 騎士（男） | `job-knight-m-sheet-codex-r2-clean.png（第二次）` |
| knight-f | 騎士（女） | `job-knight-f-sheet-codex-clean.png` |
| archmage-m | 魔導師（男） | `job-archmage-m-sheet-codex-cf3-clean.png（空手修正版）` |
| archmage-f | 魔導師（女） | `job-archmage-f-sheet-codex-cf3-clean.png（空手修正版）` |
| spellblade-m | 元素劍士（男） | `job-spellblade-m-sheet-codex-r5-clean.png（第五次）` |
| spellblade-f | 元素劍士（女） | `job-spellblade-f-sheet-codex-r5-clean.png（第五次）` |
| priest-m | 祈禱師（男） | `job-priest-m-sheet-codex-cf3-clean.png（空手修正版）` |
| priest-f | 祈禱師（女） | `job-priest-f-sheet-codex-cf3-clean.png（空手修正版）` |
| hexer-m | 咒術師（男） | `job-hexer-m-sheet-codex-cf3-clean.png（施法修正版）` |
| minstrel-m | 吟遊詩人（男） | `job-minstrel-m-sheet-codex-clean.png` |
| minstrel-f | 吟遊詩人（女） | `job-minstrel-f-sheet-codex-clean.png` |
| fighter-m | 格鬥家（男） | `job-fighter-m-sheet-codex-clean.png` |
| fighter-f | 格鬥家（女） | `job-fighter-f-sheet-codex-clean.png` |
| tamer-m | 馴獸師（男） | `job-tamer-m-sheet-codex-clean.png` |
| tamer-f | 馴獸師（女） | `job-tamer-f-sheet-codex-clean.png` |
| assassin-m | 刺客（男） | `job-assassin-m-sheet-codex-f4.png（正手握＋舉起後拉＋單格修正）` |
| assassin-f | 刺客（女） | `job-assassin-f-sheet-codex-f5.png（正手握＋舉起後拉＋單格修正＋眼睛縮放）` |
| hexer-f | 咒術師（女） | `job-hexer-f-sheet-codex-cf3-clean.png（施法修正版）` |

## 劍士（男）（`swordsman-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male swordsman: short messy dark-teal hair, a quilted dark-red gambeson jacket with a high collar, a polished light steel breastplate with a single steel pauldron on his left shoulder, steel vambraces, a red cloth sash knotted at the hip, dark grey trousers, knee-high steel greaves and steel sabatons (no leather boots), and a long straight two-handed longsword with a simple crossguard, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the longsword, the whole figure centered with a wide margin. The longsword is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the longsword held low and forward with the tip pointing forward. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male swordsman: short messy dark-teal hair, a quilted dark-red gambeson jacket with a high collar, a polished light steel breastplate with a single steel pauldron on his left shoulder, steel vambraces, a red cloth sash knotted at the hip, dark grey trousers, knee-high steel greaves and steel sabatons (no leather boots), and a long straight two-handed longsword with a simple crossguard — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the longsword tip, the red sash ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the red sash ends trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the longsword is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) joins the grip only where a cell says "BOTH hands", otherwise it holds nothing. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the longsword tip points; follow it exactly. Note: the reference image may show the longsword in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: feet apart, knees slightly bent, the right hand holds the longsword forward at waist height with the tip pointing forward and up at the enemy (to the right), the left hand open in a guard in front of the chest; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the longsword low at his side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, red sash ends swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the longsword low at his side with the tip pointing down and back; feet planted wide, front knee slightly bent, red sash ends fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: BOTH hands on the long grip (right hand just below the crossguard, left hand near the pommel), the longsword raised high above the head, tip pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, BOTH hands on the grip, the longsword swung down and forward in a wide follow-through with the tip pointing forward at the enemy, front knee bent, red sash ends flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the longsword at his side with the tip pointing down at the ground, the left fist clenched, chest out, the red sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the longsword with the tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the longsword up in front of the chest defensively with the tip pointing up, the left hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging; the longsword is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the longsword in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the longsword high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：使用者：「雙手並沒有都握在劍柄上」「男劍士的 7 8 11，左手都只剩4根指頭」→ 舉起格寫明兩拳上下疊在護手下方的劍柄、不碰劍身；張開的手寫明五指（只列和第一次不同的行）

```text
WEAPON RULE, for every cell: the longsword is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) joins the grip only where a cell says "BOTH hands", otherwise it holds nothing; every open hand is drawn with all FIVE fingers — four fingers and a thumb, never four in total. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the longsword tip points; follow it exactly. Note: the reference image may show the longsword in the other hand — ignore that and follow this rule.
(4) wind-up: BOTH fists wrapped around the long leather grip BELOW the crossguard, stacked one directly above the other and touching: the right fist just under the crossguard, the left fist right under it near the pommel; NEITHER hand touches or holds the blade, both hands are on the handle only; the longsword raised high above the head, tip pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 3 次：使用者：「男劍士的眼睛全部都不一樣了」→ 第二次眉毛變粗、眼睛變小；加寫臉照單人圖（細眉、離眼睛有距離）。第三次只取舉起、受擊、閃避、施法四格，其他格用第一次的（codex/hybrid.py）（只列和第一次不同的行）

```text
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. Match the face of image 1 exactly: the eyebrows are THIN, short, slightly curved dark-brown strokes placed clearly ABOVE the eyes with a visible gap of skin between eyebrow and eye — never thick, never touching or overlapping the top of the eyes; the eyes keep the same small vertical black ovals as image 1. In calm cells (1 idle, 2 walk, 10 victory) the eyebrows are relaxed and level, not slanted down.
WEAPON RULE, for every cell: the longsword is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) joins the grip only where a cell says "BOTH hands", otherwise it holds nothing; every open hand is drawn with all FIVE fingers — four fingers and a thumb, never four in total. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the longsword tip points; follow it exactly. Note: the reference image may show the longsword in the other hand — ignore that and follow this rule.
(4) wind-up: BOTH fists wrapped around the long leather grip BELOW the crossguard, stacked one directly above the other and touching: the right fist just under the crossguard, the left fist right under it near the pommel; NEITHER hand touches or holds the blade, both hands are on the handle only; the longsword raised high above the head, tip pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The longsword stays in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), lowered at his side with the blade pointing down and slightly forward. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 劍士（女）（`swordsman-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female swordswoman: long wavy dark-teal hair with a small side braid tied with a thin red ribbon, a fitted dark-red quilted bodice-jacket that flares below the waist into a mid-calf split skirt of dark-red and cream panels, a cream blouse, a light steel breastplate, small rounded steel pauldrons on both shoulders, slim steel vambraces, a narrow red sash tied in a bow at the hip, slim dark grey trousers, slim knee-high steel greaves and pointed steel sabatons (no leather boots), and a slim hand-and-a-half longsword, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the longsword, the whole figure centered with a wide margin. The longsword is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the longsword held low and forward with the tip pointing forward. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female swordswoman: long wavy dark-teal hair with a small side braid tied with a thin red ribbon, a fitted dark-red quilted bodice-jacket that flares below the waist into a mid-calf split skirt of dark-red and cream panels, a cream blouse, a light steel breastplate, small rounded steel pauldrons on both shoulders, slim steel vambraces, a narrow red sash tied in a bow at the hip, slim dark grey trousers, slim knee-high steel greaves and pointed steel sabatons (no leather boots), and a slim hand-and-a-half longsword — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the longsword tip, the split skirt panels and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the split skirt panels and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the longsword is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) joins the grip only where a cell says "BOTH hands", otherwise it holds nothing. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the longsword tip points; follow it exactly. Note: the reference image may show the longsword in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: feet apart, knees slightly bent, the right hand holds the longsword forward at waist height with the tip pointing forward and up at the enemy (to the right), the left hand open in a guard in front of the chest; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the longsword low at her side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, split skirt panels and the long hair swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the longsword low at her side with the tip pointing down and back; feet planted wide, front knee slightly bent, split skirt panels and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: BOTH hands on the long grip (right hand just below the crossguard, left hand near the pommel), the longsword raised high above the head, tip pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, BOTH hands on the grip, the longsword swung down and forward in a wide follow-through with the tip pointing forward at the enemy, front knee bent, split skirt panels and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the longsword at her side with the tip pointing down at the ground, the left fist clenched, chest out, the split skirt panels and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the longsword with the tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the longsword up in front of the chest defensively with the tip pointing up, the left hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging; the longsword is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of her body, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the longsword in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the longsword high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：使用者：「女的是直接一隻手握到劍上了」→ 同男（只列和第一次不同的行）

```text
WEAPON RULE, for every cell: the longsword is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) joins the grip only where a cell says "BOTH hands", otherwise it holds nothing; every open hand is drawn with all FIVE fingers — four fingers and a thumb, never four in total. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the longsword tip points; follow it exactly. Note: the reference image may show the longsword in the other hand — ignore that and follow this rule.
(4) wind-up: BOTH fists wrapped around the long leather grip BELOW the crossguard, stacked one directly above the other and touching: the right fist just under the crossguard, the left fist right under it near the pommel; NEITHER hand touches or holds the blade, both hands are on the handle only; the longsword raised high above the head, tip pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The longsword stays in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), lowered at her side with the blade pointing down and slightly forward. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 騎士（男）（`knight-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male knight: short messy dark-teal hair, no helmet, full steel plate armor with rounded pauldrons and steel gauntlets, a deep navy-blue surcoat with a simple white shield emblem falling to the knees, a white cloth sword belt, steel greaves and sabatons, NO cape, a heater shield painted navy with a white diagonal stripe strapped to the left forearm, and a straight longsword, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the sword, the whole figure centered with a wide margin. The sword is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the sword held point-down at the side, with the heater shield on the left forearm. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male knight: short messy dark-teal hair, no helmet, full steel plate armor with rounded pauldrons and steel gauntlets, a deep navy-blue surcoat with a simple white shield emblem falling to the knees, a white cloth sword belt, steel greaves and sabatons, NO cape, a heater shield painted navy with a white diagonal stripe strapped to the left forearm, and a straight longsword — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the sword tip, the surcoat hem — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the surcoat hem trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the sword is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT forearm always carries the heater shield strapped to it, in every cell, with the shield face toward the viewer or the enemy; the left hand holds nothing else. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the sword tip points; follow it exactly. Note: the reference image may show the sword in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a firm upright stance, the right hand holds the sword forward at waist height with the tip pointing forward and up at the enemy (to the right), the shield on the left forearm held in front of the body; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the sword low at his side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, surcoat hem swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, the shield still strapped to that forearm; the right hand keeps the sword low at his side with the tip pointing down and back; feet planted wide, front knee slightly bent, surcoat hem fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the sword high above the head, the tip pointing up and back, the shield held up in front of the chest, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings across the front of his body so the sword cuts down and forward with the tip pointing at the enemy, the shield pulled back to the far side, front knee bent, surcoat hem flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the sword at his side with the tip pointing down at the ground, the shield raised high in front, chest out, the surcoat hem and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the sword with the tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the shield raised in front to block, the right hand holds the sword back with the tip pointing up, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging; the sword is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the shield rests on the ground against the front knee, still on the left forearm, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the right hand (the near arm, on the LEFT side of his body in the picture) raises the sword high with the tip pointing straight up, the shield on the left forearm held proudly at his side — the sword does NOT change hands in this cell; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：揮擊格的盾畫到畫面左側身後（像換了手臂），寫明盾留在左前臂、在畫面右側（只列和第一次不同的行）

```text
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings across the front of his body so the sword cuts down and forward with the tip pointing at the enemy; the shield stays strapped on the LEFT forearm, held at the right side of the picture just behind the sword arm (never behind the back, never on the left side of the picture), front knee bent, surcoat hem flying behind; eyebrows slanted down, mouth open in a short yell.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The sword stays in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), lowered at his side with the blade pointing down and slightly forward. The heater shield stays strapped to his LEFT forearm while that hand holds the bottle. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 騎士（女）（`knight-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female knight: long wavy dark-teal hair, no helmet, steel plate armor with rounded pauldrons on both shoulders and steel gauntlets, a navy-blue surcoat with a white shield emblem falling to the knees, a white cloth sword belt, steel greaves and sabatons (no leather boots), NO cape, a navy-and-white heater shield strapped to the left forearm, and a straight longsword, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the sword, the whole figure centered with a wide margin. The sword is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the sword held point-down at the side, with the heater shield on the left forearm. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female knight: long wavy dark-teal hair, no helmet, steel plate armor with rounded pauldrons on both shoulders and steel gauntlets, a navy-blue surcoat with a white shield emblem falling to the knees, a white cloth sword belt, steel greaves and sabatons (no leather boots), NO cape, a navy-and-white heater shield strapped to the left forearm, and a straight longsword — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the sword tip, the surcoat hem and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the surcoat hem and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the sword is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT forearm always carries the heater shield strapped to it, in every cell, with the shield face toward the viewer or the enemy; the left hand holds nothing else. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist — never a reverse grip. Each cell below says where the sword tip points; follow it exactly. Note: the reference image may show the sword in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a firm upright stance, the right hand holds the sword forward at waist height with the tip pointing forward and up at the enemy (to the right), the shield on the left forearm held in front of the body; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the sword low at her side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, surcoat hem and the long hair swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, the shield still strapped to that forearm; the right hand keeps the sword low at her side with the tip pointing down and back; feet planted wide, front knee slightly bent, surcoat hem and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the sword high above the head, the tip pointing up and back, the shield held up in front of the chest, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) swings across the front of her body so the sword cuts down and forward with the tip pointing at the enemy, the shield pulled back to the far side, front knee bent, surcoat hem and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the sword at her side with the tip pointing down at the ground, the shield raised high in front, chest out, the surcoat hem and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the sword with the tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the shield raised in front to block, the right hand holds the sword back with the tip pointing up, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging; the sword is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the shield rests on the ground against the front knee, still on the left forearm, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the right hand (the near arm, on the LEFT side of her body in the picture) raises the sword high with the tip pointing straight up, the shield on the left forearm held proudly at her side — the sword does NOT change hands in this cell; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The sword stays in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), lowered at her side with the blade pointing down and slightly forward. The heater shield stays strapped to her LEFT forearm while that hand holds the bottle. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 魔導師（男）（`archmage-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male archmage: short messy dark-teal hair, a floor-length deep violet wizard robe with simple silver star embroidery on the hems and wide sleeves, a high-collared midnight-blue mantle over the shoulders, a thin silver chain belt with a thick grimoire hanging from it, midnight-blue cloth slippers, and a tall dark wooden staff topped with a violet crystal held in a carved claw, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the staff, the whole figure centered with a wide margin. The staff is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the staff stands upright on the LEFT side of his body in the picture, base on the ground, crystal head pointing straight up. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male archmage: short messy dark-teal hair, a floor-length deep violet wizard robe with simple silver star embroidery on the hems and wide sleeves, a high-collared midnight-blue mantle over the shoulders, a thin silver chain belt with a thick grimoire hanging from it, midnight-blue cloth slippers, and a tall dark wooden staff topped with a violet crystal held in a carved claw — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the staff tip, the robe hem and mantle — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the robe hem and mantle trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the staff is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it where a cell says "both hands", otherwise it is empty. The hand wraps fully around the wooden shaft a little below the crystal head; the crystal head is always at the top end. Each cell below says where the staff crystal head points; follow it exactly. Note: the reference image may show the staff in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the staff held upright in the right hand, on the LEFT side of his body in the picture (behind him, away from the enemy), its base on the ground and the crystal head pointing straight up; the left hand (on the right side of the picture) relaxed and empty, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the staff used like a walking stick in the right hand, on the LEFT side of his body in the picture, crystal head pointing up; the left hand empty, robe hem and mantle swaying behind to the left; small smile;
(3) casting a spell: the staff thrust forward with both hands (right hand behind, left hand in front) so the crystal head points straight at the enemy; feet planted wide, front knee slightly bent, robe hem and mantle fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the staff raised high above the head with both hands, crystal head pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings across the front of his body so the crystal head points down and forward at the enemy like a club, the left hand empty, front knee bent, robe hem and mantle flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the staff held upright in the right hand, on the LEFT side of his body in the picture, crystal head pointing up, the left fist (on the right side of the picture) clenched, chest out, the robe hem and mantle and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the staff still in the right hand, on the LEFT side of his body in the picture, crystal head pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the staff held across the body defensively with both hands, crystal head pointing up and forward, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee and leaning on the staff planted in the ground with the right hand, on the LEFT side of his body in the picture, crystal head pointing up, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the staff in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the staff high, crystal head pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：法杖職業施法修正（第一次：杖直立、左手放法術）（只列和第一次不同的行）

```text
(3) casting a spell: standing firmly upright with feet planted, NOT lunging and NOT thrusting: the right hand holds the staff upright on the LEFT side of his body in the picture, raised a little so the crystal head is high above his head and tilted slightly forward toward the enemy; the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the staff never points at the enemy like a spear; feet planted wide, front knee slightly bent, robe hem and mantle fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of his body in the picture), crystal head pointing up and back, ready to swing it down; the left hand (on the right side of the picture) open in front of the chest for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 3 次：法杖職業施法修正（第二次：單手斜舉杖、杖頭放法術）（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of his body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the crystal head points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of his head, and the bottom end of the staff angles down and back past his front knee; the LEFT arm (the far arm) is swept back behind the body with the palm open for balance; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem and mantle fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of his body in the picture), crystal head pointing up and back, ready to swing it down; the left hand (on the right side of the picture) open in front of the chest for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 4 次：空手修正（施法格空手在腰前掌心朝下、舉起格握拳）（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of his body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the crystal head points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of his head, and the bottom end of the staff angles down and back past his front knee; the LEFT hand (the far arm, on the right side of the picture) is held low in front of the stomach at waist height, elbow bent, palm facing DOWN with the fingers relaxed and slightly spread, pressing down for balance — it does NOT reach backward, does NOT stick out behind the body and is NOT on the left side of the picture; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem and mantle fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of his body in the picture), crystal head pointing up and back, ready to swing it down; the LEFT hand a relaxed loose fist held in front of the stomach, elbow bent and close to the body (no raised open palm), body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The staff stays upright in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), its base on the ground and the violet crystal head pointing straight up. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 魔導師（女）（`archmage-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female archmage: long wavy dark-teal hair, a long deep violet robe with wide bell sleeves and simple silver star embroidery, a dark hooded short mantle (hood down) over the shoulders, a dark corset belt, black ankle boots, and a tall dark wooden staff topped with a violet crystal, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the staff, the whole figure centered with a wide margin. The staff is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the staff stands upright on the LEFT side of her body in the picture, base on the ground, crystal head pointing straight up. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female archmage: long wavy dark-teal hair, a long deep violet robe with wide bell sleeves and simple silver star embroidery, a dark hooded short mantle (hood down) over the shoulders, a dark corset belt, black ankle boots, and a tall dark wooden staff topped with a violet crystal — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the staff tip, the robe hem, mantle and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the robe hem, mantle and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the staff is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it where a cell says "both hands", otherwise it is empty. The hand wraps fully around the wooden shaft a little below the crystal head; the crystal head is always at the top end. Each cell below says where the staff crystal head points; follow it exactly. Note: the reference image may show the staff in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the staff held upright in the right hand, on the LEFT side of her body in the picture (behind her, away from the enemy), its base on the ground and the crystal head pointing straight up; the left hand (on the right side of the picture) relaxed and empty, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the staff used like a walking stick in the right hand, on the LEFT side of her body in the picture, crystal head pointing up; the left hand empty, robe hem, mantle and the long hair swaying behind to the left; small smile;
(3) casting a spell: the staff thrust forward with both hands (right hand behind, left hand in front) so the crystal head points straight at the enemy; feet planted wide, front knee slightly bent, robe hem, mantle and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the staff raised high above the head with both hands, crystal head pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) swings across the front of her body so the crystal head points down and forward at the enemy like a club, the left hand empty, front knee bent, robe hem, mantle and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the staff held upright in the right hand, on the LEFT side of her body in the picture, crystal head pointing up, the left fist (on the right side of the picture) clenched, chest out, the robe hem, mantle and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the staff still in the right hand, on the LEFT side of her body in the picture, crystal head pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the staff held across the body defensively with both hands, crystal head pointing up and forward, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee and leaning on the staff planted in the ground with the right hand, on the LEFT side of her body in the picture, crystal head pointing up, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the staff in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the staff high, crystal head pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：法杖職業施法修正（第一次：杖直立、左手放法術）（只列和第一次不同的行）

```text
(3) casting a spell: standing firmly upright with feet planted, NOT lunging and NOT thrusting: the right hand holds the staff upright on the LEFT side of her body in the picture, raised a little so the crystal head is high above her head and tilted slightly forward toward the enemy; the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the staff never points at the enemy like a spear; feet planted wide, front knee slightly bent, robe hem, mantle and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of her body in the picture), crystal head pointing up and back, ready to swing it down; the left hand (on the right side of the picture) open in front of the chest for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 3 次：法杖職業施法修正（第二次：單手斜舉杖、杖頭放法術）（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of her body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the crystal head points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of her head, and the bottom end of the staff angles down and back past her front knee; the LEFT arm (the far arm) is swept back behind the body with the palm open for balance; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem, mantle and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of her body in the picture), crystal head pointing up and back, ready to swing it down; the left hand (on the right side of the picture) open in front of the chest for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 4 次：空手修正（施法格空手在腰前掌心朝下、舉起格握拳）（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of her body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the crystal head points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of her head, and the bottom end of the staff angles down and back past her front knee; the LEFT hand (the far arm, on the right side of the picture) is held low in front of the stomach at waist height, elbow bent, palm facing DOWN with the fingers relaxed and slightly spread, pressing down for balance — it does NOT reach backward, does NOT stick out behind the body and is NOT on the left side of the picture; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem, mantle and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of her body in the picture), crystal head pointing up and back, ready to swing it down; the LEFT hand a relaxed loose fist held in front of the stomach, elbow bent and close to the body (no raised open palm), body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The staff stays upright in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), its base on the ground and the violet crystal head pointing straight up. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 元素劍士（男）（`spellblade-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male spellblade: short messy dark-teal hair, a high-collared midnight-indigo long coat opening into long split tails below the waist with a silver rune-embroidered edge, a cream fencing doublet, a short indigo shoulder cape, small steel pauldrons on both shoulders and steel vambraces, slim black trousers, black knee-high riding boots, and a slender rapier with a steel swept-hilt guard and a small violet gem, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the rapier, the whole figure centered with a wide margin. The rapier is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the rapier held low and forward with the tip pointing forward. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male spellblade: short messy dark-teal hair, a high-collared midnight-indigo long coat opening into long split tails below the waist with a silver rune-embroidered edge, a cream fencing doublet, a short indigo shoulder cape, small steel pauldrons on both shoulders and steel vambraces, slim black trousers, black knee-high riding boots, and a slender rapier with a steel swept-hilt guard and a small violet gem — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the rapier tip, the coat tails and shoulder cape — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the coat tails and shoulder cape trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the rapier is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) holds nothing: it is open or a fist as each cell says. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist, the swept-hilt guard around the fist — never a reverse grip. Each cell below says where the rapier tip points; follow it exactly. Note: the reference image may show the rapier in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a fencer's stance side-on, the right hand holds the rapier forward at chest height with the tip pointing straight at the enemy (to the right), the left hand raised open at shoulder height behind; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the rapier low at his side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, coat tails and shoulder cape swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the rapier low at his side with the tip pointing down and back; feet planted wide, front knee slightly bent, coat tails and shoulder cape fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand draws the rapier back beside the head with the tip pointing forward at the enemy, ready to thrust, the left hand open in front of the chest; eyebrows slanted down, mouth a short firm line;
(5) strike: a long fencing lunge: the right arm (from the shoulder on the LEFT side of his body in the picture) extends fully forward with the rapier tip thrusting straight at the enemy, the left hand raised open behind, front knee deeply bent, coat tails and shoulder cape flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the rapier at his side with the tip pointing down at the ground, the left fist clenched, chest out, the coat tails and shoulder cape and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the rapier with the tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the rapier up in front of the chest defensively with the tip pointing up, the left hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging; the rapier is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the rapier in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the rapier high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：舉起格劍身橫過臉、集氣格閉眼 > <；改成劍舉到頭頂上方、眼睛照常（只列和第一次不同的行）

```text
(4) wind-up: the right arm raised high above the head, elbow bent, the rapier held up and back with the tip pointing up and slightly forward — the whole blade is ABOVE the head and never crosses the face; the left hand open in front of the chest; eyebrows slanted down, mouth a short firm line;
(6) skill power-up: the right hand holds the rapier at his side with the tip pointing down at the ground, the left fist clenched, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > <, the coat tails and shoulder cape and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
```

### 第 2 步第 3 次：使用者：「刺劍，舉起的動作應該是手往後拉在前刺」「揮擊時是前刺沒有問題，不過男的變成換左手了」→ 舉起改持劍手後拉到腰旁、劍身水平朝前；揮擊寫明持劍是近側手、畫在胸前，空手往後下擺到臀高（只列和第一次不同的行）

```text
(4) wind-up: coiled to thrust, NOT raised overhead: the RIGHT hand (the near arm) pulls the rapier straight BACK — the elbow bent and drawn back behind his body, the hilt pulled back beside his right hip at waist height — while the blade stays level, pointing FORWARD at the enemy (to the right) along the front of his body, the tip at chest height; the weight on the back leg, front knee slightly bent; the LEFT hand (the far arm) relaxed and slightly open, held low in front of the stomach for balance, elbow bent — not raised; eyebrows slanted down, mouth a short firm line;
(5) strike: a long fencing lunge: the rapier is in the RIGHT hand — the arm NEARER to the viewer, its shoulder on the LEFT side of his body in the picture — and that near arm extends fully forward at shoulder height, drawn IN FRONT of the chest and overlapping the torso, with the rapier tip thrusting straight at the enemy (to the right); the LEFT arm (the far arm) swings DOWN and BACK behind his body as a counterweight, roughly in line with the back leg: the elbow almost straight, the open hand relaxed at about hip height behind his back, palm facing down and back — it is NOT raised above the shoulder, NOT bent up beside the head and NOT held out in front of the body; front knee deeply bent, back leg straight, coat tails and shoulder cape flying behind; eyebrows slanted down, mouth open in a short yell.
(6) skill power-up: the right hand holds the rapier at his side with the tip pointing down at the ground, the left fist clenched, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > <, the coat tails and shoulder cape and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
```

### 第 2 步第 4 次：使用者：「揮擊左手的位子還是很怪，女的甚至像是從右手長出左手」→ 左手收到背後被身體擋住，整格只畫持劍的右手（只列和第一次不同的行）

```text
(4) wind-up: coiled to thrust, NOT raised overhead: the RIGHT hand (the near arm) pulls the rapier straight BACK — the elbow bent and drawn back behind his body, the hilt pulled back beside his right hip at waist height — while the blade stays level, pointing FORWARD at the enemy (to the right) along the front of his body, the tip at chest height; the weight on the back leg, front knee slightly bent; the LEFT hand (the far arm) relaxed and slightly open, held low in front of the stomach for balance, elbow bent — not raised; eyebrows slanted down, mouth a short firm line;
(5) strike: a long fencing lunge: the rapier is in the RIGHT hand — the arm NEARER to the viewer, its shoulder on the LEFT side of his body in the picture — and that near arm extends fully forward at shoulder height, drawn IN FRONT of the chest and overlapping the torso, with the rapier tip thrusting straight at the enemy (to the right); the LEFT arm (the far arm, its shoulder on the far side of the torso) is bent and tucked behind his back, completely hidden by the torso and the coat — NO second hand is visible anywhere in this cell: no open hand, no fist, nothing attached to or growing out of the right arm, nothing behind the hip on the left side of the picture; only ONE arm and ONE hand are drawn, the right one holding the rapier; front knee deeply bent, back leg straight, coat tails and shoulder cape flying behind; eyebrows slanted down, mouth open in a short yell.
(6) skill power-up: the right hand holds the rapier at his side with the tip pointing down at the ground, the left fist clenched, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > <, the coat tails and shoulder cape and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The rapier stays in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), lowered at his side with the blade pointing down and slightly forward. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 元素劍士（女）（`spellblade-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female spellblade: long wavy dark-teal hair half tied up with an indigo ribbon, a fitted midnight-indigo riding coat with a flared knee-length skirt open at the front and a silver rune-embroidered edge, a cream high-necked blouse with a small ruffle, a short indigo shoulder cape, small steel pauldrons on both shoulders and slim steel vambraces, slim black trousers, black knee-high riding boots, and a slender rapier with a steel swept-hilt guard and a small violet gem, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the rapier, the whole figure centered with a wide margin. The rapier is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the rapier held low and forward with the tip pointing forward. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female spellblade: long wavy dark-teal hair half tied up with an indigo ribbon, a fitted midnight-indigo riding coat with a flared knee-length skirt open at the front and a silver rune-embroidered edge, a cream high-necked blouse with a small ruffle, a short indigo shoulder cape, small steel pauldrons on both shoulders and slim steel vambraces, slim black trousers, black knee-high riding boots, and a slender rapier with a steel swept-hilt guard and a small violet gem — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the rapier tip, the coat skirt, shoulder cape and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the coat skirt, shoulder cape and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the rapier is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) holds nothing: it is open or a fist as each cell says. ONE grip only, a forward hammer grip: the fingers wrap fully around the handle, the handle sits completely inside the fist with no gap between hand and handle, and the blade comes out of the thumb side of the fist, the swept-hilt guard around the fist — never a reverse grip. Each cell below says where the rapier tip points; follow it exactly. Note: the reference image may show the rapier in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a fencer's stance side-on, the right hand holds the rapier forward at chest height with the tip pointing straight at the enemy (to the right), the left hand raised open at shoulder height behind; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the rapier low at her side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, coat skirt, shoulder cape and the long hair swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the rapier low at her side with the tip pointing down and back; feet planted wide, front knee slightly bent, coat skirt, shoulder cape and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand draws the rapier back beside the head with the tip pointing forward at the enemy, ready to thrust, the left hand open in front of the chest; eyebrows slanted down, mouth a short firm line;
(5) strike: a long fencing lunge: the right arm (from the shoulder on the LEFT side of her body in the picture) extends fully forward with the rapier tip thrusting straight at the enemy, the left hand raised open behind, front knee deeply bent, coat skirt, shoulder cape and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the rapier at her side with the tip pointing down at the ground, the left fist clenched, chest out, the coat skirt, shoulder cape and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the rapier with the tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the rapier up in front of the chest defensively with the tip pointing up, the left hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging; the rapier is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of her body, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the rapier in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the rapier high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：同男（只列和第一次不同的行）

```text
(4) wind-up: the right arm raised high above the head, elbow bent, the rapier held up and back with the tip pointing up and slightly forward — the whole blade is ABOVE the head and never crosses the face; the left hand open in front of the chest; eyebrows slanted down, mouth a short firm line;
(6) skill power-up: the right hand holds the rapier at her side with the tip pointing down at the ground, the left fist clenched, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > <, the coat skirt, shoulder cape and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
```

### 第 2 步第 3 次：使用者：「女的手左手在後面的位子很怪」→ 同男；第三次受擊格畫成三隻手，同一份提示詞再產一次就對（只列和第一次不同的行）

```text
(4) wind-up: coiled to thrust, NOT raised overhead: the RIGHT hand (the near arm) pulls the rapier straight BACK — the elbow bent and drawn back behind her body, the hilt pulled back beside her right hip at waist height — while the blade stays level, pointing FORWARD at the enemy (to the right) along the front of her body, the tip at chest height; the weight on the back leg, front knee slightly bent; the LEFT hand (the far arm) relaxed and slightly open, held low in front of the stomach for balance, elbow bent — not raised; eyebrows slanted down, mouth a short firm line;
(5) strike: a long fencing lunge: the rapier is in the RIGHT hand — the arm NEARER to the viewer, its shoulder on the LEFT side of her body in the picture — and that near arm extends fully forward at shoulder height, drawn IN FRONT of the chest and overlapping the torso, with the rapier tip thrusting straight at the enemy (to the right); the LEFT arm (the far arm) swings DOWN and BACK behind her body as a counterweight, roughly in line with the back leg: the elbow almost straight, the open hand relaxed at about hip height behind her back, palm facing down and back — it is NOT raised above the shoulder, NOT bent up beside the head and NOT held out in front of the body; front knee deeply bent, back leg straight, coat skirt, shoulder cape and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.
(6) skill power-up: the right hand holds the rapier at her side with the tip pointing down at the ground, the left fist clenched, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > <, the coat skirt, shoulder cape and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
```

### 第 2 步第 4 次：同男（只列和第一次不同的行）

```text
(4) wind-up: coiled to thrust, NOT raised overhead: the RIGHT hand (the near arm) pulls the rapier straight BACK — the elbow bent and drawn back behind her body, the hilt pulled back beside her right hip at waist height — while the blade stays level, pointing FORWARD at the enemy (to the right) along the front of her body, the tip at chest height; the weight on the back leg, front knee slightly bent; the LEFT hand (the far arm) relaxed and slightly open, held low in front of the stomach for balance, elbow bent — not raised; eyebrows slanted down, mouth a short firm line;
(5) strike: a long fencing lunge: the rapier is in the RIGHT hand — the arm NEARER to the viewer, its shoulder on the LEFT side of her body in the picture — and that near arm extends fully forward at shoulder height, drawn IN FRONT of the chest and overlapping the torso, with the rapier tip thrusting straight at the enemy (to the right); the LEFT arm (the far arm, its shoulder on the far side of the torso) is bent and tucked behind her back, completely hidden by the torso and the coat — NO second hand is visible anywhere in this cell: no open hand, no fist, nothing attached to or growing out of the right arm, nothing behind the hip on the left side of the picture; only ONE arm and ONE hand are drawn, the right one holding the rapier; front knee deeply bent, back leg straight, coat skirt, shoulder cape and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.
(6) skill power-up: the right hand holds the rapier at her side with the tip pointing down at the ground, the left fist clenched, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > <, the coat skirt, shoulder cape and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The rapier stays in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), lowered at her side with the blade pointing down and slightly forward. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 祈禱師（男）（`priest-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male priest: short messy dark-teal hair, a long white linen robe with a plain pale-ochre border, a deep blue stole with small sun motifs, a short white hooded capelet (hood down), a white rope belt with a small prayer book, tan sandals, and a slender silver staff topped with a sun-shaped ornament, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the staff, the whole figure centered with a wide margin. The staff is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the staff stands upright on the LEFT side of his body in the picture, base on the ground, sun ornament pointing straight up. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male priest: short messy dark-teal hair, a long white linen robe with a plain pale-ochre border, a deep blue stole with small sun motifs, a short white hooded capelet (hood down), a white rope belt with a small prayer book, tan sandals, and a slender silver staff topped with a sun-shaped ornament — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the staff tip, the robe hem and stole ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the robe hem and stole ends trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the staff is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it where a cell says "both hands", otherwise it is empty. The hand wraps fully around the wooden shaft a little below the sun ornament; the sun ornament is always at the top end. Each cell below says where the staff sun ornament points; follow it exactly. Note: the reference image may show the staff in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the staff held upright in the right hand, on the LEFT side of his body in the picture (behind him, away from the enemy), its base on the ground and the sun ornament pointing straight up; the left hand (on the right side of the picture) relaxed and empty, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the staff used like a walking stick in the right hand, on the LEFT side of his body in the picture, sun ornament pointing up; the left hand empty, robe hem and stole ends swaying behind to the left; small smile;
(3) casting a spell: the staff thrust forward with both hands (right hand behind, left hand in front) so the sun ornament points straight at the enemy; feet planted wide, front knee slightly bent, robe hem and stole ends fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the staff raised high above the head with both hands, sun ornament pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings across the front of his body so the sun ornament points down and forward at the enemy like a club, the left hand empty, front knee bent, robe hem and stole ends flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the staff held upright in the right hand, on the LEFT side of his body in the picture, sun ornament pointing up, the left fist (on the right side of the picture) clenched, chest out, the robe hem and stole ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the staff still in the right hand, on the LEFT side of his body in the picture, sun ornament pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the staff held across the body defensively with both hands, sun ornament pointing up and forward, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee and leaning on the staff planted in the ground with the right hand, on the LEFT side of his body in the picture, sun ornament pointing up, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the staff in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the staff high, sun ornament pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：法杖職業施法修正（第一次：杖直立、左手放法術）（只列和第一次不同的行）

```text
(3) casting a spell: standing firmly upright with feet planted, NOT lunging and NOT thrusting: the right hand holds the staff upright on the LEFT side of his body in the picture, raised a little so the sun ornament is high above his head and tilted slightly forward toward the enemy; the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the staff never points at the enemy like a spear; feet planted wide, front knee slightly bent, robe hem and stole ends fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of his body in the picture), sun ornament pointing up and back, ready to swing it down; the left hand (on the right side of the picture) open in front of the chest for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 3 次：法杖職業施法修正（第二次：單手斜舉杖、杖頭放法術）（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of his body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the sun ornament points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of his head, and the bottom end of the staff angles down and back past his front knee; the LEFT arm (the far arm) is swept back behind the body with the palm open for balance; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem and stole ends fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of his body in the picture), sun ornament pointing up and back, ready to swing it down; the left hand (on the right side of the picture) open in front of the chest for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 4 次：空手修正（施法格空手在腰前掌心朝下、舉起格握拳）（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of his body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the sun ornament points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of his head, and the bottom end of the staff angles down and back past his front knee; the LEFT hand (the far arm, on the right side of the picture) is held low in front of the stomach at waist height, elbow bent, palm facing DOWN with the fingers relaxed and slightly spread, pressing down for balance — it does NOT reach backward, does NOT stick out behind the body and is NOT on the left side of the picture; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem and stole ends fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of his body in the picture), sun ornament pointing up and back, ready to swing it down; the LEFT hand a relaxed loose fist held in front of the stomach, elbow bent and close to the body (no raised open palm), body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The staff stays upright in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), its base on the ground and the sun ornament pointing straight up. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 祈禱師（女）（`priest-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female priestess: long wavy dark-teal hair, a long white linen robe reaching the ankles with a plain pale-ochre border, a deep blue stole with small sun motifs, a short white hooded capelet (hood down), a white rope belt with a small prayer book, tan sandals, and a slender silver staff topped with a sun-shaped ornament, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the staff, the whole figure centered with a wide margin. The staff is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the staff stands upright on the LEFT side of her body in the picture, base on the ground, sun ornament pointing straight up. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female priestess: long wavy dark-teal hair, a long white linen robe reaching the ankles with a plain pale-ochre border, a deep blue stole with small sun motifs, a short white hooded capelet (hood down), a white rope belt with a small prayer book, tan sandals, and a slender silver staff topped with a sun-shaped ornament — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the staff tip, the robe hem, stole ends and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the robe hem, stole ends and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the staff is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) only joins it where a cell says "both hands", otherwise it is empty. The hand wraps fully around the wooden shaft a little below the sun ornament; the sun ornament is always at the top end. Each cell below says where the staff sun ornament points; follow it exactly. Note: the reference image may show the staff in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the staff held upright in the right hand, on the LEFT side of her body in the picture (behind her, away from the enemy), its base on the ground and the sun ornament pointing straight up; the left hand (on the right side of the picture) relaxed and empty, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the staff used like a walking stick in the right hand, on the LEFT side of her body in the picture, sun ornament pointing up; the left hand empty, robe hem, stole ends and the long hair swaying behind to the left; small smile;
(3) casting a spell: the staff thrust forward with both hands (right hand behind, left hand in front) so the sun ornament points straight at the enemy; feet planted wide, front knee slightly bent, robe hem, stole ends and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the staff raised high above the head with both hands, sun ornament pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) swings across the front of her body so the sun ornament points down and forward at the enemy like a club, the left hand empty, front knee bent, robe hem, stole ends and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the staff held upright in the right hand, on the LEFT side of her body in the picture, sun ornament pointing up, the left fist (on the right side of the picture) clenched, chest out, the robe hem, stole ends and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the staff still in the right hand, on the LEFT side of her body in the picture, sun ornament pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the staff held across the body defensively with both hands, sun ornament pointing up and forward, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee and leaning on the staff planted in the ground with the right hand, on the LEFT side of her body in the picture, sun ornament pointing up, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the staff in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the staff high, sun ornament pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：法杖職業施法修正（第一次：杖直立、左手放法術）（只列和第一次不同的行）

```text
(3) casting a spell: standing firmly upright with feet planted, NOT lunging and NOT thrusting: the right hand holds the staff upright on the LEFT side of her body in the picture, raised a little so the sun ornament is high above her head and tilted slightly forward toward the enemy; the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the staff never points at the enemy like a spear; feet planted wide, front knee slightly bent, robe hem, stole ends and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of her body in the picture), sun ornament pointing up and back, ready to swing it down; the left hand (on the right side of the picture) open in front of the chest for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 3 次：法杖職業施法修正（第二次：單手斜舉杖、杖頭放法術）（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of her body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the sun ornament points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of her head, and the bottom end of the staff angles down and back past her front knee; the LEFT arm (the far arm) is swept back behind the body with the palm open for balance; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem, stole ends and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of her body in the picture), sun ornament pointing up and back, ready to swing it down; the left hand (on the right side of the picture) open in front of the chest for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 第 2 步第 4 次：空手修正（施法格空手在腰前掌心朝下、舉起格握拳）（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE STAFF, not the bare hand: the right hand (from the shoulder on the LEFT side of her body in the picture) grips the MIDDLE of the staff shaft and that arm is stretched forward toward the enemy, so the staff is held diagonally — the sun ornament points forward and UP at about 45 degrees toward the upper right of the picture, well above and in front of her head, and the bottom end of the staff angles down and back past her front knee; the LEFT hand (the far arm, on the right side of the picture) is held low in front of the stomach at waist height, elbow bent, palm facing DOWN with the fingers relaxed and slightly spread, pressing down for balance — it does NOT reach backward, does NOT stick out behind the body and is NOT on the left side of the picture; knees a little bent in a low, firm stance, the cloak and robe swept back; the staff is NOT level and NOT thrust like a spear, with no lunge; feet planted wide, front knee slightly bent, robe hem, stole ends and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand alone raises the staff high above and behind the head (from the shoulder on the LEFT side of her body in the picture), sun ornament pointing up and back, ready to swing it down; the LEFT hand a relaxed loose fist held in front of the stomach, elbow bent and close to the body (no raised open palm), body leaning back; eyebrows slanted down, mouth a short firm line;
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The staff stays upright in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), its base on the ground and the sun ornament pointing straight up. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 咒術師（男）（`hexer-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male hexer: short messy dark-teal hair, ragged layered plum-purple and moss-green linen robes with frayed uneven hems, a tattered dark shawl, the hood down, a knotted rope belt hung with bone charms and small corked glass vials, feet wrapped in grey bandages in rope-soled sandals, and a short crooked black wooden wand tipped with a small carved skull, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the wand, the whole figure centered with a wide margin. The wand is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the wand held low and forward with the skull tip pointing forward. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right. The left hand holds no vial; the vials hang on the rope belt.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male hexer: short messy dark-teal hair, ragged layered plum-purple and moss-green linen robes with frayed uneven hems, a tattered dark shawl, the hood down, a knotted rope belt hung with bone charms and small corked glass vials, feet wrapped in grey bandages in rope-soled sandals, and a short crooked black wooden wand tipped with a small carved skull — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the wand tip, the ragged robe hems and shawl — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the ragged robe hems and shawl trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the wand is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) holds nothing; the small glass vials stay hanging on the rope belt. The fist wraps around the handle end of the short wand; the small carved skull is always at the far tip. The wand is short (about forearm length) and crooked, and it never changes size. Each cell below says where the wand skull tip points; follow it exactly. Note: the reference image may show the wand in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a slightly hunched, sly stance, the right hand holds the wand forward at waist height with the skull tip pointing forward and up at the enemy (to the right), the left hand relaxed with curled fingers; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the wand low at his side with the skull tip pointing forward and down, the left hand swinging, ragged robe hems and shawl swaying behind to the left; small smile;
(3) casting a spell: the right arm (from the shoulder on the LEFT side of his body in the picture) thrust straight forward so the skull tip points straight at the enemy, the left hand open with fingers spread just behind the wand hand, both arms reaching toward the enemy; feet planted wide, front knee slightly bent, ragged robe hems and shawl fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the wand high above the head, the skull tip pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings the wand down and forward in an overhand chop so the skull tip strikes toward the enemy, the left fist pulled back, front knee bent, ragged robe hems and shawl flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the wand close to the chest with the skull tip pointing up, the left hand clawed in front, shoulders hunched, chest out, the ragged robe hems and shawl and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the wand with the skull tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the wand up in front of the chest with the skull tip pointing up, the left hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, sitting slumped on the ground, the right hand still loosely holding the wand on the LEFT side of his body in the picture, the skull tip touching the ground, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the wand in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the wand high with the skull tip pointing straight up, the right fist on the hip, a sly grin; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：施法、揮擊格空著的手畫在畫面左側身後（像短杖換到左手）（只列和第一次不同的行）

```text
(3) casting a spell: the right arm (from the shoulder on the LEFT side of his body in the picture) crosses in front of the chest and thrusts straight forward so the skull tip points straight at the enemy; the LEFT hand (the far arm, on the RIGHT side of the picture) is open with fingers spread just above the wand arm, also reaching forward; no hand is left behind on the left side of the picture; feet planted wide, front knee slightly bent, ragged robe hems and shawl fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings the wand down and forward in an overhand chop across the front of his body so the skull tip strikes toward the enemy; the LEFT fist (the far arm) is pulled back by the far hip, on the RIGHT side of the picture behind the body; front knee bent, ragged robe hems and shawl flying behind; eyebrows slanted down, mouth open in a short yell.
```

### 第 2 步第 3 次：揮擊格仍有一個空拳在身前；改成另一手藏到身後（只列和第一次不同的行）

```text
(3) casting a spell: the right arm (from the shoulder on the LEFT side of his body in the picture) crosses in front of the chest and thrusts straight forward so the skull tip points straight at the enemy; the LEFT hand (the far arm, on the RIGHT side of the picture) is open with fingers spread just above the wand arm, also reaching forward; no hand is left behind on the left side of the picture; feet planted wide, front knee slightly bent, ragged robe hems and shawl fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings the wand down and forward in an overhand chop so the skull tip strikes toward the enemy: the shoulder of the wand arm is on the LEFT side of the picture and the arm crosses diagonally OVER the chest; the other (left, far) arm is tucked behind the body and hidden — there is NO empty fist in front of the body or on the left side of the picture; front knee bent, ragged robe hems and shawl flying behind; eyebrows slanted down, mouth open in a short yell.
```

### 第 2 步第 4 次：比照法杖：施法改短杖斜指前上方、空手在腰前；舉起格空手握拳（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE WAND: the right arm (from the shoulder on the LEFT side of his body in the picture) is stretched forward and up toward the enemy, the wand held at its handle and pointing diagonally forward and UP at about 45 degrees so the skull tip is toward the upper right of the picture, above head height; the LEFT hand (the far arm, on the right side of the picture) is held low in front of the stomach at waist height, elbow bent, palm facing DOWN with the fingers relaxed and slightly spread, pressing down for balance — it does NOT reach backward, does NOT stick out behind the body and is NOT on the left side of the picture; knees a little bent in a low, firm stance, the rags swept back; the wand is NOT level and NOT thrust like a dagger, with no lunge; feet planted wide, front knee slightly bent, ragged robe hems and shawl fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the wand high above the head, the skull tip pointing up and back, the LEFT hand a relaxed loose fist held in front of the stomach, elbow bent and close to the body, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) swings the wand down and forward in an overhand chop so the skull tip strikes toward the enemy: the shoulder of the wand arm is on the LEFT side of the picture and the arm crosses diagonally OVER the chest; the other (left, far) arm is tucked behind the body and hidden — there is NO empty fist in front of the body or on the left side of the picture; front knee bent, ragged robe hems and shawl flying behind; eyebrows slanted down, mouth open in a short yell.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The short skull-tipped wand stays in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), lowered at his side with the skull tip pointing down. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 吟遊詩人（男）（`minstrel-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male minstrel: short messy dark-teal hair under a wide-brimmed burgundy hat with a long cream feather, a wine-red velvet doublet with puffed sleeves showing mustard-yellow lining, cream shirt cuffs, a short burgundy cape over one shoulder, striped burgundy-and-cream hose, a thin yellow braided cord belt, pointed burgundy shoes with brass buckles, and a small wooden lap harp, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed pose holding the small lap harp in the crook of the LEFT arm (the far arm, on the right side of the picture) with the right hand plucking the strings, the whole figure centered with a wide margin. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male minstrel: short messy dark-teal hair under a wide-brimmed burgundy hat with a long cream feather, a wine-red velvet doublet with puffed sleeves showing mustard-yellow lining, cream shirt cuffs, a short burgundy cape over one shoulder, striped burgundy-and-cream hose, a thin yellow braided cord belt, pointed burgundy shoes with brass buckles, and a small wooden lap harp — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the whole harp, the cape and hat feather — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the cape and hat feather trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

HARP RULE, for every cell: the small wooden lap harp is ALWAYS held by his LEFT arm (in this right-facing three-quarter view the far arm, on the right side of his body in the picture, toward the enemy), never switching to the other arm; the RIGHT hand (the near arm) is free and plucks the strings where a cell says so. The harp is one rigid object: a curved wooden neck, a straight front pillar and a slanted soundbox with a few strings — it never bends, breaks, doubles or changes size, about as tall as the head and torso together. Note: the reference image may show the harp differently — follow this rule.

Row 1:
(1) idle battle stance: the harp held upright in the crook of the left arm in front of his body, the right hand resting on the strings, a light sway; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the harp tucked under the left arm, the right hand swinging, a jaunty step, cape and hat feather swaying behind to the left; small smile;
(3) casting a spell: playing a spell: the harp raised up in front of the chest by the left arm and tilted toward the enemy, the right hand plucking the strings energetically; feet planted wide, front knee slightly bent, cape and hat feather fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the LEFT hand grips the harp by the top of its frame and lifts it up and back over his left shoulder, ready to swing; the right hand open in front for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the LEFT hand swings the harp by its frame forward and down at the enemy like a club, the harp soundbox leading; the right hand pulled back; front knee bent, cape and hat feather flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the harp hugged close to the chest by the left arm, the right hand strumming one strong chord, chest out, the cape and hat feather and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the harp still held by the left arm); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the harp held safe against the chest with the left arm, the right hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, sitting slumped on the ground, the harp lying across his lap, still held loosely by the left arm, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the left arm raises the harp high above the head, the right hand waving happily; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The small wooden lap harp is held upright against his chest by his LEFT arm (the far arm, on the right side of his body in the picture): that WHOLE arm is visible and connected — the sleeve from the shoulder, the bent elbow, the forearm wrapped around the front of the harp, and the hand with five fingers gripping the harp frame; no part of that arm is hidden behind the harp or the body. The harp shows 6 to 8 clearly visible thin cream-colored strings, drawn fully opaque, running between its frame. The RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 吟遊詩人（女）（`minstrel-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female minstrel: long wavy dark-teal hair under a small feathered burgundy cap tilted on her head, a wine-red velvet bodice with puffed sleeves showing mustard-yellow lining over a cream blouse, a long burgundy velvet skirt reaching the ankles, a short burgundy cape on one shoulder, a thin yellow braided cord belt, pointed burgundy shoes with brass buckles, and a small wooden lap harp, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed pose holding the small lap harp in the crook of the LEFT arm (the far arm, on the right side of the picture) with the right hand plucking the strings, the whole figure centered with a wide margin. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female minstrel: long wavy dark-teal hair under a small feathered burgundy cap tilted on her head, a wine-red velvet bodice with puffed sleeves showing mustard-yellow lining over a cream blouse, a long burgundy velvet skirt reaching the ankles, a short burgundy cape on one shoulder, a thin yellow braided cord belt, pointed burgundy shoes with brass buckles, and a small wooden lap harp — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the whole harp, the skirt, cape and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the skirt, cape and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

HARP RULE, for every cell: the small wooden lap harp is ALWAYS held by her LEFT arm (in this right-facing three-quarter view the far arm, on the right side of her body in the picture, toward the enemy), never switching to the other arm; the RIGHT hand (the near arm) is free and plucks the strings where a cell says so. The harp is one rigid object: a curved wooden neck, a straight front pillar and a slanted soundbox with a few strings — it never bends, breaks, doubles or changes size, about as tall as the head and torso together. Note: the reference image may show the harp differently — follow this rule.

Row 1:
(1) idle battle stance: the harp held upright in the crook of the left arm in front of her body, the right hand resting on the strings, a light sway; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the harp tucked under the left arm, the right hand swinging, a jaunty step, skirt, cape and the long hair swaying behind to the left; small smile;
(3) casting a spell: playing a spell: the harp raised up in front of the chest by the left arm and tilted toward the enemy, the right hand plucking the strings energetically; feet planted wide, front knee slightly bent, skirt, cape and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the LEFT hand grips the harp by the top of its frame and lifts it up and back over her left shoulder, ready to swing; the right hand open in front for balance, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the LEFT hand swings the harp by its frame forward and down at the enemy like a club, the harp soundbox leading; the right hand pulled back; front knee bent, skirt, cape and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the harp hugged close to the chest by the left arm, the right hand strumming one strong chord, chest out, the skirt, cape and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the harp still held by the left arm); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the harp held safe against the chest with the left arm, the right hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, sitting slumped on the ground, the harp lying across her lap, still held loosely by the left arm, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the left arm raises the harp high above the head, the right hand waving happily; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The small wooden lap harp is held upright against her chest by her LEFT arm (the far arm, on the right side of her body in the picture): that WHOLE arm is visible and connected — the sleeve from the shoulder, the bent elbow, the forearm wrapped around the front of the harp, and the hand with five fingers gripping the harp frame; no part of that arm is hidden behind the harp or the body. The harp shows 6 to 8 clearly visible thin cream-colored strings, drawn fully opaque, running between its frame. The RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 格鬥家（男）（`fighter-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male martial-arts fighter: short messy dark-teal hair, a sleeveless off-white cotton tunic with a crossed collar, loose dark brown cotton trousers, a long dark red cloth sash with ends hanging at his side, brown leather knuckle guards over white cloth hand wraps on both fists, cloth wraps on the forearms, and bare feet with the ankles and shins wrapped in white cloth bands, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a light fighting stance with no weapon, both fists raised in a relaxed boxing guard at chin height, weight on the balls of the feet, knees slightly bent, the whole figure centered with a wide margin. No weapon at all. Do not mirror the character; he faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male martial-arts fighter: short messy dark-teal hair, a sleeveless off-white cotton tunic with a crossed collar, loose dark brown cotton trousers, a long dark red cloth sash with ends hanging at his side, brown leather knuckle guards over white cloth hand wraps on both fists, cloth wraps on the forearms, and bare feet with the ankles and shins wrapped in white cloth bands — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the fists and feet, the sash ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the sash ends trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

NO WEAPON in any cell: both hands are bare fists in brown leather knuckle guards over white cloth hand wraps; never draw a sword, staff or any held object. Each cell below says what each fist or palm does; follow it exactly.

Row 1:
(1) idle battle stance: both fists raised in a relaxed boxing guard at chin height, weight on the balls of the feet, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, both fists held loosely up at chest height, a bouncy step on the balls of the feet, sash ends swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) thrust straight forward with the open palm facing the enemy, releasing energy from the palm; the right fist pulled back at his waist; feet planted wide, front knee slightly bent, sash ends fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: body twisted back, the right fist drawn back beside the near shoulder, ready to punch, the left fist forward in guard; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, a powerful straight punch with the RIGHT fist (the near arm, from the shoulder on the LEFT side of his body in the picture) driven forward at the enemy, the left fist pulled back to the far hip, front knee bent, sash ends flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: both fists clenched at the waist, elbows back, chest out, a fierce focused shout, the sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (both hands open); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, both forearms raised in front of the face in a guard, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging, the right fist resting on the ground on the LEFT side of the picture, the left hand on the front knee, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the left fist (the far arm, on the right side of the picture) punched straight up into the air, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). He holds no weapon: both hands are bare in brown leather knuckle guards, and the RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture) rests as a loose fist on his hip. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 格鬥家（女）（`fighter-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female martial-arts fighter: long dark-teal hair in a single thick braid tied with red cord, a fitted sleeveless off-white cotton tunic with a small stand collar and long front and back panels split at the sides down to the knees, loose dark brown cotton trousers gathered at the ankles, a long dark red cloth sash with trailing ends, brown leather knuckle guards over white cloth hand wraps, cloth wraps on the forearms, and bare feet with the ankles and shins wrapped in white cloth bands, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a light fighting stance with no weapon, a graceful stance: the LEFT open palm pushed forward toward the enemy, the right fist held back at her waist, weight on the back leg, the whole figure centered with a wide margin. No weapon at all. Do not mirror the character; she faces right.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair in a single thick braid hanging behind, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female martial-arts fighter: long dark-teal hair in a single thick braid tied with red cord, a fitted sleeveless off-white cotton tunic with a small stand collar and long front and back panels split at the sides down to the knees, loose dark brown cotton trousers gathered at the ankles, a long dark red cloth sash with trailing ends, brown leather knuckle guards over white cloth hand wraps, cloth wraps on the forearms, and bare feet with the ankles and shins wrapped in white cloth bands — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the fists and feet, the tunic panels, sash ends and the braid — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the tunic panels, sash ends and the braid trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair in a single thick braid hanging behind, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

NO WEAPON in any cell: both hands are bare fists in brown leather knuckle guards over white cloth hand wraps; never draw a sword, staff or any held object. Each cell below says what each fist or palm does; follow it exactly.

Row 1:
(1) idle battle stance: a graceful stance: the LEFT open palm pushed forward toward the enemy, the right fist held back at her waist, weight on the back leg; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, both fists held loosely up at chest height, a bouncy step on the balls of the feet, tunic panels, sash ends and the braid swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) thrust straight forward with the open palm facing the enemy, releasing energy from the palm; the right fist pulled back at her waist; feet planted wide, front knee slightly bent, tunic panels, sash ends and the braid fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: body twisted back, the right fist drawn back beside the near shoulder, ready to punch, the left fist forward in guard; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, a powerful straight punch with the RIGHT fist (the near arm, from the shoulder on the LEFT side of her body in the picture) driven forward at the enemy, the left fist pulled back to the far hip, front knee bent, tunic panels, sash ends and the braid flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: both fists clenched at the waist, elbows back, chest out, a fierce focused shout, the tunic panels, sash ends and the braid and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (both hands open); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, both forearms raised in front of the face in a guard, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging, the right fist resting on the ground on the LEFT side of the picture, the left hand on the front knee, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the left fist (the far arm, on the right side of the picture) punched straight up into the air, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). He holds no weapon: both hands are bare in brown leather knuckle guards, and the RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture) rests as a loose fist on her hip. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 馴獸師（男）（`tamer-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male beast tamer: short messy dark-teal hair, a soft fringed light-tan deerskin tunic, a forest-green wool hood down on his shoulders, a short shaggy grey wolf-fur cape, a thick leather falconry glove on his left forearm, a woven green cloth belt, a carved bone whistle on a cord around his neck, dark trousers, fur-wrapped moccasin boots laced up the calf, a braided leather whip, and a brown hawk, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the whip, the hawk on the left forearm, the whole figure centered with a wide margin. The whip is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; the whip handle held low with the lash loosely coiled. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right. The brown hawk is perched on his raised LEFT forearm on the thick leather glove, the whole hawk visible.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male beast tamer: short messy dark-teal hair, a soft fringed light-tan deerskin tunic, a forest-green wool hood down on his shoulders, a short shaggy grey wolf-fur cape, a thick leather falconry glove on his left forearm, a woven green cloth belt, a carved bone whistle on a cord around his neck, dark trousers, fur-wrapped moccasin boots laced up the calf, a braided leather whip, and a brown hawk — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the whip lash, the hawk, the fur cape and tunic fringe — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the fur cape and tunic fringe trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the whip is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT forearm wears a thick leather falconry glove; a brown hawk is perched on it ONLY in cells (1) idle and (10) victory — in every other cell there is NO hawk anywhere and the gloved left hand is empty. The fist wraps around the short wooden handle of a braided leather whip; the lash is about as long as the character is tall and is loosely coiled or curving close to the body unless a cell says it cracks, and it always stays inside the cell. Each cell below says where the whip lash end points; follow it exactly. Note: the reference image may show the whip in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the right hand holds the whip handle low with the lash loosely coiled; the hawk perched on his raised LEFT forearm on the thick leather glove; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the whip low at his side with the lash coiled, the gloved left hand swinging, no hawk, fur cape and tunic fringe swaying behind to the left; small smile;
(3) casting a spell: the gloved LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the coiled whip low at his side; no hawk; feet planted wide, front knee slightly bent, fur cape and tunic fringe fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the whip handle high above and behind the head, the lash trailing back in a loose curve, the gloved left hand open in front, body leaning back; no hawk; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) snaps forward and the lash cracks out toward the enemy in an S-curve ending at the right edge of the cell; the gloved left hand pulled back; no hawk, fur cape and tunic fringe flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the coiled whip at his side, the gloved left fist clenched, chest out; no hawk, the fur cape and tunic fringe and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the whip handle; no hawk); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the coiled whip up in front of the chest, the gloved left hand open; no hawk, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, sitting slumped on the ground, the right hand still loosely holding the whip on the LEFT side of his body in the picture, the lash lying on the ground; no hawk, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the right hand (the near arm) raises the whip handle high with the lash curling above, and the hawk is perched on the raised gloved LEFT forearm with its wings half spread — the whip does NOT change hands in this cell; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The braided leather whip stays in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), its handle lowered at his side with the lash loosely coiled; there is NO hawk in this pose. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 馴獸師（女）（`tamer-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female beast tamer: long wavy dark-teal hair with small brown feathers braided in, a light-tan deerskin dress with a laced bodice and a fringed flared hem at mid-calf, slim dark green trousers, a forest-green wool hood down on her shoulders, a short shaggy grey wolf-fur capelet, a thick leather falconry glove on her left forearm, a woven green cloth belt, a carved bone whistle on a cord, fur-wrapped moccasin boots laced up the calf, a braided leather whip, and a brown hawk, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the whip, the hawk on the left forearm, the whole figure centered with a wide margin. The whip is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the whip handle held low with the lash loosely coiled. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right. The brown hawk is perched on her raised LEFT forearm on the thick leather glove, the whole hawk visible.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female beast tamer: long wavy dark-teal hair with small brown feathers braided in, a light-tan deerskin dress with a laced bodice and a fringed flared hem at mid-calf, slim dark green trousers, a forest-green wool hood down on her shoulders, a short shaggy grey wolf-fur capelet, a thick leather falconry glove on her left forearm, a woven green cloth belt, a carved bone whistle on a cord, fur-wrapped moccasin boots laced up the calf, a braided leather whip, and a brown hawk — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the whip lash, the hawk, the dress fringe, fur capelet and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the dress fringe, fur capelet and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. HAND RULE, for every cell: every open hand is drawn with all FIVE fingers — four fingers and a thumb, never four in total; in cell 8 (dodge) the free open hand is raised with all five fingers clearly spread and countable.

WEAPON RULE, for every cell: the whip is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT forearm wears a thick leather falconry glove; a brown hawk is perched on it ONLY in cells (1) idle and (10) victory — in every other cell there is NO hawk anywhere and the gloved left hand is empty. The fist wraps around the short wooden handle of a braided leather whip; the lash is about as long as the character is tall and is loosely coiled or curving close to the body unless a cell says it cracks, and it always stays inside the cell. Each cell below says where the whip lash end points; follow it exactly. Note: the reference image may show the whip in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: the right hand holds the whip handle low with the lash loosely coiled; the hawk perched on her raised LEFT forearm on the thick leather glove; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the whip low at her side with the lash coiled, the gloved left hand swinging, no hawk, dress fringe, fur capelet and the long hair swaying behind to the left; small smile;
(3) casting a spell: the gloved LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the coiled whip low at her side; no hawk; feet planted wide, front knee slightly bent, dress fringe, fur capelet and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the whip handle high above and behind the head, the lash trailing back in a loose curve, the gloved left hand open in front, body leaning back; no hawk; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) snaps forward and the lash cracks out toward the enemy in an S-curve ending at the right edge of the cell; the gloved left hand pulled back; no hawk, dress fringe, fur capelet and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the coiled whip at her side, the gloved left fist clenched, chest out; no hawk, the dress fringe, fur capelet and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the whip handle; no hawk); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the coiled whip up in front of the chest, the gloved left hand open; no hawk, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, sitting slumped on the ground, the right hand still loosely holding the whip on the LEFT side of her body in the picture, the lash lying on the ground; no hawk, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the right hand (the near arm) raises the whip handle high with the lash curling above, and the hawk is perched on the raised gloved LEFT forearm with its wings half spread — the whip does NOT change hands in this cell; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The braided leather whip stays in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), its handle lowered at her side with the lash loosely coiled; there is NO hawk in this pose. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

## 刺客（男）（`assassin-m`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male assassin: short messy dark-teal hair, a dusky purple cloth face mask pulled up over his nose and mouth so only his eyes and brows show, the hood down, a close-fitting matte black and charcoal cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short curved dagger, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the curved dagger, the whole figure centered with a wide margin. The curved dagger is held in his RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of his body in the picture; held in a reverse grip in front of the chest, the blade lying along the forearm. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; he faces right. There is only one dagger; the left hand is empty.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 1 步之二：只改匕首（附上面那張單人圖，2026-12-13 匕首定形）

```text
The attached image is our character drawn as a chibi sticker. Redraw this SAME image exactly — the identical character, face, eyes, mask, hair, outfit, colors, pose, line style, size and framing, on a fully transparent background (PNG with a real alpha channel), square 1:1 — changing ONLY the dagger in his right hand. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. REVERSE grip in every cell: the fist wraps around the grip, the pommel shows on the thumb side, and the blade comes straight out of the LITTLE-FINGER side of the fist as one continuous line with the grip. Each cell says only whether that blade points DOWN or UP; never draw it pointing forward like a forward-grip knife. Here the right fist holds the dagger in front of his chest with the blade pointing DOWN. The left hand stays empty. Nothing else in the picture changes; no text, no white sticker border, no background, no effects.
```

### 第 1 步之三：只改成正手握（附上面那張改過匕首的單人圖，2026-12-14）

```text
The attached image is our character drawn as a chibi sticker. Redraw this SAME image exactly — the identical character, face, eyes, mask, hair, outfit, colors, line style, size and framing, on a fully transparent background (PNG with a real alpha channel), square 1:1 — changing ONLY how his right arm holds the dagger. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. FORWARD grip in every cell: ONE grip only, a forward hammer grip — the fingers wrap fully around the grip, the grip sits completely inside the fist, the pommel shows below the little finger, and the blade comes straight out of the THUMB side of the fist as one continuous line with the grip — never a reverse grip, never pointing out of the little-finger side. Each cell says where the tip points. Here his right hand (the arm nearer to the viewer, on the LEFT side of his body in the picture) holds the dagger forward at waist height in that forward grip, the tip pointing forward toward the right edge of the picture; the right forearm and hand are drawn normally with five fingers wrapped around the grip. The left hand stays empty. Everything else — face, mask, hair, outfit, legs and stance — stays the same; no text, no white sticker border, no background, no effects.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male assassin: short messy dark-teal hair, a dusky purple cloth face mask pulled up over his nose and mouth so only his eyes and brows show, the hood down, a close-fitting matte black and charcoal cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and short curved daggers — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the curved dagger tip, the sash ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the sash ends trailing to the left behind; in the victory cell he also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the curved dagger is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is a SECOND identical curved dagger: the LEFT hand (the far arm, on the right side of the picture) holds it in the same reverse grip ONLY in cells (1) idle and (5) strike; in every other cell the left hand is empty and that second dagger is not visible (sheathed at the back of the sash). REVERSE grip: the fist wraps fully around the handle and the short curved blade comes out of the LITTLE-FINGER side of the fist, lying back along the forearm with the edge facing out; the dagger stays short (about forearm length) and keeps its shape. Each cell below says where the curved dagger tip points; follow it exactly. Note: the reference image may show the curved dagger in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a low, agile crouch, the right hand holds the curved dagger in a reverse grip in front of the chest, blade along the forearm; the LEFT hand holds the second curved dagger in a reverse grip low beside the far hip; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the dagger in a reverse grip low at his side, blade along the forearm, the left hand empty and swinging, sash ends swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the dagger in a reverse grip low at his side; feet planted wide, front knee slightly bent, sash ends fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: crouching low and coiled, the right arm drawn back across his body with the reverse-grip dagger near the far shoulder, ready to slash; the left hand empty and open in front; eyebrows slanted down, mouth a short firm line;
(5) strike: a fast forward dash-slash: the right arm (from the shoulder on the LEFT side of his body in the picture) sweeps forward so the reverse-grip blade slashes at the enemy, the LEFT hand also holding its reverse-grip dagger forward, both blades toward the enemy; body low, front knee deeply bent, sash ends flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: standing low, the right hand holds the reverse-grip dagger close to the chest, the left hand empty and clenched, eyes narrowed, the sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger in a reverse grip); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backflip-style hop, the right hand holding the reverse-grip dagger close to the chest, the left hand empty, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging; the curved dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the dagger high in a reverse grip, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：使用者：「男女刺客我都想讓他們只要拿一把武器就好，然後有一些動作嘴巴都出現在面罩上」→ 只有右手一把反手匕首（勝利格換左手舉起）、左手空著；外觀描述改成 ONE dagger；加 MASK RULE、拿掉各格的嘴巴描述。這份產了兩次都不能用：第一次強化格閉眼加特效線、受擊格驚嘆號、施法格星星；第二次待機與走路笑瞇眼、腰帶多一排飛刀（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male assassin: short messy dark-teal hair, a dusky purple cloth face mask pulled up over his nose and mouth so only his eyes and brows show, the hood down, a close-fitting matte black and charcoal cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short curved dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the curved dagger is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash. REVERSE grip: the fist wraps fully around the handle and the short curved blade comes out of the LITTLE-FINGER side of the fist, lying back along the forearm with the edge facing out; the dagger stays short (about forearm length) and keeps its shape. Each cell below says where the curved dagger tip points; follow it exactly. Note: the reference image may show the curved dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low, agile crouch, the right hand holds the curved dagger in a reverse grip in front of the chest, blade along the forearm; the LEFT hand is empty, open and low beside the far hip; relaxed eyebrows and a small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the dagger in a reverse grip low at his side; feet planted wide, front knee slightly bent, sash ends fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: crouching low and coiled, the right arm drawn back across his body with the reverse-grip dagger near the far shoulder, ready to slash; the left hand empty and open in front; eyebrows slanted down;
(5) strike: a fast forward dash-slash: the right arm (from the shoulder on the LEFT side of his body in the picture) sweeps forward so the reverse-grip blade slashes at the enemy, the LEFT hand empty and pulled back low beside the far hip; body low, front knee deeply bent, sash ends flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right hand holds the reverse-grip dagger close to the chest, the left hand empty and clenched, eyes narrowed, the sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger in a reverse grip); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backflip-style hop, the right hand holding the reverse-grip dagger close to the chest, the left hand empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the curved dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes;
```

### 第 2 步第 3 次：再加寫腰帶是素布、不掛飛刀，整張不畫任何特效（素材庫 v547 用這次）（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male assassin: short messy dark-teal hair, a dusky purple cloth face mask pulled up over his nose and mouth so only his eyes and brows show, the hood down, a close-fitting matte black and charcoal cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short curved dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the curved dagger is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash; the sash carries NO throwing knives, kunai or sheaths — it is plain cloth; and no cell has any effect marks: no sparkles, no motion lines, no swooshes, no exclamation marks. REVERSE grip: the fist wraps fully around the handle and the short curved blade comes out of the LITTLE-FINGER side of the fist, lying back along the forearm with the edge facing out; the dagger stays short (about forearm length) and keeps its shape. Each cell below says where the curved dagger tip points; follow it exactly. Note: the reference image may show the curved dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low, agile crouch, the right hand holds the curved dagger in a reverse grip in front of the chest, blade along the forearm; the LEFT hand is empty, open and low beside the far hip; relaxed eyebrows and a small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the dagger in a reverse grip low at his side; feet planted wide, front knee slightly bent, sash ends fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: crouching low and coiled, the right arm drawn back across his body with the reverse-grip dagger near the far shoulder, ready to slash; the left hand empty and open in front; eyebrows slanted down;
(5) strike: a fast forward dash-slash: the right arm (from the shoulder on the LEFT side of his body in the picture) sweeps forward so the reverse-grip blade slashes at the enemy, the LEFT hand empty and pulled back low beside the far hip; body low, front knee deeply bent, sash ends flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right hand holds the reverse-grip dagger close to the chest, the left hand empty and clenched, eyes narrowed, the sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger in a reverse grip); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backflip-style hop, the right hand holding the reverse-grip dagger close to the chest, the left hand empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the curved dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes;
```

### 第 2 步第 4 次：使用者看原圖：「行走、舉起、揮擊、施法」匕首變形、「舉起動作…像異型」→ 匕首寫死成同一把（DAGGER：單刃直刀、整支一條線、不分岔不成鉤，反手握刃從小指那側伸出，各格只寫刃朝上或朝下）、舉起改右拳收到耳旁、左手往前，兩臂不交錯；附的單人圖換成改過匕首的那張。第一次就對（素材庫 v548）（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male assassin: short messy dark-teal hair, a dusky purple cloth face mask pulled up over his nose and mouth so only his eyes and brows show, the hood down, a close-fitting matte black and charcoal cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the dagger tip, the sash ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the sash ends trailing to the left behind; in the victory cell he also faces right.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the dagger is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash; the sash carries NO throwing knives, kunai or sheaths — it is plain cloth; and no cell has any effect marks: no sparkles, no motion lines, no swooshes, no exclamation marks. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. REVERSE grip in every cell: the fist wraps around the grip, the pommel shows on the thumb side, and the blade comes straight out of the LITTLE-FINGER side of the fist as one continuous line with the grip. Each cell says only whether that blade points DOWN or UP; never draw it pointing forward like a forward-grip knife. Each cell below says where the dagger tip points; follow it exactly. Note: the reference image may show the dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low, agile crouch, the right fist holds the dagger in front of the chest with the blade pointing DOWN; the LEFT hand is empty, open and low beside the far hip; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right arm hangs relaxed at his side, the fist holding the dagger with the blade pointing straight DOWN beside the thigh; the left hand empty and swinging, sash ends swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy (no effect drawn); the right arm hangs at his side, the fist holding the dagger with the blade pointing straight DOWN beside the thigh; feet planted wide, front knee slightly bent, sash ends fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: crouching low and coiled: the right elbow is raised out to the side at shoulder height and the right fist is pulled back beside his right ear, the dagger blade pointing DOWN behind the shoulder; the left arm reaches forward low and open toward the enemy; the two arms do NOT cross and do not overlap the torso — each arm starts at its own shoulder and stays on its own side; both hands normal, five fingers; eyebrows slanted down;
(5) strike: a fast forward dash-slash: the right arm (from the shoulder on the LEFT side of his body in the picture) is swung forward and out at chest height toward the enemy, the fist leading, the dagger blade pointing DOWN from the bottom of the fist; the LEFT hand empty and pulled back low beside the far hip; body low, front knee deeply bent, sash ends flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right fist holds the dagger close to the chest with the blade pointing DOWN, the left hand empty and clenched, eyes narrowed, the sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right fist still gripping the dagger, blade pointing down); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backflip-style hop, the right fist holding the dagger close to the chest with the blade pointing DOWN, the left hand empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left arm (the far arm, on the right side of the picture) raised high, the fist holding the dagger with the blade pointing DOWN behind the fist, the right fist on the hip; eyebrows raised, big open happy smile.
```

### 第 2 步第 5 次：使用者：「反手握還是有點問題，試看看正手握小刀好了，像一階的賊那樣」→ DAGGER 改正手（刃從拇指那側伸出），各格照盜賊的寫法（舉起：高舉過頭刃朝上；揮擊：往前直刺）；附的單人圖換成改成正手的那張。第一次就對（素材庫 v549）（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male assassin: short messy dark-teal hair, a dusky purple cloth face mask pulled up over his nose and mouth so only his eyes and brows show, the hood down, a close-fitting matte black and charcoal cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the dagger tip, the sash ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the sash ends trailing to the left behind; in the victory cell he also faces right.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the dagger is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash; the sash carries NO throwing knives, kunai or sheaths — it is plain cloth; and no cell has any effect marks: no sparkles, no motion lines, no swooshes, no exclamation marks. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. FORWARD grip in every cell: ONE grip only, a forward hammer grip — the fingers wrap fully around the grip, the grip sits completely inside the fist, the pommel shows below the little finger, and the blade comes straight out of the THUMB side of the fist as one continuous line with the grip — never a reverse grip, never pointing out of the little-finger side. Each cell says where the tip points. Each cell below says where the dagger tip points; follow it exactly. Note: the reference image may show the dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low crouched stance, the right hand holds the dagger forward at waist height with the tip pointing forward at the enemy (to the right), the left hand open and empty in a guard in front of the chest; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the dagger low at his side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, sash ends swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy (no effect drawn); the right hand keeps the dagger low at his side with the tip pointing down and back; feet planted wide, front knee slightly bent, sash ends fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: the right hand raises the dagger high above the head, the tip pointing up and back, the left hand an empty fist in front of the chest, body leaning back; the two arms do NOT cross — each arm starts at its own shoulder; both hands normal, five fingers; eyebrows slanted down;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) thrusts straight forward at chest height so the dagger stabs forward with the tip pointing straight at the enemy, the left fist empty and pulled back by the far hip, front knee bent, sash ends flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right hand holds the dagger at his side with the tip pointing down at the ground, the left hand an empty clenched fist, chest out, eyes narrowed, the sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger with the tip pointing up); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backward hop, the right hand holds the dagger up in front of the chest defensively with the tip pointing up, the left hand open and empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the dagger high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.
```

### 第 2 步第 6 次：使用者：「男刺客集氣和喝藥水的表情不太對，跟其他人都不一樣，然後舉起的動做應該要像元素劍士一樣是向後拉，短劍應該也是用刺的而不是劈的」→ 舉起改成照元素劍士往後拉到腰旁、刀身水平朝前；揮擊寫明直刺不劈；集氣格寫明眼睛維持黑點不閉眼。這次只取舉起、揮擊、集氣三格，用 hybrid.py 換進 v549 那張（縮放用頭寬比例 0.98，新表待機格蹲得比較低，用待機格高度算會放太大）（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young male assassin: short messy dark-teal hair, a dusky purple cloth face mask pulled up over his nose and mouth so only his eyes and brows show, the hood down, a close-fitting matte black and charcoal cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the dagger tip, the sash ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the sash ends trailing to the left behind; in the victory cell he also faces right.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short messy hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the dagger is ALWAYS held in the same hand — his RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of his body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash; the sash carries NO throwing knives, kunai or sheaths — it is plain cloth; and no cell has any effect marks: no sparkles, no motion lines, no swooshes, no exclamation marks. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. FORWARD grip in every cell: ONE grip only, a forward hammer grip — the fingers wrap fully around the grip, the grip sits completely inside the fist, the pommel shows below the little finger, and the blade comes straight out of the THUMB side of the fist as one continuous line with the grip — never a reverse grip, never pointing out of the little-finger side. Each cell says where the tip points. Each cell below says where the dagger tip points; follow it exactly. Note: the reference image may show the dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low crouched stance, the right hand holds the dagger forward at waist height with the tip pointing forward at the enemy (to the right), the left hand open and empty in a guard in front of the chest; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the dagger low at his side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, sash ends swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy (no effect drawn); the right hand keeps the dagger low at his side with the tip pointing down and back; feet planted wide, front knee slightly bent, sash ends fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: coiled to stab, NOT raised overhead: the RIGHT hand (the near arm) pulls the dagger straight BACK — the elbow bent and drawn back behind his body, the fist pulled back beside his right hip at waist height — while the blade stays level, pointing FORWARD at the enemy (to the right), the tip at waist height; the weight on the back leg, front knee slightly bent, body low; the LEFT hand (the far arm) open and empty, held forward low in front of the stomach for balance, elbow bent — not raised; the two arms do NOT cross; both hands normal, five fingers; eyebrows slanted down;
(5) strike: a straight STAB, not a slash: lunging forward, the right arm (from the shoulder on the LEFT side of his body in the picture) extends straight forward at chest height and the dagger blade stays level, in one straight line with the forearm, its tip thrusting straight at the enemy (to the right); never swung down, never cutting across; the left fist empty and pulled back by the far hip, front knee deeply bent, back leg straight, sash ends flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right hand holds the dagger at his side with the tip pointing down at the ground, the left hand an empty clenched fist, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > < (the determined look comes from the slanted eyebrows only), the sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger with the tip pointing up); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backward hop, the right hand holds the dagger up in front of the chest defensively with the tip pointing up, the left hand open and empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND his body (away from the enemy), its handle gripped by his RIGHT hand (the near arm, on the LEFT side of his body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of his body, head hanging; swirly eyes;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the dagger high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The dagger stays in his RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture), the arm hanging relaxed at his side, held in a FORWARD hammer grip with the tip pointing down and back beside the thigh, the blade coming out of the thumb side of the fist: ONE short straight single-edged blade about forearm length, a small oval guard, a dark wrapped grip — never forked, never a hook. There is only one dagger. The cloth face mask is pulled DOWN below the chin and bunched loosely around the neck, so the mouth is uncovered and drinks straight from the bottle — nothing covers the mouth or the bottle neck. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily like everyone else drinking: each eye is a small arc that curves UP in the middle like ^ (a happy, smiling closed eye), the cheeks lifted in a contented smile around the bottle, small blush — NOT calm sleepy flat lines and NOT puckered lips. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

### 單格修圖：受擊（附姿勢表切出的那一格，2026-12-14）

```text
The attached image is one battle pose of our chibi sticker character. Redraw this SAME image exactly — the identical pose, face, mask, hair, outfit, dagger, colors, line style, size and framing, on a fully transparent background (PNG with a real alpha channel), square 1:1 — changing ONLY what is described next. His RIGHT forearm (the near arm, holding the dagger up on the left side of the picture): from the wrist up to just below the elbow it must have the same soft brown leather strap wraps (several horizontal brown bands) that he wears on both forearms in every other pose, ending at the dark brown glove on that hand — right now that forearm is bare black sleeve. Nothing else in the picture changes; the cloth mask still covers the nose and mouth with NO mouth drawn on it; no text, no white sticker border, no background, no effects.
```

## 刺客（女）（`assassin-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female assassin: long wavy dark-teal hair tied back in a high ponytail with a purple cord, a dusky purple cloth face mask pulled up over her nose and mouth so only her eyes and brows show, the hood down, a close-fitting black cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short curved dagger, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the curved dagger, the whole figure centered with a wide margin. The curved dagger is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; held in a reverse grip in front of the chest, the blade lying along the forearm. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right. There is only one dagger; the left hand is empty.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair in a high ponytail with three or four big wavy locks, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 1 步之二：只改匕首（附上面那張單人圖，2026-12-13 匕首定形）

```text
The attached image is our character drawn as a chibi sticker. Redraw this SAME image exactly — the identical character, face, eyes, mask, hair, outfit, colors, pose, line style, size and framing, on a fully transparent background (PNG with a real alpha channel), square 1:1 — changing ONLY the dagger in her right hand. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. REVERSE grip in every cell: the fist wraps around the grip, the pommel shows on the thumb side, and the blade comes straight out of the LITTLE-FINGER side of the fist as one continuous line with the grip. Each cell says only whether that blade points DOWN or UP; never draw it pointing forward like a forward-grip knife. Here the right fist holds the dagger in front of her chest with the blade pointing DOWN. The left hand stays empty. Nothing else in the picture changes; no text, no white sticker border, no background, no effects.
```

### 第 1 步之三：只改成正手握（附上面那張改過匕首的單人圖，2026-12-14）

```text
The attached image is our character drawn as a chibi sticker. Redraw this SAME image exactly — the identical character, face, eyes, mask, hair, outfit, colors, line style, size and framing, on a fully transparent background (PNG with a real alpha channel), square 1:1 — changing ONLY how her right arm holds the dagger. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. FORWARD grip in every cell: ONE grip only, a forward hammer grip — the fingers wrap fully around the grip, the grip sits completely inside the fist, the pommel shows below the little finger, and the blade comes straight out of the THUMB side of the fist as one continuous line with the grip — never a reverse grip, never pointing out of the little-finger side. Each cell says where the tip points. Here her right hand (the arm nearer to the viewer, on the LEFT side of her body in the picture) holds the dagger forward at waist height in that forward grip, the tip pointing forward toward the right edge of the picture; the right forearm and hand are drawn normally with five fingers wrapped around the grip. The left hand stays empty. Everything else — face, mask, hair, outfit, legs and stance — stays the same; no text, no white sticker border, no background, no effects.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female assassin: long wavy dark-teal hair tied back in a high ponytail with a purple cord, a dusky purple cloth face mask pulled up over her nose and mouth so only her eyes and brows show, the hood down, a close-fitting black cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and short curved daggers — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the curved dagger tip, the sash ends and the ponytail — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the sash ends and the ponytail trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair in a high ponytail with three or four big wavy locks, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the curved dagger is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is a SECOND identical curved dagger: the LEFT hand (the far arm, on the right side of the picture) holds it in the same reverse grip ONLY in cells (1) idle and (5) strike; in every other cell the left hand is empty and that second dagger is not visible (sheathed at the back of the sash). REVERSE grip: the fist wraps fully around the handle and the short curved blade comes out of the LITTLE-FINGER side of the fist, lying back along the forearm with the edge facing out; the dagger stays short (about forearm length) and keeps its shape. Each cell below says where the curved dagger tip points; follow it exactly. Note: the reference image may show the curved dagger in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a low, agile crouch, the right hand holds the curved dagger in a reverse grip in front of the chest, blade along the forearm; the LEFT hand holds the second curved dagger in a reverse grip low beside the far hip; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the dagger in a reverse grip low at her side, blade along the forearm, the left hand empty and swinging, sash ends and the ponytail swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the dagger in a reverse grip low at her side; feet planted wide, front knee slightly bent, sash ends and the ponytail fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: crouching low and coiled, the right arm drawn back across her body with the reverse-grip dagger near the far shoulder, ready to slash; the left hand empty and open in front; eyebrows slanted down, mouth a short firm line;
(5) strike: a fast forward dash-slash: the right arm (from the shoulder on the LEFT side of her body in the picture) sweeps forward so the reverse-grip blade slashes at the enemy, the LEFT hand also holding its reverse-grip dagger forward, both blades toward the enemy; body low, front knee deeply bent, sash ends and the ponytail flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: standing low, the right hand holds the reverse-grip dagger close to the chest, the left hand empty and clenched, eyes narrowed, the sash ends and the ponytail and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger in a reverse grip); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backflip-style hop, the right hand holding the reverse-grip dagger close to the chest, the left hand empty, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, kneeling on one knee, head hanging; the curved dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of her body, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the dagger high in a reverse grip, the right fist on the hip; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：同男（這份含後來加的「腰帶素布、不畫特效」那句；女的是用加這句之前的版本產的，一次就對，施法格的紫色特效用 dropfx.py 去掉；素材庫 v547 用這次）（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female assassin: long wavy dark-teal hair tied back in a high ponytail with a purple cord, a dusky purple cloth face mask pulled up over her nose and mouth so only her eyes and brows show, the hood down, a close-fitting black cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short curved dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair in a high ponytail with three or four big wavy locks, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the curved dagger is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash; the sash carries NO throwing knives, kunai or sheaths — it is plain cloth; and no cell has any effect marks: no sparkles, no motion lines, no swooshes, no exclamation marks. REVERSE grip: the fist wraps fully around the handle and the short curved blade comes out of the LITTLE-FINGER side of the fist, lying back along the forearm with the edge facing out; the dagger stays short (about forearm length) and keeps its shape. Each cell below says where the curved dagger tip points; follow it exactly. Note: the reference image may show the curved dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low, agile crouch, the right hand holds the curved dagger in a reverse grip in front of the chest, blade along the forearm; the LEFT hand is empty, open and low beside the far hip; relaxed eyebrows and a small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy, releasing magic from the hand; the right hand keeps the dagger in a reverse grip low at her side; feet planted wide, front knee slightly bent, sash ends and the ponytail fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: crouching low and coiled, the right arm drawn back across her body with the reverse-grip dagger near the far shoulder, ready to slash; the left hand empty and open in front; eyebrows slanted down;
(5) strike: a fast forward dash-slash: the right arm (from the shoulder on the LEFT side of her body in the picture) sweeps forward so the reverse-grip blade slashes at the enemy, the LEFT hand empty and pulled back low beside the far hip; body low, front knee deeply bent, sash ends and the ponytail flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right hand holds the reverse-grip dagger close to the chest, the left hand empty and clenched, eyes narrowed, the sash ends and the ponytail and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger in a reverse grip); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backflip-style hop, the right hand holding the reverse-grip dagger close to the chest, the left hand empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the curved dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of her body, head hanging; swirly eyes;
```

### 第 2 步第 3 次：使用者看原圖：「除了受擊、勝利、喝藥外 武器全部都是變型的，舉起的動作更是很怪」→ 同男；第一次就對（素材庫 v548）（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female assassin: long wavy dark-teal hair tied back in a high ponytail with a purple cord, a dusky purple cloth face mask pulled up over her nose and mouth so only her eyes and brows show, the hood down, a close-fitting black cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the dagger tip, the sash ends and the ponytail — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the sash ends and the ponytail trailing to the left behind; in the victory cell she also faces right.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair in a high ponytail with three or four big wavy locks, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the dagger is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash; the sash carries NO throwing knives, kunai or sheaths — it is plain cloth; and no cell has any effect marks: no sparkles, no motion lines, no swooshes, no exclamation marks. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. REVERSE grip in every cell: the fist wraps around the grip, the pommel shows on the thumb side, and the blade comes straight out of the LITTLE-FINGER side of the fist as one continuous line with the grip. Each cell says only whether that blade points DOWN or UP; never draw it pointing forward like a forward-grip knife. Each cell below says where the dagger tip points; follow it exactly. Note: the reference image may show the dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low, agile crouch, the right fist holds the dagger in front of the chest with the blade pointing DOWN; the LEFT hand is empty, open and low beside the far hip; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right arm hangs relaxed at her side, the fist holding the dagger with the blade pointing straight DOWN beside the thigh; the left hand empty and swinging, sash ends and the ponytail swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy (no effect drawn); the right arm hangs at her side, the fist holding the dagger with the blade pointing straight DOWN beside the thigh; feet planted wide, front knee slightly bent, sash ends and the ponytail fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: crouching low and coiled: the right elbow is raised out to the side at shoulder height and the right fist is pulled back beside her right ear, the dagger blade pointing DOWN behind the shoulder; the left arm reaches forward low and open toward the enemy; the two arms do NOT cross and do not overlap the torso — each arm starts at its own shoulder and stays on its own side; both hands normal, five fingers; eyebrows slanted down;
(5) strike: a fast forward dash-slash: the right arm (from the shoulder on the LEFT side of her body in the picture) is swung forward and out at chest height toward the enemy, the fist leading, the dagger blade pointing DOWN from the bottom of the fist; the LEFT hand empty and pulled back low beside the far hip; body low, front knee deeply bent, sash ends and the ponytail flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right fist holds the dagger close to the chest with the blade pointing DOWN, the left hand empty and clenched, eyes narrowed, the sash ends and the ponytail and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right fist still gripping the dagger, blade pointing down); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backflip-style hop, the right fist holding the dagger close to the chest with the blade pointing DOWN, the left hand empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of her body, head hanging; swirly eyes;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left arm (the far arm, on the right side of the picture) raised high, the fist holding the dagger with the blade pointing DOWN behind the fist, the right fist on the hip; eyebrows raised, big open happy smile.
```

### 第 2 步第 4 次：改正手握，同男；第一次就對，只有行走格左拳上多一個小黑點，用 Codex 修沒修掉，改在原圖把那幾個像素塗成膚色（job-assassin-f-sheet-codex-f1p.png；素材庫 v549）（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female assassin: long wavy dark-teal hair tied back in a high ponytail with a purple cord, a dusky purple cloth face mask pulled up over her nose and mouth so only her eyes and brows show, the hood down, a close-fitting black cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the dagger tip, the sash ends and the ponytail — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the sash ends and the ponytail trailing to the left behind; in the victory cell she also faces right.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair in a high ponytail with three or four big wavy locks, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the dagger is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash; the sash carries NO throwing knives, kunai or sheaths — it is plain cloth; and no cell has any effect marks: no sparkles, no motion lines, no swooshes, no exclamation marks. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. FORWARD grip in every cell: ONE grip only, a forward hammer grip — the fingers wrap fully around the grip, the grip sits completely inside the fist, the pommel shows below the little finger, and the blade comes straight out of the THUMB side of the fist as one continuous line with the grip — never a reverse grip, never pointing out of the little-finger side. Each cell says where the tip points. Each cell below says where the dagger tip points; follow it exactly. Note: the reference image may show the dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low crouched stance, the right hand holds the dagger forward at waist height with the tip pointing forward at the enemy (to the right), the left hand open and empty in a guard in front of the chest; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the dagger low at her side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, sash ends and the ponytail swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy (no effect drawn); the right hand keeps the dagger low at her side with the tip pointing down and back; feet planted wide, front knee slightly bent, sash ends and the ponytail fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: the right hand raises the dagger high above the head, the tip pointing up and back, the left hand an empty fist in front of the chest, body leaning back; the two arms do NOT cross — each arm starts at its own shoulder; both hands normal, five fingers; eyebrows slanted down;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) thrusts straight forward at chest height so the dagger stabs forward with the tip pointing straight at the enemy, the left fist empty and pulled back by the far hip, front knee bent, sash ends and the ponytail flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right hand holds the dagger at her side with the tip pointing down at the ground, the left hand an empty clenched fist, chest out, eyes narrowed, the sash ends and the ponytail and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger with the tip pointing up); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backward hop, the right hand holds the dagger up in front of the chest defensively with the tip pointing up, the left hand open and empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of her body, head hanging; swirly eyes;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the dagger high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.
```

### 第 2 步第 5 次：舉起改往後拉、揮擊直刺，同男；只取舉起、揮擊兩格換進 v549 那張（縮放 0.90）（只列和第一次不同的行）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female assassin: long wavy dark-teal hair tied back in a high ponytail with a purple cord, a dusky purple cloth face mask pulled up over her nose and mouth so only her eyes and brows show, the hood down, a close-fitting black cloth wrap top ending at the hips, fitted black trousers bound with cloth wraps, soft dark leather wraps on the forearms and shins, a dark purple cloth sash tied at the side with long trailing ends, soft black cloth shoes (no boots, no hard armor), and ONE short dagger — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.
10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the dagger tip, the sash ends and the ponytail — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the sash ends and the ponytail trailing to the left behind; in the victory cell she also faces right.
FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows and the eyes. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair in a high ponytail with three or four big wavy locks, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little. MASK RULE, for every cell: the cloth face mask always covers the nose and mouth; NO mouth is ever drawn — not on the mask, not above it, not as a line or an open shape on the cloth; the mask surface stays plain cloth with only soft folds. Every expression is shown only with the eyebrows and the eyes (and > < or swirls where a cell says so).
WEAPON RULE, for every cell: the dagger is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; there is only ONE dagger in the whole sheet: the LEFT hand (the far arm, on the right side of the picture) never holds a weapon — it is empty in every cell except (10) victory; no second dagger is drawn anywhere, not in a hand, not on the sash; the sash carries NO throwing knives, kunai or sheaths — it is plain cloth; and no cell has any effect marks: no sparkles, no motion lines, no swooshes, no exclamation marks. THE DAGGER is one identical object in every cell, the same size and shape: ONE short steel blade about as long as the forearm, single-edged and straight with only a very slight curve near the point, ending in ONE sharp point; a small oval guard; a short dark cloth-wrapped grip that fits inside the fist; a tiny round pommel. It is ONE blade — never forked, never two prongs, never a hook or claw shape, never bent at an angle, never broken by the fist. FORWARD grip in every cell: ONE grip only, a forward hammer grip — the fingers wrap fully around the grip, the grip sits completely inside the fist, the pommel shows below the little finger, and the blade comes straight out of the THUMB side of the fist as one continuous line with the grip — never a reverse grip, never pointing out of the little-finger side. Each cell says where the tip points. Each cell below says where the dagger tip points; follow it exactly. Note: the reference image may show the dagger in the other hand — ignore that and follow this rule.
(1) idle battle stance: a low crouched stance, the right hand holds the dagger forward at waist height with the tip pointing forward at the enemy (to the right), the left hand open and empty in a guard in front of the chest; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the dagger low at her side with the tip pointing forward (to the right) and slightly down, the left hand swinging naturally, sash ends and the ponytail swaying behind to the left; small smile;
(3) casting a spell: the LEFT arm (the far arm, on the right side of the picture) stretched straight forward toward the enemy with the open palm facing the enemy (no effect drawn); the right hand keeps the dagger low at her side with the tip pointing down and back; feet planted wide, front knee slightly bent, sash ends and the ponytail fluttering back to the left; eyebrows slanted down in focus, glow or sparkles, only the character;
(4) wind-up: coiled to stab, NOT raised overhead: the RIGHT hand (the near arm) pulls the dagger straight BACK — the elbow bent and drawn back behind her body, the fist pulled back beside her right hip at waist height — while the blade stays level, pointing FORWARD at the enemy (to the right), the tip at waist height; the weight on the back leg, front knee slightly bent, body low; the LEFT hand (the far arm) open and empty, held forward low in front of the stomach for balance, elbow bent — not raised; the two arms do NOT cross; both hands normal, five fingers; eyebrows slanted down;
(5) strike: a straight STAB, not a slash: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) extends straight forward at chest height and the dagger blade stays level, in one straight line with the forearm, its tip thrusting straight at the enemy (to the right); never swung down, never cutting across; the left fist empty and pulled back by the far hip, front knee deeply bent, back leg straight, sash ends and the ponytail flying behind; eyebrows slanted down.
(6) skill power-up: standing low, the right hand holds the dagger at her side with the tip pointing down at the ground, the left hand an empty clenched fist, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > < (the determined look comes from the slanted eyebrows only), the sash ends and the ponytail and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the dagger with the tip pointing up); eyes squeezed shut drawn as > <;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, a light backward hop, the right hand holds the dagger up in front of the chest defensively with the tip pointing up, the left hand open and empty, one foot off the ground; eyebrows raised;
(9) down: knocked out, kneeling on one knee, head hanging; the dagger is planted point-down in the ground on the LEFT side of the picture, BEHIND her body (away from the enemy), its handle gripped by her RIGHT hand (the near arm, on the LEFT side of her body in the picture); the LEFT hand (the far arm) rests empty on the front knee; nothing is planted on the right side of her body, head hanging; swirly eyes;
(10) victory: standing tall, the ONLY cell with the dagger in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the dagger high with the tip pointing straight up, the right fist on the hip; eyebrows raised, big open happy smile.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The dagger stays in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), the arm hanging relaxed at her side, held in a FORWARD hammer grip with the tip pointing down and back beside the thigh, the blade coming out of the thumb side of the fist: ONE short straight single-edged blade about forearm length, a small oval guard, a dark wrapped grip — never forked, never a hook. There is only one dagger. The cloth face mask is pulled DOWN below the chin and bunched loosely around the neck, so the mouth is uncovered and drinks straight from the bottle — nothing covers the mouth or the bottle neck. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```

### 單格修圖：待機（附姿勢表切出的那一格，2026-12-14）

```text
The attached image is one battle pose of our chibi sticker character. Redraw this SAME image exactly — the identical pose, face, mask, hair, outfit, dagger, colors, line style, size and framing, on a fully transparent background (PNG with a real alpha channel), square 1:1 — changing ONLY what is described next. Her EYES: draw them as small solid black oval dots, a little smaller than now, the same size she has in all her other poses, with her dark eyebrows clearly visible above them (not hidden by the bangs), slightly lowered in a calm, focused, alert look. Nothing else in the picture changes; the cloth mask still covers the nose and mouth with NO mouth drawn on it; no text, no white sticker border, no background, no effects.
```

### 單格修圖：施法（附姿勢表切出的那一格，2026-12-14）

```text
The attached image is one battle pose of our chibi sticker character. Redraw this SAME image exactly — the identical pose, face, mask, hair, outfit, dagger, colors, line style, size and framing, on a fully transparent background (PNG with a real alpha channel), square 1:1 — changing ONLY what is described next. Her RIGHT hand (the near arm, holding the dagger low at her side): it holds the dagger in a firm FORWARD hammer grip — all four fingers fully curled around the dark wrapped grip and the thumb wrapped over them, the fist closed with no gaps, the small round pommel sticking out just above the fist, and the blade coming straight out of the bottom of the fist (the thumb side) pointing down and back toward the lower left, in one straight line with the grip. A normal hand with five fingers. Nothing else in the picture changes; the cloth mask still covers the nose and mouth with NO mouth drawn on it; no text, no white sticker border, no background, no effects.
```

### 單格修圖：勝利（附姿勢表切出的那一格，2026-12-14）

```text
The attached image is one battle pose of our chibi sticker character. Redraw this SAME image exactly — the identical pose, face, mask, hair, outfit, dagger, colors, line style, size and framing, on a fully transparent background (PNG with a real alpha channel), square 1:1 — changing ONLY what is described next. Her EYES: draw them as small solid black oval dots, a little smaller than now, the same size she has in all her other poses, with her dark eyebrows clearly visible above them (not hidden by the bangs), lifted in a proud, cheerful victory look. Nothing else in the picture changes; the cloth mask still covers the nose and mouth with NO mouth drawn on it; no text, no white sticker border, no background, no effects.
```

## 咒術師（女）（`hexer-f`）

### 第 1 步：單人圖

```text
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young female hexer: long wavy dark-teal hair loosely braided at one side with small bone beads, an ankle-length ragged layered plum-purple and moss-green linen robe dress with a laced bodice and frayed uneven hems, a tattered dark shawl, the hood down, a knotted rope belt hung with bone charms and small corked glass vials, feet wrapped in grey bandages in rope-soled sandals, and a short crooked black wooden wand tipped with a small carved skull, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the wand, the whole figure centered with a wide margin. The wand is held in her RIGHT hand: in this right-facing three-quarter view that is the arm nearer to the viewer, on the LEFT side of her body in the picture; the wand held low and forward with the skull tip pointing forward. The other hand (on the right side of the picture) is relaxed and empty. The portrait may show the weapon in the other hand — ignore that. Do not mirror the character; she faces right. The left hand holds no vial; the vials hang on the rope belt.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表（第一次）

```text
Use the attached image as the reference for BOTH the character and the art style: it is this character drawn as a chibi sticker. Draw a battle sprite sheet of this SAME character — a young female hexer: long wavy dark-teal hair loosely braided at one side with small bone beads, an ankle-length ragged layered plum-purple and moss-green linen robe dress with a laced bodice and frayed uneven hems, a tattered dark shawl, the hood down, a knotted rope belt hung with bone charms and small corked glass vials, feet wrapped in grey bandages in rope-soled sandals, and a short crooked black wooden wand tipped with a small carved skull — with the same chibi proportions (about 2.5 heads tall), the same face, hair, outfit, colors and weapon.

10 poses in a 5-column × 2-row grid. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the wand tip, the ragged robe hems, shawl and the long hair — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell she walks toward the right edge with the ragged robe hems, shawl and the long hair trailing to the left behind; in the victory cell she also faces right.

FACE RULE, for every cell: the eyes are always simple solid black oval dots like the style reference — no eye whites, no irises, no pupils, no colored eyes, no anime eyes — the same size, shape and spacing in every cell. Show every expression only with the eyebrows, the mouth and the blush. The only two exceptions are cell 7 (eyes squeezed shut, drawn as > <) and cell 9 (swirly eyes). The round face and the head size stay the same in every cell. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Long hair: three or four big wavy locks falling behind the shoulders, kept compact so it never leaves the cell. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

WEAPON RULE, for every cell: the wand is ALWAYS held in the same hand — her RIGHT hand (in this right-facing three-quarter view it is the arm nearer to the viewer, on the LEFT side of her body in the picture) — in every single cell, never switching hands, except where a cell explicitly says otherwise; the LEFT hand (the far arm, on the right side of the picture, toward the enemy) holds nothing; the small glass vials stay hanging on the rope belt. The fist wraps around the handle end of the short wand; the small carved skull is always at the far tip. The wand is short (about forearm length) and crooked, and it never changes size. Each cell below says where the wand skull tip points; follow it exactly. Note: the reference image may show the wand in the other hand — ignore that and follow this rule.

Row 1:
(1) idle battle stance: a slightly hunched, sly stance, the right hand holds the wand forward at waist height with the skull tip pointing forward and up at the enemy (to the right), the left hand relaxed with curled fingers; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward, back foot pushing off, the right hand holds the wand low at her side with the skull tip pointing forward and down, the left hand swinging, ragged robe hems, shawl and the long hair swaying behind to the left; small smile;
(3) casting a spell: the right arm (from the shoulder on the LEFT side of her body in the picture) thrust straight forward so the skull tip points straight at the enemy, the left hand open with fingers spread just behind the wand hand, both arms reaching toward the enemy; feet planted wide, front knee slightly bent, ragged robe hems, shawl and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the wand high above the head, the skull tip pointing up and back, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) swings the wand down and forward in an overhand chop so the skull tip strikes toward the enemy, the left fist pulled back, front knee bent, ragged robe hems, shawl and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.

Row 2:
(6) skill power-up: the right hand holds the wand close to the chest with the skull tip pointing up, the left hand clawed in front, shoulders hunched, chest out, the ragged robe hems, shawl and the long hair and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, head tilted back, arms flung out (the right hand still gripping the wand with the skull tip pointing up); eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: still facing right toward the enemy, a quick hop backward to the left, body leaning away, the right hand holds the wand up in front of the chest with the skull tip pointing up, the left hand open, one foot off the ground; eyebrows raised, small round "o" mouth;
(9) down: knocked out, sitting slumped on the ground, the right hand still loosely holding the wand on the LEFT side of her body in the picture, the skull tip touching the ground, head hanging; swirly eyes, wavy mouth;
(10) victory: standing tall, the ONLY cell with the wand in the LEFT hand: the left hand (the far arm, on the right side of the picture) raises the wand high with the skull tip pointing straight up, the right fist on the hip, a sly grin; eyebrows raised, big open happy smile.

Style: exactly the style reference's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 21:9.
```

### 第 2 步第 2 次：比照法杖：施法改短杖斜指前上方、空手在腰前；舉起格空手握拳；揮擊格同男第三次（只列和第一次不同的行）

```text
(3) casting a spell: WITH THE WAND: the right arm (from the shoulder on the LEFT side of her body in the picture) is stretched forward and up toward the enemy, the wand held at its handle and pointing diagonally forward and UP at about 45 degrees so the skull tip is toward the upper right of the picture, above head height; the LEFT hand (the far arm, on the right side of the picture) is held low in front of the stomach at waist height, elbow bent, palm facing DOWN with the fingers relaxed and slightly spread, pressing down for balance — it does NOT reach backward, does NOT stick out behind the body and is NOT on the left side of the picture; knees a little bent in a low, firm stance, the rags swept back; the wand is NOT level and NOT thrust like a dagger, with no lunge; feet planted wide, front knee slightly bent, ragged robe hems, shawl and the long hair fluttering back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character;
(4) wind-up: the right hand raises the wand high above the head, the skull tip pointing up and back, the LEFT hand a relaxed loose fist held in front of the stomach, elbow bent and close to the body, body leaning back; eyebrows slanted down, mouth a short firm line;
(5) strike: lunging forward, the right arm (from the shoulder on the LEFT side of her body in the picture) swings the wand down and forward in an overhand chop so the skull tip strikes toward the enemy: the shoulder of the wand arm is on the LEFT side of the picture and the arm crosses diagonally OVER the chest; the other (left, far) arm is tucked behind the body and hidden — there is NO empty fist in front of the body or on the left side of the picture; front knee bent, ragged robe hems, shawl and the long hair flying behind; eyebrows slanted down, mouth open in a short yell.
```

### 喝藥格

```text
Image 1 is the battle pose sheet of this exact character (10 poses, a chibi sticker style). Draw ONE new pose of the SAME character, in exactly the same art style, proportions (about 2.5 heads tall), outfit, colors, hair and face as image 1: drinking a healing potion in the middle of a battle.

Standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1 of image 1). The short skull-tipped wand stays in her RIGHT hand (the arm nearer to the viewer, on the LEFT side of her body in the picture), lowered at her side with the skull tip pointing down. The LEFT hand (the far arm, on the right side of her body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture (the cork was already pulled out and is not drawn); the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in image 1. The whole figure centered with a wide margin.

Style: exactly image 1's rendering — thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors. Do NOT draw any glow, sparkles or healing effect, only the character and the bottle.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figure: no color fill, no white, no checkerboard pattern, no floor, no shadow, no text. Square image, 1:1.
```
