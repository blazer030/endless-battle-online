---
name: ebo-deploy
description: Use when deploying EBO to the Synology NAS, running the whole game in Docker (api + web behind nginx), smoke-testing the compose stack, or changing Dockerfile, nginx.conf or docker-compose — covers deploy-nas.sh, .env.nas.local, NAS_HOST, the Cloudflare Tunnel at ebo-test.blazer030.dev, Container Manager rebuilds and smoke-compose.sh
---

# 完整 stack 與 NAS 部署

部署由使用者決定與執行；沒有使用者明確要求不要部署。`deploy-nas.sh` 中途會問 NAS 的 sudo 密碼，要在使用者自己的終端機執行。

## 本機跑整個遊戲

- `docker compose --profile app up -d --build` — 在 MySQL 與 Flyway 之外再加上 `api` 與 `web`（nginx，`http://localhost:8080`）；設定見 `.env.example`。
- `./scripts/smoke-compose.sh` — 用獨立專案名與埠起完整 stack，經 nginx 打 `/api/health`、`/`、`/api/public/settings`，結束一律拆掉。不在 `check.sh` 裡，**改 Dockerfile、nginx 或 compose 時手動跑**。

映像檔：`backend/Dockerfile`、`frontend/Dockerfile`、`frontend/nginx.conf`。

## 部署到 NAS

`./scripts/deploy-nas.sh` 把目前的 commit 部署到 NAS（`blazer@192.168.2.216:/volume1/docker/ebo`，`http://192.168.2.216:8080`）。

- 第一次會在 NAS 上產生 `.env`；存檔不受重新部署影響。
- 只上傳、改用 Container Manager 重新建置專案 `ebo`（路徑 `/docker/ebo/app`）時，執行時加 `< /dev/null`：上傳完會停下並以 exit 1 結束。
- 改了 compose 要在 Container Manager 按「建置」，重新啟動不會套用。

## .env.nas.local

本機設定檔（範本 `.env.nas.local.example`，git 忽略），只確認存在、不印內容。

| 變數 | 作用 |
| --- | --- |
| `NAS_HOST` | 留空用上面的預設。可列好幾個位置、空白隔開（例如區網再 Tailscale），腳本用第一個能以 SSH 金鑰登入的 |
| `NAS_DIR` | 留空用上面的預設 |
| `NAS_TUNNEL_TOKEN` | 有的話，腳本把它寫進 NAS `.env` 的 `TUNNEL_TOKEN`，並一起啟動 Cloudflare Tunnel |

Cloudflare Tunnel：`https://ebo-test.blazer030.dev`，在 Dashboard 管理，路由 `http://web:80`；nginx 對所有回應加 `X-Robots-Tag: noindex`。
