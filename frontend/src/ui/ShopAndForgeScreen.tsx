import { useCallback, useEffect, useId, useState } from "react"
import { ApiError, type ApiClient } from "../api/client"
import { GenericErrorText } from "../game/errorText"
import {
  bonusText,
  canAfford,
  errorMessage,
  MaxShopLevel,
  maxBuyQuantity,
  MinShopLevel,
  requirementRows,
  shopCategories,
  type JobName,
} from "../game/inventory"
import type { InventoryVo, ItemCategory, ShopItemVo } from "../game/inventory"
import type { CharacterVo } from "../game/character"
import { formatNumber } from "../game/format"
import "./ShopAndForgeScreen.css"
import { ForgePage, type ForgeApi } from "./ForgePage"
import { QuantityStepper, Requirements, TabPanel, Tabs, type Mutate } from "./bagWidgets"
import { usePanelRefresh } from "./usePanelRefresh"

export type ShopAndForgeApi = Pick<
  ApiClient,
  "getInventory" | "getShop" | "buy" | "getMyCharacter" | keyof ForgeApi
>

type Props = {
  api: ShopAndForgeApi
  character: CharacterVo
  onCharacterChanged: (character: CharacterVo) => void
  jobNames?: readonly JobName[]
  // 戰報有掉落、喝藥水、捕捉或傭兵報告時遞增，開著的背包跟著重新載入
  refreshSignal?: number
  // 從城鎮直接打開某個子頁（例如旅館）
  initialPage?: SubPage
}

export type SubPage = "shop" | "forge"

const subPages: { id: SubPage; label: string }[] = [
  { id: "shop", label: "商店" },
  { id: "forge", label: "鍛造" },
]

const describeError = (error: unknown) =>
  error instanceof ApiError ? errorMessage(error.reasons) : GenericErrorText

export function ShopAndForgeScreen({
  api,
  character,
  onCharacterChanged,
  jobNames = [],
  refreshSignal = 0,
  initialPage = "shop",
}: Props) {
  const tabsId = useId()
  const [page, setPage] = useState<SubPage>(initialPage)
  const [inventory, setInventory] = useState<InventoryVo | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(
    () =>
      api.getInventory().then(
        (loaded) => {
          setInventory(loaded)
          setLoadError(false)
        },
        () => setLoadError(true),
      ),
    [api],
  )

  useEffect(() => {
    void load()
  }, [load])

  // 背景重載失敗就保留目前的內容，等下一次訊號
  usePanelRefresh(refreshSignal, () => {
    api.getInventory().then(setInventory, () => {})
  })

  // 同一時間只送一個請求
  const mutate: Mutate = async (action) => {
    setBusy(true)
    try {
      const outcome = await action()
      if (outcome.inventory !== undefined) setInventory(outcome.inventory)
      const updated = outcome.character ?? (await api.getMyCharacter().catch(() => null))
      if (updated !== null) onCharacterChanged(updated)
      return null
    } catch (error) {
      return describeError(error)
    } finally {
      setBusy(false)
    }
  }

  const renderPage = (current: InventoryVo) => {
    const shared = { character, busy, mutate, jobNames }
    switch (page) {
      case "shop":
        return <ShopPage api={api} {...shared} />
      case "forge":
        return (
          <ForgePage
            api={api}
            inventory={current}
            character={character}
            busy={busy}
            mutate={mutate}
          />
        )
    }
  }

  return (
    <div className="shop-forge">
      <Tabs
        id={tabsId}
        label="背包分頁"
        options={subPages}
        selected={page}
        onSelect={setPage}
        variant="pages"
      />
      <TabPanel tabsId={tabsId} selected={page}>
        {loadError ? (
          <div className="shop-forge__card">
            <p className="error" role="alert">
              無法載入背包。
            </p>
            <div className="actions">
              <button type="button" onClick={() => void load()}>
                重試
              </button>
            </div>
          </div>
        ) : inventory === null ? (
          <p className="shop-forge__empty">載入中…</p>
        ) : (
          renderPage(inventory)
        )}
      </TabPanel>
    </div>
  )
}

type PageProps = {
  api: ShopAndForgeApi
  character: CharacterVo
  busy: boolean
  mutate: Mutate
  jobNames: readonly JobName[]
}

const shopLevels = Array.from({ length: MaxShopLevel - MinShopLevel + 1 }, (_, index) => ({
  id: MinShopLevel + index,
  label: `Lv ${MinShopLevel + index}`,
}))

function ShopPage({ api, character, busy, mutate, jobNames }: PageProps) {
  const categoryTabsId = useId()
  const levelTabsId = useId()
  const [category, setCategory] = useState<ItemCategory>("Weapon")
  const [level, setLevel] = useState(MinShopLevel)
  const [items, setItems] = useState<ShopItemVo[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [error, setError] = useState<{ itemId: string; message: string } | null>(null)

  useEffect(() => {
    let isCurrent = true
    api.getShop(category, level).then(
      (loaded) => {
        if (!isCurrent) return
        setItems(loaded)
        setLoadError(false)
      },
      () => {
        if (isCurrent) setLoadError(true)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, category, level, attempt])

  const browse = (nextCategory: ItemCategory, nextLevel: number) => {
    setCategory(nextCategory)
    setLevel(nextLevel)
    setItems(null)
    setError(null)
  }

  const buy = async (item: ShopItemVo, quantity: number) => {
    setError(null)
    const message = await mutate(async () => ({ inventory: await api.buy(item.id, quantity) }))
    if (message === null) setQuantities((current) => ({ ...current, [item.id]: 1 }))
    else setError({ itemId: item.id, message })
  }

  return (
    <section className="shop-forge__card">
      <Tabs
        id={categoryTabsId}
        label="商店分類"
        options={shopCategories}
        selected={category}
        onSelect={(next) => browse(next, level)}
      />
      {/* 等級分頁放在分類的內容區裡，商品列表同時屬於兩者 */}
      <TabPanel tabsId={categoryTabsId} selected={category}>
        <Tabs
          id={levelTabsId}
          label="商店等級"
          options={shopLevels}
          selected={level}
          onSelect={(next) => browse(category, next)}
        />
        <TabPanel tabsId={levelTabsId} selected={level}>
          <p className="shop-forge__usage">{`金錢 ${formatNumber(character.money)}`}</p>
          {loadError ? (
            <>
              <p className="error" role="alert">
                無法載入商店。
              </p>
              <div className="actions">
                <button type="button" onClick={() => setAttempt((count) => count + 1)}>
                  重試
                </button>
              </div>
            </>
          ) : items === null ? (
            <p className="shop-forge__empty">載入中…</p>
          ) : items.length === 0 ? (
            <p className="shop-forge__empty">這一頁沒有商品</p>
          ) : (
            <ul className="shop-forge__list">
              {items.map((item) => {
                const quantity = quantities[item.id] ?? 1
                return (
                  <li key={item.id} className="shop-forge__item">
                    <span className="shop-forge__item-name">{`${item.name} ${formatNumber(item.price)} 金錢`}</span>
                    {bonusText(item.bonus) !== "" && (
                      <p className="shop-forge__detail">{bonusText(item.bonus)}</p>
                    )}
                    <Requirements
                      rows={requirementRows(
                        { requires: item.requires, jobId: null },
                        character,
                        jobNames,
                      )}
                    />
                    <div className="shop-forge__buy">
                      <QuantityStepper
                        value={quantity}
                        max={maxBuyQuantity(item.category)}
                        disabled={busy}
                        onChange={(next) =>
                          setQuantities((current) => ({ ...current, [item.id]: next }))
                        }
                      />
                      <button
                        type="button"
                        className="shop-forge__action"
                        disabled={busy || !canAfford(character.money, item.price, quantity)}
                        onClick={() => void buy(item, quantity)}
                      >
                        購買
                      </button>
                    </div>
                    {error?.itemId === item.id && (
                      <p className="error" role="alert">
                        {error.message}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </TabPanel>
      </TabPanel>
    </section>
  )
}
