import { shops, type ShopInfo } from "../../game/shop"
import { plainButton, sans, serif } from "../kit/classes"
import { LevelTag } from "../kit/LevelTag"
import { Panel } from "../kit/Panel"
import { shopCard, shopKeeper } from "./shopImages"

type Props = {
  open: boolean
  onEnter: (level: number) => void
}

// 店長往上冒出卡片 52，下緣切在卡片底
const ShopCard = ({ shop, onEnter }: { shop: ShopInfo; onEnter: () => void }) => (
  <button
    type="button"
    className={`${plainButton} group relative block h-[100px] w-full rounded-[6px] bg-transparent text-secondary-50 transition-[scale,filter] duration-100 active:scale-[.985] active:brightness-85`}
    aria-label={`Lv ${shop.level} ${shop.name}`}
    onClick={onEnter}
  >
    <span
      className="absolute inset-0 overflow-hidden rounded-[6px] bg-secondary-900 bg-[length:125%_auto] bg-[position:100%_51%] bg-no-repeat transition-[filter] duration-150 group-hover:brightness-112 after:absolute after:-inset-px after:bg-[linear-gradient(90deg,--alpha(var(--color-secondary-900)/0%)_0%,--alpha(var(--color-secondary-900)/10%)_32%,--alpha(var(--color-secondary-900)/78%)_62%,--alpha(var(--color-secondary-900)/88%)_100%)]"
      style={{ backgroundImage: `url(${shopCard(shop.level)})` }}
    />
    <span className="pointer-events-none absolute -top-[52px] bottom-0 left-0 w-[160px] overflow-hidden rounded-bl-[6px]">
      <img
        className="absolute top-[14px] left-[72px] h-[280px] max-w-none -translate-x-1/2 drop-shadow-[2px_0_6px_--alpha(var(--color-secondary-900)/35%)]"
        src={shopKeeper(shop.level)}
        alt=""
      />
    </span>
    <span
      className={`absolute inset-y-0 right-[14px] flex flex-col items-end justify-center gap-[5px] ${sans}`}
    >
      <LevelTag level={shop.level} />
      <b
        className={`bg-[linear-gradient(180deg,var(--color-secondary-50)_20%,var(--color-tertiary-300)_85%)] bg-clip-text ${serif} text-[20px] leading-[1.3] font-black tracking-[.1em] text-transparent drop-shadow-[0_1px_1px_--alpha(var(--color-black)/90%)]`}
      >
        {shop.name}
      </b>
      <span className="text-[12px] leading-[1.4] font-medium tracking-[.04em] text-secondary-100 [text-shadow:0_1px_2px_--alpha(var(--color-black)/90%)]">
        {shop.keeper}
      </span>
    </span>
  </button>
)

// 商店街：七間店照等級一間一張卡
export const StreetPanel = ({ open, onEnter }: Props) => (
  <Panel title="商店街" open={open} fadeTop>
    <ul className="m-0 grid list-none gap-[52px] px-[8px] pt-[46px] pb-[12px]">
      {shops.map((shop) => (
        <li key={shop.level}>
          <ShopCard shop={shop} onEnter={() => onEnter(shop.level)} />
        </li>
      ))}
    </ul>
  </Panel>
)
