import type { Account } from "../game/account"
import type { AdventurePotions } from "../game/adventureSettings"
import type { AdvanceVo, AdventureOfflineVo, MoveVo } from "../game/battleEvents"
import type { BattleSimulationVo, SimulationTarget } from "../game/battleSimulation"
import type { JobChoiceVo, SkillOverviewVo, SkillSlotCommand } from "../game/skillOverview"
import type { WorldAreaVo } from "../game/world"
import type { BuffVo } from "../game/buffs"
import type { InnBookVo, InnVo } from "../game/inn"
import type { RebirthPreviewVo, RebirthResultVo } from "../game/rebirth"
import type { HonourShopVo } from "../game/honour"
import type { MercenaryHireVo, MercenaryOverviewVo } from "../game/mercenaries"
import type { PetFeedVo, PetsVo } from "../game/pets"
import type { MissionBoardVo, MissionCompletionVo } from "../game/missions"
import type {
  ForgeResultVo,
  RecipeVo,
  RefineStoneSource,
  SynthesisVo,
  UnsocketVo,
} from "../game/forge"
import type {
  EquipmentSlot,
  InventoryItem,
  InventoryVo,
  ItemCategory,
  ItemUseVo,
} from "../game/inventory"
import type { AdventureSettings, CharacterVo, CreateCharacterCommand } from "../game/character"
import type { CreationOptionsVo } from "../game/creationOptions"
import type { InfoJobVo } from "../game/infoJobs"
import type { InfoGuideVo } from "../game/infoGuide"
import type { InfoItemsVo } from "../game/infoItems"
import type { InfoMonstersVo } from "../game/infoMonsters"
import type { JobVo } from "../game/jobBook"
import type { StatBreakdownVo } from "../game/statBreakdown"
import { RequestTimeoutMilliseconds } from "../motion/timings"
import { clearAccessToken, readAccessToken, saveAccessToken } from "./authStorage"
import { parseArray } from "./parse"
import { AccountConverter } from "./accountData"
import {
  AdvanceConverter,
  AdventureOfflineConverter,
  AdventurePotionsConverter,
  MoveConverter,
} from "./adventureData"
import {
  AdventureSettingsConverter,
  CharacterConverter,
  CreateCharacterConverter,
  StatBreakdownConverter,
} from "./characterData"
import {
  ForgeResultConverter,
  RecipeConverter,
  RefineStonesConverter,
  StoneRecipesConverter,
  SynthesisConverter,
  UnsocketConverter,
} from "./forgeData"
import { InventoryConverter, ItemUseConverter, ShopGoodsConverter } from "./inventoryData"
import {
  HonourShopConverter,
  MercenaryHireConverter,
  MercenaryOverviewConverter,
  PetFeedConverter,
  PetsConverter,
} from "./companionData"
import { BuffConverter, InnBookConverter, InnConverter } from "./lodgingData"
import { RebirthPreviewConverter, RebirthResultConverter } from "./rebirthData"
import { MissionBoardConverter, MissionCompletionConverter } from "./missionData"
import { CreationOptionsConverter, JobConverter } from "./publicData"
import { BattleSimulationConverter } from "./simulationData"
import { JobChoiceConverter, SkillOverviewConverter, SkillSlotsConverter } from "./skillData"
import { InfoJobConverter } from "./infoData"
import { InfoGuideConverter } from "./infoGuideData"
import { InfoItemsConverter } from "./infoItemData"
import { InfoMonstersConverter } from "./infoMonsterData"
import { WorldConverter } from "./worldData"

export class ApiError extends Error {
  readonly status: number
  // ProblemDetails 的 reasons 擴充欄位：原因代碼；顯示的文字由前端依代碼決定（見 game/errorText.ts）
  readonly reasons: string[]

  constructor(status: number, reasons: string[] = []) {
    // message 只給除錯與紀錄看
    super(reasons.length > 0 ? reasons.join(",") : `HTTP ${status}`)
    this.status = status
    this.reasons = reasons
    this.name = "ApiError"
  }
}

export type ApiClient = {
  register: (username: string, password: string) => Promise<void>
  login: (username: string, password: string) => Promise<void>
  getMyCharacter: () => Promise<CharacterVo | null>
  getAccount: () => Promise<Account>
  createCharacter: (command: CreateCharacterCommand) => Promise<CharacterVo>
  advance: () => Promise<AdvanceVo>
  getAdventurePotions: () => Promise<AdventurePotions>
  // 進冒險頁（與回到前景）時的離線結算，回應多了離開期間報告
  enterAdventure: () => Promise<AdventureOfflineVo>
  // 進遊戲時的補算：回應同離線結算，但不會開始冒險
  catchUp: () => Promise<AdventureOfflineVo>
  // 不用登入的公開資料
  getPublicJobs: () => Promise<JobVo[]>
  getInfoJobs: () => Promise<InfoJobVo[]>
  getInfoMonsters: () => Promise<InfoMonstersVo>
  getInfoItems: () => Promise<InfoItemsVo>
  getInfoGuide: () => Promise<InfoGuideVo>
  getCreationOptions: () => Promise<CreationOptionsVo>
  getJobs: () => Promise<JobChoiceVo[]>
  changeJob: (jobId: string) => Promise<CharacterVo>
  getSkills: () => Promise<SkillOverviewVo>
  learnSkill: (skillId: string) => Promise<SkillOverviewVo>
  setSkillSlots: (slots: SkillSlotCommand[]) => Promise<SkillOverviewVo>
  getWorld: () => Promise<WorldAreaVo[]>
  moveTo: (placeId: number, subPlace: number | null) => Promise<MoveVo>
  // 跟指定的怪物模擬打一場，什麼都不會改變
  simulateBattle: (target: SimulationTarget) => Promise<BattleSimulationVo>
  // 換大區的星數；人在那個大區時同移動，還沒播的戰鬥不算數
  selectStars: (areaId: string, stars: number) => Promise<MoveVo>
  // 完成大區下一顆星的解放任務
  liberate: (areaId: string) => Promise<MoveVo>
  getInventory: () => Promise<InventoryVo>
  setEquipmentLocked: (inventoryId: number, locked: boolean) => Promise<InventoryVo>
  equip: (inventoryId: number) => Promise<InventoryVo>
  unequip: (slot: EquipmentSlot) => Promise<InventoryVo>
  useItem: (inventoryId: number) => Promise<ItemUseVo>
  getShopGoods: (level: number) => Promise<InventoryItem[]>
  buy: (itemId: string, quantity: number) => Promise<InventoryVo>
  sell: (inventoryId: number, quantity: number) => Promise<InventoryVo>
  // 全部成功或全部不賣
  sellBatch: (sales: readonly { inventoryId: number; quantity: number }[]) => Promise<InventoryVo>
  // 用一張擴充券加大某一類背包
  expandBag: (inventoryId: number, category: ItemCategory) => Promise<InventoryVo>
  refine: (
    inventoryId: number,
    stoneInventoryId: number,
    useSafeStone: boolean,
  ) => Promise<ForgeResultVo>
  // hole 從 1 起算
  socket: (inventoryId: number, hole: number, stoneInventoryId: number) => Promise<ForgeResultVo>
  unsocket: (inventoryId: number, hole: number) => Promise<UnsocketVo>
  drill: (inventoryId: number) => Promise<ForgeResultVo>
  getRecipes: () => Promise<RecipeVo[]>
  getStoneRecipes: () => Promise<RecipeVo[]>
  getRefineStones: () => Promise<RefineStoneSource[]>
  synthesize: (recipeId: string, attempts: number) => Promise<SynthesisVo>
  getMissions: () => Promise<MissionBoardVo>
  acceptMission: (missionId: string) => Promise<MissionBoardVo>
  abandonMission: (missionId: string) => Promise<MissionBoardVo>
  completeMission: (missionId: string) => Promise<MissionCompletionVo>
  getPets: () => Promise<PetsVo>
  setPetLocked: (petId: number, locked: boolean) => Promise<PetsVo>
  carryPet: (petId: number) => Promise<PetsVo>
  storePet: (petId: number) => Promise<PetsVo>
  releasePet: (petId: number) => Promise<PetsVo>
  renamePet: (petId: number, name: string) => Promise<PetsVo>
  feedPet: (petId: number, foodId: string) => Promise<PetFeedVo>
  absorbPets: (petId: number, absorbedPetIds: readonly number[]) => Promise<PetsVo>
  getMercenaries: () => Promise<MercenaryOverviewVo>
  hireMercenary: (mercenaryId: string) => Promise<MercenaryHireVo>
  deployMercenary: (placeId: number) => Promise<MercenaryOverviewVo>
  restMercenary: () => Promise<MercenaryOverviewVo>
  renameMercenary: (name: string) => Promise<MercenaryOverviewVo>
  dismissMercenary: () => Promise<MercenaryOverviewVo>
  getHonourShop: () => Promise<HonourShopVo>
  exchangeHonour: (exchangeId: string) => Promise<HonourShopVo>
  updateSettings: (settings: AdventureSettings) => Promise<CharacterVo>
  // 能力明細：每個值與兩份傷害怎麼加總出來
  getStatBreakdown: () => Promise<StatBreakdownVo>
  // 只含還沒到期的密藥
  getBuffs: () => Promise<BuffVo[]>
  getInn: () => Promise<InnVo>
  bookInn: (roomId: string) => Promise<InnBookVo>
  // 預覽不結算；轉生會先結算冒險，回應帶那段離開期間
  getRebirth: () => Promise<RebirthPreviewVo>
  rebirth: () => Promise<RebirthResultVo>
}

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string")

// 錯誤回應只讀原因代碼；不是 JSON 或沒有 reasons 時為空清單
const readReasons = async (response: Response): Promise<string[]> => {
  try {
    const body: unknown = await response.json()
    if (
      typeof body === "object" &&
      body !== null &&
      "reasons" in body &&
      isStringArray(body.reasons)
    )
      return body.reasons
  } catch {
    // 內容不是 JSON
  }
  return []
}

export const createApiClient = (options: {
  fetch: typeof fetch
  onUnauthorized: () => void
  requestTimeoutMilliseconds?: number
}): ApiClient => {
  const send = async (path: string, method: string, body?: unknown): Promise<Response> => {
    const headers = new Headers()
    const token = readAccessToken()
    if (token !== null) headers.set("Authorization", `Bearer ${token}`)
    if (body !== undefined) headers.set("Content-Type", "application/json")

    const response = await options.fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      // 逾時會以 TimeoutError 拋出，不轉成 ApiError，由呼叫端當成一般連線錯誤
      signal: AbortSignal.timeout(options.requestTimeoutMilliseconds ?? RequestTimeoutMilliseconds),
    })
    if (response.ok) return response

    const reasons = await readReasons(response)
    if (response.status === 401) {
      clearAccessToken()
      options.onUnauthorized()
    }
    throw new ApiError(response.status, reasons)
  }

  const requestJson = async <T>(path: string, method: string, body?: unknown): Promise<T> =>
    (await send(path, method, body)).json() as Promise<T>

  const requestCharacter = async (path: string, method: string, body?: unknown) =>
    CharacterConverter.toVo(await requestJson<unknown>(path, method, body))

  const requestPets = async (path: string, method: string, body?: unknown) =>
    PetsConverter.toVo(await requestJson<unknown>(path, method, body))

  const requestMercenaries = async (path: string, method: string, body?: unknown) =>
    MercenaryOverviewConverter.toVo(await requestJson<unknown>(path, method, body))

  const requestMissions = async (path: string, method: string, body?: unknown) =>
    MissionBoardConverter.toVo(await requestJson<unknown>(path, method, body))

  const requestForge = async (path: string, method: string, body?: unknown) =>
    ForgeResultConverter.toVo(await requestJson<unknown>(path, method, body))

  const requestInventory = async (path: string, method: string, body?: unknown) =>
    InventoryConverter.toVo(await requestJson<unknown>(path, method, body))

  return {
    register: async (username, password) => {
      await send("/api/accounts/register", "POST", { username, password })
    },
    login: async (username, password) => {
      const { accessToken } = await requestJson<{ accessToken: string }>(
        "/api/accounts/login",
        "POST",
        { username, password },
      )
      saveAccessToken(accessToken)
    },
    getAccount: async () =>
      AccountConverter.toVo(await requestJson<unknown>("/api/accounts/me", "GET")),
    getMyCharacter: async () => {
      try {
        return await requestCharacter("/api/characters/me", "GET")
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null
        throw error
      }
    },
    createCharacter: (command) =>
      requestCharacter("/api/characters", "POST", CreateCharacterConverter.toDto(command)),
    advance: async () =>
      AdvanceConverter.toVo(await requestJson<unknown>("/api/adventure/advance", "POST")),
    getAdventurePotions: async () =>
      AdventurePotionsConverter.toVo(await requestJson<unknown>("/api/adventure/potions", "GET")),
    enterAdventure: async () =>
      AdventureOfflineConverter.toVo(await requestJson<unknown>("/api/adventure/offline", "POST")),
    catchUp: async () =>
      AdventureOfflineConverter.toVo(await requestJson<unknown>("/api/adventure/catch-up", "POST")),
    getPublicJobs: async () =>
      parseArray(await requestJson<unknown>("/api/public/jobs", "GET"), "jobs", (item, path) =>
        JobConverter.toVo(item, path),
      ),
    getInfoJobs: async () =>
      parseArray(await requestJson<unknown>("/api/public/info/jobs", "GET"), "jobs", (item, path) =>
        InfoJobConverter.toVo(item, path),
      ),
    getInfoMonsters: async () =>
      InfoMonstersConverter.toVo(
        await requestJson<unknown>("/api/public/info/monsters", "GET"),
        "monsters",
      ),
    getInfoItems: async () =>
      InfoItemsConverter.toVo(await requestJson<unknown>("/api/public/info/items", "GET"), "items"),
    getInfoGuide: async () =>
      InfoGuideConverter.toVo(await requestJson<unknown>("/api/public/info/guide", "GET"), "guide"),
    getCreationOptions: async () =>
      CreationOptionsConverter.toVo(await requestJson<unknown>("/api/public/settings", "GET")),
    getJobs: async () =>
      parseArray(await requestJson<unknown>("/api/jobs", "GET"), "jobs", (item, path) =>
        JobChoiceConverter.toVo(item, path),
      ),
    changeJob: (jobId) => requestCharacter("/api/jobs/change", "POST", { jobId }),
    getSkills: async () =>
      SkillOverviewConverter.toVo(await requestJson<unknown>("/api/skills", "GET")),
    learnSkill: async (skillId) =>
      SkillOverviewConverter.toVo(
        await requestJson<unknown>("/api/skills/learn", "POST", { skillId }),
      ),
    setSkillSlots: async (slots) =>
      SkillOverviewConverter.toVo(
        await requestJson<unknown>("/api/skills/slots", "PUT", SkillSlotsConverter.toDto(slots)),
      ),
    getWorld: async () =>
      parseArray(await requestJson<unknown>("/api/world", "GET"), "world", (item, path) =>
        WorldConverter.toVo(item, path),
      ),
    moveTo: async (placeId, subPlace) =>
      MoveConverter.toVo(
        await requestJson<unknown>("/api/world/location", "PUT", { placeId, subPlace }),
      ),
    simulateBattle: async ({ placeId, subPlace, monsterId }) =>
      BattleSimulationConverter.toVo(
        await requestJson<unknown>("/api/adventure/simulations", "POST", {
          placeId,
          subPlace,
          monsterId,
        }),
      ),
    selectStars: async (areaId, stars) =>
      MoveConverter.toVo(
        await requestJson<unknown>(`/api/world/areas/${encodeURIComponent(areaId)}/stars`, "PUT", {
          stars,
        }),
      ),
    liberate: async (areaId) =>
      MoveConverter.toVo(
        await requestJson<unknown>(
          `/api/world/areas/${encodeURIComponent(areaId)}/liberation`,
          "POST",
        ),
      ),
    getInventory: () => requestInventory("/api/inventory", "GET"),
    setEquipmentLocked: (inventoryId, locked) =>
      requestInventory("/api/inventory/lock", "POST", { inventoryId, locked }),
    equip: (inventoryId) => requestInventory("/api/inventory/equip", "POST", { inventoryId }),
    unequip: (slot) => requestInventory("/api/inventory/unequip", "POST", { slot }),
    useItem: async (inventoryId) =>
      ItemUseConverter.toVo(
        await requestJson<unknown>("/api/inventory/use", "POST", { inventoryId }),
      ),
    getShopGoods: async (level) =>
      parseArray(
        await requestJson<unknown>(`/api/shop/${level}`, "GET"),
        "shopGoods",
        (item, path) => ShopGoodsConverter.toVo(item, path),
      ),
    buy: (itemId, quantity) => requestInventory("/api/shop/buy", "POST", { itemId, quantity }),
    sell: (inventoryId, quantity) =>
      requestInventory("/api/shop/sell", "POST", { inventoryId, quantity }),
    sellBatch: (sales) => requestInventory("/api/shop/sell-batch", "POST", { sales }),
    expandBag: (inventoryId, category) =>
      requestInventory("/api/inventory/expand", "POST", { inventoryId, category }),
    refine: (inventoryId, stoneInventoryId, useSafeStone) =>
      requestForge("/api/forge/refine", "POST", {
        inventoryId,
        stoneInventoryId,
        useSafeStone,
      }),
    socket: (inventoryId, hole, stoneInventoryId) =>
      requestForge("/api/forge/socket", "POST", {
        inventoryId,
        hole,
        stoneInventoryId,
      }),
    unsocket: async (inventoryId, hole) =>
      UnsocketConverter.toVo(
        await requestJson<unknown>("/api/forge/unsocket", "POST", { inventoryId, hole }),
      ),
    drill: (inventoryId) => requestForge("/api/forge/drill", "POST", { inventoryId }),
    getRecipes: async () =>
      parseArray(await requestJson<unknown>("/api/forge/recipes", "GET"), "recipes", (item, path) =>
        RecipeConverter.toVo(item, path),
      ),
    getStoneRecipes: async () =>
      StoneRecipesConverter.toVo(await requestJson<unknown>("/api/forge/stone-recipes", "GET")),
    getRefineStones: async () =>
      RefineStonesConverter.toVo(await requestJson<unknown>("/api/forge/refine-stones", "GET")),
    synthesize: async (recipeId, attempts) =>
      SynthesisConverter.toVo(
        await requestJson<unknown>("/api/forge/synthesize", "POST", { recipeId, attempts }),
      ),
    getMissions: () => requestMissions("/api/missions", "GET"),
    acceptMission: (missionId) => requestMissions("/api/missions/accept", "POST", { missionId }),
    abandonMission: (missionId) => requestMissions("/api/missions/abandon", "POST", { missionId }),
    completeMission: async (missionId) =>
      MissionCompletionConverter.toVo(
        await requestJson<unknown>("/api/missions/complete", "POST", { missionId }),
      ),
    getPets: () => requestPets("/api/pets", "GET"),
    setPetLocked: (petId, locked) => requestPets("/api/pets/lock", "POST", { petId, locked }),
    carryPet: (petId) => requestPets("/api/pets/carry", "POST", { petId }),
    storePet: (petId) => requestPets("/api/pets/store", "POST", { petId }),
    releasePet: (petId) => requestPets("/api/pets/release", "POST", { petId }),
    renamePet: (petId, name) => requestPets("/api/pets/rename", "POST", { petId, name }),
    feedPet: async (petId, foodId) =>
      PetFeedConverter.toVo(
        await requestJson<unknown>("/api/pets/feed", "POST", { petId, foodId }),
      ),
    absorbPets: (petId, absorbedPetIds) =>
      requestPets("/api/pets/absorb", "POST", { petId, absorbedPetIds }),
    getMercenaries: () => requestMercenaries("/api/mercenaries", "GET"),
    hireMercenary: async (mercenaryId) =>
      MercenaryHireConverter.toVo(
        await requestJson<unknown>("/api/mercenaries/hire", "POST", { mercenaryId }),
      ),
    deployMercenary: (placeId) =>
      requestMercenaries("/api/mercenaries/deploy", "POST", { placeId }),
    restMercenary: () => requestMercenaries("/api/mercenaries/rest", "POST"),
    renameMercenary: (name) => requestMercenaries("/api/mercenaries/rename", "POST", { name }),
    dismissMercenary: () => requestMercenaries("/api/mercenaries/dismiss", "POST"),
    getHonourShop: async () =>
      HonourShopConverter.toVo(await requestJson<unknown>("/api/honour", "GET")),
    exchangeHonour: async (exchangeId) =>
      HonourShopConverter.toVo(
        await requestJson<unknown>("/api/honour/exchange", "POST", { exchangeId }),
      ),
    getStatBreakdown: async () =>
      StatBreakdownConverter.toVo(
        await requestJson<unknown>("/api/characters/me/stat-breakdown", "GET"),
      ),
    getBuffs: async () =>
      parseArray(
        await requestJson<unknown>("/api/characters/me/buffs", "GET"),
        "buffs",
        (item, path) => BuffConverter.toVo(item, path),
      ),
    getInn: async () => InnConverter.toVo(await requestJson<unknown>("/api/inn", "GET")),
    bookInn: async (roomId) =>
      InnBookConverter.toVo(await requestJson<unknown>("/api/inn/book", "POST", { roomId })),
    getRebirth: async () =>
      RebirthPreviewConverter.toVo(await requestJson<unknown>("/api/rebirth", "GET")),
    rebirth: async () =>
      RebirthResultConverter.toVo(await requestJson<unknown>("/api/rebirth", "POST")),
    updateSettings: (settings) =>
      requestCharacter(
        "/api/characters/me/settings",
        "PUT",
        AdventureSettingsConverter.toDto(settings),
      ),
  }
}
