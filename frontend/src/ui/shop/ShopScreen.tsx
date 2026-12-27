import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react"
import { ApiError, type ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import type { InventoryItem, InventoryVo } from "../../game/inventory"
import { shopOf, shops } from "../../game/shop"
import { purchaseFailureText, purchaseNotice } from "../../game/shopMenu"
import {
  ShopLeaveMilliseconds,
  ShopNoticeMilliseconds,
  ShopZoomMilliseconds,
} from "../../motion/timings"
import { createShopMenuBook, type MenuBookFactory } from "../../render/shopMenuBook"
import { BackButton } from "../companions/BackButton"
import { useStage } from "../stage/stageContext"
import { ActionWait } from "../feedback/ActionWait"
import { LoadFailurePopup } from "../feedback/LoadFailurePopup"
import { LoadingStatus } from "../feedback/LoadingStatus"
import { FailurePopup } from "../feedback/FailurePopup"
import { reloadCharacter } from "../feedback/reloadCharacter"
import { useActionFeedback } from "../feedback/useActionFeedback"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import { preloadImages } from "../stage/preloadImages"
import { shopInteriorImages } from "../stage/screenImages"
import purse from "../../assets/town/purse.webp"
import { shopBackground, shopKeeper } from "./shopImages"
import { ShopInterior } from "./ShopInterior"
import "../inn/InnScreen.css"
import "./ShopScreen.css"
import "./ShopInterior.css"

export type { MenuBookFactory } from "../../render/shopMenuBook"

export type ShopScreenApi = Pick<
  ApiClient,
  "getMyCharacter" | "getInventory" | "getShopGoods" | "buy"
>

export type ShopArrival = { readonly level: number; readonly itemId: string }

type Props = {
  api: ShopScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 從鐵舖來：直接開到那一家、菜單翻開、那件的購買卡開著，店列表到不了
  arrival?: ShopArrival | null
  // 店列表左上「市集」：回市集；從鐵舖來的在店裡按「鐵舖」回鐵舖
  onBack: () => void
  // 菜單的翻書動畫（測試換成不播動畫的版本）
  createMenuBook?: MenuBookFactory
}

type ShopData = { readonly character: CharacterVo; readonly inventory: InventoryVo }
type Load = ShopData | "failed" | null

// 點卡片時卡片在舞台上的位置，背景從這裡放大到上半部
type Zoom = {
  readonly level: number
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}
// 讀過的店不重讀；讀取失敗的店按「再試一次」重讀
type GoodsByLevel = Readonly<Record<number, readonly InventoryItem[] | "failed">>

const loadAll = async (api: ShopScreenApi): Promise<ShopData> => {
  const [character, inventory] = await Promise.all([api.getMyCharacter(), api.getInventory()])
  if (character === null) throw new Error("沒有角色")
  return { character, inventory }
}

const ScrollArrow = ({ direction, testId }: { direction: "up" | "down"; testId: string }) => (
  <div className={`shop__arrow shop__arrow--${direction}`} aria-hidden="true" data-testid={testId}>
    <svg width="12" height="12" viewBox="0 0 24 24">
      <path d="M5 9l7 7 7-7" />
    </svg>
  </div>
)

export const Money = ({ data, className }: { data: ShopData | null; className: string }) => (
  <div className={className} aria-label="持有金錢">
    <img src={purse} alt="" aria-hidden="true" />
    <b>{data === null ? "" : formatNumber(data.character.money)}</b>
  </div>
)

// 商店頁（設計板 ShopFit）：商店街的店列表 → 進店（店長與櫃檯上的菜單）→ 翻開整頁選商品
export const ShopScreen = ({
  api,
  onCharacterChange,
  arrival = null,
  onBack,
  createMenuBook = createShopMenuBook,
}: Props) => {
  const stage = useStage()
  const [load, setLoad] = useState<Load>(null)
  const [attempt, setAttempt] = useState(0)
  const [zoom, setZoom] = useState<Zoom | null>(null)
  const [entered, setEntered] = useState<number | null>(arrival?.level ?? null)
  const [leaving, setLeaving] = useState(false)
  const [goods, setGoods] = useState<GoodsByLevel>({})
  const requested = useRef(new Set<number>())
  // 進店時列表捲到的位置，回列表時捲回去
  const listScrollTop = useRef(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const data = load !== null && load !== "failed" ? load : null
  const feedback = useActionFeedback()
  const [failure, setFailure] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // 店裡的圖（菜單、櫃檯）打開商店街才載，城鎮只預載店列表
  useEffect(() => {
    void preloadImages(shopInteriorImages())
  }, [])

  useEffect(() => {
    if (notice === null) return
    const timer = window.setTimeout(() => setNotice(null), ShopNoticeMilliseconds)
    return () => window.clearTimeout(timer)
  }, [notice])

  const changeCharacter = (character: CharacterVo) => {
    setLoad((current) =>
      current === null || current === "failed" ? current : { ...current, character },
    )
    onCharacterChange(character)
  }

  // 買：等待層收掉後換成新背包、重讀角色（讀不到留舊的）、跳提示；失敗跳失敗彈窗，購買卡留著
  const buy = async (item: InventoryItem, quantity: number): Promise<boolean> => {
    setNotice(null)
    const outcome = await feedback.run(async () => {
      const inventory = await api.buy(item.itemId, quantity)
      const character = await api.getMyCharacter().catch(() => null)
      return { inventory, character }
    })
    if (!outcome.ok) {
      const reasons = outcome.error instanceof ApiError ? outcome.error.reasons : null
      setFailure(purchaseFailureText(reasons, item.category))
      if (reasons?.includes("NOT_ENOUGH_MONEY")) void reloadCharacter(api, changeCharacter)
      return false
    }
    const { inventory, character } = outcome.value
    setLoad((current) =>
      current === null || current === "failed"
        ? current
        : { inventory, character: character ?? current.character },
    )
    if (character !== null) onCharacterChange(character)
    setNotice(purchaseNotice(item.name, quantity))
    return true
  }

  const loadGoods = (level: number) => {
    if (requested.current.has(level)) return
    requested.current.add(level)
    // 上次讀不到的先清掉：重讀回來前是讀取中，不會一進店就又跳讀取失敗
    setGoods((current) =>
      current[level] === "failed"
        ? Object.fromEntries(Object.entries(current).filter(([key]) => Number(key) !== level))
        : current,
    )
    api.getShopGoods(level).then(
      (items) => setGoods((current) => ({ ...current, [level]: items })),
      () => {
        requested.current.delete(level)
        setGoods((current) => ({ ...current, [level]: "failed" }))
      },
    )
  }

  const arrivalLevel = arrival?.level ?? null
  useEffect(() => {
    if (arrivalLevel !== null) loadGoods(arrivalLevel)
    // 只在打開時讀那一家的商品；讀取失敗由彈窗重試
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrivalLevel])

  const enter = (level: number, event: MouseEvent<HTMLButtonElement>) => {
    if (zoom !== null || entered !== null) return
    loadGoods(level)
    listScrollTop.current = listRef.current?.scrollTop ?? 0
    const card = event.currentTarget.getBoundingClientRect()
    const root = rootRef.current?.getBoundingClientRect() ?? card
    const scale = stage.scale || 1
    setZoom({
      level,
      x: (card.left - root.left) / scale,
      y: (card.top - root.top) / scale,
      w: card.width / scale,
      h: card.height / scale,
    })
  }

  useEffect(() => {
    if (zoom === null) return
    const timer = window.setTimeout(() => {
      setEntered(zoom.level)
      setZoom(null)
    }, ShopZoomMilliseconds)
    return () => window.clearTimeout(timer)
  }, [zoom])

  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => {
      setEntered(null)
      setLeaving(false)
    }, ShopLeaveMilliseconds)
    return () => window.clearTimeout(timer)
  }, [leaving])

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
  }, [api, attempt])

  const {
    ref: listRef,
    hints,
    onScroll,
    scrollTo,
  } = useScrollHints<HTMLUListElement>(`${stage.height}`)

  useLayoutEffect(() => {
    if (entered === null) scrollTo(listScrollTop.current)
  }, [entered, scrollTo])

  // 角色或背包讀不到：店裡、店外都跳同一個彈窗，背後維持讀取中
  const loadFailure = load === "failed" && (
    <LoadFailurePopup
      leave={arrival === null ? "town" : "close"}
      onRetry={() => {
        setLoad(null)
        setAttempt((count) => count + 1)
      }}
      onLeave={onBack}
    />
  )

  if (entered !== null) {
    const shop = shopOf(entered)
    return (
      <div className="shop" ref={rootRef} style={{ "--h": `${stage.height}px` } as CSSProperties}>
        <ShopInterior
          shop={shop}
          character={data?.character ?? null}
          loading={data === null}
          loadFailed={load === "failed"}
          inventory={data?.inventory ?? null}
          goods={goods[entered] ?? null}
          leaving={leaving}
          createMenuBook={createMenuBook}
          onRetryGoods={() => loadGoods(entered)}
          onBuy={buy}
          arrivalItemId={arrival?.itemId ?? null}
          onBack={arrival === null ? () => setLeaving(true) : onBack}
        />
        {notice !== null && (
          <div className="shop__notice" role="status">
            {notice}
          </div>
        )}
        <ActionWait feedback={feedback} />
        {failure !== null && <FailurePopup text={failure} onClose={() => setFailure(null)} />}
        {loadFailure}
      </div>
    )
  }

  return (
    <div
      className={`shop${zoom === null ? "" : " shop--zooming"}`}
      ref={rootRef}
      style={{ "--h": `${stage.height}px` } as CSSProperties}
    >
      <Money data={data} className="shop__money" />
      {data === null && <LoadingStatus />}
      <BackButton label="市集" onClick={onBack} />
      <h2 className="shop__title">
        <i />
        <span>商店街</span>
        <i />
      </h2>
      <ul
        ref={listRef}
        className="shop__list"
        aria-label="商店"
        onScroll={onScroll}
        {...hintAttributes(hints)}
      >
        {shops.map((shop) => (
          <li key={shop.level}>
            <button
              type="button"
              className="shop__card"
              aria-label={`Lv ${shop.level} ${shop.name}`}
              style={{ "--bg": `url(${shopBackground(shop.level)})` } as CSSProperties}
              onClick={(event) => enter(shop.level, event)}
            >
              <span className="shop__card-background" aria-hidden="true" />
              <span className="shop__card-keeper" aria-hidden="true">
                <img src={shopKeeper(shop.level)} alt="" />
              </span>
              <span className="shop__card-text">
                <span className="shop__level">Lv {shop.level}</span>
                <span className="shop__card-name">{shop.name}</span>
                <span className="shop__card-keeper-name">{shop.keeper}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {hints.top && <ScrollArrow direction="up" testId="shops-up" />}
      {hints.bottom && <ScrollArrow direction="down" testId="shops-down" />}
      {zoom !== null && (
        <div
          className="shop__zoom"
          aria-hidden="true"
          style={
            {
              "--bg": `url(${shopBackground(zoom.level)})`,
              "--x": `${zoom.x}px`,
              "--y": `${zoom.y}px`,
              "--w": `${zoom.w}px`,
              "--zh": `${zoom.h}px`,
            } as CSSProperties
          }
        />
      )}
      {loadFailure}
    </div>
  )
}
