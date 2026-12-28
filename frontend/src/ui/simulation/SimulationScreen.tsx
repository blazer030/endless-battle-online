import { useEffect, useState, type CSSProperties } from "react"
import type { ApiClient } from "../../api/client"
import starImage from "../../assets/adventure/star-on.webp"
import type { BattleSimulationVo, SimulationTarget } from "../../game/battleSimulation"
import type { CharacterVo } from "../../game/character"
import { portraitKey } from "../../game/portrait"
import { simulationLayout } from "../../game/simulationLayout"
import type { SkillOverviewVo } from "../../game/skillOverview"
import { speakerFigure } from "../../render/portraitPoints"
import { MarchBackground } from "../adventure/MarchBackground"
import { useStageMarks } from "../adventure/useStageMarks"
import { BackButton } from "../kit/BackButton"
import { number, serif } from "../kit/classes"
import { TalkLayer } from "../kit/TalkLayer"
import { TopBar } from "../kit/TopBar"
import { useStage } from "../stage/stageContext"
import { InkDots } from "../title/InkDots"
import { SimulationFight } from "./SimulationFight"
import "../adventure/AdventureScreen.css"
import "./SimulationScreen.css"

export type SimulationApi = Pick<ApiClient, "simulateBattle" | "getSkills">

type Props = {
  api: SimulationApi
  character: CharacterVo
  target: SimulationTarget
  location: { place: string; subPlace: string | null }
  onBack: () => void
}

type Load =
  | "waiting"
  | "failed"
  | { readonly simulation: BattleSimulationVo; readonly overview: SkillOverviewVo }

// 模擬戰鬥（只在 ?debug）：打一場不影響角色的戰鬥，邊演邊列出每個動作
export const SimulationScreen = ({ api, character, target, location, onBack }: Props) => {
  const [load, setLoad] = useState<Load>("waiting")
  // 第幾次要求；失敗與新的一場都照它分
  const [attempt, setAttempt] = useState(1)
  const marks = useStageMarks(character.dominantAttackKind, character.jobId)
  const { placeId, subPlace, monsterId } = target

  useEffect(() => {
    let isCurrent = true
    Promise.all([api.simulateBattle({ placeId, subPlace, monsterId }), api.getSkills()]).then(
      ([simulation, overview]) => {
        if (isCurrent) setLoad({ simulation, overview })
      },
      () => {
        if (isCurrent) setLoad("failed")
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, placeId, subPlace, monsterId, attempt])

  const fight = () => {
    setLoad("waiting")
    setAttempt((current) => current + 1)
  }
  const layout = simulationLayout(useStage().height)
  const speaker = portraitKey(character.jobId, character.sex)
  const isShown = typeof load === "object"

  const topBar = (
    <TopBar>
      <BackButton label="地圖" onClick={onBack} />
      <div className="flex h-[32px] items-center gap-[8px] rounded-[16px] bg-black/60 pr-[12px] pl-[5px] text-secondary-50">
        <span className="rounded-[12px] bg-warning-700 px-[8px] text-[13px] leading-[22px] font-bold">
          模擬
        </span>
        <b className={`${serif} text-[15px] leading-none font-bold whitespace-nowrap`}>
          {[location.place, location.subPlace].filter((name) => name !== null).join("・")}
        </b>
        {isShown && (
          <span
            className={`flex items-center gap-[1px] ${number} text-[14px] leading-none font-bold text-tertiary-300`}
          >
            <img className="size-[16px]" src={starImage} alt="★" />
            {load.simulation.stars}
          </span>
        )}
      </div>
    </TopBar>
  )

  return (
    <section
      className="adventure-screen z-60"
      aria-label="模擬戰鬥"
      style={
        {
          "--adventure-picture-height": `${layout.pictureHeight}px`,
          "--adventure-ground-line": `${layout.groundLine}px`,
        } as CSSProperties
      }
    >
      <TalkLayer
        open={load === "failed"}
        portrait={{ portraitKey: speaker, ...speakerFigure(speaker) }}
        name={character.name}
        result={{ kind: "failure", text: "連線失敗", serial: attempt }}
        line="這一場沒打成……"
        options={[
          { label: "再試一次", kind: "primary", onSelect: fight },
          { label: "返回", isWayBack: true, onSelect: onBack },
        ]}
      >
        <div className="adventure-picture">
          <MarchBackground
            placeId={placeId}
            march={marks.motions.march}
            groundLine={layout.groundLine}
          />
        </div>
        <div className="adventure-lower" />
        {isShown ? (
          <SimulationFight
            key={attempt}
            simulation={load.simulation}
            overview={load.overview}
            character={character}
            location={location}
            marks={marks}
            panelTop={layout.panelTop}
            onFightAgain={fight}
          >
            {topBar}
          </SimulationFight>
        ) : (
          <>
            {topBar}
            <div
              className="absolute inset-x-[8px] bottom-[8px] rounded-[10px] bg-black/84"
              style={{ top: layout.panelTop.folded }}
            />
            {load === "waiting" && <InkDots className="adventure-waiting" label="讀取中" />}
          </>
        )}
      </TalkLayer>
    </section>
  )
}
