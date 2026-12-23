import { describe, expect, it } from "vitest"
import genericJobSheet from "../assets/adventure/generic-job-battle-sprite.json"
import genericMonsterSheet from "../assets/adventure/generic-monster-battle-sprite.json"
import manifestJson from "../assets/content-manifest.json"
import {
  artCandidates,
  battleSprite,
  ContentCategories,
  createBattleSprites,
  createContentAssets,
  genericBattleSprite,
  loadFirst,
  validateManifest,
  type ContentCategory,
  type ContentManifestFile,
} from "./contentAssets"

const placeholders = Object.fromEntries(
  ContentCategories.map((category) => [category, `/placeholders/${category}.svg`]),
) as Record<ContentCategory, string>

const manifest = {
  baseUrl: "https://ebo-assets.blazer030.dev",
  assets: {
    "monsters/monster-1": {
      file: "monsters/monster-1.3fa2c1d04e5b.webp",
      original: "monsters/monster-1.9a8b7c6d5e4f.png",
    },
  },
}

describe("contentAsset", () => {
  it("清單有 monsters/monster-1 時回傳完整網址且不是佔位圖", () => {
    const contentAsset = createContentAssets(manifest, placeholders)

    expect(contentAsset("monsters", "monster-1")).toEqual({
      url: "https://ebo-assets.blazer030.dev/monsters/monster-1.3fa2c1d04e5b.webp",
      placeholder: false,
    })
  })

  it("沒有 items/item-9999 時回傳道具佔位圖並標記為佔位圖", () => {
    const contentAsset = createContentAssets(manifest, placeholders)

    expect(contentAsset("items", "item-9999")).toEqual({
      url: "/placeholders/items.svg",
      placeholder: true,
    })
  })

  // 規格 central-continent-monsters：A monster without an image
  it("沒有 monsters/monster-9999 時回傳怪物佔位圖", () => {
    const contentAsset = createContentAssets(manifest, placeholders)

    expect(contentAsset("monsters", "monster-9999")).toEqual({
      url: "/placeholders/monsters.svg",
      placeholder: true,
    })
  })

  // 規格 town-screen：Lodging badge without an image
  it("沒有 room-badges/quiet-chapel 時回傳房型徽章佔位圖", () => {
    const contentAsset = createContentAssets(manifest, placeholders)

    expect(contentAsset("room-badges", "quiet-chapel")).toEqual({
      url: "/placeholders/room-badges.svg",
      placeholder: true,
    })
  })

  // 規格 character-jobs：Content manifest
  it.each(["job-scenes", "job-backgrounds", "job-seals"] as const)(
    "沒有 %s/job-10 時回傳該類佔位圖",
    (category) => {
      const contentAsset = createContentAssets(manifest, placeholders)

      expect(contentAsset(category, "job-10")).toEqual({
        url: `/placeholders/${category}.svg`,
        placeholder: true,
      })
    },
  )

  it("鍵相同但類別不同時不會拿錯圖", () => {
    const contentAsset = createContentAssets(manifest, placeholders)

    expect(contentAsset("items", "monster-1").placeholder).toBe(true)
  })
})

// 規格 content-assets「Battle sprite lookup」
describe("battleSprite", () => {
  const sheet = {
    cellWidth: 265,
    cellHeight: 241,
    columns: 5,
    frames: 5,
    anchorY: 0.9048,
    idleHeight: 160,
    frameReach: [
      [92, 96],
      [130, 120],
      [88, 104],
      [90, 98],
      [110, 118],
    ] as const,
  }
  const generic = {
    "job-battle-sprites": {
      url: "/generic-job.webp",
      sprite: { ...sheet, columns: 6, frames: 12 },
    },
    "monster-battle-sprites": { url: "/generic-monster.webp", sprite: sheet },
  }
  const lookup = createBattleSprites(
    {
      baseUrl: "https://ebo-assets.blazer030.dev",
      assets: {
        "monster-battle-sprites/monster-1003": {
          file: "monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp",
          sprite: { ...sheet, hover: 90 },
        },
        "monster-battle-sprites/monster-1001": {
          file: "monster-battle-sprites/monster-1001.0a1b2c3d4e5f.webp",
          sprite: sheet,
        },
      },
    },
    generic,
  )

  it("清單有時回傳網址與那一筆的格子資料", () => {
    expect(lookup("monster-battle-sprites", "monster-1003")).toEqual({
      ...sheet,
      url: "https://ebo-assets.blazer030.dev/monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp",
      hover: 90,
      generic: false,
    })
  })

  it("清單沒有時回傳通用戰鬥圖與它自己的格子資料", () => {
    expect(lookup("job-battle-sprites", "job-13-male")).toEqual({
      ...sheet,
      url: "/generic-job.webp",
      columns: 6,
      frames: 12,
      hover: 0,
      generic: true,
    })
  })

  it("沒有 hover 時是 0", () => {
    expect(lookup("monster-battle-sprites", "monster-1001").hover).toBe(0)
  })

  it("正式的兩張通用戰鬥圖：職業 12 格、怪物 5 格", () => {
    expect(genericBattleSprite("job-battle-sprites")).toMatchObject({ frames: 12, generic: true })
    expect(genericBattleSprite("monster-battle-sprites")).toMatchObject({
      frames: 5,
      generic: true,
    })
    expect(battleSprite("monster-battle-sprites", "monster-none")).toEqual(
      genericBattleSprite("monster-battle-sprites"),
    )
  })
})

describe("validateManifest", () => {
  it("格式正確時沒有錯誤", () => {
    expect(validateManifest(manifest)).toEqual([])
  })

  // 規格 content-assets：Room categories are accepted
  it("房型兩類的項目通過檢查", () => {
    expect(
      validateManifest({
        baseUrl: "https://x",
        assets: {
          "room-badges/apprentice-loft": {
            file: "room-badges/apprentice-loft.0a1b2c3d4e5f.webp",
            original: "o",
          },
          "room-backgrounds/apprentice-loft": {
            file: "room-backgrounds/apprentice-loft.0a1b2c3d4e5f.webp",
            original: "o",
          },
        },
      }),
    ).toEqual([])
  })

  // 規格 character-jobs：Content manifest
  it("職業場景、背景、浮水印章三類的項目通過檢查", () => {
    expect(
      validateManifest({
        baseUrl: "https://x",
        assets: {
          "job-scenes/job-10": { file: "job-scenes/job-10.0a1b2c3d4e5f.webp", original: "o" },
          "job-backgrounds/job-10": {
            file: "job-backgrounds/job-10.0a1b2c3d4e5f.webp",
            original: "o",
          },
          "job-seals/job-6": { file: "job-seals/job-6.0a1b2c3d4e5f.webp", original: "o" },
        },
      }),
    ).toEqual([])
  })

  it("類別不合法時列出錯誤", () => {
    const errors = validateManifest({
      baseUrl: "https://x",
      assets: { "weapons/sword": { file: "weapons/sword.3fa2c1d04e5b.webp", original: "o" } },
    })

    expect(errors.join("")).toContain("weapons/sword")
  })

  // 規格 content-assets「Battle sprite entries carry their sheet data」
  describe("戰鬥圖的格子資料", () => {
    const sprite = {
      cellWidth: 265,
      cellHeight: 241,
      columns: 5,
      frames: 5,
      anchorY: 0.9048,
      hover: 90,
      idleHeight: 160,
      frameReach: [
        [92, 96],
        [130, 120],
        [88, 104],
        [90, 98],
        [110, 118],
      ],
    }
    const errorsOf = (name: string, spriteValue: unknown) =>
      validateManifest({
        baseUrl: "https://x",
        assets: {
          [name]: { file: `${name}.0a1b2c3d4e5f.webp`, original: "o", sprite: spriteValue },
        },
      } as unknown as ContentManifestFile)

    it("完整時通過，hover 可以沒有", () => {
      const withoutHover = { ...sprite, hover: undefined }

      expect(errorsOf("monster-battle-sprites/monster-1003", sprite)).toEqual([])
      expect(errorsOf("monster-battle-sprites/monster-1003", withoutHover)).toEqual([])
    })

    it.each([
      ["沒有 sprite", undefined],
      ["格寬不是正整數", { ...sprite, cellWidth: 0 }],
      ["anchorY 超過 1", { ...sprite, anchorY: 90 }],
      ["怪物不是 5 格", { ...sprite, frames: 6 }],
      ["hover 是文字", { ...sprite, hover: "90" }],
      ["anchorY 是文字", { ...sprite, anchorY: "0.5" }],
      ["idleHeight 是文字", { ...sprite, idleHeight: "5" }],
      // 規格「A sprite without per-frame reach is incomplete」
      ["沒有 frameReach", { ...sprite, frameReach: undefined }],
      ["frameReach 只有 4 組", { ...sprite, frameReach: sprite.frameReach.slice(1) }],
      ["有一組只有一個數字", { ...sprite, frameReach: [[92], ...sprite.frameReach.slice(1)] }],
      ["有一組是文字", { ...sprite, frameReach: [["92", "96"], ...sprite.frameReach.slice(1)] }],
      ["每一格的右伸都不大於 0", { ...sprite, frameReach: sprite.frameReach.map(() => [90, 0]) }],
      ["還留著 rightReach", { ...sprite, rightReach: 120 }],
    ])("%s時列出錯誤", (_, value) => {
      expect(errorsOf("monster-battle-sprites/monster-1003", value).join("")).toContain(
        "monster-battle-sprites/monster-1003",
      )
    })

    it("職業要是 6 欄 12 格", () => {
      expect(errorsOf("job-battle-sprites/job-6-male", sprite)).toHaveLength(1)
      expect(
        errorsOf("job-battle-sprites/job-6-male", {
          ...sprite,
          columns: 6,
          frames: 12,
          frameReach: Array.from({ length: 12 }, () => [92, 96]),
        }),
      ).toEqual([])
    })

    it("其他類別不能有 sprite", () => {
      expect(errorsOf("monsters/monster-1003", sprite)).toHaveLength(1)
    })
  })

  // 規格 content-assets：A job icon entry is rejected
  it("職業圖示不再是認得的類別", () => {
    const errors = validateManifest({
      baseUrl: "https://x",
      assets: { "job-icons/job-6": { file: "job-icons/job-6.0a1b2c3d4e5f.webp", original: "o" } },
    })

    expect(errors).toEqual(["job-icons/job-6：不認得的類別"])
  })

  it("file 跟鍵對不上時列出錯誤", () => {
    const errors = validateManifest({
      baseUrl: "https://x",
      assets: { "items/item-1": { file: "items/item-2.3fa2c1d04e5b.webp", original: "o" } },
    })

    expect(errors.join("")).toContain("items/item-1")
  })

  it("雜湊不是 12 位十六進位時列出錯誤", () => {
    const errors = validateManifest({
      baseUrl: "https://x",
      assets: { "items/item-1": { file: "items/item-1.abc.webp", original: "o" } },
    })

    expect(errors).toHaveLength(1)
  })

  it("鍵含小寫英數與連字號以外的字元時列出錯誤", () => {
    // 「.」若被當成正規表示式的任意字元，itemx1 會被誤判成符合 item.1
    const errors = validateManifest({
      baseUrl: "https://x",
      assets: { "items/item.1": { file: "items/itemx1.3fa2c1d04e5b.webp", original: "o" } },
    })

    expect(errors.join("")).toContain("items/item.1")
  })

  it("鍵裡有斜線時列出錯誤", () => {
    const errors = validateManifest({
      baseUrl: "https://x",
      assets: { "items/a/b": { file: "items/a/b.3fa2c1d04e5b.webp", original: "o" } },
    })

    expect(errors.join("")).toContain("items/a/b")
  })

  it("缺 original 時列出錯誤", () => {
    const errors = validateManifest({
      baseUrl: "https://x",
      assets: { "items/item-1": { file: "items/item-1.3fa2c1d04e5b.webp" } },
    } as unknown as ContentManifestFile)

    expect(errors.join("")).toContain("original")
  })

  it("baseUrl 不是 https 時列出錯誤", () => {
    expect(validateManifest({ baseUrl: "http://x", assets: {} })).toHaveLength(1)
  })

  it("baseUrl 結尾有斜線時列出錯誤", () => {
    expect(validateManifest({ baseUrl: "https://x/", assets: {} })).toHaveLength(1)
  })

  it("正式清單格式正確", () => {
    expect(validateManifest(manifestJson as unknown as ContentManifestFile)).toEqual([])
  })

  // 通用戰鬥圖不在清單裡，格子資料用同一套規則檢查
  it.each([
    ["job-battle-sprites", genericJobSheet],
    ["monster-battle-sprites", genericMonsterSheet],
  ])("%s 的通用戰鬥圖格子資料完整", (category, sprite) => {
    const assets = {
      [`${category}/generic`]: {
        file: `${category}/generic.0a1b2c3d4e5f.webp`,
        original: "o",
        sprite,
      },
    }

    expect(
      validateManifest({ baseUrl: "https://x", assets } as unknown as ContentManifestFile),
    ).toEqual([])
  })
})

describe("artCandidates", () => {
  it("有圖時先試 R2 網址、載入失敗再退回佔位圖", () => {
    const asset = { url: "https://x/monsters/monster-1.3fa2c1d04e5b.webp", placeholder: false }

    expect(artCandidates(asset, "/placeholders/monsters.svg")).toEqual([
      "https://x/monsters/monster-1.3fa2c1d04e5b.webp",
      "/placeholders/monsters.svg",
    ])
  })

  it("缺圖時只用佔位圖", () => {
    const asset = { url: "/placeholders/monsters.svg", placeholder: true }

    expect(artCandidates(asset, "/placeholders/monsters.svg")).toEqual([
      "/placeholders/monsters.svg",
    ])
  })
})

describe("loadFirst", () => {
  const loader = (failing: readonly string[]) => {
    const tried: string[] = []
    const load = async (url: string) => {
      tried.push(url)
      if (failing.includes(url)) throw new Error(`載入失敗：${url}`)
      return `texture:${url}`
    }
    return { tried, load }
  }

  it("R2 的圖載入失敗時改用佔位圖", async () => {
    const { tried, load } = loader(["https://x/monsters/monster-1.3fa2c1d04e5b.webp"])

    const result = await loadFirst(
      ["https://x/monsters/monster-1.3fa2c1d04e5b.webp", "/placeholders/monsters.svg"],
      load,
    )

    expect(result).toBe("texture:/placeholders/monsters.svg")
    expect(tried).toHaveLength(2)
  })

  it("第一張成功就不再載入後面的", async () => {
    const { tried, load } = loader([])

    expect(await loadFirst(["a", "b"], load)).toBe("texture:a")
    expect(tried).toEqual(["a"])
  })

  it("全部失敗時回傳 null", async () => {
    const { load } = loader(["a", "b"])

    expect(await loadFirst(["a", "b"], load)).toBeNull()
  })
})
