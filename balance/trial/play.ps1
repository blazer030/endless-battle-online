# 用副本的內容試玩：play.ps1 api 啟動資料庫與 API，play.ps1 web 啟動前端（http://localhost:5176）。
# 資料庫是獨立的 compose 專案 ebo-trial（埠 3307），不碰平常的存檔；API 跟平常一樣用 5062，兩邊不能同時開。
param([Parameter(Mandatory)][ValidateSet('api', 'web')][string]$Part)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path "$PSScriptRoot/../..").Path
Set-Location $root

if ($Part -eq 'web') {
    pnpm --dir frontend dev --port 5176 --strictPort
    exit $LASTEXITCODE
}

$env:EBO_MYSQL_PORT = '3307'
docker compose -p ebo-trial up -d mysql flyway
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
docker wait ebo-trial-flyway-1 | Out-Null
$migrated = docker inspect ebo-trial-flyway-1 --format '{{.State.ExitCode}}'
if ($migrated -ne '0') { throw 'migration 失敗，看 docker logs ebo-trial-flyway-1' }

$settings = Get-Content backend/EndlessBattle.Api/appsettings.Development.json -Raw | ConvertFrom-Json
$env:ConnectionStrings__EndlessBattle = $settings.ConnectionStrings.EndlessBattle -replace 'Port=\d+', 'Port=3307'
$env:Content__Directory = "$root/balance/trial/content"
# 後台的「發布」會寫入內容目錄，試玩時關掉
$env:Admin__Enabled = 'false'
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:ASPNETCORE_URLS = 'http://localhost:5062'
dotnet run --project backend/EndlessBattle.Api --no-launch-profile
