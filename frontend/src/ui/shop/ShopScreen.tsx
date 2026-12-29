import { useEffect, useRef, useState } from "react"
import street from "../../assets/shop/street.webp"
import { ApiError, type ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import type { InventoryItem, ItemCategory } from "../../game/inventory"
import { shopOf } from "../../game/shop"
import type { SourceVisitor } from "../../game/itemSources"
import {
  purchaseFailureTalk,
  shopBackLabel,
  successTalk,
  type ShopPlace,
  type ShopTalk,
} from "../../game/shopTalk"
import { ShopBackgroundFadeMilliseconds } from "../../motion/timings"
import { ActionWait } from "../feedback/ActionWait"
import { createAnswerOrder } from "../feedback/answerOrder"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { BackButton } from "../kit/BackButton"
import { MoneyPill } from "../kit/MoneyPill"
import { SceneBackground } from "../kit/SceneBackground"
import { TopBar } from "../kit/TopBar"
import { GoodsPanel } from "./GoodsPanel"
import { shopBackground } from "./shopImages"
import { ShopkeeperTalk, type ShopData, type Talk } from "./ShopkeeperTalk"
import { StreetPanel } from "./StreetPanel"

export type ShopScreenApi = Pick<
  ApiClient,
  "getMyCharacter" | "getInventory" | "getShopGoods" | "buy"
>

// 從別的畫面的取得方式來：哪一家店的哪一件，返回去哪裡
export type ShopArrival = {
  readonly level: number
  readonly itemId: string
  readonly visitor: SourceVisitor
}

type Props = {
  api: ShopScreenApi
  character: CharacterVo
  // 伺服器確認過的角色交給外層保管，離開時顯示
  onCharacterChange: (character: CharacterVo) => void
  // 從別的畫面來：直接在那一家店裡、開著那件的確認，到不了商店街
  arrival?: ShopArrival | null
  onBack: () => void
}

type GoodsFailure = Extract<Talk, { kind: "goodsFailure" }>
// 讀過的店不重讀；讀不到的下次進店或再試一次時重讀
type GoodsByLevel = Readonly<Record<number, readonly InventoryItem[] | GoodsFailure>>

const isFailure = (goods: GoodsByLevel[number] | undefined): goods is GoodsFailure =>
  goods !== undefined && "kind" in goods

const greeting: Talk = { kind: "greeting" }

const loadAll = async (api: ShopScreenApi): Promise<ShopData> => {
  const [character, inventory] = await Promise.all([api.getMyCharacter(), api.getInventory()])
  if (character === null) throw new Error("沒有角色")
  return { character, inventory }
}

// 商店街：選一間店，店長打過招呼就看商品；確認、結果與商品讀不到都由店長在前層說
export const ShopScreen = ({ api, onCharacterChange, arrival = null, onBack }: Props) => {
  const visitor = arrival?.visitor ?? null
  const [load, setLoad] = useState<ShopData | "failed" | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [place, setPlace] = useState<ShopPlace>(visitor !== null ? "inside" : "street")
  // 回商店街後留著，淡出的過程才不會換成別家
  const [level, setLevel] = useState(arrival?.level ?? 1)
  const [visit, setVisit] = useState(0)
  const [category, setCategory] = useState<ItemCategory | null>(null)
  const [goods, setGoods] = useState<GoodsByLevel>({})
  const requested = useRef(new Set<number>())
  // 店長說過幾次結果
  const serial = useRef(0)
  const [talk, setTalk] = useState<Talk | null>(null)
  // 從鐵舖來要開的那件；商品到了就開它的確認，只開一次
  const [arrivalItemId, setArrivalItemId] = useState(arrival?.itemId ?? null)

  const feedback = useActionFeedback()
  const { unlessBusy } = feedback

  const data = load === "failed" ? null : load
  const isInside = place === "inside"
  const levelGoods = goods[level]
  const shownGoods =
    data === null || levelGoods === undefined || isFailure(levelGoods)
      ? null
      : { ...data, items: levelGoods }
  if (arrivalItemId !== null && shownGoods !== null) {
    setArrivalItemId(null)
    const item = shownGoods.items.find(({ itemId }) => itemId === arrivalItemId)
    if (item !== undefined) {
      setCategory(item.category)
      setTalk({ kind: "confirmation", item, quantity: 1, serial: 0 })
    }
  }
  // 角色或背包讀不到時由彈窗說，店長不說話
  const goodsFailure = isInside && data !== null && isFailure(levelGoods) ? levelGoods : null
  const speaking = load === "failed" ? null : (goodsFailure ?? talk)
  // 說完之後內容留著，淡出的過程才不會變空
  const [lastSpoken, setLastSpoken] = useState<Talk>(greeting)
  if (speaking !== null && speaking !== lastSpoken) setLastSpoken(speaking)
  const isGreeting = talk?.kind === "greeting" && goodsFailure === null

  useEffect(() => {
    let isCurrent = true
    loadAll(api).then(
      (loaded) => {
        if (!isCurrent) return
        setLoad(loaded)
        onCharacterChange(loaded.character)
      },
      () => {
        if (isCurrent) setLoad("failed")
      },
    )
    return () => {
      isCurrent = false
    }
    // onCharacterChange 每次重繪都是新的函式，只在打開與重試時讀
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, loadAttempt])

  const nextSerial = () => {
    serial.current += 1
    return serial.current
  }

  const loadGoods = (shopLevel: number) => {
    if (requested.current.has(shopLevel)) return
    requested.current.add(shopLevel)
    const keep = (answer: readonly InventoryItem[] | GoodsFailure) =>
      setGoods((current) => ({ ...current, [shopLevel]: answer }))
    // 上次讀不到的先清掉，重讀回來前是讀取中
    setGoods((current) =>
      Object.fromEntries(
        Object.entries(current).filter(
          ([key, answer]) => Number(key) !== shopLevel || !isFailure(answer),
        ),
      ),
    )
    api.getShopGoods(shopLevel).then(keep, () => {
      requested.current.delete(shopLevel)
      keep({ kind: "goodsFailure", serial: nextSerial() })
    })
  }

  const arrivalLevel = arrival?.level ?? null
  useEffect(() => {
    if (arrivalLevel !== null) loadGoods(arrivalLevel)
    // 只在打開時讀那一家的商品；讀不到由店長問要不要重試
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrivalLevel])

  const enter = (shopLevel: number) => {
    loadGoods(shopLevel)
    setLevel(shopLevel)
    setVisit((count) => count + 1)
    setCategory(null)
    setPlace("inside")
    setTalk(greeting)
  }

  const confirm = (item: InventoryItem) =>
    setTalk({ kind: "confirmation", item, quantity: 1, serial: nextSerial() })

  // 離開後才回來的角色不交上去，可能比外面的舊
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const changeCharacter = (character: CharacterVo) => {
    if (!alive.current) return
    setLoad((current) =>
      current === null || current === "failed" ? current : { ...current, character },
    )
    onCharacterChange(character)
  }

  const showOutcome = (speech: ShopTalk) =>
    setTalk({ kind: "outcome", speech, serial: nextSerial() })

  // 重讀的角色可能比後來那次購買的晚回來
  const [sendCharacterRead] = useState(createAnswerOrder)
  const isBuying = useRef(false)
  const afterBuying = useRef<(() => void)[]>([])

  const reloadMoney = () => {
    const inOrder = sendCharacterRead()
    void reloadCharacter(api, (character) => {
      const apply = () => inOrder(() => changeCharacter(character))
      // 等待結果時金錢變了，畫面上的數量與總價會跟送出的不一樣
      if (isBuying.current) afterBuying.current.push(apply)
      else apply()
    })
  }

  const buy = async (item: InventoryItem, quantity: number) => {
    const answer = await feedback.run(async () => {
      isBuying.current = true
      const inventory = await api.buy(item.itemId, quantity)
      const inOrder = sendCharacterRead()
      // 讀不到就維持原來的金錢
      const character = await api.getMyCharacter().catch(() => null)
      return { inventory, character, inOrder }
    })
    isBuying.current = false
    if (answer.ok) {
      const { inventory, character, inOrder } = answer.value
      setLoad((current) =>
        current === null || current === "failed" ? current : { ...current, inventory },
      )
      if (character !== null) inOrder(() => changeCharacter(character))
    }
    for (const apply of afterBuying.current.splice(0)) apply()
    if (answer.ok) {
      showOutcome(successTalk(level, item, quantity))
      return
    }
    const reasons = answer.error instanceof ApiError ? answer.error.reasons : null
    showOutcome(purchaseFailureTalk(level, item, reasons))
    if (reasons?.includes("NOT_ENOUGH_MONEY")) reloadMoney()
  }

  const goBack = () => {
    if (!isInside || visitor !== null) {
      onBack()
      return
    }
    setPlace("street")
    setTalk(null)
  }

  const shop = shopOf(level)
  const isLoading = load !== "failed" && (load === null || (isInside && levelGoods === undefined))

  return (
    <div className="absolute inset-0 overflow-clip bg-secondary-900 font-[family-name:var(--font-ui)]">
      <SceneBackground picture={street} talking={speaking !== null} />
      <SceneBackground
        picture={shopBackground(level)}
        talking={speaking !== null}
        shown={isInside}
        fade={ShopBackgroundFadeMilliseconds}
      />
      {/* 招呼時前層蓋著整個舞台，頂列要在它上面才按得到 */}
      <div
        className={`absolute inset-x-0 top-0 ${isGreeting ? "z-1" : ""}`}
        inert={speaking !== null && !isGreeting}
        data-testid="shop-top-bar"
      >
        <TopBar>
          <BackButton label={shopBackLabel(place, visitor)} onClick={goBack} />
          <MoneyPill amount={data?.character.money ?? null} />
        </TopBar>
      </div>
      <ShopkeeperTalk
        level={level}
        open={speaking !== null}
        talk={speaking ?? lastSpoken}
        leaveLabel={`回${shopBackLabel("inside", visitor)}`}
        data={data}
        onQuantityChange={(item, quantity) =>
          unlessBusy(() =>
            setTalk((current) =>
              current?.kind === "confirmation" ? { ...current, item, quantity } : current,
            ),
          )()
        }
        onBuy={(item, quantity) => void buy(item, quantity)}
        onClose={unlessBusy(() => setTalk(null))}
        onRetryGoods={() => {
          setTalk(null)
          loadGoods(level)
        }}
        onLeave={goBack}
      >
        {visitor === null && <StreetPanel open={!isInside} onEnter={enter} />}
        <GoodsPanel
          title={shop.name}
          open={isInside && !isGreeting}
          goods={shownGoods}
          category={category}
          visit={visit}
          onSelectCategory={setCategory}
          onSelect={confirm}
        />
      </ShopkeeperTalk>
      {isLoading && <LoadingStatus />}
      <ActionWait feedback={feedback} />
      {load === "failed" && (
        <LoadFailurePopup
          leave={visitor !== null ? "close" : "town"}
          onRetry={() => {
            setLoad(null)
            setLoadAttempt((count) => count + 1)
          }}
          onLeave={onBack}
        />
      )}
    </div>
  )
}
