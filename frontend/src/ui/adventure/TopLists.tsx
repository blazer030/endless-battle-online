import { BackLayer } from "../stage/BackLayer"
import { useBonuses, type BonusesApi } from "../town/useBonuses"
import { AdventureBonuses, BonusList } from "./AdventureBonuses"
import { MissionList, MissionPlaque } from "./MissionPlaque"
import type { useMissionPlaque } from "./useMissionPlaque"

export type TopList = "bonuses" | "missions"

type Props = {
  api: BonusesApi
  missions: Pick<ReturnType<typeof useMissionPlaque>, "rows" | "bounce" | "flash">
  opened: TopList | null
  onOpen: (list: TopList | null) => void
}

// 頂列下面的加成與任務，和展開的那一份清單。加成每秒倒數，只有這一塊跟著重畫
export const TopLists = ({ api, missions, opened, onOpen }: Props) => {
  const bonuses = useBonuses(api)
  const toggle = (list: TopList) => onOpen(opened === list ? null : list)
  const list =
    opened === "bonuses" && bonuses.length > 0
      ? { label: "加成", rows: <BonusList rows={bonuses} /> }
      : opened === "missions" && missions.rows.length > 0
        ? { label: "任務", rows: <MissionList rows={missions.rows} flash={missions.flash} /> }
        : null
  return (
    <>
      <div className="absolute inset-x-[12px] top-[58px] flex items-start gap-[8px]">
        <AdventureBonuses
          rows={bonuses}
          open={opened === "bonuses"}
          onToggle={() => toggle("bonuses")}
        />
        <MissionPlaque
          rows={missions.rows}
          bounce={missions.bounce}
          flash={missions.flash}
          open={opened === "missions"}
          onToggle={() => toggle("missions")}
        />
      </div>
      {list !== null && (
        <section
          className="absolute inset-x-[12px] top-[108px] overflow-y-auto rounded-[10px] bg-black/84 px-[10px] py-[2px] text-secondary-50 transition-opacity duration-150 [scrollbar-width:none] starting:opacity-0"
          style={{ maxHeight: `calc(100% - 116px)` }}
          aria-label={list.label}
        >
          <BackLayer onBack={() => onOpen(null)} />
          {list.rows}
        </section>
      )}
    </>
  )
}
