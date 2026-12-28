import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, extname, join, resolve } from "node:path"
import { loadCredentials, type Credentials } from "./credentials.ts"
import { convertDesignAsset, DesignQuality } from "./design.ts"
import { formatJson } from "./json.ts"
import { checkMarchBackground } from "./marchBackground.ts"
import { expectedKeys, missingReport } from "./missing.ts"
import { renderMarchPreview, renderPreview, renderSpritePreview } from "./preview.ts"
import {
  AssetError,
  MarchBackgroundCategory,
  SpriteCategories,
  Specs,
  encodeWebp,
  isSpriteCategory,
  parseCategory,
  processImage,
  validateKey,
  type ImageCategory,
  type SpriteCategory,
} from "./process.ts"
import { deleteObjects, listUnreferenced } from "./prune.ts"
import { publishAsset } from "./publish.ts"
import { remeasureAssets } from "./remeasure.ts"
import {
  GenericSpriteMaxBytes,
  SpriteQuality,
  encodeSpriteSheet,
  layOutSpriteSheet,
  parseFrameData,
  type SpriteData,
  type SpriteSource,
} from "./spriteSheet.ts"
import type { Storage } from "./storage.ts"

export type Output = { log: (line: string) => void; error: (line: string) => void }

export type CliEnvironment = {
  repositoryRoot: string
  // 使用者下指令時所在的資料夾（pnpm 會把 cwd 換成套件資料夾），來源路徑以它為準
  workingDirectory: string
  createStorage: (credentials: Credentials) => Storage
  // 沒給就用現在的時間
  now?: () => Date
}

const DesignUsage =
  "design <分類> <名稱> <來源圖> [[--max-width <n>] [--quality <n>] | --frames <json> [--drink <圖>]]"

const RemeasureUsage = "remeasure <類別> [<鍵>] [--dry-run]"

const PruneUsage = "prune [<類別>] [--delete]"

const Usage = [
  "用法：pnpm cli <指令>",
  "  import <類別> <鍵> <來源圖> [--head-y <n>] [--frames <json> [--drink <圖>]] [--dry-run]",
  `  ${RemeasureUsage}`,
  "  missing [<類別>]",
  `  ${DesignUsage}`,
  `  ${PruneUsage}`,
]

export const manifestPathOf = (root: string) =>
  join(root, "frontend/src/assets/content-manifest.json")

const contentDirectoryOf = (root: string) => join(root, "backend/content")

type Parsed = { positional: string[]; flags: Set<string>; options: Map<string, string> }

const parseArgs = (args: readonly string[], valued: readonly string[]): Parsed => {
  const parsed: Parsed = { positional: [], flags: new Set(), options: new Map() }
  for (let index = 0; index < args.length; index++) {
    const arg = args[index] ?? ""
    if (valued.includes(arg)) {
      const value = args[index + 1]
      if (value === undefined) throw new AssetError(`${arg} 後面要接數值`)
      parsed.options.set(arg, value)
      index++
    } else if (arg.startsWith("--")) parsed.flags.add(arg)
    else parsed.positional.push(arg)
  }
  return parsed
}

const requireOnlyDryRun = (flags: ReadonlySet<string>) => {
  const unknownFlag = [...flags].find((flag) => flag !== "--dry-run")
  if (unknownFlag !== undefined) throw new AssetError(`不認得的選項：${unknownFlag}`)
}

export const parseNonNegativeInteger = (
  option: string,
  text: string | undefined,
): number | undefined => {
  if (text === undefined) return undefined
  if (!/^\d+$/.test(text)) throw new AssetError(`${option} 要是 0 以上的整數：${text}`)
  return Number(text)
}

export const readSource = async (environment: CliEnvironment, path: string) => {
  const full = resolve(environment.workingDirectory, path)
  try {
    return { bytes: await readFile(full), extension: extname(full).slice(1) }
  } catch {
    throw new AssetError(`讀不到檔案：${path}`)
  }
}

const ImportUsage =
  "用法：import <類別> <鍵> <來源圖> [--head-y <n>] [--frames <json> [--drink <圖>]] [--dry-run]"

type Converted = {
  webp: Buffer
  // 沒有的是原檔照傳
  quality?: number
  width: number
  height: number
  notes: string[]
  preview: Buffer
  source: Buffer
  sourceExtension: string
  headY?: number
  sprite?: SpriteData
}

export const readSpriteSource = async (
  environment: CliEnvironment,
  sourcePath: string,
  framesPath: string,
  drinkPath: string | undefined,
): Promise<SpriteSource> => ({
  strip: (await readSource(environment, sourcePath)).bytes,
  frames: parseFrameData((await readSource(environment, framesPath)).bytes.toString("utf8")),
  ...(drinkPath === undefined ? {} : { drink: (await readSource(environment, drinkPath)).bytes }),
})

const measuredNote = ({ idleHeight, frameReach }: SpriteData) =>
  `idleHeight ${idleHeight}、frameReach ${frameReach.map(([left, right]) => `[${left}, ${right}]`).join(" ")}`

const convertSprite = async (
  category: SpriteCategory,
  sourcePath: string,
  options: ReadonlyMap<string, string>,
  environment: CliEnvironment,
): Promise<Converted> => {
  const framesPath = options.get("--frames")
  if (framesPath === undefined) throw new AssetError(`${category} 要用 --frames 給格子資料`)
  const source = await readSpriteSource(environment, sourcePath, framesPath, options.get("--drink"))
  const { png, sprite } = await layOutSpriteSheet(category, source)
  const { bytes, quality } = await encodeSpriteSheet(category, png)
  return {
    webp: bytes,
    quality,
    width: sprite.cellWidth * sprite.columns,
    height: sprite.cellHeight * Math.ceil(sprite.frames / sprite.columns),
    notes: [measuredNote(sprite)],
    preview: await renderSpritePreview(bytes, sprite),
    // 職業有兩個來源檔，原檔統一存排版後的那一張
    source: png,
    sourceExtension: "png",
    sprite,
  }
}

const convertImage = async (
  category: ImageCategory,
  sourcePath: string,
  headY: number | undefined,
  environment: CliEnvironment,
): Promise<Converted> => {
  const source = await readSource(environment, sourcePath)
  const headOption = headY === undefined ? {} : { headY }
  const { webp, quality, warnings } = await processImage(category, source.bytes, headOption)
  const { width, height } = Specs[category]
  return {
    webp,
    quality,
    width,
    height,
    notes: warnings.map((warning) => `注意：${warning}`),
    preview: await renderPreview(category, webp),
    source: source.bytes,
    sourceExtension: source.extension,
    ...headOption,
  }
}

const convertMarchBackground = async (
  sourcePath: string,
  environment: CliEnvironment,
): Promise<Converted> => {
  const { bytes } = await readSource(environment, sourcePath)
  const { width, height } = await checkMarchBackground(bytes)
  return {
    webp: bytes,
    width,
    height,
    notes: [],
    preview: await renderMarchPreview(bytes, width, height),
    source: bytes,
    sourceExtension: "webp",
  }
}

const runImport = async (
  args: readonly string[],
  output: Output,
  environment: CliEnvironment,
): Promise<number> => {
  const { positional, flags, options } = parseArgs(args, ["--head-y", "--frames", "--drink"])
  requireOnlyDryRun(flags)
  const [categoryText, key, sourcePath, ...extra] = positional
  if (
    categoryText === undefined ||
    key === undefined ||
    sourcePath === undefined ||
    extra.length > 0
  )
    throw new AssetError(ImportUsage)
  const category = parseCategory(categoryText)
  validateKey(key)
  const headY = parseNonNegativeInteger("--head-y", options.get("--head-y"))
  if (headY !== undefined && category !== "portraits")
    throw new AssetError("--head-y 只能用在 portraits")
  const spriteOption = ["--frames", "--drink"].find((option) => options.has(option))
  if (spriteOption !== undefined && !isSpriteCategory(category))
    throw new AssetError(`${spriteOption} 只能用在 ${SpriteCategories.join("、")}`)
  const dryRun = flags.has("--dry-run")
  // R2 鎖定後刪不掉，打錯的鍵要在上傳前擋下；試轉時只提醒
  const known = (await expectedKeys(contentDirectoryOf(environment.repositoryRoot)))[category]
  if (!known.includes(key)) {
    const message = `內容裡沒有 ${category}/${key}（先把它加進 backend/content）`
    if (!dryRun) throw new AssetError(message)
    output.log(`注意：${message}`)
  }

  const converted = isSpriteCategory(category)
    ? await convertSprite(category, sourcePath, options, environment)
    : category === MarchBackgroundCategory
      ? await convertMarchBackground(sourcePath, environment)
      : await convertImage(category, sourcePath, headY, environment)
  output.log(
    `輸出 ${converted.width}×${converted.height}、${converted.quality === undefined ? "原檔照傳" : `品質 ${converted.quality}`}、${converted.webp.length.toLocaleString()} bytes`,
  )
  for (const note of converted.notes) output.log(note)

  const previewPath = join(environment.repositoryRoot, ".asset-preview", category, `${key}.png`)
  await mkdir(dirname(previewPath), { recursive: true })
  await writeFile(previewPath, converted.preview)
  output.log(`預覽圖：${previewPath}`)

  if (dryRun) {
    output.log("試轉完成，沒有上傳、清單沒有變更")
    return 0
  }
  const credentials = await loadCredentials(join(environment.repositoryRoot, ".env.r2"))
  const entry = await publishAsset({
    category,
    key,
    webp: converted.webp,
    source: converted.source,
    sourceExtension: converted.sourceExtension,
    ...(converted.headY === undefined ? {} : { headY: converted.headY }),
    ...(converted.sprite === undefined ? {} : { sprite: converted.sprite }),
    storage: environment.createStorage(credentials),
    manifestPath: manifestPathOf(environment.repositoryRoot),
  })
  output.log(`已上傳並寫進清單：${entry.file}`)
  return 0
}

const runRemeasure = async (
  args: readonly string[],
  output: Output,
  environment: CliEnvironment,
): Promise<number> => {
  const { positional, flags } = parseArgs(args, [])
  requireOnlyDryRun(flags)
  const [categoryText, key, ...extra] = positional
  if (categoryText === undefined || extra.length > 0)
    throw new AssetError(`用法：${RemeasureUsage}`)
  const category = parseCategory(categoryText)
  if (!isSpriteCategory(category))
    throw new AssetError(`remeasure 只能用在 ${SpriteCategories.join("、")}`)
  const credentials = await loadCredentials(join(environment.repositoryRoot, ".env.r2"))
  const dryRun = flags.has("--dry-run")
  const measured = await remeasureAssets({
    category,
    ...(key === undefined ? {} : { key }),
    dryRun,
    storage: environment.createStorage(credentials),
    manifestPath: manifestPathOf(environment.repositoryRoot),
  })
  for (const { name, sprite } of measured) output.log(`${name}：${measuredNote(sprite)}`)
  output.log(
    dryRun ? `試量 ${measured.length} 筆，清單沒有變更` : `已把 ${measured.length} 筆寫進清單`,
  )
  return 0
}

const runMissing = async (
  args: readonly string[],
  output: Output,
  environment: CliEnvironment,
): Promise<number> => {
  if (args.length > 1) throw new AssetError("用法：missing [<類別>]")
  const categories = args[0] === undefined ? undefined : [parseCategory(args[0])]
  const lines = await missingReport(
    contentDirectoryOf(environment.repositoryRoot),
    manifestPathOf(environment.repositoryRoot),
    categories,
  )
  for (const line of lines) output.log(line)
  return 0
}

const runPrune = async (
  args: readonly string[],
  output: Output,
  environment: CliEnvironment,
): Promise<number> => {
  const { positional, flags } = parseArgs(args, [])
  const unknownFlag = [...flags].find((flag) => flag !== "--delete")
  if (unknownFlag !== undefined) throw new AssetError(`不認得的選項：${unknownFlag}`)
  if (positional.length > 1) throw new AssetError(`用法：${PruneUsage}`)
  const category = positional[0] === undefined ? undefined : parseCategory(positional[0])
  const credentials = await loadCredentials(join(environment.repositoryRoot, ".env.r2"))
  const storage = environment.createStorage(credentials)
  const { objects, recentCount } = await listUnreferenced(
    storage,
    manifestPathOf(environment.repositoryRoot),
    category,
    environment.now?.() ?? new Date(),
  )
  for (const { key, bytes, lastModified } of objects)
    output.log(`${key}  ${bytes.toLocaleString()} bytes  ${lastModified.toISOString()}`)
  const totalBytes = objects.reduce((total, { bytes }) => total + bytes, 0)
  output.log(`清單沒指到的內容圖共 ${objects.length} 個、${totalBytes.toLocaleString()} bytes`)
  if (recentCount > 0) output.log(`略過 ${recentCount} 個剛上傳的（一小時內）`)
  if (!flags.has("--delete")) {
    output.log("只列出，沒有刪除；要刪除加 --delete（刪了收不回來）")
    return 0
  }
  await deleteObjects(storage, objects)
  output.log(`已刪除 ${objects.length} 個`)
  return 0
}

// 通用戰鬥圖：排版、量測、壓縮跟匯入同一套，格子資料寫在旁邊的同名 json。
// 有沒有喝藥格決定是職業還是怪物的排法
const convertGenericSprite = async (source: SpriteSource) => {
  const category = source.drink === undefined ? "monster-battle-sprites" : "job-battle-sprites"
  const { png, sprite } = await layOutSpriteSheet(category, source)
  const { bytes } = await encodeWebp(png, SpriteQuality, GenericSpriteMaxBytes)
  return { webp: bytes, sprite }
}

const runDesign = async (
  args: readonly string[],
  output: Output,
  environment: CliEnvironment,
): Promise<number> => {
  const { positional, flags, options } = parseArgs(args, [
    "--max-width",
    "--quality",
    "--frames",
    "--drink",
  ])
  if (flags.size > 0) throw new AssetError(`不認得的選項：${[...flags].join("、")}`)
  const [group, name, sourcePath, ...extra] = positional
  if (group === undefined || name === undefined || sourcePath === undefined || extra.length > 0)
    throw new AssetError(`用法：${DesignUsage}`)
  validateKey(group)
  validateKey(name)
  const maxWidth = parseNonNegativeInteger("--max-width", options.get("--max-width"))
  if (maxWidth === 0) throw new AssetError("--max-width 要是 1 以上的整數：0")
  const quality = parseNonNegativeInteger("--quality", options.get("--quality"))
  if (quality !== undefined && (quality < 1 || quality > 100))
    throw new AssetError(`--quality 要在 1 到 100 之間：${quality}`)
  const framesPath = options.get("--frames")
  const drinkPath = options.get("--drink")
  if (framesPath === undefined && drinkPath !== undefined)
    throw new AssetError("--drink 要跟 --frames 一起用")
  if (framesPath !== undefined && maxWidth !== undefined)
    throw new AssetError("--max-width 不能跟 --frames 一起用")
  if (framesPath !== undefined && quality !== undefined)
    throw new AssetError("--quality 不能跟 --frames 一起用")

  const directory = join(environment.repositoryRoot, "frontend/src/assets", group)
  const target = join(directory, `${name}.webp`)
  const converted =
    framesPath === undefined
      ? {
          webp: await convertDesignAsset(
            (await readSource(environment, sourcePath)).bytes,
            maxWidth,
            quality ?? DesignQuality,
          ),
          sprite: undefined,
        }
      : await convertGenericSprite(
          await readSpriteSource(environment, sourcePath, framesPath, drinkPath),
        )
  await mkdir(directory, { recursive: true })
  await writeFile(target, converted.webp)
  output.log(`已寫出 ${target}（${converted.webp.length.toLocaleString()} bytes）`)
  if (converted.sprite !== undefined) {
    const dataPath = join(directory, `${name}.json`)
    await writeFile(dataPath, formatJson(converted.sprite))
    output.log(`已寫出 ${dataPath}`)
  }
  return 0
}

export const runCli = async (
  args: readonly string[],
  output: Output,
  environment: CliEnvironment,
): Promise<number> => {
  const [command, ...rest] = args
  try {
    switch (command) {
      case "import":
        return await runImport(rest, output, environment)
      case "remeasure":
        return await runRemeasure(rest, output, environment)
      case "missing":
        return await runMissing(rest, output, environment)
      case "prune":
        return await runPrune(rest, output, environment)
      case "design":
        return await runDesign(rest, output, environment)
      default:
        output.error(`不認得的指令：${command ?? "（沒有指令）"}`)
        for (const line of Usage) output.error(line)
        return 1
    }
  } catch (error) {
    if (error instanceof AssetError) output.error(error.message)
    else output.error(`失敗：${error instanceof Error ? error.message : String(error)}`)
    return 1
  }
}
