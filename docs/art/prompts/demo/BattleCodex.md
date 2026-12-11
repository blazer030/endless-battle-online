# 戰鬥素材用 Codex 產：職業從立繪產的流程與範本

2026-12-11 起，戰鬥用的角色、怪物、背景都用 Codex 產（使用者決定：畫風最接近貼紙風參考圖，額度也比較夠）。
同日使用者看過水彩畫風的對照後，也定了職業背景這類水彩背景圖可以用 Codex 產；水彩立繪（職業、NPC）仍用 Gemini（見 [CodexPortraitTrial.md](CodexPortraitTrial.md)）。
Nano Banana、Gemini 產的兩組（成品「EBO 設計」的「戰鬥演出」頁 `StickerNB`、`StickerGemini`）留著當比較紀錄，不再更新；
之後的改動只做在 `StickerCodex`。手寫，不由 `build-docs.py` 產生。

- 戰士的提示詞與 Codex 的呼叫方式、坑見 [BattleMock.md](BattleMock.md) 的「用 Codex 產」。
- 這份是**其他職業**：從現有的水彩職業立繪產出同畫風的 10 格姿勢表。
- 跟水彩立繪的提示詞範本（Gemini）是兩回事，不要混用。

## 畫風基準

- **以 Codex 產的戰士（`StickerCodex` 現用那張）為準**：比參考圖更卡通、細節少一點，頭髮有點蓬亂。
- 使用者看過，覺得這樣反而更適合貼紙風，不要往「更整齊、更多細節」調。
- 從立繪產時也照這個程度，不要把立繪的寫實細節帶進來。
- 試過把頭髮寫成「5～7 大束、輪廓平順」：頭髮會變整齊（戰士留檔 `bm-st-warrior-poses-codex2*.png`，備用）。
  這個寫法不用，範本裡的頭髮句跟戰士原提示詞同一句。

## 流程：兩步（實測後採用）

1. **立繪 → 貼紙風單人參考圖**（1:1，一個人、朝右、拿武器）。
   - 附兩張參考圖：戰士貼紙圖 `ref-sticker-warrior.png` 當**畫風**，該職業的水彩立繪當**造型**。
   - 提示詞寫明「立繪只看服裝、配色、髮色與長度、武器，不看寫實比例、眼睛、畫法」。
2. **確認這張單人圖**：臉是黑點眼、2.5 頭身、服裝武器對得上立繪。
   不對就只重產這一張（約 80 秒），不用整張姿勢表重來。
3. **單人圖 → 10 格姿勢表**：只附第 1 步那張，當角色與畫風參考。格子跟戰士一樣（見下方範本）。
4. **後製**：`prep.py job <鍵> <姿勢表>`。
   - 切格並把 alpha ≥240 拉到 255，重排成板子的 11 格。
   - 依「身體高」（頭頂到腳底，不含高過頭的法杖、刀）對齊戰士的大小。

**為什麼不一步到位**（立繪＋戰士圖直接產 10 格）：

- 一步到位的品質其實也可以：兩個職業各格都朝右、黑點眼、施法格對著怪物。
- 但**同一提示詞重跑，服裝細節會變**：盜賊一次是百褶裙、一次是長版上衣。
- 兩步法把造型鎖在已確認的單人圖上，同一張單人圖重跑兩次姿勢表，臉、髮型、服裝、配色都一樣，只有姿勢細節不同。
- 多出來的那張單人圖也剛好是給使用者看、確認造型的那一關。

## 實測結果（2026-12-11，術士男、盜賊女）

| 職業 | 立繪 | 結果 |
|---|---|---|
| 術士（男，`job-7-male`） | 法杖、長袍、兜帽短披肩 | 10 格都朝右。施法格杖頭水晶對著怪物；揮擊格是拿杖頭往前下揮。重跑第二次的集氣格（6）眼睛畫成 > <（違反黑點眼規則），第一次沒有 |
| 盜賊（女，`job-8-female`） | 短刀、長斗篷、長捲髮 | 10 格都朝右。長髮與斗篷每格形狀一致、都在格子內。倒下格的短刀掉在地上，切格時會歸到同一格 |

- 每張約 70～90 秒。兩條並行沒有問題。
- 板子 `StickerCodex` 的「角色」可以切換戰士、術士（男）、盜賊（女）。
- 揮劍那組演出的刀光沒有隨職業改，術士揮杖也是刀光。
- 檔案在 `.design-work/work/battlemock/codex/`：
  - `job-<鍵>-ref2-codex.png`：單人圖。
  - `job-<鍵>-sheet2-codex.png`：板子用的姿勢表（術士）；盜賊換成武器規則後重產的 `job-thief-f-sheet3-codex-r2.png`。
  - `-r2`：重跑的那一張。
- 下列是試過、沒有用上的版本：
  - `job-<鍵>-oneshot-codex*.png`：一步到位。
  - `job-<鍵>-ref-codex.png`、`job-<鍵>-twostep-codex.png`：用「整齊頭髮」寫法的兩步。

## 武器固定同一隻手（2026-12-11 盜賊被退後加）

使用者看盜賊第一版的意見是：拿短劍的手換來換去，待機格的握法也怪。

- 原本的問題：
  - 換手：後手（離怪物遠的那隻）在第 1、3、4、7 格，前手在第 2、5、6、8、10 格。
  - 握法：待機格是腰間反握，刀尖斜朝下，手跟刀柄沒接好。
- 範本加一段 `WEAPON RULE`，每個職業填：
  - `hand`：哪隻手拿武器。
  - `free`：另一隻手做什麼。
  - `grip`：握法。
  - `tipname`：要寫指向的是刀尖還是杖頭。
  - 10 格的描述都寫出武器在哪隻手、尖端指向哪裡。
- 用「前手／後手」講，不用左右手：
  - 朝右時前手＝靠怪物、畫面右側那隻。
  - 左右手模型會搞混；也不能靠後製翻轉（翻了手會對調）。
- 盜賊定：
  - 前手（跟已確認的單人圖一致）；
  - 正握（拳頭整個包住刀柄、刀身從拇指那側出來，不反握）；
  - 後手全程空著。
  - 刀尖：待機、行走、施法、舉起、揮擊朝怪物；集氣朝地；受擊、閃避、勝利朝上；倒下貼地朝前。
- 重產兩次：
  - 第二次 10 格全對（板子用這張 `job-thief-f-sheet3-codex-r2.png`）；
  - 第一次的集氣格（6）還是換到後手。
  - 所以每次都要逐格檢查哪隻手拿武器，不對就重跑，不要只看整體。
- 術士回頭檢查：法杖全程在前手（施法、舉起、閃避是雙手），沒有換手，沒重產；範本也補上同樣的寫法。
- 坑：Codex 偶爾在圖的左緣留一條整高、約 16px 的半透明白線，會被當成待機格的一部分、把整排縮小。
  `prep.py` 切格時已略過「寬 ≤24px、高過半張」的區塊。

## 武器在右手、施法用左手（2026-12-11 使用者定，取代上一節的「前手」）

使用者的規則（左右指角色自己的手，畫面上剛好相反）：

- 武器固定在角色的右手，所有格一致。
- 物理職業（戰士、盜賊這類）的施法格：左手往前伸、手掌打開放法術，武器留在右手、收在身側。
  - 理由：用刀尖放法術時，施法格跟揮擊格幾乎同一個輪廓（舞台大小下分不出來），只能靠特效分。
  - 物理職業施法改用武器是否也行，使用者還在考慮。
- 拿法杖的職業施法照舊用法杖：杖在右手、杖頭指向怪物（使用者說「施法用法杖也行」）。
- 只有勝利格例外：武器在左手高舉、右手插腰。

朝右的四分之三側面（身體轉向觀眾）時：

- 右手＝靠觀眾那隻，在畫面上身體的左側（遠離怪物）。
- 左手＝較遠那隻，在畫面上身體的右側（靠怪物）。
- 上一節的「前手」其實是左手，所以盜賊第三版整張都要重產。

寫法（`make_prompts.py`）：

- `WEAPON RULE` 寫「右手」並括號註明在畫面上身體的左側；每格再寫一次「在畫面上身體的左側」。
  - 只寫左右手時，術士兩次都把杖放在畫面右側那隻手（左手）。
  - 揮擊格要寫「右手從畫面左側的肩膀越過胸前往前刺」，不然會畫成左手伸出去。
- 參考圖的武器若在另一隻手，會把結果拉回去；提示詞寫「忽略參考圖拿哪隻手」也沒用。
  - 先把單人參考圖重產成右手拿（術士 `jobs/sorcerer-m-ref3.txt`：同一個人、只改拿杖的手），再產 10 格。
- Codex 戰士現有那張本來就符合（劍在右手、施法格左手張開、勝利左手舉劍），不重產。
- 結果（板子現在用的）：
  - 盜賊 `job-thief-f-sheet5-codex.png`：9 格清楚符合；倒下格雙手撐地，分不太出刀在哪隻手。
    - 前一版 sheet4 兩次：揮擊格像左手伸出、受擊格（第二次）刀在左手，所以加了上面的揮擊寫法。
  - 術士 `job-sorcerer-m-sheet5-codex.png`（用 ref3）：10 格都對，勝利格換左手。
    - 用舊參考圖 ref2 的 sheet4 兩次都把杖放在左手。

## 範本

提示詞由 `.design-work/work/battlemock/codex/make_prompts.py` 產生。
- 共通的：格子、臉、頭髮、畫風、去背。
- 每個職業只填一組造型與武器動作：`design`、`weapon`、`flowing` 與 10 格的武器動作。

```bash
cd .design-work/work/battlemock/codex
python3 make_prompts.py        # 寫出 jobs/<鍵>-ref.txt、-sheet.txt、-oneshot.txt
zsh gen.sh job-<鍵>-ref2-codex jobs/<鍵>-ref.txt ref-sticker-warrior.png ../jobs/portraits/job-7-male.webp
zsh gen.sh job-<鍵>-sheet2-codex jobs/<鍵>-sheet.txt ./job-<鍵>-ref2-codex.png
cd ../../.. && uv run -q --with pillow --with numpy --with scipy python work/battlemock/sticker/prep.py job <鍵> ../codex/job-<鍵>-sheet2-codex.png
```

立繪從 R2 下載到 `.design-work/work/battlemock/jobs/portraits/`。網址是清單的 `baseUrl`＋`file`（webp）；`original` 那個 png 已不在 R2。

### 每個職業要填的

| 欄位 | 術士（男）的例子 | 說明 |
|---|---|---|
| `design` | a young male sorcerer: short dark-teal hair, a navy-blue hooded short cape over a long navy-blue robe…, a tall twisted wooden staff topped with a pale-blue crystal | 照立繪寫服裝、配色、武器，不寫眼睛與畫法 |
| `weapon` | staff | 格子規則「武器尖端不出格」用 |
| `flowing` | robe hem and cape | 會飄的部分（披風、下襬、長髮） |
| `idle` | the staff held upright in the front hand with its base on the ground… | 第 1 格 |
| `cast` | the staff thrust forward with both hands so the crystal tip points straight at the enemy | 第 3 格：法杖職業是杖頭指向怪物；其他職業是空手掌心朝怪物 |
| `windup`、`strike` | raised high above the head／swinging the crystal head down and forward like a club | 第 4、5 格換成該職業的武器動作 |
| `power`、`hitweapon`、`dodge`、`down`、`victory` | 集氣、受擊、閃避、倒下、勝利各自拿武器的方式 | 第 6～10 格 |
| `hairExtra` | Short hair, a little fuller on top, ending above the ears. | 長髮職業要加「幾大綹、收在格內」 |
| `hand`、`free`、`grip`、`tipname` | the FRONT hand (the hand closer to the enemy, on the right side of his body in the picture)／…／The hand wraps fully around the wooden shaft…／crystal head | 武器固定的那隻手、另一隻手、握法；每格描述都要寫武器在哪隻手、尖端指向 |

### 第 1 步：單人參考圖（術士男的全文）

```
Image 1 is the ART STYLE reference only: our warrior drawn as a chibi sticker. Image 2 is the CHARACTER DESIGN reference: a watercolor portrait — use it only for the outfit, colors, hair color and length, and the weapon, NOT for its realistic proportions, its eyes or its painting style.

Draw ONE full-body chibi sticker of a young male sorcerer: short dark-teal hair, a navy-blue hooded short cape over a long navy-blue robe that reaches below the knees with simple embroidered hems, a brown leather belt with pouches and a small book at the hip, brown knee-high boots, and a tall twisted wooden staff topped with a pale-blue crystal, in exactly image 1's art style and proportions (about 2.5 heads tall, same head size and face shape as image 1). Standing three-quarter view facing RIGHT, a relaxed ready pose holding the staff, the whole figure centered with a wide margin.

The eyes are simple solid black oval dots exactly like image 1 — no eye whites, no irises, no colored eyes. The hair keeps the same soft, slightly messy cartoon shape in every cell (never spiky), with simple shapes and few details like the style reference. Short hair, a little fuller on top, ending above the ears. The hair silhouette, length and parting are the same in every cell; only a pose that says so lets the tips lift a little.

Style: exactly image 1's rendering — a simple chibi cartoon about 2.5 heads tall with few details (do NOT carry over the realistic details of a portrait), thick dark-brown outlines (bolder on the outer silhouette, thinner inside), flat colors with one soft shade tone, a faint paper grain, small blush, muted warm colors.

IMPORTANT: do NOT draw a white sticker border around the character and do NOT draw an oval shadow under the feet — the dark-brown outline is the outermost edge of the figure (the white border and the shadow are added later). No scenery.

Background: fully transparent (PNG with a real alpha channel), nothing behind the figure. Square image, 1:1.
```

### 第 2 步：10 格姿勢表

`jobs/<鍵>-sheet.txt`：

- 開頭換成「附的圖就是這個角色的貼紙圖，角色與畫風都照它」，後面接 `design` 全文。
- 其餘段落跟戰士的姿勢表一樣：
  - 格子規則；
  - 臉的規則（黑點眼，只有受擊 > <、倒下漩渦眼例外）；
  - 頭髮句；
  - 10 格；
  - 畫風、不畫白邊與影子、透明底、21:9。
- 10 格的順序固定：待機、行走、施法、舉起、揮擊、集氣、受擊、閃避、倒下、勝利。後製的 `heroOrder` 靠這個順序。

## 怪物（之後，比照史萊姆）

- 一步到位就好。
  - 附兩張圖：戰士貼紙圖當畫風、怪物原圖當造型。
  - 提示詞照 BattleMock.md 的 `codex-slime.txt`，只換造型描述。
  - 五格：待機、撲擊、施法、受擊、倒下，朝左。2×2 放不下第五格，改一排五格或 3×2 空一格；`prep.py` 用連通區塊切格，排法不影響。
  - 施法格是 2026-12-12 加的。使用者原話：「怪物可能也會有施法，所以也要多一個施法動作」。
    - 姿勢對著主角做出放技能的樣子，照造型決定（張口、身上發光、舉起觸手或爪子），特效不畫在圖上，由程式加。
    - 怪物圖也直接當寵物用，寵物放原怪物的技能時一樣用這格。
  - 史萊姆小樣是 4 格（沒有施法），正式產時補上。
- 怪物沒有服裝細節要鎖，重跑的差異小。不對就整張重產。
- 現況：內容清單（`content-manifest.json`）裡沒有怪物圖，`monsters.json` 有 461 隻；史萊姆的造型圖是戰鬥小樣另外產的。
  沒有原圖的怪物只能用文字描述造型，畫出來的一致性要另外看。
- 建議同一種族先產一張，顏色變體在後製換色（或程式 tint），不要 461 張都產。

## 全部職業要產幾張、多久

| | 張數 | 說明 |
|---|---|---|
| 現行 12 職業 × 男女 | 24 組 | 戰士（男）已有 |
| 每組 | 2 張（單人圖＋姿勢表） | 加上約三成重產 |
| 合計 | 約 47 張＋重產 ≈ 60 張 | 每張 70～90 秒；兩條並行約 40～50 分鐘純產圖，加上確認單人圖的時間 |

- **立繪只有 4 個職業有**（戰士、術士、盜賊、樂手，男女各一）。
- 其他 8 個職業（狂戰士、騎士、魔導師、風水師、刺客、武術家、舞者、獸師）還沒有立繪：
  - 要先產水彩立繪（Gemini，另一套範本）；
  - 或直接用文字寫 `design`，跳過立繪參考。這樣第 1 步的單人圖就更需要使用者確認。
