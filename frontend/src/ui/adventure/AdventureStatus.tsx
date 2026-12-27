import type { CSSProperties, ReactNode } from "react"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import type { StageState } from "../../game/stageModel"
import {
  LevelGlowPulseMilliseconds,
  SkillSealGlowMilliseconds,
  SkillSealReadyMilliseconds,
} from "../../motion/timings"
import purse from "../../assets/town/purse.webp"
import "./AdventureStatus.css"

type BarProps = { label: string; tone: string; value: number; maximum: number; loaded: boolean }

// 讀到第一個回應前量條空著、數字不寫
const Bar = ({ label, tone, value, maximum, loaded }: BarProps) => {
  const ratio = loaded && maximum > 0 ? Math.min(1, value / maximum) : 0
  return (
    <div className={`adventure-status__bar adventure-status__bar--${tone}`}>
      <span aria-hidden="true">{label}</span>
      <div
        className="adventure-status__gauge"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={maximum}
        aria-valuenow={loaded ? value : 0}
      >
        <i style={{ width: `${Math.round(ratio * 100)}%` } as CSSProperties} />
        <em>{loaded ? `${formatNumber(value)} / ${formatNumber(maximum)}` : ""}</em>
      </div>
    </div>
  )
}

// levelGlowing：剛升級，Lv 發金光
type Props = {
  character: CharacterVo
  stage: StageState
  loaded: boolean
  levelGlowing: boolean
  children: ReactNode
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

// children 是技能列，排在三條下面
export const AdventureStatus = ({ character, stage, loaded, levelGlowing, children }: Props) => {
  const { health, maxHealth, mana, maxMana } = vitals(character, stage)
  return (
    <section
      className="adventure-status"
      aria-label="角色狀態"
      style={
        {
          "--adventure-seal-glow-duration": `${SkillSealGlowMilliseconds}ms`,
          "--adventure-seal-ready-duration": `${SkillSealReadyMilliseconds}ms`,
          "--adventure-level-glow-duration": `${LevelGlowPulseMilliseconds}ms`,
        } as CSSProperties
      }
    >
      <div className="adventure-status__top">
        <div className="adventure-status__who">
          <b>{character.name}</b>
          <span className="adventure-status__job">
            {character.jobName}{" "}
            <span
              className={`adventure-status__level${levelGlowing ? " adventure-status__level--glowing" : ""}`}
            >{`Lv ${character.level}`}</span>
          </span>
          <span className="adventure-status__money">
            <img src={purse} alt="" />
            <span aria-label="金錢">{loaded ? formatNumber(character.money) : ""}</span>
          </span>
        </div>
        <div className="adventure-status__bars">
          <Bar label="HP" tone="health" value={health} maximum={maxHealth} loaded={loaded} />
          <Bar label="SP" tone="mana" value={mana} maximum={maxMana} loaded={loaded} />
          <Bar
            label="EXP"
            tone="experience"
            value={character.experience}
            maximum={character.nextLevelExperience}
            loaded={loaded}
          />
        </div>
      </div>
      {children}
    </section>
  )
}
