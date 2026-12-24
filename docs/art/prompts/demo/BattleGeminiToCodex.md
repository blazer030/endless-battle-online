# 戰鬥圖：Gemini 動作圖 → Codex 照著畫（2026-12-14 起的做法）

Gemini 和 Codex 各有所長：

- Gemini 一次產 11 格，動作、握法和武器的數量形狀都穩，但畫出來不夠可愛。改頭身、改畫風規則都試過（見 [BattleGemini.md](BattleGemini.md)），仍追不上。
- Codex 的臉、配色和線條是使用者要的可愛感，但複雜的握法（雙刀、反握）容易跑掉。

所以分兩步：Gemini 只負責動作，Codex 照它的動作重畫成自己的畫風。

使用者看過女刺客雙刀版的結果：「我覺得好很多，可能這個做法最理想……動作沒跑，武器也沒變型，畫風也不錯」。手寫，不由 `build-docs.py` 產生。

> **刺客的現用造型是大衣＋單手細劍、不蒙面（2026-12-24 起，素材庫 v694）**。提示詞與重跑指令看最後的「[男刺客大衣細劍版](#男刺客大衣細劍版元素劍士待機改右手2026-12-24)」「[女刺客大衣細劍版](#女刺客大衣細劍版男刺客集氣與表情更新2026-12-24)」兩節。這份文件前半用女刺客當例子的地方，寫的都是已換掉的蒙面雙刀版：流程照用，雙刀、面罩的句子不要抄。

## 流程

1. **Gemini 產動作圖**（使用者在 Gemini 網頁版產，提示詞包由我們出）。
   - 一張 4×3，11 格加一格空白，格子順序同 [BattleGemini.md](BattleGemini.md)。
   - 提示詞包用 `.design-work/work/battlemock/codex/gemini/make_posepack.py <鍵> <中文名> [--dual] [--slim]` 產生，輸出到 `.design-work/out/prompt-pack-11-<鍵>/pose/`。
     - 兩張參考圖：圖 1 是現用的 Codex 待機格，圖 2 是立繪。
     - `--pose=<鍵>`（2026-12-20 起）：再附圖 3，是那個角色已確定的 Gemini 動作圖（`gemini/<鍵>-pose/gemini-pose.webp`，鋪白底）。提示詞寫每格照圖 3 同位置的身體角度、腳、兩手與武器，但畫的是這個角色、不照圖 3 的外觀；文字跟圖 3 不同時以文字為準。
       - 使用者：「單純用提示詞有些常遇到的問題還是會重覆發生，男的產好了就讓女的參考男的 Gemini 動作圖」。之後每個職業先做男生，女生的包加 `--pose=<職業>-m`。
     - 提示詞以 `jobs/<鍵>-oneshot.txt` 的版面、武器、面罩規則和各格動作為底。
     - 自動加上倒下兩眼漩渦、閃避往左後仰、施法頭在軀幹正上方，喝藥格併成第 11 格。
     - `--dual` 是刺客的雙刀版（舊造型，已不用）。
     - **預設是完整版**（2026-12-14 使用者：「提示詞可以不要用精簡版」）：結構照女刺客 cute31 那份，圖 1 錨點句、BODY RULE、FACE SHAPE RULE、COLOR RULE、FACE RULE、Style 段都在。
       - 頭身、臉、配色、頭髮的描述要看圖 1 寫：量頭高、臉寬、眼距、髮色和衣服的顏色，寫進產生器的 `FULL` 表。
       - 沒寫的角色，產生器會停下。
     - `--slim` 只留一段短的畫風，檔名加 `-slim`。
     - 男刺客（第一份）完整版：單刀約 13600 字元，雙刀約 13200 字元。
   - 臉和畫風畫錯沒關係，Codex 會重畫。要看的只有三件事：每格的姿勢、兩手的位置與握法、武器的數量和形狀。
   - 收到圖後先用 `post11.py` 切格（見下方「檔案」），逐格放大檢查。哪格動作不對，就記下來，第 3 步在那格另寫文字。
2. **拆成三張 2×2 動作圖**：`codexfromgem/make.py` 從切好的格子排出三張，每張 1400 px。
   - `tpl-A.png`：待機、行走、施法、舉起（Gemini 圖第 1 列）。
   - `tpl-B.png`：揮擊、集氣、受擊、閃避（第 2 列）。
   - `tpl-C.png`：倒下、勝利、喝藥，右下格空白（第 3 列）。
   - 一張 11 格的話，Codex 照描的細節不夠，所以拆開。
3. **Codex 照著畫**：每張附兩張圖，依序是：
   1. 那張 2×2 動作圖；
   2. **畫風錨點**：同角色的 Codex 版待機格（白底），例如女刺客用 `1-舊版女刺客待機.png`。

   提示詞很短（見下方範本），只寫「逐格照圖 1 的動作與武器、照圖 2 的臉與畫風」，再加武器與面罩的必要條件。不寫頭身比例、眼睛畫法這類畫風規則，讓參考圖決定。

   呼叫：在 `.design-work/work/battlemock/codex/` 執行 `codexfromgem/run.sh`，裡面對 A、B、C 三張各跑一次 `gen.sh`。每張約 50 秒，輸入約 8～9 萬 tokens。
4. **後製**：`codexfromgem/post.py`。
   - 先去掉白底，把每張切成四格、只留人物。
   - 再縮放成跟 Gemini 動作圖各格一樣的人物高度：每張取各格比值的中位數。女刺客三張各是 0.89、0.87、0.84，同一張內各格相差不到 5%。
   - 組回 4×3 透明圖後，交給 `post11.py` 切格、`prep.job`。
   - 只重產一張中的某一格時，用 `post.py cfg 2=A2`：第 2 格改用 `cfg-A2.png` 同位置那格，其他十格不動。
5. **檢查**：逐格看握法、刀的數量與形狀、眼睛。並排看 Gemini 動作圖、新版、現用、舊 Codex 版，實際大小與放大各一張；腳本是 `codexfromgem/compare4.py`，換職業時改裡面的檔名。

## 哪些格要另寫文字

> **先問再改（2026-12-14 起，所有職業都適用）**
>
> 使用者：「gemini 的舉起和閃避動作我覺得比較對，閃避其實是方向反了而已，揮擊的話，的確往下一點會更好／之後如果想調整先問我」。
>
> - Gemini 動作圖是使用者認可的動作來源。Codex 那步預設逐格照畫，提示詞不加改寫姿勢的句子。
> - 覺得某格不對或想調整，先列出「哪一格、Gemini 畫成什麼、想改成什麼」，問使用者（透過 EBO 或直接問）。他同意才改，不要先改再回報。
> - 已定的通則（倒下時武器掉地上、施法頭在軀幹上方、喝藥表情等）跟 Gemini 圖衝突時，也一樣先問。
> - 下面那張表記的是這條規則之前的做法。表裡的句子只在使用者同意後才能用。

Gemini 動作圖不對、或 Codex 照描會走樣的格子，在那張的提示詞後面加一句。女刺客雙刀版（舊造型）實際加的有：

| 格 | 問題 | 加的句子 |
|---|---|---|
| 閃避（B 張右下） | Gemini 畫成往前傾 | 上半身往左後仰，頭和肩膀比腰更左；交叉的刀和抬起的膝蓋不變 |
| 倒下（C 張左上） | Gemini 常只畫一隻漩渦眼 | 兩眼都是一樣的漩渦，兩把刀在地上 |
| 喝藥（C 張左下） | 唯一露出嘴的格 | 面罩拉到脖子、閉眼笑、只有這格畫嘴 |
| 施法（A 張左下） | Codex 照描時頭往敵人方向伸出去，偏右 | 頭在脖子與軀幹正上方，像行走格那樣，不往前伸到手臂上方 |

施法那句是第一次產完後補的：重產 A 張，只換施法那一格。之後新的職業在 A 張預設就加上這句。

## 新職業沒有 Codex 待機格時

畫風錨點用什麼：

- **一階、二階的 20 組**（男女各 10）都已經有 Codex 版姿勢表（見 [BattleCodexTier1.md](BattleCodexTier1.md)、[BattleCodexTier2.md](BattleCodexTier2.md)）。用那組的待機格就好。
- **全新的職業**（三階以後）：先做 [BattleCodex.md](BattleCodex.md) 流程的第 1 步，用 Codex 把水彩立繪轉成貼紙風單人參考圖。附戰士貼紙圖當畫風、立繪當造型，約 80 秒。確認臉、頭身、服裝武器都對了，再拿它當錨點。
- 這張單人圖也可以給 Gemini 產動作圖時當圖 1。這樣 Gemini 畫的角色比較接近 Codex 版，Codex 照描時要改的地方比較少。女刺客的 Gemini 動作圖（cute31）就是用舊 Codex 版的待機格當圖 1。

## 提示詞範本

下面是第一次做時的女刺客雙刀版（舊造型），看結構用；要抄現成的句子，抄最後幾節的單手武器版。

把「female assassin」「daggers」和配色換成該職業的。單手武器、盾、法杖時，第二段的武器句跟著改，例如「one sword in the right hand, the round shield strapped to the left forearm」。

**A、B、C 三張共用**（女刺客，`brief-A.txt`）：

```text
Image 1 is a POSE TEMPLATE: four poses of our female assassin in a 2-column × 2-row grid. Image 2 shows how she must LOOK: our game's own drawing of the same assassin. Redraw image 1 as ONE new 2×2 sprite sheet. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and both daggers: where each dagger is, which way its blade points and how each hand grips it. Do not invent new poses. But draw her exactly the way image 2 draws her: image 2's face and small solid black oval dot eyes (no eye whites, no lashes), its head size and slim body proportions, its soft warm-brown hand-drawn lines and its muted colors (soft grey-teal hair, dark brown outfit, dusty plum mask and sash). She has TWO identical short daggers, one in each hand: straight single-edged blades, the same size and shape in every cell, never bent, never broken by the fist, no extra blades. The cloth mask covers her nose and mouth with no mouth drawn on it. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a clear margin; plain white background, no text, no white sticker border, no shadow, no effect marks.
```

**A 張加**（施法；`brief-A2.txt`）：

```text
 One change from image 1: in the bottom-left cell (casting, the far arm stretched toward the enemy), keep her head directly above her neck and torso, centered over her shoulders like in the walking cell — the head does NOT lean or slide forward toward the enemy over the stretched arm.
```

**B 張加**（閃避）：

```text
 One change from image 1: in the bottom-right cell (the dodge), lean her whole upper body back to the LEFT so her head and shoulders are further left than her hips, as if hopping backward away from the enemy on the right; keep the crossed daggers and the raised knee.
```

**C 張加**（空格、倒下、喝藥）：

```text
 The bottom-right cell stays completely EMPTY. In the top-left cell (knocked down) BOTH eyes are identical swirls and both daggers lie on the ground. In the bottom-left cell (drinking a potion) the mask is pulled down to her neck, her eyes are closed happily, and only this cell shows her mouth.
```

## 檔案

這一節的切格、素材庫與正式檔是女刺客雙刀版的紀錄，2026-12-24 已換成大衣細劍版。

- 腳本：`.design-work/work/battlemock/codex/gemini/codexfromgem/` 裡的 `make.py`、`brief-*.txt`、`run.sh`、`post.py`、`compare4.py`。
- Codex 原圖：`codex/cfg-A.png`、`cfg-B.png`、`cfg-C.png`、`cfg-A2.png`。
- 切格：
  - `gemini/assassin-f-codexfromgem/`：第一次的結果。
  - `gemini/assassin-f-codexfromgem2/`：施法格換成 A2 那格，就是素材庫候選列用的這組。
  - prep 名 `trial-cfg2-assassin-f`。
- 素材庫：v556～v557 在 `AssetsJBattle2` 放過候選列 `assassin-f-codexgem`（v557 是修好施法格的版本）。
- **v558 起是現用，2026-12-24 被大衣細劍版換掉**（使用者：「好，修好就換成現用」）。
  - 女刺客那一列直接換成這組，候選列已拿掉。
  - Gemini 雙刀版（v555～v557 的現用）和 Codex 單刀正手版（v552）放在備用板 `AssetsJSpare`，各寫了不用的原因。
  - 正式檔：`sticker/out/codex/heroes/assassin-f-*` 由 `trial-cfg2-assassin-f-*` 覆蓋，`extra/drink-assassin-f-*` 由 `assassin-f-codexfromgem2/drink-*` 覆蓋，`extra/meta.json` 的 `drink-assassin-f` 也跟著改。換掉的 Gemini 雙刀版留在 `heroes-before-codexgem/`、`extra-before-codexgem/`。
- **不要重跑**（會把現用的大衣細劍版蓋回更舊的版本）：
  - `prep.py job assassin-f`：蓋回 Codex 單刀版。
  - `post11.py` 對 Gemini 圖輸出成 `assassin-f`：蓋回 Gemini 版。
  - 拿掉 `prep_extra.py` 裡跳過女刺客的那一行：喝藥格會被 Codex 單刀版蓋回去。
  - `strips.py` 可以重跑：它讀的是正式檔。

## 刺客（男）：單刀 → 雙刀（2026-12-14，舊造型）

2026-12-24 已換成大衣細劍版，這一節只留作紀錄。

- **動作圖**：用 `make_posepack.py assassin-m 男刺客 --dual` 的完整版提示詞包，使用者選了雙刀版來產（`.design-work/out/prompt-pack-11-assassin-m/pose/gemini-pose-dual.webp`，透明背景）。
  - 11 格裡只有閃避不對：原地抬膝，上半身幾乎沒有往後仰。
  - 其他格都和女刺客那套一致：揮擊是近側手反握出拳，倒下兩眼漩渦，受擊兩手都有護腕。
- **Codex**：一樣分三張，提示詞是 `codexfromgem/mbrief-A.txt`、`mbrief-B.txt`、`mbrief-C.txt`，用 `run-m.sh` 跑。
  - 圖 1 是動作圖那四格，圖 2 是原本單刀版的待機格。
  - 跟女刺客的範本不同的地方：
    - 寫明圖 2 只拿一把刀，這裡照圖 1 兩手各一把。
    - 兩前臂的護腕每格都在。
    - 配色改成暗灰青短亂髮、炭棕衣帶淺棕皺褶。
  - A、B、C 各加的句子跟女刺客相同：施法、閃避、倒下與喝藥。
  - 三張都一次就成，縮放各是 0.84、0.87、0.89。
- **後製**：`post.py mcfg src=assassin-m-posedual` 統一比例，再用 `post11.py` 切格（prep 名 `trial-mcfg-assassin-m`）。
  - 待機身高和原本的男刺客、現用女刺客一樣，都是 275～276 px。
  - 四列對照用 `compare4.py m`。
- **素材庫**：v559 先放候選列；**v560 起是現用，2026-12-24 被大衣細劍版換掉**（使用者：「男刺客可以換」）。單刀正手的 Codex 版移到備用板。
- **正式檔**：
  - `sticker/out/codex/heroes/assassin-m-*` 由 `trial-mcfg-assassin-m-*` 覆蓋。
  - `extra/drink-assassin-m-*` 由 `gemini/assassin-m-codexfromgem/drink-*` 覆蓋，`extra/meta.json` 的 `drink-assassin-m` 跟著改。
  - 換掉的單刀版留在 `heroes-before-codexgem-m/`、`extra-before-codexgem-m/`。
- **不要重跑**（會把現用的大衣細劍版蓋回單刀版）：
  - `prep.py job assassin-m`
  - 拿掉 `prep_extra.py` 裡的 `SHEETS.pop('assassin-m', None)`：12/14 已加上，跟女刺客那行一樣，喝藥格才不會被 Codex 單刀版蓋回去。
  - `strips.py` 可以重跑。
- `BattleCodexTier2.md` 記的男刺客單刀提示詞是產生器產的，沒改，留作單刀版的紀錄。

## 全部職業重做（2026-12-14 起）

使用者：「所有職業都要重新讓gemini 產一次調整動作，可以一個一個來」。

- **流程**：一次只出一個角色的提示詞包。使用者產好動作圖後，Codex 分三張重畫成候選；使用者確認，才換成現用，再出下一個。
- **順序**：從一階開始，戰士 → 盜賊 → 術士 → 樂手，每個職業先男後女；接著是二階其餘的。刺客兩組已經做完。
- **每個包都要做**：
  - 先看現用圖，把看得出的動作或握法問題寫進提示詞修正，並列在 `prompts.md`。
  - 不確定怎麼改的格照現行動作。
  - 通則照舊：倒下時武器平躺在身旁、施法頭在軀幹正上方、閃避往左後仰。
- **男戰士**（`make_posepack.py warrior-m 男戰士`）：
  - 底稿：寫了 `codex/jobs/warrior-m-oneshot.txt`。男戰士原本只有 `codex-warrior.txt`，版面和其他職業不同，所以改寫成同樣的 oneshot 格式。動作照現用：待機雙手握劍、行走扛肩、揮擊雙手往前下砍。
  - 修正的格：
    - 受擊：劍不見了，改成右手仍握著劍。
    - 倒下：劍插在地上還被手握著，改成平躺在身旁地上、兩手空著。
    - 閃避：沒有往後仰，加上後仰。
    - 舉起：雙臂擋住臉，改成手在頭頂上方、臉露出來。
  - 頭身：照現用的大頭，約 2.5 頭身（頭頂到下巴是身高的 0.41）。FULL 表另外寫了 BODY 段（不寫成瘦長），表情可以用嘴巴。
  - 喝藥格：用 `extra/drink-warrior-nocork.txt`。
  - 圖 1 改用現用的**行走格**，不用待機格（使用者：「我感覺他第一張圖會拿參考圖來用」）：圖 1 跟第 1 格是同一個動作時，Gemini 容易直接把參考圖貼成那一格。提示詞也加了一句「不要把圖 1 照貼或描進任何一格」。行走格的動作本來就沿用，照貼也不會影響要修的格。產生器的 `ANCHOR` 表可以替其他角色指定用哪一格。
  - 結果：Gemini 還是把行走格照貼了（使用者：「他走那張圖是用原本的圖，明顯頭髮的部份跟其他的不一樣」）。行走動作本來就沿用，這張仍直接進 Codex；重畫後行走格的頭髮和其他格一致。
  - Codex 三張的提示詞是 `codexfromgem/wbrief-A.txt`、`wbrief-B.txt`、`wbrief-C.txt`，用 `run-w.sh` 跑，畫風錨點是現用待機格 `wstyle-codex-idle.png`。
    - 三張共通：寫明大頭短身、約 2.5 頭身，不改瘦；表情可以用嘴巴；只有一把劍。
    - A 張另加：施法頭在軀幹正上方；舉起時劍往後放在頭後、臉露出。
    - B 張另加：揮擊是往前下砍到底，Gemini 那格劍是朝上的；閃避往左後仰。
    - C 張另加：倒下兩眼漩渦、劍平躺、兩手空著；喝藥 ^ ^、藥罐沒塞子。
    - 三張都一次就成，縮放各是 0.93、0.88、0.85。
  - 後製：`post.py wcfg src=warrior-m-pose` → `post11.py`（prep 名 `trial-wcfg-warrior-m`）。四列對照用 `compare4.py w`，待機身高 278，現用是 277。
  - 素材庫：v561 起放在一階板（AssetsJBattle1）的候選列。
  - 第二輪（使用者：舉起和閃避照 Gemini 比較對、閃避是方向反了；揮擊往下的修正可以）：
    - 舉起：重產 A 張（`wbrief-A2.txt`，照 Gemini 畫），只換這一格。
    - 閃避：「方向反了」有兩種解讀，各產一張給他選，都只換閃避格，其他九格逐位元組不變。
      - `wbrief-B2rot.txt`：版型是 Gemini 那格旋轉 20°，人物仍朝右，只有身體傾斜反過來。
      - `wbrief-B2mir.txt`：版型是 Gemini 那格整個左右鏡射，人物朝左。
    - 用 `post.py wcfg src=warrior-m-pose 3=A2 7=B2rot`（或 `7=B2mir`）組合。素材庫 v562 有候選 A、B 兩列；第一輪移到備用。
  - 第三輪：使用者選了 B，但說「他現在看的方向錯了」。
    - 原因：Gemini 原圖那格其實是朝左（耳朵在臉的右邊），鏡射後的版型已經朝右。B2mir 的提示詞卻寫成「這格朝左、不要轉過來」，Codex 就把頭轉向左邊。
    - 修法：版型照舊用 `wtplmir-B`，提示詞改成「照版型畫，臉跟其他格一樣朝右」（`wbrief-B3.txt`）。只換閃避格，其他十格逐位元組不變。
    - 組合：`post.py wcfg src=warrior-m-pose 3=A2 7=B3` → `warrior-m-codexfromgem3`。素材庫 v563 只留這一列候選，第二輪 A、B 移到備用。
    - 教訓：判斷 Gemini 某格朝哪邊要看耳朵在臉的哪一邊，不要只看身體或劍。
  - **v564 起是現用**（使用者：「戰士的戰鬥圖我也覺得ok了」）。候選列已拿掉；原本的 Codex 版（v563 為止的現用）和第一、二輪候選都在備用板，各寫了不用的原因。
  - 正式檔：
    - 男戰士是第一組，檔名和其他職業不同：`sticker/out/codex/hero-plain.webp`、`hero-rim.webp` 由 `heroes/trial-wcfg3-warrior-m-*` 覆蓋，`meta.json` 的 `hero` 換成新的格子資料（400×342，錨點 0.9357）。
    - `extra/drink-warrior-*` 由 `gemini/warrior-m-codexfromgem3/drink-*` 覆蓋，`extra/meta.json` 的 `drink-warrior` 跟著改。
    - 換掉的檔案留在 `heroes-before-codexgem-w/`、`extra-before-codexgem-w/`。
  - **不要重跑**（會把男戰士蓋回原本的 Codex 版）：
    - `sticker/prep.py`（codex 那組會重寫 `hero-plain.webp`）。
    - 拿掉 `prep_extra.py` 裡的 `SHEETS.pop('warrior', None)`：12/14 已加上，喝藥格才不會被原本的 Codex 喝藥圖蓋回去。
    - `strips.py` 可以重跑：重跑後 `out/warrior-m.webp` 和候選那張逐位元組相同。
  - 注意：`make_posepack.py warrior-m` 的圖 1 讀的是 `hero-plain.webp`，換成現用後再產男戰士的包，圖 1 會變成新版的行走格。
- **之後的包怎麼避免照貼：改用 `--ref=<別的職業鍵>`**（使用者：「或是拿其他職業的當參考」。先前拿女騎士當圖 1，沒有照貼的問題）。
  - 圖 1 換成另一個職業的現用待機格。提示詞寫明那是別的角色，只照畫風、線粗、黑點眼、頭身，不照服裝、頭髮、臉、配色、武器。
  - 這個角色自己的臉、配色、頭髮，改由 FULL 表的文字和圖 2 立繪決定。產生器會檢查 FULL 那三段沒有寫「image 1」。
  - 挑法：同一階（頭身一致）、性別與體型接近、武器類型不同（比較不會被帶過來）。
  - 預定對照：

    | 角色 | 圖 1 用 | 理由 |
    |---|---|---|
    | 戰士女 | 術士女 | 都是長髮女生，約 3 頭身，用杖不用劍 |
    | 盜賊男 | 術士男 | 男生，杖對短刀 |
    | 盜賊女 | 術士女 | 女生，杖對短刀 |
    | 術士男 | 盜賊男 | 男生，短刀對杖 |
    | 術士女 | 戰士女 | 女生，劍對杖 |
    | 樂手男 | 術士男 | 男生，杖對魯特琴 |
    | 樂手女 | 戰士女 | 女生，劍對魯特琴 |

    之後改用已經重做過的版本當圖 1。二階也照同樣原則挑。
- **女戰士**（`make_posepack.py warrior-f 女戰士 --ref=sorcerer-f`，2026-12-14 出包）：
  - 圖 1 是女術士的現用待機格（只照畫風），圖 2 是女戰士立繪。完整版。
  - 動作照底稿 `warrior-f-oneshot.txt`：右手單手持劍、左手空著，勝利格換左手舉劍。這是女戰士原本的設定，跟男戰士的雙手握劍不同。
  - 跟舊寫法不同的三處，出包前先給使用者看過（使用者：「可以」）：
    - 閃避：往左跳開、雙膝收起、兩腳離地，身體和臉都朝右，頭不轉向左邊；右手把劍舉在身前、劍尖朝上。這是男戰士定案的樣子。原本自動加的「上半身往左後仰」拿掉了。
    - 倒下：補「沒有手碰到劍」。現用圖的劍插在地上，還被手握著。
    - 用 `--ref` 時拿掉 "Only the poses change."。這句是給「圖 1 是同一個角色」用的。
  - 產生器的閃避改成查表：
    - `DODGE` 表放新角色的閃避寫法，出包前先給使用者看。
    - `LEAN` 表只留男女刺客和男戰士。這三個已經產過，重產時提示詞逐位元組不變。
  - **第二版包**（12/14）：第一張 Gemini 圖回來後，使用者要改兩格：「舉起的動作應該還是要雙手舉，閃避看起來可能要用往後跳會比往左跳好一點」「可以跟男戰士差不多就好」「維持右手就行」。
    - 做法是改提示詞、請使用者重產 Gemini 圖，不是叫 Codex 改。先叫 Codex 改是轉述錯誤。
    - 舉起（產生器 `WINDUP` 表）：雙手一起握劍、舉在頭旁，劍尖朝前上方，臉露出來，照男戰士現用的舉起格。
    - 閃避（`DODGE` 表）：往後（左邊）跳、在半空中，兩腳離地、雙膝收起，身體挺直、臉朝右，劍舉在胸前、劍尖朝上，頭髮和腰帶往左後方飄，照男戰士現用的閃避格。
      - 男戰士那格的劍在遠側那隻手。女戰士維持右手，因為她只有勝利格用左手。
    - 第一版留在同一個資料夾：`gemini-pose-v1.webp`、`prompt-pose-v1.txt`、`prompts-v1.md`。切格在 `gemini/warrior-f-pose/`。
    - 用第一版跑過的 Codex A、C 兩張（`codex/fcfg-A.png`、`fcfg-C.png`）沒放素材庫。新圖回來後要不要沿用，先問使用者。
    - `run-f.sh` 曾把「A C」當成同一個參數，送出一次沒有提示詞的請求。已改成 `(( $# )) || set -- A C`。
  - **Codex 重畫**（第二版 Gemini 圖）：
    - 使用者：「揮擊還是有點太高，閃避還是拿在左手 / 閃避可能比較還好，揮擊的部份請codex產的時候改好了」。
    - B 張：`fbrief-B.txt`，用 `run-f2.sh` 跑，版型是 `ftpl2-B`。揮擊改成往前下砍到底，寫法跟男戰士相同。閃避照 Gemini 畫，劍在遠側那隻手（畫面右邊）。
    - A、C 張先沿用第一版跑出的 `fcfg-A`、`fcfg-C`。兩版 Gemini 圖這幾格動作相同；舉起格在 Codex 那步已經改成雙手握劍。要不要重畫由使用者決定。
    - 組合：`post.py fcfg src=warrior-f-pose2` → `post11.py`（prep 名 `trial-fcfg-warrior-f`）。待機身高 267，現用是 268。
    - 對照圖：`compare4.py wf` → `shots/cfg4f-*`。模式名 `f` 是女刺客的。
    - 素材庫：v565 在一階板放了候選列 `warrior-f-codexgem`。`build.py` 的候選列改成查 `CANDS` 表。
  - **勝利格舉高**：使用者：「目前的看起來還行，好像可以讓勝利的手再舉高一點就好」。
    - 舉起沿用，不重產 A 張。
    - C2：`fbrief-C2.txt`，用 `run-f3.sh` 跑，版型 `ftpl2-C`。舉劍的手伸直、拳頭高過頭頂。只換勝利那一格，其他十格逐位元組不變。
    - `post.py` 改了兩處：
      - 換格用的那張，比例改成對齊這張裡沒換的格組合後的大小。原本照 Gemini 原格算，勝利格變高，整格會被縮小。
      - 加 `x<格>=<倍數>`。Codex 在 C2 把勝利格的人畫得比同張其他格小，用頭到腳、不含舉起的手量，補 `x9=1.056`。
    - 組合指令：`post.py fcfg src=warrior-f-pose2 9=C2 x9=1.056` → `warrior-f-codexfromgem2`，prep 名 `trial-fcfg2-warrior-f`。
    - 格高從 320 變成 383。手舉高、劍尖更高，素材庫那列固定 300 高，看起來會比第一個候選小一些。現用女戰士的格高是 359。
    - 素材庫：v566 的候選列換成 `warrior-f-codexgem2`，第一個候選移到備用。
  - **v567 起是現用**（使用者：「換成現用」）。候選列已拿掉，原本的 Codex 版（v566 為止的現用）移到備用。
  - 正式檔：
    - `sticker/out/codex/heroes/warrior-f-*` 由 `trial-fcfg2-warrior-f-*` 覆蓋，格子 367×383，錨點 0.9426。
    - `extra/drink-warrior-f-*` 由 `gemini/warrior-f-codexfromgem2/drink-*` 覆蓋，`extra/meta.json` 的 `drink-warrior-f` 跟著改。
    - 換掉的檔案留在 `heroes-before-codexgem-wf/`、`extra-before-codexgem-wf/`。
  - **不要重跑**（會把女戰士蓋回原本的 Codex 版）：
    - `prep.py job warrior-f`。
    - 拿掉 `prep_extra.py` 裡的 `SHEETS.pop('warrior-f', None)`：12/14 已加上，喝藥格才不會被蓋回去。
    - `strips.py` 可以重跑：重跑後 `out/warrior-f.webp` 和候選那張逐位元組相同。
  - 女戰士現在是另外幾個角色的 `--ref` 圖 1（術士女、樂手女）。產生器讀的是正式檔，所以之後的包會用新版的待機格。
- **男盜賊**（`make_posepack.py thief-m 男盜賊 --ref=sorcerer-m`，2026-12-14 出包）：
  - 圖 1 是男術士的現用待機格（只照畫風），圖 2 是男盜賊立繪。完整版。FULL 表加了 thief-m：約 2.5 頭身、大頭、暗灰青短亂髮。
  - 草稿改了兩版才出包。使用者：「盜賊是用短刀，所以應該是要用刺的，所以應該是舉起的動作要變成往後拉的動作而不是舉起來 / 閃避參考刺客的動作好了，倒下我覺得就只要改成武器掉落在地上」「劈的才要考慮太高，刺的話就不用」。
  - 跟底稿不同的格：
    - 舉起（`WINDUP`）：持刀的手往後拉到腰旁蓄勢，刀身水平、刀尖朝前。照刺客單刀版底稿的句子。
    - 揮擊（`STRIKE`）：直刺，手臂伸直在胸口高，刀身和前臂一直線。
    - 閃避（`DODGE`）：照男刺客現用的閃避格。往左後跳開，上半身往左後仰，前膝高抬，後腳踮著剛蹬地，臉朝右，刀舉在胸前、左手張開靠在旁邊。
    - 倒下：補「沒有手碰到刀」。
    - 勝利（`VICTORY`）：手臂伸直往上，拳頭高過頭頂。
  - **原則**：揮擊「太高」只適用於劈砍類武器（劍、斧），刺擊類（短刀、細劍、槍）照胸口高。
  - 閃避不是每個職業都一樣：戰士用縮腿跳，盜賊和刺客用後仰抬膝。寫新職業的閃避前，先問使用者要參考哪一個。
  - Gemini 圖（`out/prompt-pack-11-thief-m/pose/gemini-pose.webp`，切格 `gemini/thief-m-pose/`）使用者看過：「這次我覺得動作都沒問題，不用調整什麼可以直接請 codex 產就好」。
  - Codex：`codexfromgem/run-t.sh`（tbrief-A/B/C、ttpl-*、tstyle-codex-idle.png），三張各一次（80、60、60 秒），沒改任何動作；B、C 的附註只是把受擊、倒下、喝藥的眼睛與刀照 Gemini 寫明。
  - 後製：`post.py tcfg src=thief-m-pose` → `post11.py codexfromgem/tcfg-4x3.png thief-m-codexfromgem trial-tcfg-thief-m`（349×324，anchor 0.9321；待機人物高 278，現用 280）。對照 `compare4.py tm` → `shots/cfg4t-*.png`。
  - 素材庫 v568 在一階板放了候選列 `thief-m-codexgem`（blob 3f6d0683c754a7ba22c1754a6b160c95），等使用者確認。
  - **上線**（使用者：「男盜賊換成現用」，素材庫 v570）：`heroes/thief-m-*` ← `trial-tcfg-thief-m`，`extra/drink-thief-m-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-tm/`、`extra-before-codexgem-tm/`。`prep_extra.py` 加 `SHEETS.pop('thief-m', None)`（備份 `prep_extra-before-codexgem-tm.py`），**不要再跑舊的 Codex 喝藥圖覆蓋**。`strips.py` 重做後只有 `thief-m.webp` 變，跟候選逐位元相同，ids 直接用候選的 blob。舊現用 blob 56ecbe30a888410c66b9cfb46ccbe84f 移到備用（`patch-thief-m-old-spare.py`）。格子 349×324（原 396×339）。
- **女盜賊**（`make_posepack.py thief-f 女盜賊 --ref=sorcerer-f`，2026-12-14 出包，使用者：「照草稿出包」）：
  - 圖 1 是女術士的現用待機格（只照畫風），圖 2 是女盜賊立繪。完整版。FULL 表加了 thief-f：約 2.5 頭身、大頭、暗灰綠長大波浪髮到背中間。
  - 舉起、揮擊、閃避、勝利照男盜賊：產生器把 thief-m 的四句換成 she/her，斗篷之外加長髮往後飄。
  - 倒下補「沒有手碰到刀」（現用圖刀壓在手下）。
  - 喝藥：舊的 `extra/drink-thief-f.txt` 還寫軟木塞，產生器換成「沒有塞子、只有一個開口」的寫法。`drink-sorcerer-m.txt` 也有塞子，男術士出包時會一樣被換掉。
  - Gemini 圖（`out/prompt-pack-11-thief-f/pose/gemini-pose.webp`，切格 `gemini/thief-f-pose/`）使用者看過：「動作都差不多，不過喝藥的表藥不太對，但就請 codex 改就好」（Gemini 的喝藥格是平靜的閉眼）。閃避格刀在遠側那隻手，照 Gemini。
  - Codex：`codexfromgem/run-sf.sh`（sfbrief-A/B/C、sftpl-*、sfstyle-codex-idle.png），三張各一次（130、60、60 秒）。C 張只改喝藥表情：開心閉眼 ^ ^＋臉紅。
  - 後製：`post.py sfcfg src=thief-f-pose` → `post11.py codexfromgem/sfcfg-4x3.png thief-f-codexfromgem trial-sfcfg-thief-f`（373×322，anchor 0.9317；待機人物高 274，現用 276）。對照 `compare4.py tf` → `shots/cfg4tf-*.png`。
  - 素材庫 v571 在一階板放了候選列 `thief-f-codexgem`（blob 80ef336c422f6b330e107bc126257e00），等使用者確認。
  - **上線**（使用者：「換成現用」，素材庫 v572）：`heroes/thief-f-*` ← `trial-sfcfg-thief-f`，`extra/drink-thief-f-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-tf/`、`extra-before-codexgem-tf/`。`prep_extra.py` 加 `SHEETS.pop('thief-f', None)`（備份 `prep_extra-before-codexgem-tf.py`）。`strips.py` 重做後只有 `thief-f.webp` 變，跟候選逐位元相同。舊現用 blob 578c2e762658fe215de262f095c2b2b4 移到備用（`patch-thief-f-old-spare.py`）。格子 373×322（原 369×353）。
- **男術士**（`make_posepack.py sorcerer-m 男術士 --ref=warrior-m`，2026-12-14 出包）：
  - 圖 1 是男戰士的現用待機格（只照畫風），圖 2 是男術士立繪。完整版。FULL 表加了 sorcerer-m：約 2.5 頭身、大頭、暗灰青短亂髮、深藍長袍。
  - 第一個拿法杖的職業，舉起、揮擊、閃避先列選項給使用者選，他「三個都選 a」：
    - 舉起：照底稿，單手舉杖過頭往後。
    - 揮擊（`STRIKE`）：往前下敲到底、收在低處，水晶敲向敵人腳邊，不像長槍水平刺出。現用圖是水平刺出。杖算鈍器，照劈砍類的原則寫低。
    - 閃避（`DODGE`）：照刺客、盜賊的後仰抬膝，雙手橫握杖擋在胸前。
  - 照慣例補的：倒下補「沒有手碰到杖」（現用圖杖立在地上還被握著）、勝利（`VICTORY`）手伸直、拳頭高過頭頂、喝藥不畫塞子。
  - 第一版 Gemini 圖（`gemini-pose-v1.webp`，提示詞 `prompt-pose-v1.txt`、`prompts-v1.md`）行走格沒畫杖。使用者：「走路圖法杖沒了，調整 prompt 我重新請 gemini 產」。第二版加 `WALK` 表，只改行走格：右手拄杖、整支杖要畫出來、幾乎直立、水晶高過頭頂。第一版的勝利格拳頭只到肩高、沒舉過頭頂；問了使用者，他說「照第一版就好」，勝利格的提示詞不加重。
  - 第二版 Gemini 圖（`gemini-pose.webp`，切格 `gemini/sorcerer-m-pose/`）使用者：「看起來沒什麼問題」。
  - Codex：`codexfromgem/run-sm.sh`（smbrief-A/B/C、smtpl-*、smstyle-codex-idle.png），三張各一次（80、90、80 秒），沒改任何動作。
  - 後製：`post.py smcfg src=sorcerer-m-pose` → `post11.py codexfromgem/smcfg-4x3.png sorcerer-m-codexfromgem trial-smcfg-sorcerer-m`（367×329，anchor 0.9301；待機人物高 275，現用 275）。對照 `compare4.py sm` → `shots/cfg4sm-*.png`。
  - 素材庫 v573 在一階板放了候選列 `sorcerer-m-codexgem`（blob 1843f2ac390726478f16a8e9f43a066a），等使用者確認。
  - **上線**（使用者：「換成現用」，素材庫 v574）：`heroes/sorcerer-m-*` ← `trial-smcfg-sorcerer-m`，`extra/drink-sorcerer-m-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-sm/`、`extra-before-codexgem-sm/`。`prep_extra.py` 加 `SHEETS.pop('sorcerer-m', None)`（備份 `prep_extra-before-codexgem-sm.py`）。`strips.py` 重做後只有 `sorcerer-m.webp` 變，跟候選逐位元相同。舊現用 blob 0e518aac30aee5b7592f96b03feee8e1 移到備用（`patch-sorcerer-m-old-spare.py`）。格子 367×329（原 365×358）。
- 備案 `--bust`：圖 1 只給這個角色自己的頭到胸，留在產生器裡。原本打算從女戰士起使用，現在改用 `--ref`。原說明如下。
- **女術士**（`make_posepack.py sorcerer-f 女術士 --ref=thief-f`，2026-12-14 出包；使用者：「照草稿出包」）：
  - 圖 1 是女盜賊的現用待機格，只用來對畫風；選她是因為同樣約 2.5 頭身、長大波浪髮，女戰士是 3 頭身。圖 2 是女術士立繪。完整版。FULL 表加了 sorcerer-f：約 2.5 頭身、大頭、暗灰青長大波浪髮到背中間、深藍長裙配米白內襯喇叭袖、棕皮束腰。
  - 行走、揮擊、閃避、勝利照男術士（行走用第二版的加強寫法），把「他」換成「她」，再加上長裙、披肩和長髮往後飄。
  - 舉起照底稿，單手舉杖過頭。倒下補「沒有手碰到杖」，因為現用圖的杖立在地上還被握著。底稿兩處 him 改成 her。舊的喝藥句本來就沒寫塞子。
  - Gemini 圖（`gemini-pose.webp`，切格 `gemini/sorcerer-f-pose/`）使用者：「看起來動作沒什大問題，也是喝藥的表情而已」。
  - Codex：`codexfromgem/run-sof.sh`（sofbrief-A/B/C、softpl-*、sofstyle-codex-idle.png），三張各一次（60、60、70 秒）。C 張只把喝藥改成開心的 ^ ^，動作沒改。
  - 後製：`post.py sofcfg src=sorcerer-f-pose` → `post11.py codexfromgem/sofcfg-4x3.png sorcerer-f-codexfromgem trial-sofcfg-sorcerer-f`（366×332，anchor 0.9337；待機人物高 270，現用 272）。對照 `compare4.py sof` → `shots/cfg4sof-*.png`。
  - 素材庫 v575 在一階板放了候選列 `sorcerer-f-codexgem`（blob 2e716109eca794dd582e8b5669b341ba），等使用者確認。
  - **上線**（使用者：「換成現有」，即現用；素材庫 v576）：`heroes/sorcerer-f-*` ← `trial-sofcfg-sorcerer-f`，`extra/drink-sorcerer-f-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-sof/`、`extra-before-codexgem-sof/`。`prep_extra.py` 加 `SHEETS.pop('sorcerer-f', None)`（備份 `prep_extra-before-codexgem-sof.py`）。`strips.py` 重做後只有 `sorcerer-f.webp` 變，跟候選逐位元相同。舊現用 blob 8cf99bb41e5c0cf3de12acd14b109a08 移到備用（`patch-sorcerer-f-old-spare.py`）。格子 366×332（原 314×339）。
- **男樂手**（`make_posepack.py bard-m 男樂手 --ref=thief-m`，2026-12-14 出包；使用者：「可以出」）：
  - 圖 1 是男盜賊的現用待機格，只用來對畫風；他一樣約 2.5 頭身、暗灰青短亂髮。圖 2 是男樂手立繪。完整版。FULL 表加了 bard-m：約 2.5 頭身、大頭、暗灰青短亂髮 (80,90,88)、酒紅貝雷帽插米白羽毛、芥末黃與酒紅直條紋上衣、米白短披肩；寫明貝雷帽每格都戴著。
  - 舉起、揮擊、閃避使用者選 (a)（「三個都a」）：舉起照底稿雙手像握球棒握琴頸、扛到右肩後上方（現用圖是單手）；揮擊（`STRIKE`）雙手往前下砸到底，拳頭在腰的高度；閃避（`DODGE`）照刺客、盜賊、術士往左後仰、前膝抬高，雙手抱琴在胸前。
  - 底稿武器規則寫「左手只在 playing hold 才加入」，跟舉起、揮擊的雙手衝突（現用圖這兩格因此只畫單手），補成「playing hold 或 BOTH hands」。
  - 照慣例：倒下補「沒有手碰到琴、不在腿上」（現用圖琴抱在腿上）；行走補「整把琴要畫出來」（男術士第一版漏杖的教訓）；勝利（`VICTORY`）左手伸直把琴舉過頭；喝藥不畫塞子。
  - Gemini 圖（`gemini-pose.webp`，切格 `gemini/bard-m-pose/`）使用者：「看起來動作都沒問題，直接請 codex 產」。受擊格琴在遠側那隻手，照圖沒改。
  - Codex：`codexfromgem/run-bmd.sh`（bmdbrief-A/B/C、bmdtpl-*、bmdstyle-codex-idle.png），三張各一次（100、90、90 秒），沒改任何動作。
  - 後製：`post.py bmdcfg src=bard-m-pose` → `post11.py codexfromgem/bmdcfg-4x3.png bard-m-codexfromgem trial-bmdcfg-bard-m`（359×317，anchor 0.918；待機人物高 271，現用 273）。喝藥格羽毛比其他格高，白邊圖的透明留白超出格子 1 px，`post11.py` 的檢查改成只看有顏色的像素（備份 `post11-before-bard-m.py`）。對照 `compare4.py bmd` → `shots/cfg4bmd-*.png`。
  - 素材庫 v577 在一階板放了候選列 `bard-m-codexgem`（blob d7231275aa88fa10be35e6f56d49b2eb），等使用者確認。
  - **上線**（使用者：「換成現用」，素材庫 v578）：`heroes/bard-m-*` ← `trial-bmdcfg-bard-m`，`extra/drink-bard-m-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-bmd/`、`extra-before-codexgem-bmd/`。`prep_extra.py` 加 `SHEETS.pop('bard-m', None)`（備份 `prep_extra-before-codexgem-bmd.py`）。`strips.py` 重做後只有 `bard-m.webp` 變，跟候選逐位元相同。舊現用 blob dbdaefb8070a6f48f44b6a7cbd15b469 移到備用（`patch-bard-m-old-spare.py`）。格子 359×317（原 436×324）。
- **女樂手**（`make_posepack.py bard-f 女樂手 --ref=sorcerer-f`，2026-12-14 出包；使用者：「照草稿出包」）：
  - 圖 1 是女術士的新現用待機格，只用來對畫風；她同樣約 2.5 頭身、長大波浪髮。圖 2 是女樂手立繪。完整版。FULL 表加了 bard-f：約 2.5 頭身、大頭、暗灰青長大波浪髮 (70,93,83)、酒紅貝雷帽插米白羽毛、米白襯衫與短披肩、芥末黃馬甲與長裙配酒紅側片；寫明貝雷帽每格都戴著。
  - 揮擊、閃避、勝利照男樂手（使用者對男樂手選 (a)），換成 she/her，長裙、披肩、長髮與羽毛往後飄；舉起照底稿雙手握琴頸扛到右肩後上方（男樂手也是）。
  - 武器規則同男樂手補「playing hold 或 BOTH hands」；倒下補「沒有手碰到琴、不在腿上」（現用圖琴抱在腿上）；行走補「整把琴要畫出來」；喝藥不畫塞子。
  - Gemini 圖（`gemini-pose.webp`，切格 `gemini/bard-f-pose/`）使用者：「女樂手動作，我覺得沒什麼大問題，可以請 codex 畫」。喝藥格 Gemini 已畫成開心閉眼 ^ ^，說明照男樂手的寫法，沒另外改表情。
  - Codex：`codexfromgem/run-bfd.sh`（bfdbrief-A/B/C、bfdtpl-*、bfdstyle-codex-idle.png），三張各一次，沒改任何動作。
  - 後製：`post.py bfdcfg src=bard-f-pose` → `post11.py codexfromgem/bfdcfg-4x3.png bard-f-codexfromgem trial-bfdcfg-bard-f`（328×316，anchor 0.9272；待機人物高 270，現用 271）。對照 `compare4.py bfd` → `shots/cfg4bfd-*.png`。
  - 使用者：「倒下的那個琴變型了」——C 張倒下格 Codex 把琴畫成兩頭都有琴頭。只重畫 C（`run-bfd.sh C2`，`bfdbrief-C2.txt` 補寫「琴身那端沒有弦軸、只有一個琴頸和一個琴頭」），`post.py bfdcfg src=bard-f-pose 8=C2` 只換倒下格，其他格不動（第一版組合留在 `bfdcfg-4x3-v1.png`）。
  - 素材庫 v580 一階板的候選列 `bard-f-codexgem` 換成修好的版本（blob 5d5c9a25bda11907559871535e7b5c43；v579 的第一版 9a610c3299c1cfaba8bdbbff68932e5d 不再使用），等使用者確認。
  - **上線**（使用者：「換成現用」，素材庫 v581）：`heroes/bard-f-*` ← `trial-bfdcfg-bard-f`，`extra/drink-bard-f-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-bfd/`、`extra-before-codexgem-bfd/`。`prep_extra.py` 加 `SHEETS.pop('bard-f', None)`（備份 `prep_extra-before-codexgem-bfd.py`）。`strips.py` 重做後只有 `bard-f.webp`（與 `strips.json` 的 bard-f 那筆）變，跟候選逐位元相同。舊現用 blob 49e2a00d2d8a5b6d58d1a502a1050df3 移到備用（`patch-bard-f-old-spare.py`）。格子 328×316（原 407×318）。一階八個角色都換完了。
- **男劍士**（`make_posepack.py swordsman-m 男劍士 --ref=assassin-m`，2026-12-14 出包；二階第一個，使用者：「從劍士開始吧」「照推薦」）：
  - 圖 1 是男刺客的新現用待機格，只用來對畫風；同是二階約 3 頭身、武器不同。圖 2 是男劍士立繪。完整版。FULL 表加了 swordsman-m：約 3 頭身、暗灰青短亂髮 (81,94,94)、暗紅菱格棉甲、銀胸甲單邊肩甲與護臂、紅腰帶、炭灰長褲、銀脛甲；REFS 加了 assassin-m。
  - 三格使用者照推薦選：舉起 (b) 照男女戰士，雙手握劍柄舉在頭旁、劍尖朝前上、臉露出來（另一個是底稿的高舉過頭、劍尖朝後上）；揮擊 (a) 照戰士往前下劈到底，拳頭在腰的高度、劍尖低於胸口（現用圖把劍水平伸出像刺）；閃避 (a) 照男女戰士往後跳在半空、雙膝收起、身體和臉朝右、劍豎在胸前（另一個是刺客那類的後仰抬膝）。
  - 照慣例：倒下補「沒有手碰到劍」（現用圖劍插在地上還被手握著）；勝利（`VICTORY`）左手伸直把劍舉過頭；喝藥不畫塞子。
  - Gemini 圖（`gemini-pose.webp`，切格 `gemini/swordsman-m-pose/`）使用者：「看起來動作都正常，應該可以直接請 codex 產」。
  - Codex：`codexfromgem/run-swm.sh`（swmbrief-A/B/C、swmtpl-*、swmstyle-codex-idle.png），三張各一次，沒改任何動作。外觀寫約 3 頭身、尖翹短亂髮、暗紅菱格棉甲高領、銀胸甲肩甲護臂護膝脛甲、紅腰帶垂尾、炭棕長褲；B 受擊 > <、C 倒下漩渦眼劍平放兩手空、喝藥 ^ ^ 沒塞子。
  - 後製：`post.py swmcfg src=swordsman-m-pose` → `post11.py codexfromgem/swmcfg-4x3.png swordsman-m-codexfromgem trial-swmcfg-swordsman-m`（353×332，anchor 0.9337；待機人物高 272，現用 272）。對照 `compare4.py swm` → `shots/cfg4swm-*.png`。
  - 使用者：「只有待機的手套不見了一隻」（A 張待機握劍的手是空手）→ `run-swm.sh A2`（swmbrief-A2 補一句每格兩手都戴棕色皮手套、待機握劍的手也是），`post.py swmcfg src=swordsman-m-pose 0=A2` 只換待機格，其他 10 格逐位元不變；第一版合成留在 `swmcfg-4x3-v1.png`。
  - 素材庫 v585 在二階板放了候選列 `swordsman-m-codexgem`（第一版 blob 8fcbe2075803a8b27b1a4e01b72bcfab），v586 換成補手套版（blob e6ad46041449989980e91d369765c621），二階板高 4936 → 5207，等使用者確認。
  - **上線**（使用者：「好，換」，素材庫 v587）：`heroes/swordsman-m-*` ← `trial-swmcfg-swordsman-m`，`extra/drink-swordsman-m-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-swm/`、`extra-before-codexgem-swm/`。`prep_extra.py` 加 `SHEETS.pop('swordsman-m', None)`（備份 `prep_extra-before-codexgem-swm.py`）。`strips.py` 重做後只有 `swordsman-m.webp` 變，跟候選逐位元相同。舊現用 blob 4602a42b53fa4a4183d51d3c3a12d332 移到備用（`patch-swordsman-m-old-spare.py`）。格子 353×332（原 395×344）；二階板高 5207 → 4939。
- **女劍士**（`make_posepack.py swordsman-f 女劍士 --ref=assassin-f`，2026-12-14 出包；使用者：「好，做女劍士」「三個都 a」）：
  - 圖 1 是女刺客的現用待機格，只用來對畫風；同是二階、約 3 頭身，武器不同（REFS 加了 assassin-f）。圖 2 是女劍士立繪。完整版。FULL 表加了 swordsman-f：約 3 頭身（現用待機人高 269，同男劍士）、暗灰青長大波浪髮 (87,103,97)、側邊細辮綁紅緞帶（每格都要看得到）、暗紅菱格上衣下襬開衩成暗紅與米白裙片、銀胸甲兩邊圓肩甲、紅腰帶腰側蝴蝶結、深灰長褲、銀脛甲；照立繪空手不戴手套。
  - 三格照男劍士（對照圖 `shots/swf-options.png`）：舉起 (a) 雙手握劍柄在頭旁、劍尖朝前上、臉露出來（現用圖高舉過頭、劍尖朝後上）；揮擊 (a) 往前下劈到底，拳頭在腰、劍尖低於胸口（現用圖水平伸出像刺）；閃避 (a) 戰士式往後跳在半空、雙膝收起、劍直立胸前。四格由男劍士的句子換成 she/her，紅腰帶之外加長髮與裙片往後飄。
  - 照慣例：倒下補「沒有手碰到劍」（現用圖跪著、手握著插在地上的劍）；勝利左手伸直舉劍；喝藥不畫塞子。產生器備份 `make_posepack-before-swordsman-f.py`；重跑男劍士的包輸出逐字不變。
  - Gemini 圖（`gemini-pose.webp`，切格 `gemini/swordsman-f-pose/`）使用者：「不知道為什麼閃躲我產了幾次都會像是往前跳，其他都可以，看要不要直接轉 codex 產看看？」——閃避格一腳往後伸、另一膝往前抬，長髮裙片往左後飄，看起來像往前躍。
  - Codex：`codexfromgem/run-swf.sh`（swfbrief-A/B/C、swftpl-*、swfstyle-codex-idle.png＝現用待機格放大白底）。模板從 `gemini/swordsman-f-pose-dodgefix/` 排：其他格是女劍士 Gemini 切格，閃避格換成男劍士 Gemini 的閃避格；B 張說明寫「那格是男劍士，只照他的動作（往後跳在半空、雙膝收起、身體和臉朝右、劍直立胸前），畫成她；長髮和裙片往上鬆開，不往左後拖」。外觀寫長大波浪髮＋側邊細辮紅緞帶、空手不戴手套。三張各一次。
  - 後製：`post.py swfcfg src=swordsman-f-pose-dodgefix` → `post11.py codexfromgem/swfcfg-4x3.png swordsman-f-codexfromgem trial-swfcfg-swordsman-f`（360×334，anchor 0.9341；待機人物高 271，現用 274）。對照 `compare4.py swf` → `shots/cfg4swf-*.png`。
  - 素材庫 v591 在二階板放了候選列 `swordsman-f-codexgem`（blob a43edbeee675b536d7709c74a97aa4bd），二階板高 4939 → 5227，等使用者確認。
  - 使用者：「倒下、勝利、喝藥的臉看起來好像偏紅，閃避還是有點像是往上跳，看能不能盡量像男的一樣是往後跳」——第一版閃避兩膝併在身體正下方（像往上跳），男劍士是遠側膝蓋往前抬、近側腿往左後拖。`run-swf.sh B2 C2`：
    - `swfbrief-B2.txt` 補寫兩腿要分開照男劍士、上身微往左後仰、頭髮裙片往前（右）飄，看起來是往後跳；只用這張的閃避格。
    - `swfbrief-C2.txt` 補寫三格臉都跟圖 2 同樣的淺膚色、腮紅不放大、不偏紅；整張取代 C。
    - 組合：`swfcfg2-*`（A、B 照舊，C＝C2，B2 只給閃避格）→ `post.py swfcfg2 src=swordsman-f-pose-dodgefix 7=B2`，結果複製成 `swfcfg-4x3.png` 再跑 post11（360×332，anchor 0.9337）。只有閃避、倒下、勝利、喝藥四格變，其他 7 格逐位元不變。第一版留在 `swfcfg-4x3-v1.png`、`gemini/swordsman-f-codexfromgem-v1/`；前後對照 `shots/swf-v2-fix.png`。
  - 素材庫 v592 候選列換成這版（blob 9593273dfa1eda37ad249b9e9401097d；v591 的第一版 a43edbee… 不再使用），二階板高 5227 → 5276，等使用者確認。
  - 使用者：「我怎覺得那三個還是有點偏紅，閃避的動作是可以了」——量膚色：C2 三格中位數 (252,208,171)、飽和度 0.32；待機與 A、B 張 (251,216,185)、0.26；米白裙片三張一樣，只有膚色偏。沒再叫 Codex，改用 `codexfromgem/skinfix.py swfcfg-C2.png swfcfg-C3.png swfcfg-A.png`：依跟來源膚色的距離給高斯權重，把膚色差值加上去（腮紅、線條、衣服幾乎不動），校正後 (251,215,184)。
    - 組合 `swfcfg3-*`（C＝C3，其他同 swfcfg2）→ `post.py swfcfg3 src=swordsman-f-pose-dodgefix 7=B2` → post11；只有倒下、勝利、喝藥三格變，三格膚色 (252,216,184)、飽和 0.27。第二版留在 `swfcfg-4x3-v2.png`、`gemini/swordsman-f-codexfromgem-v2/`；對照 `shots/swf-v3-skin.png`。
  - 素材庫 v594 候選列換成這版（blob 03c2b7534add92a54e72aa9f48edc51c；v592 的 9593273d… 不再使用），板高不變，等使用者確認。
  - **上線**（使用者：「好，換」，素材庫 v595）：`heroes/swordsman-f-*` ← `trial-swfcfg-swordsman-f`，`extra/drink-swordsman-f-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-swf/`、`extra-before-codexgem-swf/`。`prep_extra.py` 加 `SHEETS.pop('swordsman-f', None)`（備份 `prep_extra-before-codexgem-swf.py`）。`strips.py` 重做後只有 `swordsman-f.webp`（與 `strips.json` 的 swordsman-f 那筆）變，跟候選逐位元相同。舊現用 blob df34458ea2d9678846e14baf0bf2f270 移到備用（`patch-swordsman-f-old-spare.py`）。格子 360×332（原 409×361）；二階板高 5276 → 4959，備用板 8772 → 8987。
- **男騎士**（`make_posepack.py knight-m 男騎士 --ref=assassin-m`，2026-12-16 出包；使用者：「好，那就男騎士」）：
  - 圖 1 是男刺客的現用待機格，只看畫風（同是二階約 3 頭身，拿短刀，跟騎士的劍和盾差最多）。圖 2 是男騎士立繪。完整版。
  - FULL 表加了 knight-m：約 3 頭身、暗灰青短亂髮 (83,96,97)、銀灰板甲與圓肩甲、及膝暗藏青罩袍（胸前白盾紋）、奶油白布腰帶、暗藏青鳶盾配一道奶油白斜紋。
  - 使用者選的三格都是 (a)：
    - 揮擊：照劍士往前下劈到底，但單手（左臂掛盾）；現用圖是把劍水平伸出、像刺。
    - 舉起：照現用，單手高舉過頭、盾擋胸前。
    - 閃避：照現用，往後跳在半空、雙膝收起、身體和臉朝右；盾擋在前、劍豎在近側肩旁（寫成 `DODGE` 表的一項）。
  - 照慣例：倒下補「沒有手碰到劍」（現用圖劍插在地上還被手握著）；勝利照底稿右手舉劍，左臂掛盾所以不換手；喝藥不畫塞子。
  - 產生器另外修：沒有面罩的職業，`prompts.md` 的喝藥說明不再寫「面罩拉到脖子」。
  - Gemini 圖（`gemini-pose.webp`，切格 `gemini/knight-m-pose/`）使用者：「閃避好像還是很容易變成往前跳，其他的動作看起來沒什麼問題」。
    - 閃避：Gemini 那格雙腳拖在身後，像往前跳。給使用者三個選項（對照 `shots/knight-m-dodge-options.png`），使用者選 (b)：模板的閃避格換成男劍士 Gemini 的閃避格（`gemini/knight-m-pose-dodgefix/`）。
    - 施法、喝藥兩格 Gemini 沒畫盾（現用圖有）。使用者：「補上，但掛在背後看看」。
  - Codex：`codexfromgem/run-km.sh`（kmbrief-A/B/C、kmtpl-*、kmstyle-codex-idle.png＝現用待機格放大白底），三張各一次（80、80、60 秒）。
    - B 張說明寫「閃避那格是另一個沒穿盔甲的劍士，只照動作，畫成騎士；盾掛左前臂、擋在前面，原本劍士空著的左手那裡」。
    - A、C 張說明寫施法、喝藥時盾揹在背上，只露出肩後的上緣。
  - 後製：`post.py kmcfg src=knight-m-pose-dodgefix`（縮放 0.71、0.72、0.71）→ `post11.py codexfromgem/kmcfg-4x3.png knight-m-codexfromgem trial-kmcfg-knight-m`（380×328，anchor 0.9329）。對照 `compare4.py km` → `shots/cfg4km-*.png`。
  - 素材庫 v598：二階板的候選列 `knight-m-codexgem`。
  - 使用者：「施法的盾好像變的有點太小，其他的部份我覺得都還可以」（施法格只露出肩後一小角）。
    - `kmbrief-A2.txt` 只重畫 A 張：盾揹在背上但維持原大小（約肩到膝），從身體左側（背後）露出、看得到藍底與米白斜紋，斜背帶過胸前。
    - `post.py kmcfg src=knight-m-pose-dodgefix 2=A2` 只換施法格（A2 縮放 0.71），再跑 post11。素材庫 v599 換成新版候選。
  - 使用者看 v599：「太大了，而且放在背後要看到的應該是盾的背面」。
    - `kmbrief-A3.txt`：盾揹在背上改成中等大小（肩上到腰，比拿在手上小、不到膝），露出的是盾的背面——木板、兩條深棕皮帶、銀灰邊框，沒有藍底、斜紋、徽記。
    - `post.py kmcfg src=knight-m-pose-dodgefix 2=A3`（A3 縮放 0.72）→ post11。素材庫 v600。
  - 使用者：「喝藥的盾牌跟施法的用一樣的方式呈現就好，就是要看到是背面」。
    - `kmbrief-C2.txt` 照 A3 的寫法改喝藥格（肩上到腰、背面木板皮帶）；`post.py kmcfg src=knight-m-pose-dodgefix 2=A3 10=C2`（C2 縮放 0.71）→ post11。素材庫 v601。
  - 12/17 使用者重產 Gemini 動作圖（施法、喝藥都有盾揹在背上），要求「請你用 codex 重畫」。
    - 動作圖存 `gemini/knight-m-pose2/gemini-pose2.webp`（2000×1500 透明底），post11 切格名稱 `trial-usercfg-knight-m`（378×335）。（一度誤當成使用者畫好的成品放進素材庫 v602，已更正。）
    - 閃避沿用 12/16 使用者選的 (b)：`knight-m-pose2-dodgefix/` 的 cell7 換成男劍士 Gemini 閃避格。
    - `make.py knight-m-pose2-dodgefix km2tpl`；`km2brief-A/C.txt` 的施法、喝藥寫「盾揹在背上，大小位置照圖 1，看到盾的背面（木板、皮帶、銀灰邊框，沒有藍底斜紋徽記）」，B 同 kmbrief-B。`run-km2.sh` 三張各一次。
    - `post.py km2cfg src=knight-m-pose2-dodgefix`（縮放 0.71、0.71、0.71）→ `post11.py codexfromgem/km2cfg-4x3.png knight-m-codexfromgem2 trial-km2cfg-knight-m`（370×332，anchor 0.9337）。對照 `compare4.py km2` → `shots/cfg4km2-*.png`。
    - 素材庫 v603：候選列換成這版；前一輪（到 v601）不用。
  - 使用者看 v603：「盾牌的背面有些是木的有些不是，不要用舊的再產，重新跑流程，當成是我第一次給你 gemini 的圖，要處理的就只有閃避的動作」。
    - 重寫 `km3brief-A/B/C.txt`：只用共通說明＋各格表情、閃避版型（男劍士 Gemini 閃避格），施法、喝藥寫「盾揹在背上，照圖 1」；另加一句「看到盾背面時每格都照圖 1 畫成灰鋼加深棕皮帶，不要木頭、木板、藍漆」。
    - `run-km3.sh`（模板 `km3tpl-*` 由 `knight-m-pose2-dodgefix` 產生）→ `post.py km3cfg src=knight-m-pose2-dodgefix`（縮放 0.72、0.70、0.71）→ `post11.py codexfromgem/km3cfg-4x3.png knight-m-codexfromgem3 trial-km3cfg-knight-m`（375×327，anchor 0.9327）。對照 `compare4.py km3`。
    - 素材庫 v604：候選列換成這版。
  - 上線（使用者：「可以了」，素材庫 v605）：現用換成這版（375×327，anchor 0.9327），舊現用 f4d7c4c5… 移到備用板。
- **女騎士**（`make_posepack.py knight-f 女騎士 --ref=knight-m`，2026-12-18 出包；使用者：「Female knight」）：
  - 使用者選：揮擊 (a) 照男騎士單手往前下劈到底、閃避 (a) 照男騎士往後跳雙膝收起、施法喝藥 (a) 盾揹在背上露出背面、圖 1 用男騎士新版待機（同職業同樣劍與盾）。對照 `shots/knight-f-now-labeled.png`。
  - 量現用待機格：人高 267（約 3 頭身）、頭髮暗灰青 (83,95,92) 長大波浪到背中間。`FULL['knight-f']` 照男騎士，頭髮換成長波浪；配色另寫盾背面是灰鋼加深棕皮帶。
  - 揮擊、閃避用 `_herk` 把男騎士那兩格換成 she/her、長髮跟著往後飄；施法、喝藥改寫成盾揹在背上、看到背面，武器規則補「第 3、11 格例外」；倒下補「沒有手碰到劍」。舉起、勝利照底稿（同男騎士）。
  - 包在 `.design-work/out/prompt-pack-11-knight-f/pose/`（prompt-pose.txt 約 12.7k 字）。
  - 第一版 Gemini 圖（`gemini/knight-f-pose/gemini-pose-v1.webp`）使用者：「施法變成只剩盾沒有劍，喝藥的盾背的位子也有點不太多，閃避的動作一直有問題，可能也要調整一下提示詞」。
    - 施法：盾跑到右手、劍不見 → 寫明右手拿長劍、整把劍要看得到、不是盾。
    - 施法、喝藥：盾在腰邊、腿旁 → 寫明兩手都沒拿盾，盾掛在上背、上緣在肩後，只從身體左側肩到腰之間露出一部分，不在腰邊、腿旁、身前。
    - 閃避：一腳往後伸、像往前跳 → 照男劍士 Gemini 閃避格（男騎士用的版型）重寫成抱膝跳：雙膝併攏抬到腰前、小腿直直垂下、雙腳靠攏，明寫不准有腳往後伸、不准跨步。
    - 第二版包同一個資料夾，重產。
  - 第二版 Gemini 圖（`gemini/knight-f-pose/gemini-pose.webp`）使用者：「整體的動作還行，就是盾牌的位子有點低了一點，和閃避還是有點像是在跳，看覺得要不要直接用 codex 畫了？」→ 直接進 Codex，兩個問題在 Codex 那步修。
    - 閃避：照男騎士，`knight-f-pose-dodgefix/` 的 cell7 換成男劍士 Gemini 閃避格；`kfbrief-B.txt` 寫「另一個沒穿盔甲的男劍士只當動作參考，畫成我們的女騎士（長波浪髮、板甲、藏青罩袍），盾掛左前臂擋在前」。
    - 施法、喝藥：`kfbrief-A/C.txt` 寫「兩手都沒拿盾，盾揹在上背、比圖 1 高：上緣在遠側肩後、下緣只到腰，從身體左側肩到腰之間露出，不在腰邊、腿旁；看到背面」。
    - 盾背面一律灰鋼加深棕皮帶（男騎士的教訓）。圖 2＝現用女騎士待機格放大白底（`kfstyle-codex-idle.png`，照 kmstyle 的人物高度）。
    - `run-kf.sh`：B 張第一次 310 秒逾時，重跑一次就好（80 秒）。`post.py kfcfg src=knight-f-pose-dodgefix`（縮放 0.70、0.71、0.75）→ `post11.py codexfromgem/kfcfg-4x3.png knight-f-codexfromgem trial-kfcfg-knight-f`（380×322，anchor 0.9317）；站姿人高 424～429 一致。對照 `compare4.py kf` → `shots/cfg4kf-*.png`。
    - 素材庫 v606：二階板候選列 `knight-f-codexgem`。
  - 上線（使用者：「Yes, switch」，素材庫 v607）：現用換成這版（380×322，anchor 0.9317），舊現用 59811abc… 移到備用板。騎士男女都換完。
- **男魔導師**（`make_posepack.py archmage-m 魔導師 --ref=knight-m`，2026-12-18 出包；使用者：「Male archmage」）：
  - 使用者選：閃避 (a) 照男術士新版（往左後跳開、上半身後仰、雙手橫握杖擋胸前）；舉起、揮擊、施法、勝利 (a) 照現用（跟底稿、男術士新版相同）；圖 1 用男騎士新版待機。對照 `shots/archmage-m-now-labeled.png`。
  - 量現用待機格：人高 270（約 3 頭身）、頭髮暗灰青 (88,99,103)、長袍暗紫 (113,72,98)。`FULL['archmage-m']` 照男騎士的結構寫長袍、藏青短披肩、銀鍊掛書、扭木杖紫水晶。
  - 倒下格現用圖杖立在地上，補「沒有手碰到杖」（同男女術士）。
  - 男騎士當圖 1 時「不照的東西」改成依職業：給女騎士不照頭髮、臉、體型；給其他職業不照盔甲、罩袍、劍、盾、配色。
  - 包在 `.design-work/out/prompt-pack-11-archmage-m/pose/`（prompt-pose.txt 約 12.4k 字）。
  - Gemini 圖（`gemini/archmage-m-pose/gemini-pose.webp`）使用者：「看起來動作沒有太大問題」。
    - 這張只有 1152×864，切格人高約 250；切格放大 1.75 倍成 `archmage-m-pose-x175/` 再做模板與 post.py 的比例基準，Codex 輸出不會先被縮小再放大。
    - Gemini 把短披肩畫成拖地長斗篷：`ammbrief-*.txt` 寫明披肩照圖 2 只蓋到肩膀和上臂、不是長斗篷，圖 1 斗篷往後飄的地方只讓短披肩和袍襬稍微動。動作照 Gemini。
    - 圖 2＝現用男魔導師待機格放大白底（`ammstyle-codex-idle.png`）。`run-amm.sh` 三張各一次（60、80、60 秒）。
    - `post.py ammcfg src=archmage-m-pose-x175`（縮放 0.74、0.73、0.78）→ `post11.py codexfromgem/ammcfg-4x3.png archmage-m-codexfromgem trial-ammcfg-archmage-m`（386×337，anchor 0.9347）；站姿人高 428～443。對照 `compare4.py amm` → `shots/cfg4amm-*.png`。
    - 素材庫 v608：二階板候選列 `archmage-m-codexgem`。
    - 使用者：「揮擊的法杖穿過衣服了，另外勝利的法杖手握住的上面和下面，看起來不是直的，變成歪的」→ `run-amm.sh B2 C2` 只重跑這兩張（各 80 秒），`ammbrief-B2/C2.txt` 加：揮擊格杖整支畫在身體和衣服上面、從頭到尾看得到，後端從肩膀左邊露出；兩格都加「杖是一根筆直的棍子，拳頭上下兩段對在同一直線」。`post.py ammcfg src=archmage-m-pose-x175 4=B2 9=C2` 只換這兩格（舊版留在 `archmage-m-codexfromgem-v1/`）。素材庫 v609 候選換成這版。
  - 上線（使用者：「Yes, switch」，素材庫 v610）：現用換成這版（393×337，anchor 0.9347），舊現用 0718c04e… 移到備用板。備份在 `sticker/out/codex/heroes-before-codexgem-archmage-m/`、`extra-before-codexgem-archmage-m/`。
- **女魔導師**（`make_posepack.py archmage-f 魔導師 --ref=archmage-m`，2026-12-19 出包；使用者：「Female archmage」）：
  - 使用者選：閃避 (a) 照男魔導師新版；舉起、揮擊、施法、勝利 (a) 照男魔導師新版（底稿本來就跟男生一樣）；圖 1 用男魔導師新版待機。對照 `shots/archmage-f-now-labeled.png`。
  - 量現用待機格：人高 285（約 3 頭身）、頭髮暗灰青 (94,108,106) 長大波浪＋銀色交叉髮夾、長裙暗紫 (128,96,115)。`FULL['archmage-f']` 寫鐘袖長裙、藏青綁帶馬甲、深灰連帽短披肩、短靴。立繪用 `out/tier2-lib/f-archmage.png`（raw2 沒有女魔導師）。
  - 閃避照男魔導師改代名詞，裙襬、短披肩和長髮往左後飄。倒下格現用圖杖插在地上被握著，補「沒有手碰到杖」。
  - 男魔導師當圖 1：給女魔導師不照短髮、臉、體型；給其他職業不照長袍、披肩、杖、配色。
  - 包在 `.design-work/out/prompt-pack-11-archmage-f/pose/`（prompt-pose.txt 約 12.5k 字）。
  - Gemini 圖（`gemini/archmage-f-pose/gemini-pose.webp`）使用者：「看起來動作沒有太大問題」。
    - 同男魔導師：圖 1152×864，切格放大 1.75 倍成 `archmage-f-pose-x175/`；Gemini 又把短披肩畫成長斗篷，`amfbrief-*.txt` 寫明照圖 2 的短披肩。
    - 男魔導師修過的兩點一開始就寫進說明：揮擊格杖整支畫在身體和衣服上面；杖是一根筆直的棍子，拳頭上下兩段對在同一直線。
    - 圖 2＝現用女魔導師待機格放大白底（`amfstyle-codex-idle.png`）。`run-amf.sh` 三張各 60 秒；C 的勝利格近側袖子有一塊發亮的紫斑，加「兩邊袖子同色、不發亮」重跑 C2。
    - `post.py amfcfg src=archmage-f-pose-x175 9=C2`（縮放 0.73、0.73、0.71）→ `post11.py codexfromgem/amfcfg-4x3.png archmage-f-codexfromgem trial-amfcfg-archmage-f`（379×330，anchor 0.9333）；站姿人高 413～432。對照 `compare4.py amf` → `shots/cfg4amf-*.png`。
    - 素材庫 v611：二階板候選列 `archmage-f-codexgem`。
    - 使用者：「臉的顏色像有點不太一樣，確認一下」→ 量膚色中位數：A 張 (251,211,179)、B 張 (253,225,201) 偏白、C 張 (250,213,189)、C2 勝利 (253,216,187)。`skinfix.py` 把 B、C、C2 校正成 A 張的膚色，另存 `amfs-A/B/C/C2.png` 再 `post.py amfs src=archmage-f-pose-x175 9=C2`（整張的格都換時 post.py 會算出 NaN，所以改前綴）。校正後 12 格都在 (251～252,211～212,178～180)，腮紅、線條、衣服不變。舊版留在 `archmage-f-codexfromgem-v1/`。素材庫 v612 候選換成這版。
    - 男魔導師同樣量過，12 格都在 (250～253,210～216,170～184)，不用校正。
  - 上線（使用者：「Yes, switch」，素材庫 v613）：現用換成這版（379×330，anchor 0.9333），舊現用 825bbd8a… 移到備用板。備份在 `sticker/out/codex/heroes-before-codexgem-archmage-f/`、`extra-before-codexgem-archmage-f/`。魔導師男女都換完。
- **男吟遊詩人**（`make_posepack.py minstrel-m 吟遊詩人 --ref=archmage-m`，2026-12-19 出包；使用者：「Male minstrel」）：
  - 使用者選：閃避 (a) 照男詩人新版（往左後跳開，雙臂把豎琴抱在胸前）；舉起、揮擊「單手，改成用右手握著琴框頂端，舉起時把琴舉到右肩後，揮擊時往前下砸，左手張開保持平衡」；圖 1 用男魔導師新版待機。對照 `shots/minstrel-m-now-labeled.png`。
  - 底稿的豎琴規則叫 HARP RULE，產生器找 WEAPON RULE，男吟遊詩人改名；規則補「舉起、揮擊兩格例外，右手握琴框頂端、左手空著」。
  - 倒下格補「不在腿上、沒有手碰到琴」（現用圖琴還抱在身上）。行走、集氣、受擊、勝利、施法照底稿。
  - 量現用待機格：人高 266（約 3 頭身）。`FULL['minstrel-m']` 寫寬簷酒紅帽與長羽毛、酒紅短上衣泡泡袖、單肩短披風、直條紋褲襪、編繩腰帶、尖頭鞋、小木豎琴；帽子每格都戴著。
  - 包在 `.design-work/out/prompt-pack-11-minstrel-m/pose/`（prompt-pose.txt 約 12.2k 字，12/20 重出）。
  - 12/20 使用者：「揮擊的手常常用錯手，可能要強調要跟舉起是同一隻手，或是提示詞都要說明是用右手」→ 武器規則的例外補「第 4 到第 5 格琴都在同一隻右手、兩格都不在左手」；舉起格補「琴在右手、不是左手，第 5 格用同一隻右手」；揮擊格改寫成「跟第 4 格同一隻右手（近側手臂，畫面上身體左邊那側肩膀伸出來的，不是左手）」，左手補「畫面上身體右邊、不碰琴」。之後的職業只要舉起、揮擊是單手，兩格都寫明哪隻手、並寫「跟舉起同一隻手」。
  - 12/20 使用者貼回 Gemini 圖（1152×864）：「動作目前看起來還行，就是揮擊的左手擺放的不是太自然，但還是可以先嘗試看看用 codex 產」→ 動作不改，切格放大 1.75 倍（`minstrel-m-pose-x175/`），`make.py minstrel-m-pose-x175 msmtpl`；圖 2 用現用待機格縮到人高 887（`msmstyle-codex-idle.png`）。
  - 說明 `codexfromgem/msmbrief-common.txt`＋A／B／C 各自的補句：寬簷帽每格戴著、豎琴是一個硬木框（彎頂、直柱、共鳴箱）不彎不斷；A 舉起、B 揮擊都寫「同一隻右手握琴框頂端、左手張開、琴不在左手」，揮擊再補整把琴看得到、不穿過身體和披風；受擊 `> <`、閃避雙臂抱琴；倒下雙眼漩渦、琴平放在地上沒有手碰；勝利左手舉琴右手揮；喝藥 `^ ^`、瓶子沒有軟木塞。`run-msm.sh` 三張一次過。
  - 膚色中位數 A (248,208,175)、B (250,213,179)、C (249,215,186)；照女魔導師的做法用 `skinfix.py` 把 B、C 校正成 A 張，另存 `msms-A/B/C.png` 再 `post.py msms src=minstrel-m-pose-x175`，校正後 11 格都在 (246～249,207～209,173～176)。校正前的版本留在 `minstrel-m-codexfromgem-v1/`。比例 A 0.734、B 0.712、C 0.738。對照圖 `shots/cfg4msm-full.png`。素材庫 v614 放候選。
  - 使用者：「Yes, switch」→ 上線（素材庫 v615）：現用圖備份到 `sticker/out/codex/heroes-before-codexgem-minstrel-m/`、`extra-before-codexgem-minstrel-m/`，換上 `trial-msmcfg-minstrel-m-*` 與喝藥格，`meta.json` 補 `drink-minstrel-m`，`prep_extra.py` 不再重產這組；`strips.py` 重產的條帶跟候選一模一樣。原本的 Codex 版（`a5bc6c3c16265d8c1a174ac5aa9dafdf`）移到 AssetsJSpare 標「備用」（`assetlib/patch-minstrel-m-old-spare.py`）。
- **女吟遊詩人**（`make_posepack.py minstrel-f 吟遊詩人 --ref=minstrel-m`，2026-12-20 出包；使用者：「Female minstrel」）：
  - 使用者選：閃避、舉起揮擊、倒下都 (a) 照男吟遊詩人新版；圖 1 用男吟遊詩人新版待機。對照 `shots/minstrel-f-now-labeled.png`（上女生現用、下男生新版）。
  - 現用圖跟男生新版差在：閃避是原地小跳、倒下琴在腿上；舉起、揮擊底稿寫左手握琴框。
  - 舉起、揮擊、閃避用 `_herm` 把男吟遊詩人那三句換成 she/her，帽羽換成長裙、披風與長髮往後飄；武器規則的例外男女共用（「同一隻右手、不是左手」）；倒下補「不在腿上、沒有手碰到琴」。行走、施法、集氣、受擊、勝利照底稿。
  - 圖 1 是同職業的男生：`REFS['minstrel-m']` 寫不照他的短髮、臉、寬簷帽、條紋褲襪與體型。
  - 量現用待機格：人高 268（約 3 頭身）。`FULL['minstrel-f']` 寫暗灰青長波浪髮、酒紅小帽斜戴插米白羽毛、酒紅天鵝絨上身泡泡袖、米白襯衫袖、長裙到腳踝、單肩短披風、編繩腰帶、尖頭鞋；小帽每格都戴著。
  - 包在 `.design-work/out/prompt-pack-11-minstrel-f/pose/`（prompt-pose.txt 約 12.3k 字）。改產生器後重跑男吟遊詩人，提示詞逐字相同。
  - 同日重出（使用者：「男的產好了就讓女的參考男的 Gemini 動作圖」）：`make_posepack.py minstrel-f 女吟遊詩人 --ref=minstrel-m --pose=minstrel-m`，加圖 3 `3-男吟遊詩人動作圖（照動作）.png`（男吟遊詩人 12/20 確定的 Gemini 圖，1152×864）。各格文字不變，prompt-pose.txt 約 12.9k 字。男生那張揮擊格的左手使用者說不太自然；文字寫左手張開甩到身後，跟圖 3 不同時以文字為準。再重跑男吟遊詩人的包，四個檔都逐字相同。
  - Gemini 圖（使用者：「動作看起來ok」）存 `gemini/minstrel-f-pose/gemini-pose.webp`（1152×864）→ `post11.py … trial-gempose-minstrel-f` → 放大 1.75 倍到 `minstrel-f-pose-x175/` → `make.py minstrel-f-pose-x175 msftpl`。畫風錨點 `msfstyle-codex-idle.png` 用現用待機格。
  - Codex brief `msfbrief-*` 由男吟遊詩人那份改：外觀換成長波浪髮到腰、小帽斜戴插羽毛、天鵝絨上身配泡泡袖、長裙到腳踝、短披風、編繩腰帶；舉起、揮擊一樣寫同一隻右手、左手空著。`run-msf.sh`。
  - 膚色中位數 A (249,212,181)、B (251,211,177)、C (249,218,192) 偏淺偏粉；`skinfix.py` 把 B、C 校正成 A 張，另存 `msfs-A/B/C.png` 再 `post.py msfs src=minstrel-f-pose-x175`（比例 A 0.732、B 0.716、C 0.723），校正後 11 格都在 (249～250,210～213,178～183)。`post11.py codexfromgem/msfs-4x3.png minstrel-f-codexfromgem trial-msfcfg-minstrel-f`（360×316，anchor 0.9272）。對照 `compare4.py msf` → `shots/cfg4msf-*.png`。素材庫 v616 放候選（`minstrel-f-codexgem`）。
  - 使用者：「施法的琴好像有點小，其他沒什麼問題」→ A 張加一句「施法格的琴跟待機格一樣大」重跑成 `msfcfg-A2.png`，膚色校正成 `msfs-A2.png`，`post.py msfs src=minstrel-f-pose-x175 2=A2` 只換施法格（比例 0.708）。上一版留在 `minstrel-f-codexfromgem-v1/`。素材庫 v617 候選換成這版。
  - 上線（使用者：「Swap it in」，素材庫 v618）：舊的現用備份在 `sticker/out/codex/heroes-before-codexgem-minstrel-f/`、`extra-before-codexgem-minstrel-f/`；`heroes/minstrel-f-*` 換成 `trial-msfcfg-minstrel-f-*`，`extra/drink-minstrel-f-*` 換成切格資料夾的喝藥格，`meta.json` 的 `drink-minstrel-f` 改成 360×316、anchor 0.9272；`prep_extra.py` 加 `SHEETS.pop('minstrel-f')`。`strips.py` 重產的 `minstrel-f.webp` 跟候選逐位元相同。`build.py` 的 `minstrel-f` 換成新 id、CANDS 清空；舊版用 `assetlib/patch-minstrel-f-old-spare.py` 移到備用板。
- **女劍士重產**（`make_posepack.py swordsman-f 女劍士 --ref=swordsman-m --pose=swordsman-m`，2026-12-20 出包；使用者：「女劍士我想重新產」「男劍士才對」）：
  - 圖 1 改用男劍士新版待機（同職業的男生，跟女吟遊詩人、女魔導師一樣）：`REFS['swordsman-m']` 寫不照他的短翹髮、臉、棕皮手套、單邊肩甲與體型。圖 3 是男劍士 12/14 確定的 Gemini 動作圖。各格文字沿用 12/14 那包（舉起、揮擊、閃避、勝利照男劍士，倒下補沒有手碰到劍）。
  - 男劍士的原圖存在 `out/prompt-pack-11-swordsman-m/pose/gemini-pose.webp`，透明底有雜點，切格資料夾裡沒有原圖：產生器找不到 `gemini/<鍵>-pose/gemini-pose.webp` 時，改用 post11 切好的 11 格排回 4×3（白底、腳底對齊），圖 3 為 2080×1560。
  - 舊包備份在 `out/prompt-pack-11-swordsman-f/pose-before-20261220/`（含 12/14 的女劍士 Gemini 圖）。重跑男劍士、女吟遊詩人的包：提示詞與圖逐字相同；男劍士的 prompts.md 只差喝藥那行（之後拿掉沒面罩職業的「面罩拉到脖子」，跟這次無關）。
  - Gemini 圖（使用者貼回）存 `gemini/swordsman-f-pose2/gemini-pose.webp`（1152×864）→ `post11.py … trial-gempose2-swordsman-f` → 放大 1.75 倍到 `swordsman-f-pose2-x175/` → `make.py swordsman-f-pose2-x175 swfptpl`。畫風錨點 `swfpstyle-codex-idle.png` 用現用待機格。
  - Codex `run-swfp.sh`：共通說明沿用 `swfbrief-common.txt`；B 只寫受擊 > <（閃避格用她自己的 Gemini 格，不再換男劍士的格）；C 沿用 `swfbrief-C2` 的臉不偏紅。三張各一次。
  - 膚色 A (250,222,194)、B (248,218,191)、C (241～248,209,176) 偏紅；`skinfix.py` 把 B、C 校正成 A 張 → `swfps-*` → `post.py swfps src=swordsman-f-pose2-x175`（比例 0.685、0.674、0.685）→ `post11.py codexfromgem/swfps-4x3.png swordsman-f-codexfromgem2 trial-swfpcfg-swordsman-f`（360×335，anchor 0.9343）。對照 `compare4.py swfp` → `shots/cfg4swfp-*.png`。素材庫 v620 候選 `swordsman-f-codexgem2`（v619 是畫布類型自己的更新，板子沒變）。
  - 上線（使用者：「Swap it in」，素材庫 v621）：舊的現用備份在 `sticker/out/codex/heroes-before-codexgem2-swordsman-f/`、`extra-before-codexgem2-swordsman-f/`；`heroes/swordsman-f-*` 換成 `trial-swfpcfg-swordsman-f-*`，喝藥格換成 `swordsman-f-codexfromgem2` 的，`meta.json` 的 `drink-swordsman-f` 改成 360×335、anchor 0.9343（`prep_extra.py` 本來就 pop 掉 swordsman-f）。`strips.py` 輸出跟候選逐位元相同。12/15 那版用 `assetlib/patch-swordsman-f-old2-spare.py` 移到備用板。
- **男元素劍士**（`make_posepack.py spellblade-m 男元素劍士 --ref=archmage-m`，2026-12-20 出包；使用者：「下一個」，照二階板的順序）：
  - 使用者選（對照 `shots/spellblade-now.png`：男女現用加男劍士新版）：閃避 (a) 照男劍士新版（往後跳在半空、雙膝收起、身體和臉朝右、細劍直立胸前，大衣下襬與披肩往左後飄；現用是原地往上小跳）；舉起、揮擊 (a) 照底稿直刺（細劍往後收在右腰旁、長弓步直刺，現用就是）；倒下 (a) 細劍平放在地上、沒有手碰到（現用跪著握著插在地上的劍）；圖 1 用男魔導師新版待機。
  - `FULL['spellblade-m']` 照現用待機格（人高 276，約 3 頭身）寫：暗灰青短亂髮、石板靛藍長大衣配銀灰符文滾邊、米白內衣、兩邊鋼肩甲與護臂、棕皮手套、鋼護膝、深棕長靴、紫寶石細劍。`DODGE['spellblade-m']` 由男劍士那句把長劍換細劍、紅腰帶換大衣下襬與披肩。底稿倒下格兩處代名詞改成 him。
  - 包在 `.design-work/out/prompt-pack-11-spellblade-m/pose/`（prompt-pose.txt 約 12.4k 字）。產生器備份 `make_posepack-before-spellblade-m.py`。
  - 12/21 使用者貼回 Gemini 圖（1152×864）：「動作差不多，閃避還是有一點點像是往上跳」。對照 `shots/spellblade-m-dodge-options.png`（現用這格與男盜賊、男魔導師、男吟遊詩人的 Gemini 閃避格），使用者選 (a)：模板的閃避格換成男盜賊 Gemini 閃避格（上半身往左後仰、前膝抬高）。
  - 存 `gemini/spellblade-m-pose/gemini-pose.webp` → `post11.py … trial-gempose-spellblade-m` → 放大 1.75 倍到 `spellblade-m-pose-x175/`，cell7 換成男盜賊那格（照兩者待機高度比再乘 1.75，倍率 1.03）→ `make.py spellblade-m-pose-x175 sbmtpl`。畫風錨點 `sbmstyle-codex-idle.png` 用現用待機格。
  - Codex brief `sbmbrief-*`：外觀照現用（暗灰青短亂髮、深石板靛藍長大衣配銀灰花紋滾邊、米白內衣、鋼肩甲護臂護膝、棕皮手套、深棕長靴、紫寶石細劍）；Gemini 畫了披肩，現用沒有，寫「沒有另外的披肩，後面飄的是大衣下襬」。舉起、揮擊寫同一隻右手；B 張閃避寫「那格是另一個戴兜帽的盜賊，只照他的動作，細劍拿在他拿匕首的位置」。`run-sbm.sh` 三張一次過（膚色三張都在 (251～253,214～216,181～185)，不用校正）。
  - `post.py sbmcfg src=spellblade-m-pose-x175`（比例 0.755、0.758、0.759）→ `post11.py codexfromgem/sbmcfg-4x3.png spellblade-m-codexfromgem trial-sbmcfg-spellblade-m`（432×331，anchor 0.9305）。對照 `compare4.py sbm` → `shots/cfg4sbm-*.png`。素材庫 v622 放候選（`spellblade-m-codexgem`＝ad76481f…）。
  - 12/21 第二版：使用者說「gemini 的圖有錯，應該沒有披風才對」。三份說明把「披風畫成大衣下襬」改成：沒有披風、肩上也不掛東西，圖 1 身後飄的布是錯的、不要理；大衣開衩下襬照圖 2 垂在腿邊，只隨動作輕擺、不往後飛（第一版說明另存 `sbmbrief-*-v1.txt`，圖在 `codex/sbm-v1/`）。重跑後比例 0.761、0.862、0.771，膚色 A (253,220,191)、B (251,215,189)、C (252,218,187)，差距小、不校正；432×330，anchor 0.9303。素材庫 v623 候選換成新版（`spellblade-m-codexgem`＝8b1ec8c1…；有披風的第一版檔案留在 `out/spellblade-m-codexgem-cape.webp`）。
  - **上線**（使用者：「Swap it in」，素材庫 v624）：`heroes/spellblade-m-*` ← `trial-sbmcfg-spellblade-m`，`extra/drink-spellblade-m-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-spellblade-m/`、`extra-before-codexgem-spellblade-m/`。`prep_extra.py` 加 `SHEETS.pop('spellblade-m', None)`（備份 `prep_extra-before-codexgem-sbm.py`）。`strips.py` 重做後 `spellblade-m.webp` 跟候選逐位元相同。舊現用 db0142bb004563b3fa2dc6c6b191bc07 與有披風的候選 ad76481f… 移到備用（`patch-spellblade-m-old-spare.py`）。格子 432×330（原 459×348）；二階板高 5357 → 5056、備用板 10521 → 10924。
- **女元素劍士**（`make_posepack.py spellblade-f 女元素劍士 --ref=spellblade-m --pose=spellblade-m`，2026-12-21 出包；使用者：「可以開始做女元素劍士」）：
  - 使用者選（對照 `shots/spellblade-f-now-labeled.png`：女生現用、男生新版、男生 Gemini 動作圖）：閃避 (a) 照男生最後用的男盜賊那格（往左後跳開、上半身後仰、前膝高抬，細劍舉在胸前劍尖朝上；現用是原地往上小跳）；倒下 (a) 細劍平放在地上、沒有手碰到（現用跪著握著插地的劍）；披風 (b) 照立繪留短披肩；舉起、揮擊照男生直刺（底稿本來就寫右手），圖 1 用男元素劍士新版待機。
  - 圖 3 是男元素劍士 12/21 確定的 Gemini 動作圖，身後畫了長披風（男生那步已知是錯的）：開頭段落寫「圖 3 的長披風是錯的、不要照，她只有立繪那件到腰上方的短披肩」；`REFS['spellblade-m']` 寫不照他的短亂髮、臉、棕皮手套、長披風與體型。
  - `DODGE['spellblade-f']` 由男盜賊那句換細劍、her，斗篷換成大衣下襬、短披肩與長髮；倒下格補「沒有手碰到劍」。量現用待機格：人高 276（約 3 頭身）、頭髮 (95,107,104)；`FULL['spellblade-f']` 寫暗灰青長波浪半綁配靛藍緞帶、石板靛藍騎裝大衣配銀灰符文滾邊、短披肩、米白高領荷葉襯衫、鋼肩甲護臂護膝、深棕長靴、空手不戴手套。
  - 包在 `.design-work/out/prompt-pack-11-spellblade-f/pose/`（prompt-pose.txt 約 14.1k 字）。產生器備份 `make_posepack-before-spellblade-f.py`；重跑男元素劍士、女吟遊詩人的包，提示詞與圖逐字相同。
  - Gemini 圖（使用者貼回，1152×864）存 `gemini/spellblade-f-pose/gemini-pose.webp` → `post11.py … trial-gempose-spellblade-f` → 放大 1.75 倍到 `spellblade-f-pose-x175/` → `make.py spellblade-f-pose-x175 sbftpl`。閃避格已經是往後跳、前膝抬高、細劍在胸前，跟男生最後用的那格很接近，用她自己的格（對照 `shots/spellblade-f-dodge-options.png`）。畫風錨點 `sbfstyle-codex-idle.png` 用現用待機格。
  - Codex brief `sbfbrief-*`：外觀照現用（暗灰青長波浪半綁、靛藍緞帶、石板靛藍騎裝大衣配銀灰花紋滾邊、到腰上方的短披肩只輕擺不往後飛、米白高領荷葉襯衫、鋼肩甲護臂護膝、空手不戴手套、深灰棕長靴、紫寶石細劍）；舉起、揮擊寫同一隻右手。`run-sbf.sh` 三張一次過，膚色 A (251,216,183)、B (252,218,186)、C (250,214,180) 不用校正。
  - `post.py sbfcfg src=spellblade-f-pose-x175`（比例 0.744、0.782、0.741）→ `post11.py codexfromgem/sbfcfg-4x3.png spellblade-f-codexfromgem trial-sbfcfg-spellblade-f`（435×354，anchor 0.9322）。對照 `compare4.py sbf` → `shots/cfg4sbf-*.png`。素材庫 v625 放候選（`spellblade-f-codexgem`＝724540bb…），二階板高 5056 → 5294。
  - **上線**（使用者 12/22：「女元素劍士的可以了」，素材庫 v626）：`heroes/spellblade-f-*` ← `trial-sbfcfg-spellblade-f`，`extra/drink-spellblade-f-*` 與 `extra/meta.json` 一起換；備份 `heroes-before-codexgem-spellblade-f/`、`extra-before-codexgem-spellblade-f/`。`prep_extra.py` 加 `SHEETS.pop('spellblade-f', None)`（備份 `prep_extra-before-codexgem-sbf.py`）。`strips.py` 重做後 `spellblade-f.webp` 跟候選逐位元相同。舊現用 5ff22af730ddc56ba4200d79a36dc62b 移到備用（`patch-spellblade-f-old-spare.py`）。格子 435×354（原 435×368）；二階板高 5294 → 5076、備用板 10924 → 11135。
- **素材庫改成同一倍率**（2026-12-14，使用者：「女戰士的圖好像比較小號一點」「改成同一倍率」，素材庫 v583）：
  - 原因：`strips.py` 把每組縮成格高 300，女戰士勝利格舉劍讓格子高 383（其他 310～368），整組被縮成 0.78 倍；原圖人物高其實各組一致（待機 285～305 px）。
  - 改法：`strips.py` 與 `post11.py` 的候選條都乘同一個倍率 300/342（男戰士、男刺客的格高 342，大小不變），格高跟著原圖變；`build.py` 角色格一律用同一個顯示倍率（176 ÷ 最高的格高），格子從 200 加寬到 240（女馴獸師揮鞭最寬），兩塊戰鬥圖板寬 2708 → 3188，二階板移到 x 3268。
  - 26 組戰鬥圖條重傳（男戰士、男刺客沒變）；`post11.py` 重跑女樂手確認候選條仍跟 `strips.py` 的輸出逐位元相同，之後上線的檢查照舊。備份：`strips-before-onescale.py`、`post11-before-onescale.py`、`build-v581.py`、`ids-v581.json`、`canvas-before-onescale.json`。
  - 前端如果也照格高把每組縮成一樣高會有同樣的問題：要照原圖像素、各組同一個倍率，對齊用 anchorY。
- **（備案）--bust**：從女戰士起加 `--bust`，圖 1 只給現用待機格的頭到胸（裁到 0.62 身高）。
  - 為什麼選這個：
    - 半身對不上任何一格，Gemini 沒得貼；臉、頭髮、線條和配色還是看得到。
    - 頭身改用文字寫。Gemini 只負責動作，比例最後由 Codex 照全身錨點畫回來。
  - 為什麼不選另外兩個：
    - 鏡射：Gemini 可能照貼鏡射版，還會搞混朝向。
    - 完全不附圖 1：Gemini 會照立繪畫成寫實比例，四肢長度和手的位置換到大頭身上會走樣。
  - 其他檔名：正式檔是 `hero-plain.webp`，格子資料在 `meta.json` 的 `hero`；立繪是 `out/tier2-fig/m-warrior.png`。產生器都已處理。

## 不經 Gemini：直接照別的職業的定案動作畫（2026-12-23 起）

使用者：「如果要用魔導師的動作當參考，是不是可以直接請 codex 產？」試了男祈禱師，三張各產一次就對，使用者：「可以，換上」。

- **什麼時候用**：動作能沿用已定案職業的（同類武器，或同職業的另一個性別）。武器和動作都要另外想的（格鬥家空手、馴獸師的鞭子和老鷹），仍先請使用者用 Gemini 產動作圖。
- **動作模板**：來源角色定案的切格（男魔導師 `gemini/archmage-m-codexfromgem/`），`make.py archmage-m-codexfromgem prmtpl` 排成三張 2×2。不用來源的 Gemini 原圖，那張的錯（長斗篷、杖穿過衣服、杖歪）只在定案版修掉。
- **圖 2**：要畫的角色現用的 Codex 待機格（`prmstyle-codex-idle.png`）。
- **提示詞重點**：寫明圖 1 是另一個角色、只照動作，逐項列出不要帶過來的東西（袍、披肩、腰帶、鞋、杖、水晶）；武器寫「圖 1 的水晶端改畫太陽環」。
- 執行 `run-prm.sh`：Codex low、三張並行 80～120 秒，直接出透明底。
- **後製**：`post.py prmcfg src=archmage-m-codexfromgem` → `post11.py … trial-prmcfg-priest-m`（375×340，anchor 0.9206）。`post.py` 這次加了三件事：透明底直接用它的 alpha；杖環中間被填白的挖空（倒下、勝利、喝藥三格）；依整塊人物切格，杖尖超出格線也不會被切平。
- 膚色中位數 A (251,203,163)、B (251,206,167)、C (251,203,161)，三張一致，不用校正。
- **男祈禱師上線**（素材庫 v675）：舊現用 b74002b2… 移到備用（`patch-priest-m-old-spare.py`）；備份 `heroes-before-codex-priest-m/`、`extra-before-codex-priest-m/`。先前出的 Gemini 包（`out/prompt-pack-11-priest-m/`）沒有用到。

三張共用：

```text
Image 1 is a POSE TEMPLATE: four poses in a 2-column × 2-row grid, acted out by a DIFFERENT character of our game (a purple-robed archmage with a wooden staff). It is ONLY for the poses: take NOTHING of his look — not his purple robe, his navy mantle, his chain belt, his shoes, his wooden staff or its crystal. Image 2 shows WHO to draw: our game's own drawing of our young male priest. Redraw image 1 as ONE new 2×2 sprite sheet. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and the staff: where it is, which way its top end points and which hand or hands grip it. Do not invent new poses. But draw him exactly the way image 2 draws him: image 2's big round face and small solid black oval dot eyes (no eye whites, no lashes), its short, full, messy hair (the SAME hair shape in all four cells), no hat, the hood always down, its big head on a short slim body — about 3 heads tall, the same proportions as image 2 — its soft warm-brown hand-drawn lines and its muted colors (dark desaturated grey-teal hair; a warm cream-white linen robe down to the ankles with a pale-ochre border; a short cream-white hooded capelet ending at the elbows; a dusty blue stole with an ochre edge and small ochre sun motifs; a cream rope belt with a small brown prayer book and a small silver sun pendant; brown strappy sandals on bare feet). The blue stole is one narrow band around his neck whose two flat ends hang down the FRONT of the robe to the knees; it is NOT a cape or a coat, nothing long hangs or flies behind his back, and the ends only sway a little with the pose. Expressions use the short eyebrows, a small simple mouth and the blush; the eye dots never change except where a cell says so. He has exactly ONE long staff, the one from image 2: a slender soft silver-grey metal shaft with a small pointed tip at the bottom and, at the top, one round OPEN ring with short pointed rays all around it — the same length, the same ring size and the same rays in every cell, never wood, never a crystal, no second staff. Where image 1 shows the crystal end, draw the sun ring. The staff is ONE perfectly STRAIGHT rigid rod: wherever a fist grips it, the part above the fist and the part below the fist line up exactly on the same straight line, as if drawn with a ruler — never kinked or offset at the hand. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a clear margin; fully transparent background (PNG with a real alpha channel, also inside the staff's open ring), no text, no white sticker border, no shadow, no effect marks, no magic glow.
```

A 張加：

```text
In the bottom-left cell (casting) the right hand grips the middle of the staff with the sun ring pointing forward and up, and the left hand is open and empty, exactly as image 1 shows.
```

B 張加：

```text
In the top-left cell (strike) the whole staff is drawn ON TOP of his body and clothes, fully visible from end to end: it never passes through or disappears into the robe, the sleeve, the stole or the capelet; its back end sticks out clearly past his shoulder on the left, exactly as image 1 shows. In the bottom-left cell (hit) his eyes are squeezed shut, drawn as > <. In the bottom-right cell (dodge) BOTH hands hold the staff across the front of his body, exactly as image 1 shows.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY. In the top-left cell (knocked down) BOTH eyes are identical spiral swirls, the staff lies flat on the ground and both hands are empty. In the top-right cell (victory) the staff stands perfectly upright in his raised left fist. In the bottom-left cell (drinking a potion) his eyes are closed happily like ^ ^ and the bottle has NO cork.
```

### 女祈禱師（2026-12-23，照男祈禱師）

使用者：「可以，換上」。三張各產一次，執行 `run-prf.sh`（Codex low，80～90 秒）。

- 動作模板：男祈禱師定案切格（`make.py priest-m-codexfromgem prftpl`）；圖 2：她現用的 Codex 待機格（`prfstyle-codex-idle.png`）。
- 跟男生不同、要寫明的：杖頭是實心銀球（男生是空心環）、長袍正面沒開襟、長髮每格一樣長、繩穗只在身前。
- 後製：`prf-fix.py`（倒下的眼睛從同心圓改成螺旋；膚色 B (251,211,173)、C (249,207,172) 校到 A (248,201,164)）→ `run-post.sh prfs priest-m-codexfromgem priest-f`（355×337，anchor 0.9199）。對照圖 `codexview.py`。
- 倒下、勝利、喝藥三格的杖身環節比其他格多幾圈；已告訴使用者，照樣定案。
- 上線（素材庫 v676）：舊現用 a5fbda84… 移到備用（`patch-priest-f-old-spare.py`）；備份 `heroes-before-codex-priest-f/`、`extra-before-codex-priest-f/`。

三張共用：

```text
Image 1 is a POSE TEMPLATE: four poses in a 2-column × 2-row grid, acted out by a DIFFERENT character of our game (a short-haired male priest). It is ONLY for the poses: do NOT take his short hair, his face, his boyish build, his robe with the open front border, or the open ring on top of his staff. Image 2 shows WHO to draw: our game's own drawing of our young female priest. Redraw image 1 as ONE new 2×2 sprite sheet. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and the staff: where it is, which way its top end points and which hand or hands grip it. Do not invent new poses. But draw her exactly the way image 2 draws her: image 2's big round face and small solid black oval dot eyes (no eye whites, no lashes), its long, soft, wavy hair with soft bangs, falling behind the shoulders to the waist (the SAME hair shape and length in all four cells; it only sways a little with the pose), no hat, the hood always down, its big head on a short slim body — about 3 heads tall, the same proportions as image 2 — its soft warm-brown hand-drawn lines and its muted colors (dark desaturated grey-teal hair; a warm cream-white linen dress-robe, closed at the front, flaring softly down to the ankles with one pale-ochre border at the hem and at the cuffs; a short cream-white hooded capelet ending at the elbows; a dusty blue stole with an ochre edge and small ochre sun motifs; a cream rope belt with two hanging rope ends in front, a small brown prayer book with a tiny silver sun on its cover and a tiny silver crescent charm; brown strappy sandals on bare feet). The blue stole is one narrow band around her neck whose two flat ends hang down the FRONT of the robe to the knees; it is NOT a cape or a coat, nothing long except her hair hangs or flies behind her back, and the ends only sway a little with the pose. Expressions use the short eyebrows, a small simple mouth and the blush; the eye dots never change except where a cell says so; in calm cells the eyebrows are relaxed, not frowning. She has exactly ONE long staff, the one from image 2: a slender soft silver-grey metal shaft with a small pointed tip at the bottom and, at the top, one SOLID round silver ball with short pointed rays all around it — never an open ring, no hole — the same length, the same ball size and the same rays in every cell, no second staff. The staff is ONE perfectly STRAIGHT rigid rod: wherever a fist grips it, the part above the fist and the part below the fist line up exactly on the same straight line, as if drawn with a ruler — never kinked or offset at the hand. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin on every side; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks, no magic glow.
```

A 張加：

```text
In the bottom-left cell (casting) the right hand grips the middle of the staff with the sun ball pointing forward and up, and the left hand is open and empty, exactly as image 1 shows.
```

B 張加：

```text
In the top-left cell (strike) the whole staff is drawn ON TOP of her body and clothes, fully visible from end to end: it never passes through or disappears into the robe, the sleeve, the hair, the stole or the capelet; its back end sticks out clearly past her shoulder on the left, exactly as image 1 shows. In the bottom-left cell (hit) her eyes are squeezed shut, drawn as > <. In the bottom-right cell (dodge) BOTH hands hold the staff across the front of her body, exactly as image 1 shows.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY. In the top-left cell (knocked down) BOTH eyes are identical spiral swirls, the staff lies flat on the ground and both hands are empty; the rope belt ends and the book hang only at her front, nothing dangles at her back. In the top-right cell (victory) the staff stands perfectly upright in her raised left fist. In the bottom-left cell (drinking a potion) her eyes are closed happily like ^ ^ and the bottle has NO cork.
```

### 男咒術師（2026-12-23，動作混用三個職業）

使用者：「可以，換上」。沒有單一職業能整組照用，從定案切格挑動作拼成一套模板；三張各產一次，執行 `run-hxm.sh`（Codex low，90 秒）。

- 動作模板 `gemini/hexer-m-posemix/`：待機＝男劍士，施法、舉起＝男術士，其餘 8 格＝男盜賊（同樣單手拿短武器）。各職業的切格本來就是同一個比例，直接複製成 cell0～10 即可；`make.py hexer-m-posemix hxmtpl`。
- 圖 2：他現用的 Codex 待機格（`hxmstyle-codex-idle.png`）。
- 提示詞重點：短杖每格一樣長、握在尾端、骷髏在遠端；借長杖的格子要寫「拳頭後面那段杖不存在」；破披肩不是披風。
- 後製：`run-post.sh hxmcfg hexer-m-posemix hexer-m`（335×317，anchor 0.9306）；膚色三張一致，不用校正。C 張右下空格有一塊白底，切格時自動去掉。
- 倒下左眼最外圈是閉合的圓、腰上的小玻璃瓶沒畫；已告訴使用者，照樣定案。
- 上線（素材庫 v678）：換檔改用 `assetlib/swap-hero.py`；舊現用 c15d9da8… 移到備用（`patch-hexer-m-old-spare.py`）；備份 `heroes-before-codex-hexer-m/`、`extra-before-codex-hexer-m/`。

三張共用：

```text
Image 1 is a POSE TEMPLATE: poses in a 2-column × 2-row grid, acted out by OTHER characters of our game (a rogue, a swordsman or a mage). It is ONLY for the poses: take NOTHING of their looks — no cape, no armor, no gloves, no boots, no trousers, no belt pouches, no dagger, no sword, no long staff, no crystal. Image 2 shows WHO to draw: our game's own drawing of our young male hexer. Redraw image 1 as ONE new 2×2 sprite sheet, every cell showing this same hexer. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and the weapon: where it is, which way it points and which hand grips it. Do not invent new poses. But draw him exactly the way image 2 draws him: image 2's big round face and small solid black oval dot eyes (no eye whites, no lashes), its short tousled hair, no hat, the hood always down around the neck, its big head on a short slim body — about 3 heads tall, the same proportions as image 2 — its soft warm-brown hand-drawn lines and its muted colors (dark desaturated grey-teal hair; a dusty plum-purple hooded robe with a ragged, torn hem ending at the shins; moss-green lining showing at the front opening and at the wide torn cuffs; a short, ragged dark-brown shawl lying around the shoulders and ending at the elbows; a tan rope belt with one hanging rope end, two tiny bone charms and two small glass vials at his front; grey bandage wraps around the shins; tan rope sandals on bare toes; bare hands). The shawl is short and lies close on his shoulders: it is NOT a cape or a cloak, nothing long hangs or flies behind his back; the robe hem only sways a little with the pose. Expressions use the short eyebrows, a small simple mouth and the blush; the eye dots never change except where a cell says so; in calm cells the eyebrows are relaxed, not frowning. His only weapon is the one from image 2, which replaces the weapon of image 1: ONE SHORT wand, a thin, slightly crooked dark-brown wooden stick with one small bone-white skull on its far end. The wand is short — in every cell the same length as in image 2, about as long as his arm, never a long staff — and the skull has the same small size in every cell. His fist always grips it close to the plain end, so only a tiny bit of plain wood sticks out behind the fist, and the skull is at the far end, where the blade tip or the crystal is in image 1. No second wand; the other hand is empty. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin on every side; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks, no magic glow.
```

A 張加：

```text
In the top-left cell (idle) he stands relaxed, and the hand low at his front holds the wand pointing diagonally up to the right, as the sword does in image 1. In the top-right cell (walking) the wand hangs low in the same hand, pointing forward and down. In the bottom-left cell (casting) the arm is stretched forward and the short wand points diagonally up to the right with the skull at the top; the staff part BEHIND the fist in image 1 does not exist here; the other hand is open and empty at waist height. In the bottom-right cell (wind-up) the fist is raised above and behind the head and the short wand points up; the staff part below the fist in image 1 does not exist here.
```

B 張加：

```text
In the top-left cell (strike) the arm is stretched straight forward and the wand points straight forward, skull at the front. In the bottom-left cell (hit) his eyes are squeezed shut, drawn as > <. In the bottom-right cell (dodge) the wand is held in front of the chest, as the dagger is in image 1.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY. In the top-left cell (knocked down) BOTH eyes are identical spiral swirls (one continuous line winding inwards, not closed rings), the wand lies flat on the ground in front of him and both hands are empty. In the top-right cell (victory) the wand points straight up in his raised fist, skull at the top. In the bottom-left cell (drinking a potion) his eyes are closed happily like ^ ^, the round bottle of red potion has NO cork, and the wand hangs low in his other hand.
```

### 女咒術師（2026-12-23，照男咒術師）

使用者：「可以，換上」。三張各產一次，執行 `run-hxf.sh`（Codex low，80～90 秒）。

- 動作模板：男咒術師定案切格（`make.py hexer-m-codexfromgem hxftpl`）；圖 2：她現用的 Codex 待機格（`hxfstyle-codex-idle.png`）。
- 跟男生不同、要寫明的：畫面左側一條綁骨頭飾的辮子（每格同一側）、胸前綁帶、雙層破裙襬、很短的連帽小披肩。
- 後製：`run-post.sh hxfcfg hexer-m-codexfromgem hexer-f`（326×316，anchor 0.9304）；膚色 A (251,200,166)、B (250,200,165)、C (246,198,167)，差距小，沒有校正。
- 玻璃瓶在倒下、勝利、喝藥三格是兩個、其他格一個；倒下左眼最外圈是閉合的圓、骷髏稍大。已告訴使用者，照樣定案。
- 上線（素材庫 v679）：`swap-hero.py`；舊現用 0950bd50… 移到備用（`patch-hexer-f-old-spare.py`）；備份 `heroes-before-codex-hexer-f/`、`extra-before-codex-hexer-f/`。

三張共用：

```text
Image 1 is a POSE TEMPLATE: poses in a 2-column × 2-row grid, acted out by a DIFFERENT character of our game (a short-haired male hexer). It is ONLY for the poses: do NOT take his short hair, his face, his boyish build, his robe or his long shawl. Image 2 shows WHO to draw: our game's own drawing of our young female hexer. Redraw image 1 as ONE new 2×2 sprite sheet, every cell showing this same young woman. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and the wand: where it is, which way the skull end points and which hand grips it. Do not invent new poses. But draw her exactly the way image 2 draws her: image 2's big round face and small solid black oval dot eyes (no eye whites, no lashes), its long, soft, wavy hair with soft bangs, falling behind the shoulders to the waist, with ONE thin braid tied with tiny bone clips hanging in front of her shoulder on the LEFT side of the picture (the SAME hair shape, length and braid in all cells; it only sways a little with the pose), no hat, the hood always down around the neck, its big head on a short slim body — about 3 heads tall, the same proportions as image 2 — its soft warm-brown hand-drawn lines and its muted colors (dark desaturated grey-teal hair; a dusty plum-purple dress with a laced-up front, torn elbow-length sleeves and a ragged layered skirt ending at the shins, with one moss-green panel down the front; a very short ragged dark-brown hooded capelet lying around the shoulders, closed at the neck with one small clasp and ending above the elbows; a tan rope belt with hanging rope ends, one tiny bone charm and small glass vials at her front; grey bandage wraps around the ankles; tan rope sandals on bare toes; bare hands). The capelet is short and lies close on her shoulders: it is NOT a cape or a cloak, nothing long except her hair hangs or flies behind her back; the skirt hem only sways a little with the pose. Expressions use the short eyebrows, a small simple mouth and the blush; the eye dots never change except where a cell says so; in calm cells the eyebrows are relaxed, not frowning. Her only weapon is the one from image 2: ONE SHORT wand, a thin, slightly crooked dark-brown wooden stick with one small bone-white skull on its far end. The wand is short — in every cell the same length and thickness as in image 1, about as long as her arm, never a long staff — and the skull has the same small size in every cell. Her fist always grips it close to the plain end, so only a tiny bit of plain wood sticks out behind the fist. No second wand; the other hand is empty. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin on every side; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks, no magic glow.
```

A 張加：

```text
In the top-left cell (idle) she stands relaxed, the wand pointing diagonally up to the right across her front. In the top-right cell (walking) the wand hangs low in the same hand, pointing forward and down. In the bottom-left cell (casting) the arm is stretched forward and the wand points diagonally up to the right, the other hand open and empty at waist height. In the bottom-right cell (wind-up) the fist is raised above and behind the head and the wand points up.
```

B 張加：

```text
In the top-left cell (strike) the arm is stretched straight forward and the wand points straight forward, skull at the front. In the bottom-left cell (hit) her eyes are squeezed shut, drawn as > <. In the bottom-right cell (dodge) the wand is held in front of the chest.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY and transparent. In the top-left cell (knocked down) BOTH eyes are identical spiral swirls (one continuous line winding inwards with an open outer end, not closed rings), the wand lies flat on the ground in front of her and both hands are empty; the small vials still hang from the belt. In the top-right cell (victory) the wand points straight up in her raised fist, skull at the top. In the bottom-left cell (drinking a potion) her eyes are closed happily like ^ ^, the round bottle of red potion has NO cork, and the wand hangs low in her other hand.
```

## 男格鬥家（2026-12-23）：空手，Gemini 動作圖 → Codex

先試過不經 Gemini（動作借他自己的舊版＋男盜賊，`fighter-m-posemix/`、`run-fgm.sh`），動作可用，但使用者看完說「格鬥家用 gemini 產看看好了」，改走 Gemini；直接產的那版留在 `fighter-m-codexfromgem-direct/`。

- 提示詞包：`make_fighter_pack.py`（以男元素劍士的完整版為底，武器規則換成 HANDS RULE／CLOTH RULE），圖 1 男魔導師待機（只看畫風）、圖 2 立繪。使用者看 Gemini 圖：「動作看起來ok」。
- 切格 `fighter-m-pose/`（1152×864）→ 放大 1.75 倍 `fighter-m-pose-x175/` → `make.py fighter-m-pose-x175 fggtpl`；畫風錨點 `fggstyle-codex-idle.png` 是他現用的待機格。
- Codex：`run-fgg.sh`（low，三張各 80 秒，一次過）。Gemini 有幾格腰帶結在正中間，提示詞統一寫在畫面左側。
- 後製：`run-post.sh fggcfg fighter-m-pose-x175 fighter-m`（259×318，anchor 0.9308；比例 0.691、0.714、0.716）；膚色 A (238,193,160)、B (244,196,160)、C (240,190,155)，沒有校正。
- 使用者：「兩個都可以」→ 上線（素材庫 v682）：`swap-hero.py`；舊現用 d0d51d19… 移到備用（`patch-fighter-m-old-spare.py`）；備份 `heroes-before-codex-fighter-m/`、`extra-before-codex-fighter-m/`。

Gemini 提示詞：

```text
Image 1 is one of our OTHER characters, a male archmage with a long staff, drawn in our game's style: it is the STYLE AND PROPORTION reference ONLY — copy its rendering, its soft warm-brown outlines and line weight, its flat colors with one soft shade tone, its small solid black oval dot eyes, its head size and its body proportions (about 3 heads tall), but NOT his robe, his mantle, his staff or his colors: this is a DIFFERENT character. Image 2 is the CHARACTER DESIGN reference for THIS fighter: a watercolor portrait — use it for the outfit, the hair and the colors, NOT for its realistic proportions, its eyes or its painting style. Draw ONE battle sprite sheet image of a young male martial-arts fighter who fights with his bare fists: short, full, messy soft dark grey-teal hair, a sleeveless off-white cotton wrap tunic crossed at the front and ending at the hips with a slit at each side, a dusty red cloth sash around the waist, knotted on the LEFT side of the picture with two SHORT hanging ends, loose dark brown cotton trousers gathered below the knees, off-white cloth bands wrapped around both forearms and both shins, brown leather FINGERLESS gloves on both hands, and bare feet, in image 1's flat cartoon game-sprite style, with a round head and slim body: about 3 heads tall.

11 poses in a 4-column × 3-row grid: row 1 holds poses 1–4, row 2 poses 5–8, row 3 poses 9–11, and the LAST cell (row 3, column 4) stays completely EMPTY. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the fists, the feet and the sash ends — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the sash ends trailing to the left behind; in the victory cell he also faces right.

BODY RULE, for every cell: copy image 1's body proportions exactly — the same head-to-body ratio as image 1 — a head that is NOT oversized, on a SLIM body, the same narrow shoulders, the same thin arms and legs and small hands and feet, the same overall height in heads; do NOT make the character rounder, chubbier, wider or more squat than image 1: the shoulders are about as wide as the face, the waist is slim, the limbs stay thin; the tunic and the loose trousers hang simply; he is lean, NOT muscular. Art style: a flat cartoon game sprite like image 1, with thick dark-brown outlines — NOT watercolor, NOT painterly, NOT soft airbrushed shading; flat colors with one soft shade tone.

FACE SHAPE RULE, for every cell: a soft, round face framed by the short messy hair — the bangs fall over the forehead in a few soft tufts and a small ear shows on the near side; the two eye dots sit in the middle of the face with about three eye-widths between them; the short thin eyebrows sit just above the eyes; a small simple mouth below. Keep the hair soft and matte with only a few gentle highlight strokes — no glossy anime shine streaks.

COLOR RULE, for every cell: soft, muted, LOW-CONTRAST colors — the hair a dark, desaturated grey-teal (NOT bright or saturated teal, NOT black); the tunic and all the cloth bands a soft warm off-white; the sash a muted dusty red; the trousers a warm dark brown; the fingerless gloves a mid leather brown; the skin a soft warm peach, the same in every cell; overall warm and gentle.

FACE RULE — a HARD rule for EVERY cell, including the strike, power-up and dodge cells: each eye is ONE small solid black vertical oval dot, exactly like the eyes in image 1 — the two dots are identical and keep the same size, shape and spacing in every cell. NO eye whites, NO eye outline, NO eyelids, NO eyelashes, NO irises, NO pupils, NO highlights, NO colored eyes, NO anime eyes; the dots are NEVER narrowed into half-ovals, slits or angry squinting shapes and NEVER enlarged when surprised. Each eyebrow is ONE short thin dark line above its eye. Expressions are shown with the short eyebrow lines, a small simple mouth and the blush — never by changing the eye dots. In the calm cells — 1 idle, 2 walk and 10 victory — the eyebrows are RELAXED: short, gently curved and level or slightly raised, NOT slanted down into a frown. The only three exceptions: cell 7 (both eyes squeezed shut, drawn as > <), cell 9 (BOTH eyes are identical swirls) and cell 11 (both eyes closed happily). The face and the head size stay the same in every cell (image 1's head size). The hair keeps the same shape in every cell: short, full and messy, with soft tufts that stick out a little on top and at the sides and bangs over the forehead, ending above the ears — the same silhouette, length and parting in every cell (never spiky); only a pose that says so lets the tips lift a little.

HANDS RULE, for every cell: he NEVER holds a weapon — no sword, no staff, no dagger, no shield; the only object in the whole image is the potion bottle in cell 11. Both hands always wear the same brown fingerless glove with the bare fingertips showing, and each hand has one thumb and four fingers. He has exactly TWO arms and TWO hands in every cell. In this right-facing three-quarter view his RIGHT arm is the arm NEARER to the viewer: its shoulder is on the LEFT side of his body in the picture. His LEFT arm is the far arm: its shoulder is on the RIGHT side of his body in the picture, toward the enemy. The PUNCHING hand is always the RIGHT hand: the fist drawn back in cell 4 and the fist that punches in cell 5 are the SAME hand. Each cell below says what each hand does — a closed fist or an open palm; follow it exactly.

CLOTH RULE, for every cell: the two sash ends are SHORT (they reach no lower than the knee) and always hang or trail on the LEFT side of the picture; nothing else flies behind him — no cape, no scarf, no headband. Both feet are bare with visible toes, the shins wrapped in off-white bands.

Row 1:
(1) idle battle stance: a relaxed boxing guard — both hands are closed fists raised in front of the chest, the LEFT fist (the far arm) a little farther forward and higher, the RIGHT fist (the near arm) closer to the chin; feet shoulder-width apart, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward with the heel touching the ground, back foot pushing off on its toes, both hands loose fists held at chest height with the elbows bent, the sash ends swaying behind to the left; small smile;
(3) casting: a palm strike that sends out energy: the LEFT arm (the far arm, on the right side of the picture) is stretched straight forward toward the enemy at shoulder height with ONE open palm facing the enemy, fingers pointing up; the RIGHT hand (the near arm) is a closed fist pulled back at his right hip; feet planted wide, front knee bent; the sash ends flutter back to the left; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles, only the character; his head stays directly above his neck and torso, centered over the shoulders — it does NOT lean or slide forward toward the enemy over the stretched arm;
(4) wind-up: coiled to punch: the RIGHT fist (the near arm, on the LEFT side of the picture) is drawn back beside his right shoulder at cheek height, the elbow bent and pointing back to the left, the fist NOT covering his face; the LEFT fist (the far arm) is held forward in guard at chest height; the weight on the back leg, front knee slightly bent; eyebrows slanted down, mouth a short firm line;

Row 2:
(5) strike: a powerful straight punch with the SAME fist that was drawn back in cell 4: the RIGHT arm — the arm NEARER to the viewer, its shoulder on the LEFT side of his body in the picture — is fully stretched forward at shoulder height, crossing IN FRONT of the chest, with a closed fist at its end pointing straight at the enemy (to the right), reaching well past his front foot; the LEFT arm (the far arm) is bent with its closed fist pulled back at the far side of his waist; a long lunge: front knee deeply bent, back leg straight, the shoulders turned into the punch, the sash ends flying behind; eyebrows slanted down, mouth open in a short yell;
(6) skill power-up: standing with the feet wide, both hands closed fists clenched low beside the waist, elbows bent and out, chest out; the eyes stay the normal black oval dots, open, NOT closed and NOT > <; the sash ends and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, thrown off balance: the upper body and head tilted back to the LEFT, both arms flung out to the sides with BOTH hands open, the front foot lifted off the ground; eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: a quick evasive hop BACKWARD, away from the enemy (to the LEFT): the whole upper body leans back to the LEFT, the head and shoulders farther left than the hips; the front knee is lifted high, the back foot just pushing off the ground on its toes; the body and the face still look to the RIGHT toward the enemy — he does NOT turn his head to the left; the RIGHT hand is a closed fist guarding his chest, the LEFT arm is stretched forward with the hand open for balance; the sash ends trail to the left; eyebrows slanted down, small round "o" mouth;

Row 3:
(9) down: knocked out, kneeling on one knee, head hanging; both hands are EMPTY and open with relaxed fingers: the RIGHT hand (the near arm) props him up on the ground in front of the kneeling knee, the LEFT hand (the far arm) rests on the raised front knee; NOTHING lies on the ground; BOTH eyes are identical swirls (two spirals, one per eye, each one continuous line winding inwards — not closed rings), wavy mouth;
(10) victory: standing tall, the LEFT arm (the far arm, on the right side of the picture) stretched straight up with a closed fist higher than the top of his head, the RIGHT hand a fist on the hip; eyebrows raised, big open happy smile;
(11) drinking a healing potion in the middle of a battle: standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1). The RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture) is an empty loose fist lowered at his side. The LEFT hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture; the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in the other cells.
(the fourth cell of row 3 is left empty)

Style: exactly the style reference's rendering — a simple, soft cartoon about 3 heads tall like image 1, with few details (do NOT carry over the realistic details of a portrait), warm dark-brown outlines of medium weight, slightly soft and hand-drawn like image 1 (a little bolder on the outer silhouette, thinner inside; never black, never heavy), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 4:3 (landscape).
```

Codex 三張共用：

```text
Image 1 is a POSE TEMPLATE: poses of our young male fighter in a 2-column × 2-row grid, drawn by another artist. It is ONLY for the poses and what each hand does. Image 2 shows HOW to draw him: our game's own drawing of the same character. Redraw image 1 as ONE new 2×2 sprite sheet in image 2's look. In every cell copy image 1's pose exactly — the body, the head direction, the arms, each hand (closed fist or open palm), the legs and feet. Do not invent new poses. He NEVER holds a weapon. Draw him exactly the way image 2 draws him: image 2's big round face and small solid black oval dot eyes (no eye whites, no lashes), its short tousled hair, no hat, its big head on a short slim body — about 3 heads tall, the same proportions as image 2 — its soft warm-brown hand-drawn lines and its muted colors (dark desaturated grey-teal hair; a sleeveless cream-white wrap tunic, crossed at the front, ending at the hips with a slit at the side; a dusty red cloth sash around the waist, knotted on the LEFT side of the picture with two short tails; loose dark-brown trousers gathered below the knees; cream bandage wraps around both shins and both forearms; brown leather FINGERLESS gloves on both hands; bare arms; bare feet with toes). Both hands always wear the same fingerless glove with the bare fingertips showing, and each hand has a thumb and four fingers. The two sash tails are short, as long as in image 2, and only sway a little with the pose; nothing else hangs or flies behind his back. Expressions use the short eyebrows, a small simple mouth and the blush; the eye dots never change except where a cell says so; in calm cells the eyebrows are relaxed, not frowning. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin on every side; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no speed lines, no impact marks, no magic glow.
```

A 張加：

```text
In the top-left cell (idle) he stands in a relaxed boxing guard with both fists up in front of his chest. In the top-right cell (walking) both arms swing low at his sides with loose fists. In the bottom-left cell (casting) one arm is stretched forward with an open palm pushing toward the right, fingers up, and the other fist rests at the hip. In the bottom-right cell (wind-up) the fist on the LEFT side of the picture is pulled back beside his head, ready to punch, and the other fist is held forward.
```

B 張加：

```text
In the top-left cell (strike) he throws a straight punch: the arm that crosses in front of his chest — the one nearest to the left side of the picture, the same arm that was pulled back in the wind-up — is stretched straight forward to the right at shoulder height with a closed fist at its end; the other fist is pulled in at the waist. In the top-right cell (power-up) both fists are clenched low at his sides and he shouts. In the bottom-left cell (hit) his eyes are squeezed shut, drawn as > <, and BOTH hands are open. In the bottom-right cell (dodge) one empty fist guards his chest and the other arm is stretched out for balance.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY and transparent. In the top-left cell (knocked down) BOTH eyes are identical spiral swirls (one continuous line winding inwards with an open outer end, not closed rings), both hands are empty and NOTHING lies on the ground. In the top-right cell (victory) he raises one closed fist high, the other fist on his hip. In the bottom-left cell (drinking a potion) his eyes are closed happily like ^ ^, the round bottle of red potion has NO cork, and his other hand is an empty fist hanging low.
```

## 女格鬥家（2026-12-23，照男格鬥家）

使用者：「做女格鬥家」→ 第一版「比例好像有點太細長了」→ 第二版「可以，換上」。執行 `run-fgf.sh`（Codex low，三張同時約 90 秒，一次過）。

- 動作模板：男格鬥家定案切格（`make.py fighter-m-codexfromgem fgftpl`）。
- 圖 2：她原本的 Codex 待機格。第一版原樣使用，頭偏小、腿偏長也跟著帶進來；第二版用 `fgf-style.py` 把頭放大 1.12 倍、脖子以下壓矮成 0.8 倍再當圖 2，提示詞另外寫明頭佔全高 45%、照圖 1 的身體比例。圖 2 的比例會直接影響成品，比例不對先改圖 2。
- 跟男生不同、要寫明的：一條辮子（畫面左側、不擋身體）、長前襬每格都要看得到、腰帶結在畫面右側。
- 後製：`fgf-fix.py` 把 B 張膚色 (250,201,169) 校到 A (242,192,162)；C (241,191,158) 沒動。`run-post.sh fgfs fighter-m-codexfromgem fighter-f`（276×325，anchor 0.9323；比例 0.656、0.634、0.683）。
- 受擊格的辮子比其他格長，已告訴使用者，照樣定案。
- 第一版留在 `codexfromgem/v1-slim/`、`fighter-f-codexfromgem-slim/`。
- 上線（素材庫 v683）：`swap-hero.py`；舊現用 ae0840c0… 移到備用（`patch-fighter-f-old-spare.py`）；備份 `heroes-before-codex-fighter-f/`、`extra-before-codex-fighter-f/`。

三張共用：

```text
Image 1 is a POSE TEMPLATE: poses in a 2-column × 2-row grid, acted out by a DIFFERENT character of our game (a short-haired male fighter). It is ONLY for the poses and what each hand does: do NOT take his short hair, his face, his boyish build, his short tunic or his sash. Image 2 shows WHO to draw: our game's own drawing of our young female fighter. Redraw image 1 as ONE new 2×2 sprite sheet, every cell showing this same young woman. In every cell copy image 1's pose exactly — the body, the head direction, the arms, each hand (closed fist or open palm), the legs and feet. Do not take the pose of image 2 and do not invent new poses. She NEVER holds a weapon. But draw her exactly the way image 2 draws her: image 2's big round face and small solid black oval dot eyes (no eye whites, no lashes), its hair with soft bangs, one small curl on top and ONE thick braid that starts at the nape and falls behind her back on the LEFT side of the picture, down to the hips, tied near its end with a small red cord bow and ending in a soft tuft (the SAME hair shape, braid length and red bow in all cells; the braid only sways a little with the pose and never passes in front of her body), no hat, a BIG head on a SHORT, compact, slightly sturdy chibi body: measured from the top of the hair to the soles, the head with its hair (down to the chin) takes up 45% of the whole height, and the head with its hair is wider than her shoulders and as large as the head in image 1 — keep image 1's body proportions: almost no neck, a short torso with a soft, not narrow, waist, SHORT legs, short plump arms. She must NOT look tall, slender or long-legged — its soft warm-brown hand-drawn lines, the lines fine and even, not thicker than in image 2, and its muted colors (dark desaturated grey-teal hair; a fitted sleeveless cream-white tunic with a small stand collar and a diagonal front closing, its long narrow front panel and back panel split at the sides and ending at the knees; a dusty red cloth sash around the waist, knotted at the front on the RIGHT side of the picture with two tails ending at mid-thigh; loose dark-brown trousers gathered below the knees; cream bandage wraps around both shins and both forearms; brown leather FINGERLESS gloves on both hands; bare arms; bare feet with toes). Both hands always wear the same fingerless glove with the bare fingertips showing, and each hand has a thumb and four fingers. The narrow front tunic panel hanging down in front of the trousers is visible in EVERY cell, also while walking, and never reaches the ground; both sash tails hang on the RIGHT side of the picture in every cell; the sash tails and the tunic panels have the same length in every cell and only sway a little with the pose. Expressions use the short eyebrows, a small simple mouth and the blush; the eye dots never change except where a cell says so; in calm cells the eyebrows are relaxed, not frowning. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin on every side; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no speed lines, no impact marks, no magic glow.
```

A 張加：

```text
In the top-left cell (idle) she stands in a relaxed boxing guard with both fists up in front of her chest. In the top-right cell (walking) both arms swing low at her sides with loose fists. In the bottom-left cell (casting) one arm is stretched forward with an open palm pushing toward the right, fingers up, and the other fist rests at the hip. In the bottom-right cell (wind-up) the fist on the LEFT side of the picture is pulled back beside her head, ready to punch, and the other fist is held forward.
```

B 張加：

```text
In the top-left cell (strike) she throws a straight punch: the arm that crosses in front of her chest — the one nearest to the left side of the picture, the same arm that was pulled back in the wind-up — is stretched straight forward to the right at shoulder height with a closed fist at its end; the other fist is pulled in at the waist. In the top-right cell (power-up) both fists are clenched low at her sides and she shouts. In the bottom-left cell (hit) her eyes are squeezed shut, drawn as > <, and BOTH hands are open. In the bottom-right cell (dodge) one empty fist guards her chest and the other arm is stretched out for balance.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY and transparent. In the top-left cell (knocked down) BOTH eyes are identical spiral swirls (one continuous line winding inwards with an open outer end, not closed rings), both hands are empty and NOTHING lies on the ground. In the top-right cell (victory) she raises one closed fist high, the other fist on her hip. In the bottom-left cell (drinking a potion) her eyes are closed happily like ^ ^, the round bottle of red potion has NO cork, and her other hand is an empty fist hanging low.
```

## 男馴獸師（2026-12-23）：鞭子＋老鷹，Gemini 動作圖 → Codex

- 提示詞包：`make_tamer_pack.py`（以男格鬥家那份為底，HANDS AND WHIP RULE、HAWK RULE），圖 1 男魔導師待機（只看畫風）、圖 2 立繪。產兩份：A 老鷹只在待機與勝利（舊版的做法）、B 每一格都在；使用者選「每格都在」。
- 使用者看 Gemini 圖：「閃避和倒下的眼睛有點問題，其他動作都還ok」。Codex 那步在兩格各寫一句「image 1 draws the eyes of this cell wrongly」再寫正確畫法，一次就對。
- 切格 `tamer-m-pose/`：老鷹和人物是分開的塊，依每塊重心落在哪一格來切（揮擊的鞭子超出格線，等分切會切斷）→ 放大 1.75 倍 `tamer-m-pose-x175/` → `make.py tamer-m-pose-x175 tmmtpl`；畫風錨點 `tmmstyle-codex-idle.png` 是他原本的待機格。
- Codex：`run-tmm.sh`（low，三張各 90 秒，一次過）。Gemini 把毛披風畫得太長太平滑，共用段寫明照圖 2 的短毛披風。
- 後製：`run-post.sh tmmcfg tamer-m-pose-x175 tamer-m`（450×314，anchor 0.9299；比例 0.784、0.802、0.822）。
- 使用者：「可以，換上」→ 上線（素材庫 v684）：`swap-hero.py`；舊現用 c2c5e8c6… 移到備用（`patch-tamer-m-old-spare.py`）；備份 `heroes-before-codex-tamer-m/`、`extra-before-codex-tamer-m/`。
- 已告訴使用者、照樣定案的小地方：老鷹和頭之間的空隙被白邊填滿；鞭尾有幾格是小繩圈、幾格是尖的；老鷹有幾格朝左。

Gemini 提示詞（B）：

```text
Image 1 is one of our OTHER characters, a male archmage with a long staff, drawn in our game's style: it is the STYLE AND PROPORTION reference ONLY — copy its rendering, its soft warm-brown outlines and line weight, its flat colors with one soft shade tone, its small solid black oval dot eyes, its head size and its body proportions (about 3 heads tall), but NOT his robe, his mantle, his staff or his colors: this is a DIFFERENT character. Image 2 is the CHARACTER DESIGN reference for THIS beast tamer: a watercolor portrait — use it for the outfit, the hair and the colors, NOT for its realistic proportions, its eyes or its painting style. Draw ONE battle sprite sheet image of a young male beast tamer who fights with a leather whip: short, full, messy soft dark grey-teal hair; a light tan deerskin tunic with long sleeves and a short simple fringe at the shoulders, cuffs and hem, ending at mid-thigh; a forest-green cloth hood lying folded DOWN around his neck (never worn on the head); a short shaggy grey wolf-fur cape over the shoulders that ends at the hips; a small bone whistle on a cord on his chest; a forest-green cloth belt with two SHORT hanging ends; dark brown trousers; light brown soft boots with a grey fur cuff below the knee and simple crossed cords; and ONE thick brown leather falconry glove, on his LEFT hand only — in image 1's flat cartoon game-sprite style, with a round head and slim body: about 3 heads tall.

11 poses in a 4-column × 3-row grid: row 1 holds poses 1–4, row 2 poses 5–8, row 3 poses 9–11, and the LAST cell (row 3, column 4) stays completely EMPTY. All cells are the same size, the character is the same scale in every cell, the soles of the feet rest on the same baseline in every cell, wide empty gaps between cells, and every pose — including the whole whip, the fur cape, the hawk with its wings and the feet — stays fully inside its own cell with a clear margin. All poses face RIGHT (the enemy is on the right), three-quarter side view: in every cell the face, chest and toes point toward the right edge of the image; in the walking cell he walks toward the right edge with the fur cape trailing to the left behind; in the victory cell he also faces right.

BODY RULE, for every cell: copy image 1's body proportions exactly — the same head-to-body ratio as image 1 — a head that is NOT oversized, on a SLIM body, the same narrow shoulders, the same thin arms and legs and small hands and feet, the same overall height in heads; do NOT make the character rounder, chubbier, wider or more squat than image 1: the shoulders are about as wide as the face, the waist is slim, the limbs stay thin; the tunic hangs simply and the fur cape stays small and close to the back, it does NOT make the shoulders look wide. Art style: a flat cartoon game sprite like image 1, with thick dark-brown outlines — NOT watercolor, NOT painterly, NOT soft airbrushed shading; flat colors with one soft shade tone.

FACE SHAPE RULE, for every cell: a soft, round face framed by the short messy hair — the bangs fall over the forehead in a few soft tufts and a small ear shows on the near side; the two eye dots sit in the middle of the face with about three eye-widths between them; the short thin eyebrows sit just above the eyes; a small simple mouth below. Keep the hair soft and matte with only a few gentle highlight strokes — no glossy anime shine streaks.

COLOR RULE, for every cell: soft, muted, LOW-CONTRAST colors — the hair a dark, desaturated grey-teal (NOT bright or saturated teal, NOT black); the tunic a soft light tan; the hood and the belt a muted forest green; the fur cape and the boot cuffs a soft warm grey; the trousers a warm dark brown; the boots a light brown; the glove and the whip a mid leather brown; the hawk brown with a cream speckled chest; the skin a soft warm peach, the same in every cell; overall warm and gentle.

FACE RULE — a HARD rule for EVERY cell, including the strike, power-up and dodge cells: each eye is ONE small solid black vertical oval dot, exactly like the eyes in image 1 — the two dots are identical and keep the same size, shape and spacing in every cell. NO eye whites, NO eye outline, NO eyelids, NO eyelashes, NO irises, NO pupils, NO highlights, NO colored eyes, NO anime eyes; the dots are NEVER narrowed into half-ovals, slits or angry squinting shapes and NEVER enlarged when surprised. Each eyebrow is ONE short thin dark line above its eye. Expressions are shown with the short eyebrow lines, a small simple mouth and the blush — never by changing the eye dots. In the calm cells — 1 idle, 2 walk and 10 victory — the eyebrows are RELAXED: short, gently curved and level or slightly raised, NOT slanted down into a frown. The only three exceptions: cell 7 (both eyes squeezed shut, drawn as > <), cell 9 (BOTH eyes are identical swirls) and cell 11 (both eyes closed happily). The face and the head size stay the same in every cell (image 1's head size). The hair keeps the same shape in every cell: short, full and messy, with soft tufts that stick out a little on top and at the sides and bangs over the forehead, ending above the ears — the same silhouette, length and parting in every cell (never spiky); only a pose that says so lets the tips lift a little.

HANDS AND WHIP RULE, for every cell: he has exactly TWO arms and TWO hands. In this right-facing three-quarter view his RIGHT arm is the arm NEARER to the viewer: its shoulder is on the LEFT side of his body in the picture. His LEFT arm is the far arm: its shoulder is on the RIGHT side of his body in the picture, toward the enemy. The RIGHT hand is bare and ALWAYS holds the whip, in every cell; the LEFT hand ALWAYS wears the thick brown leather glove and NEVER holds the whip. Each hand has one thumb and four fingers. There is exactly ONE whip in the whole cell: a short straight braided handle with one thin braided lash that is a single unbroken line starting at the end of the handle — NO second whip and no coil hanging on the belt. Except in cells 4, 5 and 10 the lash is wound into a neat coil of two or three loops held together with the handle in the right hand. When the lash is loose it is about as long as his leg. The lash never passes through his body, his face or his clothes.

CLOTH RULE, for every cell: the fur cape hangs or trails on the LEFT side of the picture and never covers the arms or the face; the hood always stays down around the neck; the belt ends are SHORT (no lower than the knee).

HAWK RULE: ONE small brown hawk with a cream speckled chest, a short hooked beak and small solid black dot eyes, drawn in the same simple cartoon style, about as tall as his head. It appears in EVERY cell, exactly one hawk per cell, with exactly two wings and two feet, looking to the RIGHT toward the enemy unless a cell says otherwise; each cell says where it is. It never covers his face.

Row 1:
(1) idle battle stance: the LEFT arm (the far arm, on the right side of the picture) is bent with the gloved fist held up at chest height, and the hawk perches on that glove with folded wings, beside his head and not in front of it; the RIGHT hand (the near arm) holds the coiled whip lowered beside his hip; feet shoulder-width apart, knees slightly bent; relaxed eyebrows and a small smile;
(2) walking toward the right, mid-stride: front foot forward with the heel touching the ground, back foot pushing off on its toes, the coiled whip in the lowered RIGHT hand, the LEFT gloved hand a loose fist at waist height, the fur cape swaying behind to the left; the hawk perches on his far shoulder (the shoulder on the RIGHT side of the picture), wings folded; small smile;
(3) casting: giving a command: the LEFT arm (the far arm, on the right side of the picture) is stretched straight forward toward the enemy at shoulder height with the gloved hand open, palm facing the enemy; the RIGHT hand (the near arm) holds the coiled whip pulled back at his right hip; feet planted wide, front knee bent; the fur cape flutters back to the left; the hawk has just taken off and hovers above the stretched arm with both wings spread, not touching his head; eyebrows slanted down in focus, mouth open in a short shout — do NOT draw any magic effect, glow or sparkles; his head stays directly above his neck and torso, centered over the shoulders — it does NOT lean or slide forward over the stretched arm;
(4) wind-up: about to lash out: the RIGHT hand (the near arm, on the LEFT side of the picture) is raised above and behind his right shoulder, higher than the ear, gripping the whip handle; the loose lash flows from the handle in ONE smooth curve backward to the LEFT, behind his back, well clear of the head; the LEFT gloved hand (the far arm) is held forward at chest height for balance; the weight on the back leg, front knee slightly bent; the hawk perches on his far shoulder (the shoulder on the RIGHT side of the picture), wings half raised; eyebrows slanted down, mouth a short firm line;

Row 2:
(5) strike: lashing the whip at the enemy with the SAME hand that was raised in cell 4: the RIGHT arm — the arm NEARER to the viewer, its shoulder on the LEFT side of his body in the picture — is fully stretched forward at shoulder height, crossing IN FRONT of the chest, the hand gripping the whip handle, and the lash shoots out from the handle to the RIGHT in one long, almost straight line with a small curl at the very end, fully inside the cell; the LEFT arm (the far arm) is bent with its gloved fist pulled back at the far side of his waist; a long lunge: front knee deeply bent, back leg straight, the shoulders turned into the blow, the fur cape flying behind to the left; the hawk perches on his far shoulder (the shoulder on the RIGHT side of the picture), wings half raised for balance; eyebrows slanted down, mouth open in a short yell;
(6) skill power-up: standing with the feet wide, chest out, the LEFT gloved hand a clenched fist raised in front of the chest, the RIGHT hand clenching the coiled whip low beside the waist; the eyes stay the normal black oval dots, open, NOT closed and NOT > <; the fur cape and the tips of the hair lift a little in an upward wind (the hair keeps its usual shape); the hawk perches on his far shoulder (the shoulder on the RIGHT side of the picture) with both wings spread wide; eyebrows slanted down, mouth wide open;
(7) hit: recoiling backward, thrown off balance: the upper body and head tilted back to the LEFT, both arms flung out to the sides, the LEFT gloved hand open, the RIGHT hand still gripping the coiled whip, the front foot lifted off the ground; the hawk flutters up above his far shoulder with both wings spread, startled; eyes squeezed shut drawn as > <, mouth open and wavy;
(8) dodge: a quick evasive hop BACKWARD, away from the enemy (to the LEFT): the whole upper body leans back to the LEFT, the head and shoulders farther left than the hips; the front knee is lifted high, the back foot just pushing off the ground on its toes — a low hop backward, NOT a jump upward; the body and the face still look to the RIGHT toward the enemy; the RIGHT hand holds the coiled whip close to his chest, the LEFT arm is stretched forward with the gloved hand open for balance; the fur cape trails; the hawk perches on his far shoulder (the shoulder on the RIGHT side of the picture), wings half raised; eyebrows slanted down, small round "o" mouth;

Row 3:
(9) down: knocked out, kneeling on one knee, head hanging: the RIGHT hand (the near arm) rests on the ground in front of the kneeling knee, still loosely holding the coiled whip; the LEFT gloved hand (the far arm) rests on the raised front knee; the hawk stands on the ground just in front of him, on the right, wings folded, looking up at him — the only cell where it looks to the left; BOTH eyes are identical swirls (two spirals, one per eye, each one continuous line winding inwards — not closed rings), wavy mouth;
(10) victory: standing tall, the LEFT arm (the far arm, on the right side of the picture) raised with the gloved fist at head height and the hawk perched on it with both wings spread wide, beside his head and not in front of it; the RIGHT hand (the near arm) rests on the hip holding the whip handle, the lash hanging down beside his leg in one simple curve; eyebrows raised, big open happy smile;
(11) drinking a healing potion in the middle of a battle: standing three-quarter side view facing RIGHT, feet planted like the idle pose (cell 1). The RIGHT hand (the arm nearer to the viewer, on the LEFT side of his body in the picture) is lowered at his side and holds the coiled whip. The LEFT gloved hand (the far arm, on the right side of his body in the picture) lifts a small round glass potion bottle filled with red liquid — the bottle is already OPEN: NO cork, NO stopper and NO lid anywhere in the picture; the bottle has only ONE short open neck and that neck is at the lips — up to the mouth and tips it up to drink; the head tilts back a little; the hawk perches on his far shoulder (the shoulder on the RIGHT side of the picture), wings folded. Eyes closed happily, drawn as two small downward arcs, small blush. The hair keeps exactly the same shape as in the other cells.
(the fourth cell of row 3 is left empty)

Style: exactly the style reference's rendering — a simple, soft cartoon about 3 heads tall like image 1, with few details (do NOT carry over the realistic details of a portrait), warm dark-brown outlines of medium weight, slightly soft and hand-drawn like image 1 (a little bolder on the outer silhouette, thinner inside; never black, never heavy), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel) — nothing behind the figures: no color fill, no white, no checkerboard pattern, no floor, no shadow, no grid lines, no frame borders, no text, no numbers. Aspect ratio 4:3 (landscape).
```

Codex 三張共用：

```text
Image 1 is a POSE TEMPLATE: poses of our young male beast tamer with his hawk in a 2-column × 2-row grid, drawn by another artist. It is ONLY for the poses, for what each hand does and for where the hawk is. Image 2 shows HOW to draw him: our game's own drawing of the same character. Redraw image 1 as ONE new 2×2 sprite sheet in image 2's look. In every cell copy image 1's pose exactly — the body, the head direction, the arms, each hand, the whip, the hawk, the legs and feet. Do not invent new poses. Draw him exactly the way image 2 draws him: image 2's big round face and small solid black oval dot eyes (no eye whites, no lashes), its short tousled hair, no hat, its big head on a short slim body — about 3 heads tall, the same proportions as image 2 — its soft warm-brown hand-drawn lines and its muted colors (dark desaturated grey-teal hair; a light tan deerskin tunic with long sleeves and a short fringe at the cuffs and hem; a forest-green hood lying folded down around the neck; a small bone whistle on a cord on the chest; a green cloth belt with two short ends; dark-brown trousers; light-brown boots with grey fur cuffs and crossed cords). The grey fur cape is SHORT and shaggy like in image 2, ending at the hips — image 1 draws it too long and too smooth. His hand on the LEFT side of the picture is BARE and always holds the one brown whip; his other hand always wears the thick brown leather glove. Each hand has a thumb and four fingers. There is exactly one whip per cell, wound into a neat coil in the bare hand unless a cell says otherwise, and no other whip or coil on the belt. There is exactly one hawk per cell, always the same bird at the same small size as in image 2: brown back and wings, cream speckled chest, a small yellow hooked beak, yellow feet, small solid black dot eyes, two wings, drawn as simply as in image 2; it never covers his face. EYES: in every cell his two eyes are the same two small solid black upright ovals as in image 2 — the same size in every cell, both equally big, never larger, never narrowed, with no highlight — except where a cell says so. Expressions use the short eyebrows, a small simple mouth and the blush; in calm cells the eyebrows are relaxed, not frowning. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose with its whip and hawk fully inside its cell with a wide clear margin on every side; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no speed lines, no impact marks, no magic glow.
```

A 張加：

```text
In the top-left cell (idle) the hawk sits with folded wings on the raised gloved fist and the coiled whip hangs low in the bare hand. In the top-right cell (walking) the hawk sits with folded wings on his far shoulder, on the right side of his head, and both arms hang low. In the bottom-left cell (casting) the gloved arm is stretched forward to the right with an open palm, and the hawk flies just above that arm with both wings spread, not touching his head. In the bottom-right cell (wind-up) the bare hand on the LEFT side of the picture is raised beside his head gripping the whip handle, and the loose lash swings back to the left in ONE smooth unbroken curve; the gloved hand is held forward, and the hawk stands on his far shoulder with half-raised wings.
```

B 張加：

```text
In the top-left cell (strike) the bare arm — the one nearest to the left side of the picture, the same arm that was raised in the wind-up — crosses in front of his chest, stretched straight forward to the right at shoulder height, its hand gripping the whip handle, and the lash flies out from the handle to the right in ONE smooth unbroken line with a small curl at the end; the gloved fist is pulled in at the waist; the hawk flies behind the far side of his head with both wings spread, above the whip and not touching it. In the top-right cell (power-up) the gloved fist is clenched in front of the chest, the bare hand holds the coiled whip low, he shouts with OPEN normal dot eyes, and the hawk stands on his far shoulder with both wings spread wide. In the bottom-left cell (hit) his eyes are squeezed shut, drawn as > <, the gloved hand is open, and the startled hawk flutters above his far shoulder. In the bottom-right cell (dodge) he hops backward to the left with the coiled whip held at his chest and the gloved arm stretched out; image 1 draws the eyes of this cell wrongly, too large and uneven: draw the same two small equal black dots as in image 2, level with each other along the tilt of the face, both looking to the right, with short slanted eyebrows and a small round "o" mouth; the hawk stands on his far shoulder with half-raised wings.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY and transparent. In the top-left cell (knocked down) he kneels on one knee with the bare hand on the ground still holding the coiled whip and the gloved hand resting on the raised knee; image 1 draws the eyes of this cell wrongly, as brown rings: draw BOTH eyes as two identical spiral swirls of the same size, each ONE thin dark-brown line winding inwards with an open outer end, directly on the plain skin — no ring around them, no fill, no closed circles; a wavy mouth; the hawk stands on the ground in front of him on the right with folded wings, looking up at him. In the top-right cell (victory) the gloved fist is raised to head height with the hawk on it, both wings spread wide; the bare hand rests on his hip holding the whip handle, and the lash hangs down beside his leg in one simple curve. In the bottom-left cell (drinking a potion) his eyes are closed happily like ^ ^, the gloved hand tips a round glass bottle of red potion to his lips, the bottle has NO cork, the bare hand holds the coiled whip low, and the hawk sits with folded wings on his far shoulder, behind the bottle and fully separate from it.
```

## 女馴獸師（2026-12-23，照男馴獸師）

使用者：「可以，換上」。執行 `run-tmf.sh`（Codex low，三張同時約 100 秒，一次過）。

- 動作模板：男馴獸師定案切格（`make.py tamer-m-codexfromgem tmftpl`），老鷹、鞭子都照模板。
- 圖 2：她原本的 Codex 待機格（`tmfstyle-codex-idle.png`），頭身比跟男生相近，不用先改。
- 跟男生不同、要寫明的：長捲髮在畫面左側（不擋手臂、臉、鞭子）、兩條羽毛小辮子、兩手臂露出來（不要長袖）、毛領只蓋肩膀（不要長披風）、深綠色褲子。
- 後製：`run-post.sh tmfcfg tamer-m-codexfromgem tamer-f`（423×330，anchor 0.9333；比例 0.758、0.741、0.722）。
- 已告訴使用者、照樣定案：裙子比舊版短一點，下襬在膝蓋上方。
- 上線（素材庫 v686）：`swap-hero.py`；舊現用 fce951b8… 移到備用（`patch-tamer-f-old-spare.py`）；備份 `heroes-before-codex-tamer-f/`、`extra-before-codex-tamer-f/`。28 組到這裡全部重畫完。

三張共用：

```text
Image 1 is a POSE TEMPLATE: poses in a 2-column × 2-row grid, acted out by a DIFFERENT character of our game (a short-haired male beast tamer) with his hawk. It is ONLY for the poses, for what each hand does, for the whip and for where the hawk is: do NOT take his short hair, his face, his boyish build, his long-sleeved tunic, his trousers or his long cape. Image 2 shows WHO to draw: our game's own drawing of our young female beast tamer. Redraw image 1 as ONE new 2×2 sprite sheet, every cell showing this same young woman with her hawk. In every cell copy image 1's pose exactly — the body, the head direction, the arms, each hand, the whip, the hawk, the legs and feet. Do not take the pose of image 2 and do not invent new poses. Draw her exactly the way image 2 draws her: image 2's big round face and small solid black oval dot eyes (no eye whites, no lashes), her LONG loose wavy hair with soft bangs and one small curl on top, flowing behind her back on the LEFT side of the picture down to the waist, and two thin little braids beside her face, each ending in one small cream feather (the SAME hair shape and length in all cells; it only sways a little with the pose and never covers her arms, her face or the whip), no hat, a BIG head on a SHORT compact chibi body — the same proportions as image 1 and image 2, the head as large as the head in image 1, almost no neck, a short torso, SHORT legs; she must NOT look tall, slender or long-legged — image 2's soft warm-brown hand-drawn lines, fine and even, not thicker than in image 2, and its muted colors (dark desaturated grey-teal hair; a light tan deerskin dress, laced at the chest, WITHOUT long sleeves so that both arms are bare below the shoulder, with a flared skirt ending at the knees and a short fringe along the hem; a small shaggy grey fur collar that covers ONLY the shoulders — no long cape; a forest-green hood lying folded down around the neck; a small bone whistle on a cord on the chest; a green cloth belt knotted at the front with two short ends; dark-green leggings; light-brown boots with grey fur cuffs and crossed cords). Her hand on the LEFT side of the picture is BARE and always holds the one brown whip; her other hand always wears the thick brown leather glove. Each hand has a thumb and four fingers. There is exactly one whip per cell, wound into a neat coil in the bare hand unless a cell says otherwise, and no other whip or coil on the belt. There is exactly one hawk per cell, always the same bird at the same small size as in image 1: brown back and wings, cream speckled chest, a small yellow hooked beak, yellow feet, small solid black dot eyes, two wings, drawn as simply as in image 1; it never covers her face. EYES: in every cell her two eyes are the same two small solid black upright ovals as in image 2 — the same size in every cell, both equally big, never larger, never narrowed, with no highlight — except where a cell says so. Expressions use the short thin eyebrows, a small simple mouth and the blush; in calm cells the eyebrows are relaxed and gently curved, not frowning. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose with its whip, hair and hawk fully inside its cell with a wide clear margin on every side; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no speed lines, no impact marks, no magic glow.
```

A 張加：

```text
In the top-left cell (idle) the hawk sits with folded wings on the raised gloved fist and the coiled whip hangs low in the bare hand. In the top-right cell (walking) the hawk sits with folded wings on her far shoulder, on the right side of her head, and both arms hang low. In the bottom-left cell (casting) the gloved arm is stretched forward to the right with an open palm, and the hawk flies just above that arm with both wings spread, not touching her head. In the bottom-right cell (wind-up) the bare hand on the LEFT side of the picture is raised beside her head gripping the whip handle, and the loose lash swings back to the left in ONE smooth unbroken curve; the gloved hand is held forward, and the hawk stands on her far shoulder with half-raised wings.
```

B 張加：

```text
In the top-left cell (strike) the bare arm — the one nearest to the left side of the picture, the same arm that was raised in the wind-up — crosses in front of her chest, stretched straight forward to the right at shoulder height, its hand gripping the whip handle, and the lash flies out from the handle to the right in ONE smooth unbroken line with a small curl at the end; the gloved fist is pulled in at the waist; the hawk flies behind the far side of her head with both wings spread, above the whip and not touching it. In the top-right cell (power-up) the gloved fist is clenched in front of the chest, the bare hand holds the coiled whip low, she shouts with OPEN normal dot eyes, and the hawk stands on her far shoulder with both wings spread wide. In the bottom-left cell (hit) her eyes are squeezed shut, drawn as > <, the gloved hand is open, and the startled hawk flutters above her far shoulder. In the bottom-right cell (dodge) she hops backward to the left with the coiled whip held at her chest and the gloved arm stretched out; her eyes are the same two small equal black dots as in image 2, level with each other along the tilt of the face, both looking to the right, with short slanted eyebrows and a small round "o" mouth; the hawk stands on her far shoulder with half-raised wings.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY and transparent. In the top-left cell (knocked down) she kneels on one knee with the bare hand on the ground still holding the coiled whip and the gloved hand resting on the raised knee; BOTH eyes are two identical spiral swirls of the same size, each ONE thin dark-brown line winding inwards with an open outer end, directly on the plain skin — no ring around them, no fill, no closed circles; a wavy mouth; the hawk stands on the ground in front of her on the right with folded wings, looking up at her. In the top-right cell (victory) the gloved fist is raised to head height with the hawk on it, both wings spread wide; the bare hand rests on her hip holding the whip handle, and the lash hangs down beside her leg in one simple curve. In the bottom-left cell (drinking a potion) her eyes are closed happily like ^ ^, the gloved hand tips a round glass bottle of red potion to her lips, the bottle has NO cork, the bare hand holds the coiled whip low, and the hawk sits with folded wings on her far shoulder, behind the bottle and fully separate from it.
```

## 男刺客大衣細劍版、元素劍士待機改右手（2026-12-24）

男刺客立繪改成黑長大衣＋單手細劍後重畫。使用者：「沿用再微調」→「劍好像太長了，比起立繪，另外發現待機應該要用右手拿才對，元素的也有這個問題」→「顆粒感很重」→「長短粗細也都比較一下，要維持」→「黑邊可以再粗一點點」→「先這樣換進去就好」。素材庫 v692。

- 動作：沿用男元素劍士定案的 11 格，待機改照男劍士（右手握，畫面左側那隻手）。
- 順序：先產一格待機（圖 1＝男劍士定案待機、圖 2＝刺客第一輪的待機，`as18idle.py`），再拿那格當圖 2，圖 1 用動作模板（`as18prep.py` 先把模板上的劍縮短），分 A／B／C 三張。Codex low。
- 頭髮偏灰，用 `as18hair.py` 調回藍綠。
- 劍的大小要跟**立繪**比，不能只跟動作模板比：立繪劍身約是身高的 21%。
- 各格的劍 Codex 畫得不一樣（切格後長 77～97、根寬 8.9～12.7、護手 31～44），所以 `sworduni.py` 擦掉每格的劍身與護手，貼上揮擊格那一把：長約 95、護手 37，黑邊外加 1.7（量起來約 2.3 → 4，頭髮外框約 4.8）。黑邊要放大算再縮回，直接在原尺寸算會有鋸齒。量測：`swordmeas.py`（長、寬）、`linew.py`（黑邊）。
- 切格用 `SOFT=1`（`post11.py` 新增的選項，預設關）：保留平滑邊。原本把 alpha 切成硬邊，細劍看起來有顆粒。其他職業還是硬邊切的，沒有重切。
- 重跑：`sworduni.py` → `SOFT=1 post-as7.sh as18m assassin-m-s17 assassin-m-s18 x9=1.03` → `swap-hero.py assassin-m as18m`（366×317，anchor 0.9274）。
- 元素劍士男女只換待機一格（圖 1＝男劍士待機、圖 2＝本人的定案格）：`idle-swap.py`，格子大小、anchor、其他 10 格逐像素不變。他們各格的劍長也不一致（男約 135～183、女約 136～213），使用者決定先不改。
- 備份：`heroes-before-codex-assassin-m/`、`extra-before-codex-assassin-m/`、`heroes-before-idler/`；舊圖三條移到備用（`patch-assassin-m-coat-spare.py`）。

刺客待機：

```text
Image 1 is a POSE TEMPLATE: the standing battle pose of another character of our game, a swordsman. Use it ONLY for the pose; take nothing of its looks, colors, clothes, armor or sword. Image 2 shows WHO to draw: our game's own drawing of our young male assassin, in a different pose. Draw ONE new sprite: the character of image 2 standing in exactly the pose of image 1 — the body turned to the right, the feet apart, the knees slightly bent, the hand on the LEFT side of the picture (the character's own right hand) closed around the sword grip in front of the hip, the blade crossing in front of the body and pointing to the right and slightly up; the hand on the RIGHT side of the picture is EMPTY, open and held low. Draw the character exactly the way image 2 does: the same face with small solid black oval dot eyes, the same hair, the same head size and body proportions, the same clothes and colors, the same soft warm-brown hand-drawn lines of the same thickness. His sword is the slim SHORT one of image 2, with exactly the same short length and thinness as in image 2: from the crossguard to the tip it is shorter than his forearm and hand together, like a long dagger. A calm, cold face: relaxed short eyebrows, a small straight closed mouth, not smiling. Exactly ONE sword, straight. One single figure, whole body visible with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks.
```

三張共用：

```text
Image 1 is a POSE TEMPLATE: poses of our young male assassin in a 2-column × 2-row grid. Image 2 shows how he must LOOK: our game's own drawing of the same assassin. Redraw image 1 as ONE new 2×2 sprite sheet. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and the sword: where it is, which way it points and which hand holds it. Where image 1 is smudged around the sword, draw the clothes cleanly. Draw him exactly the way image 2 draws him: the same face and small solid black oval dot eyes, the same short messy hair with pointed tufts, the same head size and body, the same clothes and muted colors, the same soft warm-brown hand-drawn lines of the same thickness. He has exactly ONE sword: the slim SHORT one of image 2 with its small straight crossguard, like a long dagger. The blade has the same short length in all cells, as in image 2 — never longer; straight, never bent; no second blade, no scabbard. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks, no magic glow.
```

A 張加：

```text
His mouth is closed and calm except in the bottom-left cell (casting), where it is open.
```

B 張加：

```text
In the top-right cell (gathering strength) his face is cold and focused: eyebrows lowered, a small straight closed mouth, NOT smiling. In the bottom-left cell (hit) his eyes are squeezed shut, drawn as > <.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY. In the top-left cell (defeated, kneeling) BOTH eyes are identical spiral swirls and the sword lies on the ground. In the bottom-left cell he happily drinks from one small round potion bottle.
```

男元素劍士待機（第一版頭偏小、頭髮偏尖，最後的 IMPORTANT 是補的）：

```text
Image 1 is a POSE TEMPLATE: the standing battle pose of another character of our game, a swordsman. Use it ONLY for the pose; take nothing of its looks, colors, clothes, armor or sword. Image 2 shows WHO to draw: our game's own drawing of our young male spellblade, in a different pose. Draw ONE new sprite: the character of image 2 standing in exactly the pose of image 1 — the body turned to the right, the feet apart, the knees slightly bent, the hand on the LEFT side of the picture (the character's own right hand) closed around the sword grip in front of the hip, the blade crossing in front of the body and pointing to the right and slightly up; the hand on the RIGHT side of the picture is EMPTY, open and held low. Draw the character exactly the way image 2 does: the same face with small solid black oval dot eyes, the same hair, the same head size and body proportions, the same clothes and colors, the same soft warm-brown hand-drawn lines of the same thickness. His sword is the slender rapier of image 2 with its round silver guard and violet gem, the same length as in image 2. A calm face with a small closed smile. No cape. Exactly ONE sword, straight. One single figure, whole body visible with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks. IMPORTANT: his head is as BIG as in image 2, not as small as the swordsman's in image 1, and his hair keeps the soft, full, rounded shape of image 2, not spiky.
```

女元素劍士待機：

```text
Image 1 is a POSE TEMPLATE: the standing battle pose of another character of our game, a swordsman. Use it ONLY for the pose; take nothing of its looks, colors, clothes, armor or sword. Image 2 shows WHO to draw: our game's own drawing of our young female spellblade, in a different pose. Draw ONE new sprite: the character of image 2 standing in exactly the pose of image 1 — the body turned to the right, the feet apart, the knees slightly bent, the hand on the LEFT side of the picture (the character's own right hand) closed around the sword grip in front of the hip, the blade crossing in front of the body and pointing to the right and slightly up; the hand on the RIGHT side of the picture is EMPTY, open and held low. Draw the character exactly the way image 2 does: the same face with small solid black oval dot eyes, the same hair, the same head size and body proportions, the same clothes and colors, the same soft warm-brown hand-drawn lines of the same thickness. Her sword is the slender rapier of image 2 with its silver guard and violet gem, the same length as in image 2. A calm face with a small closed smile. She keeps her short shoulder cape, hair ribbon and long hair exactly as in image 2. Exactly ONE sword, straight. One single figure, whole body visible with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks.
```

## 女刺客大衣細劍版、男刺客集氣與表情更新（2026-12-24）

女刺客立繪改成大衣短裙＋單手細劍後重畫，做到一半男刺客也跟著改。使用者：「舉起和集氣的姿勢好像有點像相撲，女的看起來有點怪」→「我覺得重產會比較好，用改的太不協調」→「集氣2不錯，然後我覺得舉起用待機那張好像也還行」→「想讓揮擊勝利 施法的嘴巴都跟待機一樣，冷酷感，喝水的眼睛也就不用笑了」→「集氣的動作我也想改跟女刺客一樣」→「我覺得舉起也可以用待機那張，然後可以換進素材庫了」。

- **順序（女）**：待機一格（圖 1＝男刺客待機、圖 2＝立繪，取第一張 `as19idle-a`）→ 三張 2×2（動作模板＝男刺客切格，`as19prep.py`）→ 集氣另外產四個姿勢給使用者挑（`as21pose.py`）→ 選定後把 B 張整張重產（`as22prep.py`）。
- **不要只換腿**：試過拿原本的上半身只重畫腿，比例和筆觸都對不上，退掉了。要換姿勢就整張 2×2 重產。
- **舉起＝待機那格**，男女都是（男：`as24raise.py`）。
- **男刺客集氣**：B 張整張重產求筆觸一致，但只取集氣那格（`as23prep.py`、`as24compose.py`，縮到 0.97 才跟其他格的頭一樣大）。
- **表情用程式換**：嘴和眼睛從待機格貼過來，其他像素不動（女 `coolface.py`、男 `coolface_m.py`）。男生喝藥原本挑眉，配平的眼睛像嚇到，所以眉毛也換成待機的斜眉。
- **劍**：統一成同一把，做法跟上一節一樣（女 `sworduni_f.py`、男 `sworduni.py`，用環境變數 `PRE` 指定前綴）。劍靠近頭髮時擦除半徑要小，擦完補回頭髮外框。
- **重跑（女）**，都加 `PRE=n`：`coolface.py` → `sworduni_f.py` → `SOFT=1 post-as7.sh as19n assassin-m-codexfromgem assassin-f-s19n x4=.975 x5=.975 x6=.975 x7=.975`（354×314，anchor 0.9268）。動作模板那個資料夾後來換成新的男刺客，要重跑就改指 `assassin-m-codexfromgem-coat1`。
- **重跑（男）**：`coolface_m.py` → `PRE=as24m sworduni.py` → `as24raise.py` → `SOFT=1 post-as7.sh as24m assassin-m-s17r assassin-m-s24 x9=1.03`（366×317，anchor 0.9274）。`s17r` 是把模板的舉起格拉成待機的高度，不然整張 A 的倍率會變 0.7%。
- **換現用**：`assetlib/swap-assassins.py`；備份在 `heroes-before-dual-assassin-f/`、`heroes-before-coat1-assassin-m/` 與 `gemini/assassin-f-codexfromgem-dual/`、`gemini/assassin-m-codexfromgem-coat1/`。舊圖條移到備用（`patch-assassins-cool-spare.py`）。

女刺客待機：

```text
Image 1 is a small sprite of another character of our game, our young male assassin: use it for the drawing STYLE, the head-to-body proportions and the standing pose; take nothing of his short hair, his face, his trousers or his boyish build. Image 2 is the illustration of our young FEMALE ASSASSIN: use it only for who she is and what she wears. Draw ONE new sprite: the assassin of image 2, drawn as a game sprite exactly the way image 1 is drawn — the same big round head on a short, slender body, the same simple face with small solid black oval dot eyes (no eye whites, no lashes, no iris color), small simple mouth and soft blush, the same soft warm-brown hand-drawn outlines and line thickness, the same simple soft shading with only a few folds. Her look: dark grey-teal hair with soft bangs and a loose lock in front of each ear, tied up in one HIGH wavy PONYTAIL with a dusky plum ribbon bow; the ponytail falls behind her, on the LEFT side of the picture, down to about her elbows, and does not cover her face or her arms; a matte black fitted coat with a high standing collar, dusky purple lapels and grey-purple turned-back cuffs, closed by one narrow black belt with a small buckle; below the belt the coat becomes a long open skirt part that falls behind and beside her legs to the calves, with dusky purple lining; a dusty plum buttoned waistcoat and under it a SHORT plain plum skirt ending above the knees; a small off-white cravat at the throat; black gloves; plain black boots reaching over the knees, with a narrow strip of bare skin between boots and skirt. No armor at all, no mask, no hood, no cape. The black is a soft dark charcoal, so that the brown outlines and the folds stay visible; coat, gloves and boots are slightly different tones. Muted colors. Pose of image 1: the body turned to the right, the feet apart, the knees slightly bent, the hand on the LEFT side of the picture (her own right hand) closed around the sword grip in front of the hip, the blade crossing in front of the body and pointing to the right and slightly up; the hand on the RIGHT side of the picture is EMPTY, open and held low. The sword is exactly the one of image 1: the same short length, the same thinness, the same small straight crossguard and the same dark outline. Exactly ONE sword, straight; no scabbard. A calm, cool face: relaxed short eyebrows, a small straight closed mouth, not smiling. One single figure, whole body visible with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks.
```

女刺客三張共用：

```text
Image 1 is a POSE TEMPLATE: poses in a 2-column × 2-row grid, acted out by our young MALE assassin. It is ONLY for the poses and for the sword: do NOT take his short hair, his face, his trousers or his boyish build. Image 2 shows WHO to draw: our game's own drawing of our young FEMALE assassin. Redraw image 1 as ONE new 2×2 sprite sheet, every cell showing this same young woman. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and the sword: where it is, which way it points and which hand holds it. Draw her exactly the way image 2 draws her: the same face and small solid black oval dot eyes, the same dark grey-teal hair with soft bangs, the same HIGH wavy PONYTAIL with the plum ribbon bow, the same head size and slender body, the same clothes and muted colors (black coat with a high collar, purple lapels and cuffs, long open coat skirt with purple lining, plum waistcoat, short plum skirt, off-white cravat, narrow black belt, black gloves, black boots over the knees), the same soft warm-brown hand-drawn lines of the same thickness. The ponytail always hangs or swings BEHIND her on the left side of the picture, one single ponytail, never in front of her face, her arms or the sword. The short skirt always hangs down over the tops of her legs like in image 2. She has exactly ONE sword: the slim SHORT one of both images with its small straight crossguard and dark outline; the same short length and thinness in every cell, straight, never bent; no second blade, no scabbard. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks, no magic glow.
```

A 張加（B 張後來重產，見下）：

```text
Her mouth is closed and calm except in the bottom-left cell (casting), where it is open. In the casting cell the sword is held low on the left, pointing down and to the left, and her other arm is stretched forward to the right with an open palm.
```

C 張加：

```text
The bottom-right cell stays completely EMPTY. In the top-left cell (defeated, kneeling) BOTH eyes are identical spiral swirls, each ONE thin dark line winding inwards, directly on the plain skin with no ring around them, and the sword lies flat on the ground in front of her, both hands empty. In the top-right cell (victory) she raises the sword with a small confident smile. In the bottom-left cell her eyes are closed happily like ^ ^ and she drinks from one small round glass bottle of red potion without a cork.
```

集氣與舉起的姿勢試產（採用右下的集氣；圖 2＝女騎士、女元素劍士的姿勢）：

```text
Image 1 is our game's own drawing of our young FEMALE assassin: draw her exactly like this in every cell — the same BIG round head, the same small slender body and the same SHORT chibi legs (the head with its hair is almost 40 percent of the whole figure's height), the same face with small solid black oval dot eyes, the same dark grey-teal hair with the high wavy ponytail and plum ribbon bow behind her on the left, the same clothes and muted colors (black coat with a high collar, purple lapels and cuffs, long open coat skirt reaching almost to the calves with purple lining, plum waistcoat, short plum skirt, off-white cravat, black belt, black gloves, sturdy black boots over the knees), the same soft warm-brown hand-drawn lines of the same thickness. Image 2 shows two OTHER characters of our game, ONLY as pose references: LEFT a knight, RIGHT a spellblade. Take nothing of their looks, no armor, no shield, no long sword.
Draw ONE new 2×2 sprite sheet of the assassin with four poses. She is graceful and composed: a natural standing height, feet no wider than her shoulders, knees only softly bent and pointing to the right, never a squat, never knees apart. Her hands are calm: the hand without the sword is a relaxed, naturally closed hand or rests on something — never an open palm with spread fingers.
TOP-LEFT cell: wind-up, version 1, about to thrust. The hand on the LEFT side of the picture (her own right hand) has drawn the sword back at SHOULDER height beside her cheek, the elbow raised behind her on the left, the blade level and pointing to the right past her chin, below the eyes, not covering her face. Her other hand is loosely closed in front of her chest. One foot half a step in front.
TOP-RIGHT cell: wind-up, version 2, about to strike. Sword arm as in the LEFT figure of image 2: the hand on the LEFT side of the picture holds the sword raised high beside her head, the blade pointing up and slightly to the right, clear of her hair bow. No shield: her other arm hangs relaxed, slightly bent, the hand loosely closed near her hip. One foot half a step in front.
BOTTOM-LEFT cell: gathering strength, version 1. Pose of the RIGHT figure of image 2: standing upright, the hand on the LEFT side of the picture holds the sword low, pointing down and to the left behind her; the other forearm is raised in front of her chest with a closed fist.
BOTTOM-RIGHT cell: gathering strength, version 2. She stands upright and still, the feet close together, and holds the sword upright in front of her chest with the hand on the LEFT side of the picture, the hilt at her chest and the blade straight up in front of her shoulder on the left, not covering her face; the fingers of her other hand rest lightly on the crossguard; her eyes are closed in concentration, drawn as two short calm downward arcs.
In all cells: a small straight closed mouth, NOT smiling, looking to the right. Exactly ONE short slim sword with a small straight crossguard and dark outline, straight, the same short length as in image 1. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks, no magic glow.
```

女刺客 B 張重產：

```text
Image 1 is a POSE TEMPLATE: poses of our young FEMALE assassin in a 2-column × 2-row grid. Image 2 shows how she must LOOK: our game's own drawing of the same assassin. Redraw image 1 as ONE new 2×2 sprite sheet, all four cells drawn fresh by the same hand. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and the sword: where it is, which way it points and which hand holds it. Draw her exactly the way image 2 draws her: the same face and small solid black oval dot eyes, the same dark grey-teal hair with soft bangs, the same HIGH wavy PONYTAIL with the plum ribbon bow, the same head size and slender body, the same short chibi legs, the same clothes and muted colors (black coat with a high collar, purple lapels and cuffs, long open coat skirt reaching almost to the calves with purple lining, plum waistcoat, short plum skirt, off-white cravat, narrow black belt, black gloves, black boots over the knees), the same soft warm-brown hand-drawn lines of the same thickness. The head has exactly the same size in all four cells and as in image 2. The ponytail always hangs or swings BEHIND her on the left side of the picture, never in front of her face, her arms or the sword. The short skirt always hangs down over the tops of her legs. She has exactly ONE sword: the slim SHORT one with its small straight crossguard and dark outline; the same short length and thinness in every cell, straight, never bent; no second blade, no scabbard. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks, no magic glow. In the top-left cell (strike) she lunges and thrusts the sword straight forward to the right, mouth open. In the top-right cell (gathering strength) she stands upright and still with her feet close together, holding the sword upright in front of her chest with both hands at the grip, the short blade pointing straight up beside her face on the right side of the picture without covering it; her eyes are closed in concentration, drawn as two short calm downward arcs, with a small straight closed mouth. In the bottom-left cell (hit) her eyes are squeezed shut, drawn as > <.
```

男刺客 B 張重產（只取集氣）：

```text
Image 1 is a POSE TEMPLATE: poses of our young male assassin in a 2-column × 2-row grid. Image 2 shows how he must LOOK: our game's own drawing of the same assassin. Redraw image 1 as ONE new 2×2 sprite sheet, all four cells drawn fresh by the same hand. The head has exactly the same size in all four cells and as in image 2. In every cell copy image 1's pose exactly — the body, the head direction, the arms, the hands, the legs, and the sword: where it is, which way it points and which hand holds it. Where image 1 is smudged around the sword, draw the clothes cleanly. Draw him exactly the way image 2 draws him: the same face and small solid black oval dot eyes, the same short messy hair with pointed tufts, the same head size and body, the same clothes and muted colors, the same soft warm-brown hand-drawn lines of the same thickness. He has exactly ONE sword: the slim SHORT one of image 2 with its small straight crossguard, like a long dagger. The blade has the same short length in all cells, as in image 2 — never longer; straight, never bent; no second blade, no scabbard. All poses face right. The figure is the same size in every cell with the feet on the same baseline, each pose fully inside its cell with a wide clear margin; fully transparent background (PNG with a real alpha channel), no text, no white sticker border, no shadow, no effect marks, no magic glow. In the top-left cell (strike) his mouth is a small straight closed line, cold and calm. In the top-right cell (gathering strength) image 1 shows a girl colleague ONLY to give the pose: draw OUR YOUNG MAN of image 2 in that pose, with his own short messy hair, his own waistcoat, dark trousers and knee-high boots and his own open black coat — no ponytail, no ribbon, no skirt, no bare legs. He stands upright and still with his feet close together, holding the sword upright in front of his chest with both hands at the grip, the short blade pointing straight up beside his face on the right side of the picture without covering it; his eyes are closed in concentration, drawn as two short calm downward arcs, with a small straight closed mouth. In the bottom-left cell (hit) his eyes are squeezed shut, drawn as > <.
```
