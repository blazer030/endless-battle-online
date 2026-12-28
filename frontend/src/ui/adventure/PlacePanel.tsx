import {
  recommendedText,
  type PlacePanel as PlacePanelData,
  type WorldPlace,
} from "../../game/world"
import { ContentImage } from "../ContentImage"
import { isDebugMode } from "../debugMode"
import { BottomPanel } from "../kit/BottomPanel"
import { plainButton, serif } from "../kit/classes"
import { ActionBar } from "../kit/Panel"
import { PanelButton } from "../kit/PanelButton"
import { PictureFrame } from "../kit/PictureFrame"
import { BackLayer } from "../stage/BackLayer"

type Props = {
  open: boolean
  height: number
  place: WorldPlace
  panel: PlacePanelData
  onSelectSubPlace: (index: number) => void
  onSimulate: (monsterId: string) => void
  onGo: () => void
  onClose: () => void
}

// 地點的明細：小地區、會遇到的怪物與「前往」
export const PlacePanel = ({
  open,
  height,
  place,
  panel,
  onSelectSubPlace,
  onSimulate,
  onGo,
  onClose,
}: Props) => (
  <BottomPanel
    label="地點"
    open={open}
    height={height}
    heading={{ title: place.name, note: `建議 Lv ${recommendedText(place.recommended)}`, onClose }}
  >
    <BackLayer onBack={onClose} />
    {panel.subPlaces.length > 0 && (
      <div className="grid flex-none grid-cols-2 gap-[8px] px-[10px] pb-[10px]">
        {panel.subPlaces.map((subPlace) => (
          <button
            key={subPlace.index}
            type="button"
            className={`${plainButton} flex h-[44px] items-center justify-between rounded-[6px] px-[10px] text-secondary-50 transition-colors duration-100 active:bg-secondary-50/30 ${subPlace.selected ? "bg-secondary-50/20 shadow-[inset_0_0_0_1.5px_var(--color-tertiary-300)]" : "bg-secondary-50/12 hover:bg-secondary-50/20"}`}
            aria-pressed={subPlace.selected}
            onClick={() => onSelectSubPlace(subPlace.index)}
          >
            <b className={`${serif} text-[15px] leading-none font-bold`}>{subPlace.name}</b>
            {subPlace.here && (
              <small className="rounded-[2px] bg-primary-600 px-[5px] py-[2px] text-[11px] leading-[1.3] font-bold">
                目前所在
              </small>
            )}
          </button>
        ))}
      </div>
    )}
    <ul
      // 換小地區就從頭看起
      key={`${place.id}-${panel.subPlaces.find(({ selected }) => selected)?.index ?? 0}`}
      className="m-0 min-h-0 flex-1 list-none [scrollbar-width:none] overflow-y-auto border-0 border-t border-solid border-secondary-50/18 px-[12px] py-0 [&>li+li]:shadow-[0_-1px_0_--alpha(var(--color-secondary-50)/12%)]"
      aria-label="怪物"
    >
      {panel.monsters.map((monster) => (
        <li key={monster.monsterId} className="flex h-[56px] items-center gap-[10px]">
          <PictureFrame size="medium">
            <ContentImage category="monsters" assetKey={monster.monsterId} alt="" />
          </PictureFrame>
          <b className={`${serif} text-[15px] leading-[1.4] font-bold`}>{monster.name}</b>
          {monster.rare && (
            <span className="rounded-[2px] bg-tertiary-300 px-[6px] py-px text-[11px] leading-[16px] font-bold text-tertiary-900">
              稀有
            </span>
          )}
          <span className="ml-auto text-[14px] font-bold tabular-nums">{monster.level}</span>
          {isDebugMode() && (
            <PanelButton kind="plain" onClick={() => onSimulate(monster.monsterId)}>
              模擬<span className="sr-only">對{monster.name}的戰鬥</span>
            </PanelButton>
          )}
        </li>
      ))}
    </ul>
    <ActionBar label={panel.go.text} disabled={!panel.go.enabled} onAction={onGo} />
  </BottomPanel>
)
