import type { Plugin } from "vite"

type ManifestEntry = { file: string }

type Manifest = { baseUrl: string; assets: Record<string, ManifestEntry> }

// 內容圖清單只留執行時要用的 baseUrl 與每筆的 file（original、headY 是 tools/assets 用的）
export const slimContentManifest = (manifest: Manifest): Manifest => ({
  baseUrl: manifest.baseUrl,
  assets: Object.fromEntries(
    Object.entries(manifest.assets).map(([name, entry]) => [name, { file: entry.file }]),
  ),
})

// 只在 build 套用：開發與測試照讀原檔（contentAssets.test.ts 要檢查正式清單的 original）
export const slimContentManifestPlugin = (): Plugin => ({
  name: "slim-content-manifest",
  apply: "build",
  enforce: "pre",
  transform(code, id) {
    if (!id.endsWith("/src/assets/content-manifest.json")) return null
    return { code: JSON.stringify(slimContentManifest(JSON.parse(code) as Manifest)), map: null }
  },
})
