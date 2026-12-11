# 女性版立繪臉部調柔和（Gemini 局部修改，2026-12-11 試產）

使用者原話：「立繪還是讓 gemini 產好了，看如果額度恢復的話看能不能讓 gemini 調整女生的變比較柔和」。

- 範圍是現有四張女性版立繪：戰士、術士、盜賊、樂手。
- 先做女盜賊給使用者看方向，確認後再做其他三張。
- 全部是試產：沒覆蓋現有素材、沒匯入 R2、沒動 `content-manifest.json`。手寫，不由 `build-docs.py` 產生。

## 做法

- 工作檔在 `.design-work/work/portrait-gemini/soft/`。
- `gen-edit.sh 名稱 提示詞檔 參考圖`：從 `../gen.sh` 改寫，參考圖改成指定的那張現用立繪，不附戰士參考圖。
- 參考圖先把現用 webp 鋪上洋紅底（`ref/job-8-female-magenta.png`），讓 Gemini 照樣保留洋紅背景。
- 產出後用 `keyclean.py --all` 去背：大波浪頭髮跟斗篷之間有被包住的洋紅，不加 `--all` 會留下紫紅色塊。
- 局部修改：只改臉，其他照原圖；有漂移就捨棄重試。

## 提示詞（女盜賊，`thief-f-soft.txt`）

```
Edit the reference image: this is the same character, and the result must match it exactly — the same girl, the same outfit, dagger, pose, stance, body proportions, framing, size, linework, colours and soft ink-and-watercolor rendering. Change ONLY her face, and only a little, to make it softer and gentler in a Japanese illustration style: slightly rounder, fuller cheeks; a softer, less pointed chin; eyes slightly larger and rounder; the eyeliner without sharp pointed corners; a faint, light nose line; a soft, gentle expression with a light smile. Keep it subtle — not a chibi or big-eyed moe face, the same age, the same hairstyle and hair colour. Do not change anything else. Keep the plain solid flat magenta (#FF00FF) background exactly as in the reference, with no shadow and no ground.
```

## 結果（女盜賊）

- Gemini 額度已恢復，一次就成功（`gemini-4-hydrogen-low`）。
- 產出 `jobf-thief-soft-gemini.png`，去背後是 `-k.png`（757×1141）。
- 臉的變化：
  - 眼睛稍圓、稍大，眼尾不再拉出尖角。
  - 表情從淡淡的笑變成柔和的微笑，有淡淡的腮紅。
  - 下巴線條稍微柔和。
  - 年齡、髮型、髮色不變。
- 漂移：服裝、斗篷、短刀、站姿、比例、色調都跟現用一樣。
- 對照圖：`.design-work/work/compare/cmp-thief-f-gemini-soft.png`。
  - 並排放現用、調整後、調整後疊深底（檢查邊緣），以及兩張的臉部放大。

## 其他三張與女騎士（2026-12-11）

使用者確認女盜賊的柔和程度：「可以，順便要產一個女騎士看看」。

### 女戰士、女術士、女樂手

- 用同一份提示詞（`soft-face.txt`），只把「dagger」改成「同樣的武器或樂器、同樣的拿法」，其他不變。
- 各一次就成功，Gemini 沒有 429。
- 臉的變化跟女盜賊同方向：眼睛稍圓、稍大，眼尾不再拉出尖角，微笑、淡腮紅，下巴稍柔和。
- 漂移：服裝、武器與樂器、站姿、比例、色調都沒有變，沒有捨棄的張數。
- 去背用 `keyclean.py --all`。

### 女騎士（新）

- `soft/gen-job-f.sh`：從 `create-jobs/gen-job-f.sh` 複製，改了三處。
  - 模型換成 `gemini-4-hydrogen-low`（`gemini-3.8-flash-low` 已停用）。
  - 臉的描述換成這次定下的柔和方向。
  - 站姿改成「身體四分之三朝右、自然放鬆、重心放一腳，臉與視線看觀眾」。
- 服裝另外設計，不是把男騎士換頭（`knight-f-outfit.txt`）：

```
a fitted steel breastplate shaped for a woman with small rounded pauldrons, chainmail sleeves under steel vambraces, a deep navy-blue surcoat with a simple white shield emblem falling to just below the knees and split at the front for riding, a brown leather sword belt, steel greaves over tall brown boots, a short navy half-cape fastened at one shoulder with a brass clasp, no helmet; a heater shield painted navy with a white diagonal stripe on her left forearm, and a straight longsword held point-down at her right side, her right hand wrapped around the grip just below the pommel; a calm, upright, dignified stance
```

- 結果：一次就成功，去背後 667×1175。
  - 長劍在右手（畫面左），拳頭握在護手上方的握柄，握柄與柄頭都在手裡，沒有懸空。
  - 盾掛在左前臂。
  - 臉是柔和方向，看著觀眾。
  - 畫風、髮色、比例跟其他女性版一致。
- 握法只用一句話寫（「右手握住柄頭下方的握柄」），沒有疊規則，姿勢不僵。

### 對照圖

- `compare/cmp-gemini-soft-four.png`：四張女性版，現用與調整後並排，加臉部放大。
- `compare/cmp-gemini-knight-f.png`：女騎士和其他四張女性版同高並排，加手部放大。

## 女盜賊、女樂手改裙裝（2026-12-11）

使用者原話：「想讓盜賊和樂手改成裙裝看看」。

- 做法：在柔和版上用 Gemini 局部修改，只改下半身的服裝，臉、上半身、披風、武器與樂器、站姿都照原圖。
- 提示詞註明中世紀奇幻服裝，不要短裙、褶裙、褲襪或現代剪裁；之前「短褶裙＋褲襪」被退過。
- 女盜賊（`thief-f-skirt.txt`）：
  - 長褲和分片的短袍下擺，換成及小腿的藍灰羊毛長裙，側邊開衩方便活動，配原本的棕長靴。
  - 一次成功。開衩處會露出一點腿。
- 女樂手（`bard-f-skirt.txt`）：
  - 酒紅外裙照舊前開，前開處原本露出的騎馬褲換成及踝的芥末金內裙。
  - 第一次失敗，錯誤訊息：`HTTP 503: No capacity available for model gemini-nano-banana-3 on the server`。這是伺服器忙線，不是額度用完；重跑一次就成功。
- 漂移：兩張的臉、上半身、披風、短刀、魯特琴、站姿都沒變。
- 對照圖：`compare/cmp-gemini-skirt.png`；成品 `portrait-gemini/soft/jobf-{thief,bard}-skirt-gemini-k.png`。

## 女盜賊改短裙（2026-12-11）

使用者原話：「賊的可以用短裙嗎，比較俐落，其他我覺得可以」。

- 短裙是使用者自己指定的。之前被退的是「現代感」，所以提示詞仍寫明中世紀奇幻，不要褶裙、制服感、褲襪、蕾絲襪。
- 長度拿不準，出兩版讓使用者挑，都在柔和版上局部修改、只改下半身：
  - 膝上（`thief-f-short-knee.txt`）：藍灰羊毛裙到膝上，前側疊一片棕皮革外裙。
  - 大腿中段（`thief-f-short-thigh.txt`）：藍灰短裙到大腿中段，外面疊幾片棕皮革短甲片。
  - 兩版都配深色過膝襪和原本的長靴。
- 兩版各一次成功。臉、上半身、斗篷、短刀、站姿都沒變。
- 大腿中段那版，裙擺和過膝襪之間露出一截腿，比膝上版更偏日系動漫的感覺。
- 對照圖：`compare/cmp-gemini-thief-skirts.png`（柔和褲裝｜長裙｜短裙膝上｜短裙大腿中段）。
- 女騎士握劍手部的原尺寸裁切：`compare/knight-f-hand-native.png`。

## 定案與匯入（2026-12-11）

使用者選女盜賊的大腿中段短裙版（原話：「大腿中斷的」），這批女性立繪定案，用 `tools/assets` 的 `import portraits` 換進現用。
沒有加 `--head-y`：現用的立繪也沒有用，預覽圖上頭頂都在 y 80、腳底在 y 1180。

| 鍵 | 來源（`.design-work/work/portrait-gemini/soft/`） | R2 檔 |
|---|---|---|
| `portraits/job-6-female` 女戰士 | 柔和版 `jobf-warrior-soft-gemini-k.png` | `job-6-female.139837e3697e.webp` |
| `portraits/job-7-female` 女術士 | 柔和版 `jobf-sorcerer-soft-gemini-k.png` | `job-7-female.0fbe069eb95a.webp` |
| `portraits/job-8-female` 女盜賊 | 柔和＋大腿中段短裙 `jobf-thief-short-thigh-gemini-k.png` | `job-8-female.e2286e30bf43.webp` |
| `portraits/job-9-female` 女樂手 | 柔和＋裙裝 `jobf-bard-skirt-gemini-k.png` | `job-9-female.e060245429ed.webp` |
| `portraits/job-11-female` 女騎士（新） | `jobf-knight-gemini-k.png` | `job-11-female.83c3675b8f5a.webp` |

- 女騎士的鍵照 `frontend/src/game/portrait.ts` 的規則（`<職業 id>-female`），`pnpm cli missing portraits` 本來就列它是缺圖。
  - 轉職成騎士的女性角色，在角色頁、職業列表、轉職成功彈窗會顯示這張。
  - 男騎士 `job-11-male` 還沒有圖，顯示佔位圖。
- 被取代的舊圖（第一版 Gemini 女性立繪）仍在 R2 上，舊檔名是 `job-6-female.e5679f6c8667.webp`、`job-7-female.0a5aa5f50295.webp`、`job-8-female.a5e34832370a.webp`、`job-9-female.01e02577e6f3.webp`；本機副本在 `.design-work/work/portrait-existing/`、`battlemock/jobs/portraits/`。
- 前端有兩張量圖得到的表，換立繪要重量。下面是新圖量到的值，`frontend` 由開發 session 改：
  - `render/portraitFigure.ts` 的 `figureBounds`（不透明 alpha > 8 的最左與最右欄）：

    | 鍵 | 舊值 | 新值 |
    |---|---|---|
    | job-6-female | [165, 609] | [164, 607] |
    | job-7-female | [71, 663] | [73, 662] |
    | job-8-female | [27, 756] | [25, 754] |
    | job-9-female | [183, 646] | [184, 631] |
    | job-11-female | 沒有 | [61, 685] |

  - `game/characterScreen.ts` 的 `feetOffsets`（女性那一欄）：

    | 職業 | 舊值 | 新值 |
    |---|---|---|
    | job-6 | 0.01 | 0.010 |
    | job-7 | 0.046 | 0.046 |
    | job-8 | 0.008 | 0.008 |
    | job-9 | -0.012 | -0.008 |
    | job-11 | 沒有 | 男性沒圖，女性 -0.002 |
