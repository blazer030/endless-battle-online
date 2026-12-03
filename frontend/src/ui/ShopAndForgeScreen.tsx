import { useCallback, useEffect, useId, useState } from "react"
import { ApiError, type ApiClient } from "../api/client"
import { GenericErrorText } from "../game/errorText"
import { errorMessage, type InventoryVo } from "../game/inventory"
import type { CharacterVo } from "../game/character"
import "./ShopAndForgeScreen.css"
import { ForgePage, type ForgeApi } from "./ForgePage"
import { TabPanel, Tabs, type Mutate } from "./bagWidgets"
import { usePanelRefresh } from "./usePanelRefresh"

export type ShopAndForgeApi = Pick<ApiClient, "getInventory" | "getMyCharacter" | keyof ForgeApi>

type Props = {
  api: ShopAndForgeApi
  character: CharacterVo
  onCharacterChanged: (character: CharacterVo) => void
  // 戰報有掉落、喝藥水、捕捉或傭兵報告時遞增，開著的背包跟著重新載入
  refreshSignal?: number
}

// 商店改到商店街的新畫面後，背包分頁只剩鍛造
type SubPage = "forge"

const subPages: { id: SubPage; label: string }[] = [{ id: "forge", label: "鍛造" }]

const describeError = (error: unknown) =>
  error instanceof ApiError ? errorMessage(error.reasons) : GenericErrorText

export function ShopAndForgeScreen({
  api,
  character,
  onCharacterChanged,
  refreshSignal = 0,
}: Props) {
  const tabsId = useId()
  const [page, setPage] = useState<SubPage>("forge")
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

  const renderPage = (current: InventoryVo) => (
    <ForgePage api={api} inventory={current} character={character} busy={busy} mutate={mutate} />
  )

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
