---
name: ebo-character-art
description: Use when drawing, redrawing, reviewing or replacing EBO character art — job or NPC portraits, job battle sprites (11 poses, pose sheets, drinking pose), monster portraits and 5-pose monster sprites — or when a pose, face, weapon, head size, line thickness or body shape looks wrong, Codex or Gemini quota runs out, or the user approves a set with 「可以，換上」
---

# EBO 角色產圖

**原則：圖由使用者認可，姿勢由使用者決定。** 你負責產、量、把看到的問題講清楚；要不要修、姿勢怎麼改，等使用者回答。

提示詞全文與每組的紀錄在 `docs/art/prompts/demo/`，這裡只寫做法。`S=.claude/skills/ebo-character-art/scripts`，每支腳本開頭有輸入、輸出與指令。下面的 `$PY` 是 `uv run -q --with pillow --with numpy --with scipy python`（zsh 要寫成陣列或整串打出來）。

## 工具

| 圖 | 工具 | 提示詞 |
|---|---|---|
| 職業、NPC 立繪 | Gemini，一律附戰士參考圖 `.design-work/work/create-jobs/ref-warrior.png`（女 `.design-work/work/tier2-portraits/ref-warrior-f.png`） | `JobTierTwo.md`、`README.md` |
| 職業戰鬥圖 | Codex；沒有動作可沿用時先由 Gemini 產動作圖 | `BattleGeminiToCodex.md`（步驟以這份 skill 為準；提示詞抄最後幾節、2026-12-23 以後的職業） |
| 怪物立繪、戰鬥圖 | Codex | `MonsterCentral.md`、`MonsterRest.md` |

- Codex 用 `zsh $S/codex_image.sh`，思考程度 `low`（使用者比過，high 沒差）。
- 重要的 Gemini 圖由使用者在網頁版產：你交提示詞包（提示詞＋參考圖），放 `.design-work/out/`。
- 只用使用者已登入的訂閱，不碰金鑰、設定檔、權限模式。**額度不夠就停下回報做到哪、錯誤訊息原文**，不換工具、不加購。

## 職業立繪

1. 提示詞照 FABRIC／ARMOR／FEET／BELT／WEAPON 逐項寫，正方形、透明背景。畫風、臉、身形由參考圖決定，造型由文字決定。
2. 階級看得出高低：二階實用鋼與布，三階加金銀邊，四階整套華麗紋飾，五階加光環或特殊材質。同一條路線沿用主色與武器。
3. 男生俐落，女生臉柔和。女生是另外設計的角色：服裝、身形、姿勢重新設計，只共用畫風、髮色、瞳色。世界觀中世紀奇幻，不要現代剪裁。
4. 給 agy 產時不加 `--dangerously-skip-permissions`。NPC 用 `.design-work/work/portrait-gemini/gen.sh <名稱> <提示詞檔>`；職業照 `docs/art/prompts/demo/JobTierTwoManual.md` 的格式寫整段提示詞，交使用者在網頁版產（舊的 `gen-m.sh`、`gen-job-f.sh` 是洋紅底直式，不符現行規格）。立繪不要用 grok 或 Codex，兩個都試過，跟現有的不一致。
5. 小地方用「只改這個部位，其餘照原圖」。比例不對就重產，不用程式拉寬或壓扁身體。

## 職業戰鬥圖（11 格）

姿勢格號（`cell0.png`～`cell10.png`）：0 待機、1 行走、2 施法、3 舉起、4 揮擊、5 集氣、6 受擊、7 閃避、8 倒下、9 勝利、10 喝藥。遊戲用的長條順序不同（施法在最後、喝藥另存），由 `job_cells.py` 重排；跟使用者講格名，不講編號。男生先做，女生參考男生定案的動作。

1. **先產一格待機**給使用者看：圖 1＝另一個定案職業的待機格（同性別、拿法最接近的；給畫風、頭身、姿勢），圖 2＝這個角色的立繪。這一格的頭身比會帶進整套，不對就先修這格。
2. **備好 11 格動作模板**（一個資料夾，`cell0.png`～`cell10.png`）：
   - 能從定案職業湊到（同類武器、同職業另一性別，或從幾個職業各挑幾格）→ 複製他們的切格，在 `.design-work/work/battlemock/codex/gemini/<鍵>-codexfromgem/`。
   - 湊不到（空手、鞭子、長槍）→ 出 Gemini 提示詞包（圖 1＝另一個武器不同的定案職業待機格，只給畫風；圖 2＝立繪）。拿最近的 `.design-work/out/prompt-pack-11-tamer-m/pose/prompt-B-老鷹每格都在.txt` 當底，逐段換成這個角色與武器；`make_tamer_pack.py` 是這樣做的例子。使用者在 Gemini 產 4×3 動作圖，再切成 11 格：`$PY post11.py <圖> <模板資料夾> trial-<鍵>-pose`（腳本都在 `.design-work/work/battlemock/codex/gemini/`）。先告訴使用者這步要他動手。
3. **產三張 2×2**：`pose_template.py` 把模板排成 A／B／C 三張，各當圖 1，認可的待機當圖 2，三張可並行。
4. **切格**：`job_cells.py`，產出切格、長條、`review.png`。
5. **自檢**（下表），整排給使用者看。

```bash
zsh $S/codex_image.sh 工作/s1-A.png 工作/A.txt 工作/pose-A.png 工作/idle.png
$PY $S/pose_template.py 模板資料夾 工作/pose
$PY $S/job_cells.py 工作/s1 模板資料夾 工作/out
$PY $S/job_cells.py 工作/s1 模板資料夾 工作/out2 4=工作/s2-B.png   # 只有揮擊改取重產的那張
```

### 給看之前的自檢

| 項目 | 怎麼查 |
|---|---|
| 頭的大小 | `check_cells.py`，男女都拿女劍士當基準（第一個參數）。跟基準、跟同組其他格都差 6% 以內 |
| 身材 | 跟劍士並排看，不胖矮、不細長 |
| 武器 | 長度跟**立繪**比；11 格長短、粗細、黑邊一致；待機拿右手（畫面左側那隻）；揮擊跟舉起同一隻手 |
| 臉 | 眼睛是實心黑橢圓點；倒下兩眼都是螺旋；表情符合角色（刺客一律冷酷） |
| 姿勢 | 沒有大蹲馬步、張開的大手掌、碰不到的握法；倒下的武器掉在身旁地上 |
| 邊緣 | 放大看武器沒有鋸齒、顆粒，沒有被格線切到 |

武器各格不一致時的統一做法看 `BattleGeminiToCodex.md` 的 2026-12-24 兩節；腳本 `.design-work/work/battlemock/codex/gemini/codexfromgem/sworduni.py` 寫死刺客的座標，別的武器要照同樣做法另寫。

## 怪物（立繪＋5 格）

格子順序：待機、撲擊、施法、受擊、倒下。工作檔在 `.design-work/work/monsters-rest/`：`specs.py` 寫造型與動作（新的一區要把組名加進 `make.py` 的清單）→ `make.py` 出提示詞 → `codex_image.sh` 產圖，立繪與戰鬥圖分兩次，存成 `raw/m<編號>-portrait.png`、`raw/m<編號>-sheet.png`（檔名不對 `post.py` 會略過；附哪幾張參考圖照抄 `run.sh`，但不要執行它，它會一口氣產完）→ `post.py` 後製，輸出 `out/<編號>-plain.png`、`-rim.png`、`-portrait.png`、`.json` → `eyes.py` 畫暈眼螺旋，每次重跑 `post.py` 後都要再跑。

1. **選題先講風險**：身體一整塊、靠翅膀或表情做動作的最穩。六隻腳以上、或只能靠身體變形的（蜘蛛、蛇、蜈蚣），五格很難一致，先提替代的怪。四腳的可以做，倒下和頭要特別看。
2. **先出立繪**，認可才產五格。立繪附職業立繪（畫法）、草原史萊姆（簡化程度）、定案的怪（線條）；造型圓潤簡化，霧面不要光滑高光。
3. 動作設計：
   - 撲擊：看得出用哪個部位打，身體不捲曲。
   - 施法：人型伸手；動物與非人型用自己的特徵（耳朵、翅膀、吼叫、吹氣）。
   - 倒下：多腳、四腳的腿軟趴地、方向同待機，不翻身；石頭、水晶用碎掉呈現。
   - 會飛的定離地高度 `hover`，倒下落地。
4. 自檢：
   - 五官每格都在、位置同待機；鼻子在兩眼中間，嘴接在鼻子正下方，牙長在嘴上；倒下兩眼一樣大、嘴跟兩眼連線平行。
   - 暈眼是一條往外繞的螺旋，不是同心圓。
   - 花紋、毛色、配件數量同立繪；大螯、武器五格同一側；手沒有拉長；尾巴、翅膀從對的位置長出來。
   - 外框線跟同一隻其他格差 10% 以內：`check_cells.py` 量。太細用 `line_width.py` 補；太粗請 Codex 重畫。

臉一直畫歪時，把待機格的頭貼上去當底稿，請 Codex 只改眼睛。

## 看到問題時

先原樣給使用者看，附上你觀察到的，不要產完就補。

- 肢體看不到：可能被身體遮住。寫「看得到 1 隻腳」，不寫「少 1 隻腳」，由使用者決定。
- 覺得某格姿勢可以更好、或跟通則不合：列「哪一格、現在是什麼、想改成什麼」去問。定案的姿勢，使用者同意後才改。
- 要換一格的姿勢：重產那一格所在的整張 2×2，再用 `job_cells.py … <格號>=<新的 2×2>` 只取那格。只重畫腿或手，比例和筆觸會對不上。
- 只換嘴、眼：可以用程式貼待機格的。
- 使用者點名改一處、說「其他不要動」：先弄清楚是哪一格、要不要連立繪一起改；只改那一處，改完用 `compare_cells.py <舊輸出> <新輸出>` 確認其他格相同，結果寫進回報。

## 使用者說「可以，換上」

1. 職業：`swap_library.py` 換工作資料夾的現用檔。怪物：`out/` 裡的就是現用檔，不用換。男戰士的檔名不同，腳本會停下，要手動換。
2. 更新素材庫畫布：新圖標現用，舊圖移到 `AssetsJSpare`，寫不用的原因與日期（見 `ebo-canvas`、`ebo-design-rules`）。
3. 提示詞、使用者原話、重跑指令寫進 `docs/art/prompts/demo/` 對應的檔，commit。
4. 通知開發 session 匯入，附檔案路徑、格寬、格高、anchor。匯入 R2 與改前端是開發的事，你不做。
