import type { ItemActions, MainAction } from "../../game/bag"

const mainLabels: Record<MainAction["kind"], string> = {
  equip: "裝備",
  unequip: "卸下",
  supply: "放進補給欄",
  use: "使用",
}

type Props = { actions: ItemActions; onSell: () => void; onMain: (action: MainAction) => void }

// 詳情卡的按鈕列：「賣出」靠左、主鈕靠右；卸不下時鈕下說明原因
export const DetailActions = ({ actions, onSell, onMain }: Props) => {
  const { main } = actions
  if (!actions.sell && main === null) return null
  return (
    <>
      <div className="bag-detail__footer">
        {actions.sell && (
          <button type="button" className="bag-button bag-detail__sell" onClick={onSell}>
            賣出
          </button>
        )}
        {main !== null && (
          <button
            type="button"
            className="bag-button bag-button--primary bag-detail__main"
            disabled={main.disabled}
            onClick={() => onMain(main)}
          >
            {mainLabels[main.kind]}
          </button>
        )}
      </div>
      {main?.disabled === true && main.note !== null && (
        <p className="bag-detail__warning">{main.note}</p>
      )}
    </>
  )
}
