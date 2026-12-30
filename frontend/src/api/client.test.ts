import { beforeEach, expect, test, vi } from "vitest"
import { readAccessToken, saveAccessToken } from "./authStorage"
import type { CreateCharacterCommand } from "../game/character"
import { BuffVo } from "../game/buffs"
import { InnBookVo } from "../game/inn"
import {
  emptyBonus,
  makeCharacter,
  makeInventory,
  makeHonourShop,
  makeItem,
  makeMercenaryOverview,
  makeMissionBoard,
  makePets,
  makeSummary,
  noSources,
  oneStar,
  plainResult,
} from "../test/fixtures"
import { ApiError, createApiClient } from "./client"
import { RebirthPreviewConverter, RebirthResultConverter } from "./rebirthData"
import { asApiDto, toApiJson } from "../test/apiDto"
import { makeSimulation } from "../test/simulation"

const jsonResponse = (body: unknown, status = 200) =>
  new Response(toApiJson(body), { status, headers: { "content-type": "application/json" } })

const advanceBody = {
  events: [],
  summary: makeSummary(),
  eventsCoverAll: true,
  character: makeCharacter(),
  mercenary: null,
  waitSecondsLeft: 0,
  waitEvent: null,
  levelUp: null,
  areaStars: oneStar,
  activeMissions: [],
}

const settledBody = {
  ...advanceBody,
  offline: {
    awaySeconds: 0,
    capped: false,
    caughtUp: true,
    levelBefore: 1,
    items: [],
    discardedItems: 0,
    missions: [],
  },
}

// 只驗證路徑與方法的測試共用：同時可當成角色，也帶著夾帶的角色
const anyBody = { ...makeCharacter(), character: makeCharacter() }

// 背包、商店的回應依路徑給對應的本體
const inventoryBodyFor = (path: string): unknown => {
  if (path === "/api/inventory/use")
    return {
      inventory: makeInventory(),
      obtained: [],
      hatchedPet: null,
      levelsGained: 0,
      buff: null,
      offline: null,
      levelUp: null,
      areaStars: oneStar,
      activeMissions: [],
    }
  if (path.startsWith("/api/inventory") || path.startsWith("/api/shop/")) return makeInventory()
  return anyBody
}

const missionCompletionBody = {
  board: makeMissionBoard(),
  character: makeCharacter(),
  completionMessage: "謝謝你。",
  experience: 190,
  money: 50,
  items: [],
  skill: null,
  skillGranted: false,
  levelsGained: 0,
  pet: null,
  levelUp: null,
  areaStars: oneStar,
  activeMissions: [],
}

// 寵物、傭兵、勳章的回應依路徑給對應的本體
const companionBodyFor = (path: string): unknown => {
  if (path === "/api/pets/feed") return { pets: makePets(), character: makeCharacter() }
  if (path.startsWith("/api/pets")) return makePets()
  if (path === "/api/mercenaries/hire")
    return { mercenaries: makeMercenaryOverview(), character: makeCharacter() }
  if (path.startsWith("/api/mercenaries")) return makeMercenaryOverview()
  return makeHonourShop()
}

// 鐵舖的回應依路徑給對應的本體
const forgeBodyFor = (path: string): unknown => {
  if (path === "/api/forge/recipes") return []
  if (path === "/api/forge/refine-stones") return { stones: [] }
  if (path === "/api/forge/stone-recipes") return { recipes: [] }
  if (path === "/api/forge/synthesize")
    return { successes: 1, attempts: 2, cost: 100, inventory: makeInventory() }
  if (path === "/api/forge/unsocket")
    return { success: true, recovered: false, inventory: makeInventory() }
  return { success: true, inventory: makeInventory() }
}

const command: CreateCharacterCommand = {
  name: "青衣",
  sex: 2,
  birth: 4,
  jobId: "sorcerer",
}

beforeEach(() => localStorage.clear())

test("request_AddsBearerToken_WhenLoggedIn", async () => {
  saveAccessToken("abc")
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(advanceBody))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.advance()

  const init = fetchMock.mock.calls[0][1] as RequestInit
  expect(new Headers(init.headers).get("Authorization")).toBe("Bearer abc")
})

test("login_SavesToken", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ accessToken: "xyz" }))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.login("user", "password")

  expect(readAccessToken()).toBe("xyz")
})

test("createCharacter_PostsTheFullCommand", async () => {
  const created = makeCharacter({ name: "青衣" })
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(created, 201))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  expect(await client.createCharacter(command)).toEqual(created)

  const [path, init] = fetchMock.mock.calls[0] as [string, RequestInit]
  expect(path).toBe("/api/characters")
  expect(init.method).toBe("POST")
  expect(JSON.parse(init.body as string)).toEqual(command)
})

test("getMyCharacter_ReturnsNull_On404", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ detail: "找不到角色" }, 404))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  expect(await client.getMyCharacter()).toBeNull()
})

test("request_ThrowsApiErrorWithReasons_OnConflict", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(
      jsonResponse({ detail: "角色名稱已被使用", reasons: ["CHARACTER_NAME_TAKEN"] }, 409),
    )
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const error = await client.createCharacter(command).catch((caught: unknown) => caught)

  expect(error).toBeInstanceOf(ApiError)
  expect((error as ApiError).status).toBe(409)
  expect((error as ApiError).reasons).toEqual(["CHARACTER_NAME_TAKEN"])
  // 後端就算還帶著 detail 也不讀：顯示的文字由前端依代碼決定
  expect(error).not.toHaveProperty("detail")
  expect((error as ApiError).message).toBe("CHARACTER_NAME_TAKEN")
})

test("request_ClearsTokenAndNotifies_On401", async () => {
  saveAccessToken("abc")
  const onUnauthorized = vi.fn()
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ detail: "未授權" }, 401))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized })

  await expect(client.advance()).rejects.toBeInstanceOf(ApiError)

  expect(readAccessToken()).toBeNull()
  expect(onUnauthorized).toHaveBeenCalledTimes(1)
})

const neverRespondingFetch = () =>
  vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
    const signal = init?.signal
    return new Promise<Response>((_resolve, reject) => {
      signal?.addEventListener("abort", () => reject(signal.reason))
    })
  })

// AbortSignal.timeout 是原生計時器，fake timers 推不動，所以用真計時器與極短逾時
test("request_TimesOut_WhenServerNeverResponds", async () => {
  saveAccessToken("abc")
  const fetchMock = neverRespondingFetch()
  const onUnauthorized = vi.fn()
  const client = createApiClient({
    fetch: fetchMock,
    onUnauthorized,
    requestTimeoutMilliseconds: 20,
  })

  const error = await client.advance().catch((caught: unknown) => caught)

  expect(error).toBeInstanceOf(Error)
  expect(error).not.toBeInstanceOf(ApiError)
  expect((fetchMock.mock.calls[0][1] as RequestInit).signal).toBeInstanceOf(AbortSignal)
  expect(readAccessToken()).toBe("abc")
  expect(onUnauthorized).not.toHaveBeenCalled()
})

// 缺陷：術士的魔力吸收（魔法命中後）、樂手的迴響（普通攻擊命中後）讓整份技能清單讀不進來，角色頁整頁讀取失敗
test("getSkills_ReadsSkillsThatFollowAMagicOrNormalAttackHit", async () => {
  const skill = (id: string, timing: string) => ({
    id,
    name: id,
    slotType: "Passive",
    timing,
    description: "",
    icon: null,
    level: 0,
    maxLevel: 5,
    summary: null,
    taughtByCurrentJob: true,
    prerequisite: null,
    next: null,
  })
  const overview = {
    jobId: "job-7",
    skills: [skill("skill-704", "AfterMagicHit"), skill("skill-708", "AfterNormalAttackHit")],
    slots: [],
    jobs: [],
  }
  const client = createApiClient({
    fetch: vi.fn().mockResolvedValue(jsonResponse(overview)),
    onUnauthorized: vi.fn(),
  })

  const skills = (await client.getSkills()).skills

  expect(skills.map((read) => read.timing)).toEqual(["AfterMagicHit", "AfterNormalAttackHit"])
})

test("skillAndJobCalls_UseTheirEndpoints", async () => {
  const emptyOverview = { jobId: "warrior", skills: [], slots: [], jobs: [] }
  const fetchMock = vi
    .fn()
    .mockImplementation((path: string) =>
      Promise.resolve(
        jsonResponse(
          path === "/api/jobs" ? [] : path.startsWith("/api/skills") ? emptyOverview : anyBody,
        ),
      ),
    )
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.getJobs()
  await client.changeJob("knight")
  await client.getSkills()
  await client.learnSkill("burst")
  await client.learnSkill("combo")
  await client.setSkillSlots([{ slot: 1, skillId: "burst" }])

  const calls = (fetchMock.mock.calls as [string, RequestInit][]).map(([path, init]) => [
    init.method,
    path,
    init.body === undefined ? undefined : JSON.parse(init.body as string),
  ])
  expect(calls).toEqual([
    ["GET", "/api/jobs", undefined],
    ["POST", "/api/jobs/change", { jobId: "knight" }],
    ["GET", "/api/skills", undefined],
    ["POST", "/api/skills/learn", { skillId: "burst" }],
    ["POST", "/api/skills/learn", { skillId: "combo" }],
    ["PUT", "/api/skills/slots", { slots: [{ slot: 1, skillId: "burst" }] }],
  ])
})

test("getAccount_ReadsUsername", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ accountId: 7, username: "ethan" }))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const account = await client.getAccount()

  expect(account).toEqual({ accountId: 7, username: "ethan" })
  expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/accounts/me")
})

test("request_ExposesProblemReasons_OnValidationError", async () => {
  const problem = { detail: "技能欄位不正確", reasons: ["DUPLICATE_SKILL", "NOT_LEARNED"] }
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(problem, 400))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const error = await client.setSkillSlots([]).catch((caught: unknown) => caught)

  expect(error).toBeInstanceOf(ApiError)
  expect((error as ApiError).reasons).toEqual(["DUPLICATE_SKILL", "NOT_LEARNED"])
})

test("request_HasNoReasons_WhenProblemOmitsThem", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ detail: "衝突" }, 409))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const error = await client.learnSkill("burst").catch((caught: unknown) => caught)

  expect((error as ApiError).reasons).toEqual([])
})

const areaStars = { selected: 2, total: 5, liberationReady: false }

test("worldCalls_UseTheirEndpoints", async () => {
  const fetchMock = vi.fn().mockImplementation((path: string) =>
    Promise.resolve(
      jsonResponse(
        path === "/api/world"
          ? []
          : {
              character: makeCharacter(),
              waitSecondsLeft: 0,
              waitEvent: null,
              areaStars,
              offline: settledBody,
            },
      ),
    ),
  )
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.getWorld()
  await client.moveTo(2, 1)
  await client.moveTo(20, null)
  await client.selectStars("central", 2)
  await client.liberate("central")

  const calls = (fetchMock.mock.calls as [string, RequestInit][]).map(([path, init]) => [
    init.method,
    path,
    init.body === undefined ? undefined : JSON.parse(init.body as string),
  ])
  expect(calls).toEqual([
    ["GET", "/api/world", undefined],
    ["PUT", "/api/world/location", { placeId: 2, subPlace: 1 }],
    ["PUT", "/api/world/location", { placeId: 20, subPlace: null }],
    ["PUT", "/api/world/areas/central/stars", { stars: 2 }],
    ["POST", "/api/world/areas/central/liberation", undefined],
  ])
})

test("simulateBattle_PostsThePlaceAndTheMonster", async () => {
  const simulation = makeSimulation([])
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(asApiDto(simulation)))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })
  const target = { placeId: 20, subPlace: null, monsterId: "monster-1" }

  expect(await client.simulateBattle(target)).toEqual(simulation)

  const [path, init] = (fetchMock.mock.calls as [string, RequestInit][])[0]
  expect([init.method, path, JSON.parse(init.body as string)]).toEqual([
    "POST",
    "/api/adventure/simulations",
    target,
  ])
})

test("moveTo_ReadsTheCharacterOfTheMove", async () => {
  const body = {
    character: makeCharacter({ placeId: 2 }),
    waitSecondsLeft: 0,
    waitEvent: null,
    areaStars,
    offline: settledBody,
  }
  const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(jsonResponse(body)))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  expect((await client.moveTo(2, 1)).character.placeId).toBe(2)
})

test("updateSettings_PutsTheCommand", async () => {
  const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(jsonResponse(anyBody)))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })
  const command = {
    potionHealthPointsPercent: 30,
    potionManaPointsPercent: 25,
    restHealthPointsPercent: 20,
    restManaPointsPercent: -1,
    escapeHealthPointsPercent: 10,
    healthPotionItemId: "item-226",
    manaPotionItemId: null,
  }

  await client.updateSettings(command)

  const [path, init] = (fetchMock.mock.calls as [string, RequestInit][])[0]
  expect([init.method, path, JSON.parse(init.body as string)]).toEqual([
    "PUT",
    "/api/characters/me/settings",
    command,
  ])
})

test("itemAndEconomyCalls_UseTheirEndpoints", async () => {
  const fetchMock = vi
    .fn()
    .mockImplementation((path: string) => Promise.resolve(jsonResponse(inventoryBodyFor(path))))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.getInventory()
  await client.equip(7)
  await client.unequip("Head")
  await client.useItem(9)
  await client.buy("wooden-sword", 1)
  await client.sell(7, 2)
  await client.sellBatch([
    { inventoryId: 7, quantity: 1 },
    { inventoryId: 8, quantity: 23 },
  ])
  await client.expandBag(70, "Consumable")

  const calls = (fetchMock.mock.calls as [string, RequestInit][]).map(([path, init]) => [
    init.method,
    path,
    init.body === undefined ? undefined : JSON.parse(init.body as string),
  ])
  expect(calls).toEqual([
    ["GET", "/api/inventory", undefined],
    ["POST", "/api/inventory/equip", { inventoryId: 7 }],
    ["POST", "/api/inventory/unequip", { slot: "Head" }],
    ["POST", "/api/inventory/use", { inventoryId: 9 }],
    ["POST", "/api/shop/buy", { itemId: "wooden-sword", quantity: 1 }],
    ["POST", "/api/shop/sell", { inventoryId: 7, quantity: 2 }],
    [
      "POST",
      "/api/shop/sell-batch",
      {
        sales: [
          { inventoryId: 7, quantity: 1 },
          { inventoryId: 8, quantity: 23 },
        ],
      },
    ],
    ["POST", "/api/inventory/expand", { inventoryId: 70, category: "Consumable" }],
  ])
})

test("forgeCalls_UseTheirEndpoints", async () => {
  const fetchMock = vi
    .fn()
    .mockImplementation((path: string) => Promise.resolve(jsonResponse(forgeBodyFor(path))))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.refine(7, 30, true)
  await client.socket(7, 2, 31)
  await client.unsocket(7, 1)
  await client.drill(7)
  await client.getRecipes()
  await client.getRefineStones()
  await client.getStoneRecipes()
  await client.synthesize("iron-ingot", 5)

  const calls = (fetchMock.mock.calls as [string, RequestInit][]).map(([path, init]) => [
    init.method,
    path,
    init.body === undefined ? undefined : JSON.parse(init.body as string),
  ])
  expect(calls).toEqual([
    ["POST", "/api/forge/refine", { inventoryId: 7, stoneInventoryId: 30, useSafeStone: true }],
    ["POST", "/api/forge/socket", { inventoryId: 7, hole: 2, stoneInventoryId: 31 }],
    ["POST", "/api/forge/unsocket", { inventoryId: 7, hole: 1 }],
    ["POST", "/api/forge/drill", { inventoryId: 7 }],
    ["GET", "/api/forge/recipes", undefined],
    ["GET", "/api/forge/refine-stones", undefined],
    ["GET", "/api/forge/stone-recipes", undefined],
    ["POST", "/api/forge/synthesize", { recipeId: "iron-ingot", attempts: 5 }],
  ])
})

const recipeBody = {
  id: "test-forge-sword",
  resultItemId: "test-sword",
  resultName: "測試鐵劍",
  resultCategory: "Weapon",
  resultQuantity: 1,
  materials: [{ itemId: "test-ore", name: "測試礦石", quantity: 3, sources: noSources }],
  result: plainResult,
  successRate: 70,
  costPerAttempt: 1000,
  requiredMission: null,
}

test("getRecipes_CarriesResultCategory", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse([recipeBody]))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const [recipe] = await client.getRecipes()

  expect(recipe.resultCategory).toBe("Weapon")
})

test("missionCalls_UseTheirEndpoints", async () => {
  const fetchMock = vi
    .fn()
    .mockImplementation((path: string) =>
      Promise.resolve(
        jsonResponse(path.endsWith("/complete") ? missionCompletionBody : makeMissionBoard()),
      ),
    )
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.getMissions()
  await client.acceptMission("test-hunt")
  await client.abandonMission("test-hunt")
  await client.completeMission("test-hunt")

  const calls = (fetchMock.mock.calls as [string, RequestInit][]).map(([path, init]) => [
    init.method,
    path,
    init.body === undefined ? undefined : JSON.parse(init.body as string),
  ])
  expect(calls).toEqual([
    ["GET", "/api/missions", undefined],
    ["POST", "/api/missions/accept", { missionId: "test-hunt" }],
    ["POST", "/api/missions/abandon", { missionId: "test-hunt" }],
    ["POST", "/api/missions/complete", { missionId: "test-hunt" }],
  ])
})

test("companionCalls_UseTheirEndpoints", async () => {
  const fetchMock = vi
    .fn()
    .mockImplementation((path: string) => Promise.resolve(jsonResponse(companionBodyFor(path))))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.getPets()
  await client.carryPet(3)
  await client.storePet(3)
  await client.releasePet(3)
  await client.renamePet(3, "小黏")
  await client.feedPet(3, "fruit-aroma-medium")
  await client.absorbPets(3, [4, 5])
  await client.getMercenaries()
  await client.hireMercenary("mercenary-f")
  await client.deployMercenary(2)
  await client.restMercenary()
  await client.renameMercenary("阿福")
  await client.dismissMercenary()
  await client.getHonourShop()
  await client.exchangeHonour("honour-attack-stone")

  const calls = (fetchMock.mock.calls as [string, RequestInit][]).map(([path, init]) => [
    init.method,
    path,
    init.body === undefined ? undefined : JSON.parse(init.body as string),
  ])
  expect(calls).toEqual([
    ["GET", "/api/pets", undefined],
    ["POST", "/api/pets/carry", { petId: 3 }],
    ["POST", "/api/pets/store", { petId: 3 }],
    ["POST", "/api/pets/release", { petId: 3 }],
    ["POST", "/api/pets/rename", { petId: 3, name: "小黏" }],
    ["POST", "/api/pets/feed", { petId: 3, foodId: "fruit-aroma-medium" }],
    ["POST", "/api/pets/absorb", { petId: 3, absorbedPetIds: [4, 5] }],
    ["GET", "/api/mercenaries", undefined],
    ["POST", "/api/mercenaries/hire", { mercenaryId: "mercenary-f" }],
    ["POST", "/api/mercenaries/deploy", { placeId: 2 }],
    ["POST", "/api/mercenaries/rest", undefined],
    ["POST", "/api/mercenaries/rename", { name: "阿福" }],
    ["POST", "/api/mercenaries/dismiss", undefined],
    ["GET", "/api/honour", undefined],
    ["POST", "/api/honour/exchange", { exchangeId: "honour-attack-stone" }],
  ])
})

test("useItem_ReturnsTheUseResult", async () => {
  const body = {
    inventory: makeInventory(),
    obtained: [
      { itemId: "stone-a", name: "攻擊魔石", category: "Stone", quantity: 1 },
      { itemId: "stone-b", name: "疾風魔石", category: "Stone", quantity: 1 },
    ],
    hatchedPet: null,
    levelsGained: 0,
    buff: null,
    offline: null,
    levelUp: null,
    areaStars: oneStar,
    activeMissions: [],
  }
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(body))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const result = await client.useItem(9)

  expect(result.obtained.map((item) => item.name)).toEqual(["攻擊魔石", "疾風魔石"])
  expect(result.inventory).toEqual(makeInventory())
})

test("getBuffs_GetsTheActiveBuffs", async () => {
  const buffs = [
    {
      kind: "Experience",
      multiplier: 1.5,
      startsAt: "2026-10-23T03:00:00Z",
      endsAt: "2026-10-23T04:00:00Z",
      itemId: null,
      itemName: null,
    },
  ]
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(buffs))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await expect(client.getBuffs()).resolves.toEqual([
    BuffVo.create({
      kind: "Experience",
      multiplier: 1.5,
      startsAt: new Date("2026-10-23T03:00:00Z"),
      endsAt: new Date("2026-10-23T04:00:00Z"),
      itemId: null,
      itemName: null,
    }),
  ])
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/characters/me/buffs",
    expect.objectContaining({ method: "GET" }),
  )
})

test("enterAdventure_PostsOfflineAndReadsTheReport", async () => {
  const offline = {
    awaySeconds: 720,
    capped: false,
    caughtUp: true,
    levelBefore: 1,
    items: [],
    discardedItems: 0,
    missions: [],
  }
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ...advanceBody, offline }))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const result = await client.enterAdventure()

  const { levelBefore: _unused, ...report } = offline
  void _unused
  expect(result.offline).toEqual(report)
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/adventure/offline",
    expect.objectContaining({ method: "POST" }),
  )
})

test("catchUp_PostsCatchUpAndReadsTheReport", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(settledBody))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const result = await client.catchUp()

  expect(result.offline.caughtUp).toBe(true)
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/adventure/catch-up",
    expect.objectContaining({ method: "POST" }),
  )
})

test("getInn_GetsRoomsAndLodging", async () => {
  const inn = { rooms: [], lodging: null, restFee: 0 }
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(inn))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await expect(client.getInn()).resolves.toEqual(inn)
  expect(fetchMock).toHaveBeenCalledWith("/api/inn", expect.objectContaining({ method: "GET" }))
})

test("bookInn_PostsTheRoomId", async () => {
  const booked = {
    character: makeCharacter(),
    lodging: {
      roomId: "bulwark-room",
      startsAt: "2026-10-30T00:00:00Z",
      endsAt: "2026-10-30T08:00:00Z",
    },
    cost: 300,
  }
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(booked))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await expect(client.bookInn("bulwark-room")).resolves.toEqual(
    InnBookVo.create({
      character: makeCharacter(),
      lodging: {
        roomId: "bulwark-room",
        startsAt: new Date("2026-10-30T00:00:00Z"),
        endsAt: new Date("2026-10-30T08:00:00Z"),
      },
      cost: 300,
    }),
  )
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/inn/book",
    expect.objectContaining({ method: "POST", body: JSON.stringify({ roomId: "bulwark-room" }) }),
  )
})

// 一家店的商品轉成背包道具同形：數量 1、沒有精鍊與魔石，詳情卡共用
test("getShopGoods_ConvertsToInventoryItems", async () => {
  const goods = {
    itemId: "item-224",
    name: "300HP回復劑",
    category: "Consumable",
    consumable: "Supply",
    price: 14,
    bonus: emptyBonus,
    requires: { strength: 0, intelligence: 0, agility: 0, spirit: 0 },
    holes: 0,
    refineMax: 0,
    supplyHealthPoints: 300,
    supplyManaPoints: 0,
    amount: 0,
    contentOrder: 218,
  }
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse([goods]))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  const items = await client.getShopGoods(4)

  const [path, init] = fetchMock.mock.calls[0] as [string, RequestInit]
  expect([init.method, path]).toEqual(["GET", "/api/shop/4"])
  expect(items).toEqual([
    makeItem({
      inventoryId: 0,
      itemId: "item-224",
      name: "300HP回復劑",
      category: "Consumable",
      consumable: "Supply",
      bonus: emptyBonus,
      refineMax: 0,
      supplyHealthPoints: 300,
      price: 14,
      contentOrder: 218,
    }),
  ])
})

const rebirthPreviewBody = {
  level: 62,
  requiredLevel: 100,
  available: false,
  retainPercent: 0,
  tiers: [{ level: 100, percent: 5 }],
  abilities: [
    { ability: "strength", current: 150, growth: 130, retained: 0, after: 20 },
    { ability: "intelligence", current: 10, growth: 0, retained: 0, after: 10 },
    { ability: "agility", current: 40, growth: 30, retained: 0, after: 10 },
    { ability: "spirit", current: 40, growth: 30, retained: 0, after: 10 },
    { ability: "maxHealthPoints", current: 1500, growth: 1250, retained: 0, after: 250 },
    { ability: "maxManaPoints", current: 300, growth: 240, retained: 0, after: 60 },
  ],
}

test("getRebirth_GetsThePreview", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(rebirthPreviewBody))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await expect(client.getRebirth()).resolves.toEqual(
    RebirthPreviewConverter.toVo(rebirthPreviewBody),
  )
  expect(fetchMock).toHaveBeenCalledWith("/api/rebirth", expect.objectContaining({ method: "GET" }))
})

test("rebirth_PostsWithoutABody", async () => {
  const body = {
    character: asApiDto(makeCharacter({ level: 1 })),
    retainPercent: 5,
    retained: [{ ability: "strength", amount: 23 }],
    offline: {
      events: [],
      summary: makeSummary(),
      eventsCoverAll: true,
      character: asApiDto(makeCharacter()),
      mercenary: null,
      waitSecondsLeft: 0,
      waitEvent: null,
      levelUp: null,
      areaStars: oneStar,
      activeMissions: [],
      offline: {
        awaySeconds: 0,
        capped: false,
        caughtUp: true,
        levelBefore: 180,
        items: [],
        discardedItems: 0,
        missions: [],
      },
    },
  }
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(body))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await expect(client.rebirth()).resolves.toEqual(RebirthResultConverter.toVo(body))
  const [path, init] = fetchMock.mock.calls[0] as [string, RequestInit]
  expect([path, init.method, init.body]).toEqual(["/api/rebirth", "POST", undefined])
})

// 大區編號來自內容檔，放進網址要編碼
test("AreaRequests_EncodeTheAreaId", async () => {
  const move = {
    character: makeCharacter(),
    waitSecondsLeft: 0,
    waitEvent: null,
    areaStars: oneStar,
    activeMissions: [],
    offline: settledBody,
  }
  const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(jsonResponse(move)))
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })

  await client.selectStars("a/b 1", 2)
  await client.liberate("a/b 1")

  expect((fetchMock.mock.calls as [string, RequestInit][]).map(([path]) => path)).toEqual([
    "/api/world/areas/a%2Fb%201/stars",
    "/api/world/areas/a%2Fb%201/liberation",
  ])
})

test("LockPayload_PreservesExplicitFalse", async () => {
  const fetchMock = vi
    .fn()
    .mockImplementation((path: string) =>
      Promise.resolve(jsonResponse(path.startsWith("/api/pets") ? makePets() : makeInventory())),
    )
  const client = createApiClient({ fetch: fetchMock, onUnauthorized: vi.fn() })
  await client.setPetLocked(12, false)
  await client.setEquipmentLocked(34, false)
  await client.setPetLocked(13, true)
  await client.setEquipmentLocked(35, true)
  expect(
    (fetchMock.mock.calls as [string, RequestInit][]).map(([path, init]) => [
      init.method,
      path,
      JSON.parse(init.body as string),
    ]),
  ).toEqual([
    ["POST", "/api/pets/lock", { petId: 12, locked: false }],
    ["POST", "/api/inventory/lock", { inventoryId: 34, locked: false }],
    ["POST", "/api/pets/lock", { petId: 13, locked: true }],
    ["POST", "/api/inventory/lock", { inventoryId: 35, locked: true }],
  ])
})
