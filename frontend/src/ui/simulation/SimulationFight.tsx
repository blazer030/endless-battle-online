import { useMemo, useState, type ReactNode } from "react"
import type { BattleSimulationVo } from "../../game/battleSimulation"
import type { CharacterVo } from "../../game/character"
import {
  countOfSkill,
  involvesSkill,
  simulationGroups,
  simulationRows,
  type SimulationRow,
} from "../../game/simulationLog"
import { sideView } from "../../game/simulationSide"
import { skillMark, skillRail, type SlotNumber } from "../../game/skills"
import type { SkillOverviewVo } from "../../game/skillOverview"
import { SimulationExpandMilliseconds } from "../../motion/timings"
import { AdventureSkillRail } from "../adventure/AdventureSkillRail"
import { AdventureStage } from "../adventure/AdventureStage"
import { heroCast, type useStageMarks } from "../adventure/useStageMarks"
import { serif } from "../kit/classes"
import { PanelButton } from "../kit/PanelButton"
import { BesideStage } from "../stage/BesideStage"
import { FighterCard } from "./FighterCard"
import type { RowPictureSource } from "./RowPicture"
import { SimulationControls } from "./SimulationControls"
import { SimulationLog } from "./SimulationLog"
import { SimulationSide } from "./SimulationSide"
import { useSimulationPlayback } from "./useSimulationPlayback"

type Props = {
  simulation: BattleSimulationVo
  overview: SkillOverviewVo
  character: CharacterVo
  location: { place: string; subPlace: string | null }
  marks: ReturnType<typeof useStageMarks>
  // 紀錄面板的上緣（收起時、展開時）
  panelTop: { folded: number; expanded: number }
  onFightAgain: () => void
  // 頂列：疊在演出上面
  children: ReactNode
}

// 一場已經打完的模擬：上面照事件演，下面是整場的紀錄，兩側是雙方此刻的能力
export const SimulationFight = ({
  simulation,
  overview,
  character,
  location,
  marks,
  panelTop,
  onFightAgain,
  children,
}: Props) => {
  const { events, player, monster } = simulation
  const rows = useMemo(
    () => simulationRows(simulation, (skillId) => skillMark(overview, skillId)?.name ?? skillId),
    [simulation, overview],
  )
  const { current, playing, stage, settled, goTo, togglePlaying } = useSimulationPlayback(
    events,
    rows,
    marks,
  )
  const [expanded, setExpanded] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<SlotNumber | null>(null)
  const seals = skillRail(overview)
  const selected = seals.find(({ slot }) => slot === selectedSlot)
  const filter = selected?.skillId ?? null
  const groups = useMemo(
    () =>
      simulationGroups(
        simulation,
        filter === null ? rows : rows.filter((row) => involvesSkill(row, filter)),
      ),
    [simulation, rows, filter],
  )
  const row = rows[current]
  const reducedSlots = row.events.flatMap((index) => {
    const event = events[index]
    return event.type === "skill" ? event.cooldownReductions.map(({ slot }) => slot) : []
  })

  // 怪物的技能不在主角的技能總覽裡
  const skillIconOf = (skillId: string) => skillMark(overview, skillId)?.iconKey ?? null
  const skillPicture = (skillId: string): RowPictureSource => {
    const assetKey = skillIconOf(skillId)
    return assetKey === null ? { letter: "技" } : { category: "skills", assetKey }
  }
  const pictureOf = ({ icon }: SimulationRow): RowPictureSource => {
    switch (icon.kind) {
      case "skill":
        return skillPicture(icon.skillId)
      case "item":
        return { category: "items", assetKey: icon.itemId }
      case "letter":
        return { letter: icon.text }
    }
  }

  return (
    <>
      <div className="pointer-events-none absolute inset-0 isolate">
        <AdventureStage
          state={stage}
          marks={marks.marks}
          effects={marks.effects}
          motions={marks.motions}
          bed={marks.bed}
          hero={{ jobId: character.jobId, sex: character.sex }}
          location={location}
          showsPlate={false}
        />
      </div>
      {children}
      <div
        className={`absolute inset-x-[12px] top-[56px] grid grid-cols-2 items-start gap-[10px] transition-[opacity,visibility] duration-200 ${expanded ? "invisible opacity-0" : ""}`}
      >
        <FighterCard side={player} points={row.snapshot.player} showsMana />
        <FighterCard side={monster} points={row.snapshot.monster} />
      </div>
      <section
        className="absolute inset-x-[8px] bottom-[8px] flex flex-col rounded-[10px] bg-black/84 text-secondary-50 transition-[top] ease-out"
        style={{
          top: expanded ? panelTop.expanded : panelTop.folded,
          transitionDuration: `${SimulationExpandMilliseconds}ms`,
        }}
        aria-label="戰鬥紀錄"
      >
        <SimulationControls
          round={row.round}
          current={current}
          total={rows.length}
          playing={playing}
          expanded={expanded}
          onGoTo={goTo}
          onTogglePlaying={togglePlaying}
          onFightAgain={onFightAgain}
          onToggleExpanded={() => setExpanded(!expanded)}
        />
        <div className="simulation-rail">
          <AdventureSkillRail
            seals={seals}
            castSkillId={heroCast(marks.marks)}
            cooldowns={settled.skillCooldowns}
            readySeals={settled.readySeals}
            loaded
            selectedSlot={selectedSlot}
            reducedSlots={reducedSlots}
            onPick={(slot) => {
              const isEmpty = seals.every((seal) => seal.slot !== slot || seal.iconKey === null)
              if (!isEmpty) setSelectedSlot(slot === selectedSlot ? null : slot)
            }}
          />
        </div>
        {selected !== undefined && filter !== null && (
          <div className="flex h-[44px] flex-none items-center gap-[8px] border-0 border-t border-solid border-secondary-50/18 pr-[8px] pl-[14px]">
            <b className={`${serif} text-[15px] leading-none font-bold`}>{selected.label}</b>
            <span className="mr-auto text-[13px] text-secondary-200">
              {countOfSkill(rows, filter)} 次
            </span>
            <PanelButton kind="plain" onClick={() => setSelectedSlot(null)}>
              全部紀錄
            </PanelButton>
          </div>
        )}
        <SimulationLog
          groups={groups}
          current={row}
          expanded={expanded}
          pictureOf={pictureOf}
          skillIconOf={skillIconOf}
          onPick={(picked) => {
            setExpanded(false)
            goTo(rows.indexOf(picked))
          }}
        />
      </section>
      <BesideStage side="left" label={`${player.name}的狀態`}>
        <SimulationSide side={sideView(player, row.snapshot.player)} pictureOf={skillPicture} />
      </BesideStage>
      <BesideStage side="right" label={`${monster.name}的狀態`}>
        <SimulationSide side={sideView(monster, row.snapshot.monster)} pictureOf={skillPicture} />
      </BesideStage>
    </>
  )
}
