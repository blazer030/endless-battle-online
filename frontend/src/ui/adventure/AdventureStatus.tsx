import type { CSSProperties } from "react"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import type { StageState } from "../../game/stageModel"
import { LevelGlowPulseMilliseconds } from "../../motion/timings"
import purse from "../../assets/town/purse.webp"
import { number, sans, serif } from "../kit/classes"
import { ProgressBar, type ProgressBarTone } from "../kit/ProgressBar"
import "./AdventureStatus.css"

type BarProps = {
  label: string
  tone: ProgressBarTone
  value: number
  maximum: number
  loaded: boolean
}

// 讀到第一個回應前量條空著、數字不寫
const Bar = ({ label, tone, value, maximum, loaded }: BarProps) => (
  <div
    role="meter"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={maximum}
    aria-valuenow={loaded ? value : 0}
  >
    <span className="flex justify-between text-[12px] leading-[15px] tabular-nums">
      <span className="font-medium text-secondary-100" aria-hidden>
        {label}
      </span>
      <b className="font-bold">
        {loaded ? `${formatNumber(value)} / ${formatNumber(maximum)}` : ""}
      </b>
    </span>
    <ProgressBar value={loaded && maximum > 0 ? value / maximum : 0} tone={tone} height={5} />
  </div>
)

// levelGlowing：剛升級，Lv 發金光
type Props = {
  character: CharacterVo
  stage: StageState
  loaded: boolean
  levelGlowing: boolean
}

// HP、SP 跟著播出的出手、喝藥、住宿走；第一場遭遇播出前用角色資料
const vitals = (character: CharacterVo, stage: StageState) =>
  stage.playerHpMax > 0
    ? {
        health: stage.playerHp,
        maxHealth: stage.playerHpMax,
        mana: stage.playerMp,
        maxMana: stage.playerMpMax,
      }
    : {
        health: character.healthPoints,
        maxHealth: character.stats.maxHealthPoints,
        mana: character.manaPoints,
        maxMana: character.stats.maxManaPoints,
      }

// 名字 17 級字放得下七個字，更長的縮小
const LongestRegularName = 7

export const AdventureStatus = ({ character, stage, loaded, levelGlowing }: Props) => {
  const { health, maxHealth, mana, maxMana } = vitals(character, stage)
  const nameSize =
    [...character.name].length > LongestRegularName
      ? "text-[11px] tracking-[-.02em]"
      : "text-[17px]"
  return (
    <section
      className={`grid flex-none grid-cols-[minmax(116px,auto)_1fr] gap-[12px] px-[12px] pt-[9px] pb-[4px] ${sans}`}
      aria-label="角色狀態"
      style={
        { "--adventure-level-glow-duration": `${LevelGlowPulseMilliseconds}ms` } as CSSProperties
      }
    >
      <div className="flex min-w-0 flex-col">
        <b className={`${serif} ${nameSize} leading-[24px] font-black whitespace-nowrap`}>
          {character.name}
        </b>
        <span className="flex items-center gap-[6px] text-[13px] leading-[20px] whitespace-nowrap">
          {character.jobName}{" "}
          <span
            className={`rounded-[3px] bg-primary-600 px-[6px] ${number} text-[11px] leading-[17px] font-bold ${levelGlowing ? "adventure-level--glowing" : ""}`}
            data-glowing={levelGlowing ? "" : undefined}
          >{`Lv ${character.level}`}</span>
        </span>
        <span className="flex items-center gap-[4px] text-[14px] leading-[22px] font-bold text-tertiary-300 tabular-nums">
          <img className="size-[16px] object-contain" src={purse} alt="" />
          <span aria-label="金錢">{loaded ? formatNumber(character.money) : ""}</span>
        </span>
      </div>
      <div className="grid content-center gap-[3px]">
        <Bar label="HP" tone="red" value={health} maximum={maxHealth} loaded={loaded} />
        <Bar label="SP" tone="blue" value={mana} maximum={maxMana} loaded={loaded} />
        <Bar
          label="經驗"
          tone="gold"
          value={character.experience}
          maximum={character.nextLevelExperience}
          loaded={loaded}
        />
      </div>
    </section>
  )
}
