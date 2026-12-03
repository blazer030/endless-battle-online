import { useEffect, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import type { InventoryVo } from "../../game/inventory"
import { shops } from "../../game/shop"
import { BackButton } from "../companions/BackButton"
import { useStage } from "../stage/stageContext"
import { Seal } from "../title/Seal"
import { hintAttributes, useScrollHints } from "../bag/useScrollHints"
import purse from "../../assets/town/purse.webp"
import { shopBackground, shopKeeper } from "./shopImages"
import "../inn/InnScreen.css"
import "./ShopScreen.css"

export type ShopScreenApi = Pick<
  ApiClient,
  "getMyCharacter" | "getInventory" | "getShopGoods" | "buy"
>

type Props = {
  api: ShopScreenApi
  character: CharacterVo
  onCharacterChange: (character: CharacterVo) => void
  // 店列表左上「市集」：回市集
  onBack: () => void
}

type ShopData = { readonly character: CharacterVo; readonly inventory: InventoryVo }
type Load = ShopData | "failed" | null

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
export const ShopScreen = ({ api, onCharacterChange, onBack }: Props) => {
  const stage = useStage()
  const [load, setLoad] = useState<Load>(null)
  const [attempt, setAttempt] = useState(0)
  const data = load !== null && load !== "failed" ? load : null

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
  } = useScrollHints<HTMLUListElement>(`${stage.height}|${load === "failed" ? "failed" : "list"}`)

  return (
    <div className="shop" style={{ "--h": `${stage.height}px` } as CSSProperties}>
      <Money data={data} className="shop__money" />
      <BackButton label="市集" onClick={onBack} />
      <h2 className="shop__title">
        <i />
        <span>商店街</span>
        <i />
      </h2>
      {load === "failed" ? (
        <div className="shop__failed" role="alert">
          <p>角色的資料讀不到。</p>
          <Seal
            className="shop__retry"
            label="再試一次"
            onClick={() => {
              setLoad(null)
              setAttempt((count) => count + 1)
            }}
          />
        </div>
      ) : (
        <>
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
                  style={{ "--bg": `url(${shopBackground(shop.level)})` } as CSSProperties}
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
        </>
      )}
    </div>
  )
}
