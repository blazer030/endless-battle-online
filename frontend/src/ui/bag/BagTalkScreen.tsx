import { useEffect, useRef, useState } from "react"
import type { ApiClient } from "../../api/client"
import armory from "../../assets/bag/armory.webp"
import {
  readSortPreferences,
  sortFor,
  toggleSort,
  writeSortPreferences,
  type SortKey,
  type SortPreferences,
  type SortStorage,
} from "../../game/bag"
import { slotCategory } from "../../game/bagCard"
import { bagBackLabel, placeBehind, type BagPlace } from "../../game/bagPlaces"
import type { BatchSelection } from "../../game/batchSale"
import type { AdventureOfflineVo } from "../../game/battleEvents"
import type { CharacterVo } from "../../game/character"
import type { EquipmentSlot, ItemCategory } from "../../game/inventory"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { BackButton } from "../kit/BackButton"
import { MoneyPill } from "../kit/MoneyPill"
import { TopBar } from "../kit/TopBar"
import { BagPage } from "./BagPage"
import { BagTalkLayer, type BagStep } from "./BagTalkLayer"
import { EquipmentPage, type BagData } from "./EquipmentPage"
import { PickListPanel } from "./PickListPanel"

export type BagScreenApi = Pick<
  ApiClient,
  | "getInventory"
  | "getMyCharacter"
  | "equip"
  | "unequip"
  | "useItem"
  | "sell"
  | "sellBatch"
  | "expandBag"
>

type Props = {
  api: BagScreenApi
  character: CharacterVo
  // 伺服器確認過的角色交給外層保管，離開時顯示
  onCharacterChange: (character: CharacterVo) => void
  // 使用道具前先結算了冒險：把那份報告交出去，進冒險頁時再顯示
  onAdventureSettled?: (report: AdventureOfflineVo) => void
  onBack: () => void
  // 每個分類的排序記在本機；測試可換掉
  storage?: SortStorage
}

const entrance: BagStep = { kind: "entrance" }

// 取用 localStorage 本身也可能丟例外（隱私模式），放在呼叫裡由 readSortPreferences／writeSortPreferences 接住
const browserStorage: SortStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
}

const loadAll = async (api: BagScreenApi): Promise<BagData> => {
  const [inventory, character] = await Promise.all([api.getInventory(), api.getMyCharacter()])
  if (character === null) throw new Error("沒有角色")
  return { inventory, character }
}

// 背包：主角在入口問要整理裝備還是背包；道具卡、確認與結果都由主角在前層說
export const BagTalkScreen = ({
  api,
  character: initialCharacter,
  onCharacterChange,
  onBack,
  storage = browserStorage,
}: Props) => {
  const [data, setData] = useState<BagData | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [place, setPlace] = useState<BagPlace>({ kind: "entrance" })
  // 從入口進去過幾次
  const [visit, setVisit] = useState(0)
  // 換裝清單的部位與第幾次打開；收起後留著，淡出的過程才不會換成別的
  const [pickList, setPickList] = useState<{ slot: EquipmentSlot; visit: number }>({
    slot: "Weapon",
    visit: 0,
  })
  const [category, setCategory] = useState<ItemCategory>("Weapon")
  const [preferences, setPreferences] = useState<SortPreferences>(() =>
    readSortPreferences(storage),
  )
  // 批次賣出選中的格子；null 是平常
  const [batch, setBatch] = useState<BatchSelection | null>(null)
  const [step, setStep] = useState<BagStep | null>(null)
  // 主角說過幾次結果
  const serial = useRef(0)
  const nextSerial = () => {
    serial.current += 1
    return serial.current
  }

  const speaking = step ?? (place.kind === "entrance" ? entrance : null)
  const isEntrance = speaking?.kind === "entrance"
  // 說完之後內容留著，淡出的過程才不會變空
  const [lastSpoken, setLastSpoken] = useState<BagStep>(entrance)
  if (speaking !== null && speaking !== lastSpoken) setLastSpoken(speaking)

  useEffect(() => {
    let isCurrent = true
    loadAll(api).then(
      (loaded) => {
        if (!isCurrent) return
        setData(loaded)
        onCharacterChange(loaded.character)
      },
      () => {
        if (isCurrent) setStep({ kind: "loadFailure", serial: nextSerial() })
      },
    )
    return () => {
      isCurrent = false
    }
    // onCharacterChange 每次重繪都可能是新的函式，只在打開與重試時讀
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, loadAttempt])

  const chooseSort = (sorted: ItemCategory, key: SortKey) => {
    const next = { ...preferences, [sorted]: toggleSort(sortFor(preferences, sorted), key) }
    setPreferences(next)
    writeSortPreferences(storage, next)
  }

  const goBack = () => {
    const behind = placeBehind(place)
    if (behind === null) {
      onBack()
      return
    }
    setPlace(behind)
    setBatch(null)
  }

  return (
    <div className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]">
      <div
        className="absolute inset-0 bg-cover bg-top"
        style={{ backgroundImage: `url(${armory})` }}
      />
      {/* 入口時前層蓋著整個舞台，頂列要在它上面才按得到 */}
      <div
        className={`absolute inset-x-0 top-0 ${isEntrance ? "z-1" : ""}`}
        inert={speaking !== null && !isEntrance}
        data-testid="bag-top-bar"
      >
        <TopBar>
          <BackButton label={bagBackLabel(place)} onClick={goBack} />
          <MoneyPill amount={data?.character.money ?? null} />
        </TopBar>
      </div>
      <BagTalkLayer
        open={speaking !== null}
        step={speaking ?? lastSpoken}
        character={data?.character ?? initialCharacter}
        data={data}
        actions={{
          openPlace: (kind) => {
            setVisit((count) => count + 1)
            setPlace({ kind })
          },
          retry: () => {
            setStep(null)
            setLoadAttempt((count) => count + 1)
          },
          leave: onBack,
          chooseOnCard: (action) => {
            if (action === "cancel") setStep(null)
          },
        }}
      >
        <EquipmentPage
          open={place.kind === "equipment"}
          data={data}
          visit={visit}
          onSelect={(slot) => {
            setPickList((current) => ({ slot, visit: current.visit + 1 }))
            setPlace({ kind: "pickList", slot })
          }}
        />
        {data !== null && (
          <PickListPanel
            open={place.kind === "pickList"}
            {...pickList}
            data={data}
            sort={sortFor(preferences, slotCategory(pickList.slot))}
            onSort={(key) => chooseSort(slotCategory(pickList.slot), key)}
            onOpenItem={(item, location) =>
              setStep({ kind: "card", item, location, origin: "pickList" })
            }
          />
        )}
        <BagPage
          open={place.kind === "bag"}
          data={data}
          visit={visit}
          category={category}
          sort={sortFor(preferences, category)}
          onSelectCategory={setCategory}
          onSort={(key) => chooseSort(category, key)}
          batch={batch}
          onBatchChange={setBatch}
          onSellBatch={() => undefined}
          openedId={speaking?.kind === "card" ? speaking.item.inventoryId : null}
          onOpenItem={(item) => setStep({ kind: "card", item, location: "bag", origin: "bag" })}
          onExpand={() => undefined}
        />
      </BagTalkLayer>
      {data === null && speaking?.kind !== "loadFailure" && <LoadingStatus />}
    </div>
  )
}
