# 無盡戰記 Endless Battle Online

現代奇幻風的單人放置 RPG，從 WOG 4.5 出發的單機翻新版。後端 .NET 10 Web API＋MySQL 8.4，前端 React，另有給開發者用的內容後台。

## 無盡戰記是什麼

以 WOG 4.5 的單人遊戲系統為底（職業樹與轉職、6 格裝備、技能、21 個地區、商店、旅館、寵物、傭兵、任務），去掉公會、拍賣、PK、組隊、聊天、交易所等多人部分，把當年要靠外掛的掛機做成正式的放置玩法。畫面是日系手繪的城鎮與 NPC，手機直式優先。

起點是原版的內容與數字，但規則已經重新整理：能力從七項收成四項、戰鬥公式與職業特色重做、技能逐職業重新設計。目標是老玩家認得出地名、職業與怪物，玩起來每個職業的打法更分明。

## 系統一覽

| 系統 | 內容 |
|---|---|
| 角色 | 四項能力（力量、智力、敏捷、精神）；HP、SP 由職業決定；八項戰鬥值（命中、迴避、物理／魔法暴擊與暴擊抵抗、魔法抵抗、異常狀態抵抗）由職業權重換算。在公會櫃檯填冒險者登記證建角：性別、出生地、一階職業並配點 |
| 職業 | 一階 4 個、二階 8 個；各職業有能力、戰鬥值與護甲補正。熟練度 Lv 0～5，每升一級留下永久加成，練滿給奧義；轉職看其他職業的熟練度 |
| 技能 | 花錢與技能點學習、升級；每招由條件、消耗、效果組成，含被動、出手、持續效果；每個職業 3 招技能＋1 招奧義（二階逐職業實作中） |
| 戰鬥 | 回合制：先攻、命中、暴擊、護甲、魔法抵抗與異常狀態；怪物技能、武器附帶技能、寵物參戰。冒險在伺服器上一直跑，看著時逐場播放，回來時補算離開的時間並給摘要 |
| 轉生 | 100 級以上可轉生回 1 級，保留這一輪升級所得的一部分 |
| 世界 | 21 個地區與子地區；怪物只定義 1 級，依遭遇地點與等級成長；禁區要鑰匙 |
| 城鎮 | 商店、鐵舖（精鍊、鑲嵌、合成）、旅館、任務板、同伴（寵物與傭兵）、勳章所 |
| 道具 | 背包、倉庫、補給品；魔石寶箱、精鍊寶盒、地區寵物蛋、經驗膠囊、密藥 |
| 任務 | 一般與每日任務、擊殺計數與交付 |
| 內容後台 | 瀏覽、編輯遊戲內容草稿，看平衡報告後發布回內容檔 |

`docs/superpowers/screenshots/` 是計畫 1～10 時期的截圖，畫面之後已全面改版，只當開發紀錄。

## 文件地圖

| 文件 | 內容 |
|---|---|
| [`docs/spectra/specs/`](docs/spectra/specs/) | 主規格：每個功能目前的規則與例子（以這裡為準） |
| [`docs/spectra/changes/`](docs/spectra/changes/) | 進行中的變更提案（proposal、design、規格差異、tasks）；完成的在 `archive/` |
| [`docs/research/README.md`](docs/research/README.md) | 研究文件索引：WOG 原始碼研究與內容總表 |
| [`docs/art/README.md`](docs/art/README.md) | 美術規格、內容圖匯入流程；提示詞存檔在 `docs/art/prompts/` |
| [`AGENTS.md`](AGENTS.md)（`CLAUDE.md` 引用它） | 專案結構、硬規則、指令、資料庫變更流程、發版 |
| [`docs/superpowers/`](docs/superpowers/) | 導入 Spectra 前的設計文件、裁定彙整、計畫 1～11 與延後項目（只當參考） |

## 執行手冊

### 需求

- 只想玩：Docker 與 Docker Compose v2（`docker compose version` 有輸出即可）。
- 要開發：另需 .NET SDK 10.0.100 以上、Node 24、pnpm 11。

### 一鍵啟動

```bash
cp .env.example .env
# 編輯 .env：把 EBO_JWT_SIGNING_KEY 換成自己的隨機字串（至少 32 個字元）；
# 要對外開放的話，EBO_DB_PASSWORD 與 EBO_DB_ROOT_PASSWORD 也要先換掉
docker compose --profile app up -d --build
```

沒有 `.env`（或其中沒有 `EBO_JWT_SIGNING_KEY`）時，`docker compose` 會直接報錯拒絕執行，不會用公開的預設金鑰簽 token。MySQL 的埠只綁在本機（`127.0.0.1`），對外只有網頁的埠。

啟動後開 <http://localhost:8080>。第一次會建置映像並建立資料庫，需要幾分鐘。

服務一覽：

| 服務     | 用途                                               | 對外的埠                    |
| -------- | -------------------------------------------------- | --------------------------- |
| `mysql`  | MySQL 8.4，存玩家資料（volume `mysql-data`）       | `EBO_MYSQL_PORT`（預設 3306，只綁 127.0.0.1） |
| `flyway` | 套用 `backend/db` 的 migration 後結束              | —                           |
| `api`    | ASP.NET Core API，flyway 成功結束後才啟動          | —（只在內部網路）           |
| `web`    | nginx：前端靜態檔，`/api/` 轉給 `api`              | `EBO_WEB_PORT`（預設 8080） |

確認狀態：

```bash
docker compose --profile app ps          # api、web 應為 healthy
curl http://localhost:8080/api/health    # {"status":"ok"}；資料庫連不上時回 503
```

`api` 的 healthcheck 打 `/api/health`（API 與資料庫都可用才 healthy），`web` 等 `api` healthy 才啟動，所以 `web` 起來時 `/api/` 已經可以用。

### 設定（`.env`）

| 變數                   | 說明                                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| `EBO_JWT_SIGNING_KEY`  | 登入 token 的簽章金鑰，至少 32 個字元，**必填**（沒有時 compose 拒絕執行）。`.env.example` 的值只供開發，**對外開放前必須更換**。更換後既有登入全部失效。 |
| `EBO_DB_USER`          | 遊戲用的資料庫帳號                                                   |
| `EBO_DB_PASSWORD`      | 遊戲用的資料庫密碼（不要含分號）。範本值只供開發，**對外開放前必須更換** |
| `EBO_DB_ROOT_PASSWORD` | MySQL root 密碼。範本值只供開發，**對外開放前必須更換**              |
| `EBO_MYSQL_PORT`       | MySQL 在本機（127.0.0.1）的埠                                        |
| `EBO_WEB_PORT`         | 網頁對外的埠                                                         |

資料庫帳密只在第一次建立 `mysql-data` volume 時生效；之後要改，得先清資料（見下方）或自己進 MySQL 改。

值裡有 `$` 時，compose 會把它當成變數插值：寫成 `$$`（例如 `EBO_DB_PASSWORD=pa$$word` 代表 `pa$word`），或整個值用單引號包起來（`EBO_DB_PASSWORD='pa$word'`）。

### 更新

```bash
git pull
docker compose --profile app up -d --build
```

新的 migration 由 `flyway` 自動套用，`api` 會等它成功後才重啟。

### 看 log

```bash
docker compose --profile app logs -f api web
docker compose logs flyway               # migration 失敗時看這裡
```

### 停止與清資料

```bash
docker compose --profile app down        # 停止並移除容器，存檔保留
docker compose --profile app down -v     # 連 volume 一起刪：所有存檔都會消失
```

### 備份與還原

帳密直接用 `mysql` 容器裡的 `MYSQL_USER`／`MYSQL_PASSWORD`（由 `.env` 的 `EBO_DB_USER`／`EBO_DB_PASSWORD` 帶入），改過 `.env` 也不用改指令：

```bash
# 備份
docker compose exec -T mysql sh -c 'mysqldump -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" --no-tablespaces endless_battle' > backup.sql

# 還原到執行中的 mysql
docker compose exec -T mysql sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" endless_battle' < backup.sql
```

### 疑難排解

- **3306 或 8080 已被占用**：在 `.env` 改 `EBO_MYSQL_PORT`／`EBO_WEB_PORT` 後重新 `up -d`。
- **`required variable EBO_JWT_SIGNING_KEY is missing a value`**：還沒建立 `.env`，或其中沒有 `EBO_JWT_SIGNING_KEY`；先 `cp .env.example .env` 再修改。
- **`api` 起不來或一直重啟**：`docker compose logs api`。常見原因是 `EBO_JWT_SIGNING_KEY` 不到 32 個字元，或 `flyway` 失敗（`docker compose logs flyway`）。
- **網頁打得開但操作失敗**：`curl http://localhost:8080/api/health`；回 503 表示 API 連不上資料庫，回 502 表示 API 沒在執行（`docker compose --profile app ps` 看 `api` 是否 healthy）。
- **改了 `.env` 的資料庫帳密後連不上**：帳密只在 volume 第一次建立時寫入，見「設定」。

## 開發

日常開發不需要 `--profile app`，但同樣要先有 `.env`（`cp .env.example .env`，開發可沿用範本值）：

```bash
docker compose up -d                                   # 只起 mysql 與 flyway
cd backend && dotnet run --project EndlessBattle.Api   # API：http://localhost:5062
cd frontend && pnpm install && pnpm dev                # 前端，/api proxy 到 5062
cd admin && pnpm install && pnpm dev                   # 內容後台：http://localhost:5174（API 要以 Development 執行）
./scripts/check.sh                                     # 提交前檢查（需要 jq）
./scripts/smoke-compose.sh                             # 改 Dockerfile、nginx 或 compose 後手動跑
```

| 目錄 | 內容 |
|---|---|
| `backend/` | Domain（遊戲規則）、Application、Infrastructure、Api、Tests；`content/` 是遊戲內容 JSON，`db/` 是 Flyway migration |
| `frontend/` | 遊戲前端（Vite＋React） |
| `admin/` | 內容後台（Vite＋React＋Refine＋Ant Design），只在 `Admin:Enabled` 打開時可用 |
| `tools/assets/` | 內容圖轉檔、上傳 Cloudflare R2、維護清單 |
| `tools/content-sheet/` | 遊戲內容與試算表（.xlsx）互轉，方便查閱與批次修改 |
| `balance/` | 數值平衡的 Lean 4 專案（公式、數值規則與證明） |

新功能、規則調整走 Spectra：提案寫在 `docs/spectra/changes/`，完成後封存並併進主規格。其餘指令、結構與規則見 [`CLAUDE.md`](CLAUDE.md)。
