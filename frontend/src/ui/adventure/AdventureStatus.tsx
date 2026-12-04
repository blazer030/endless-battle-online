import type { CSSProperties } from "react"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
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

type Props = { character: CharacterVo; loaded: boolean }

export const AdventureStatus = ({ character, loaded }: Props) => (
  <section className="adventure-status" aria-label="角色狀態">
    <div className="adventure-status__top">
      <div className="adventure-status__who">
        <b>{character.name}</b>
        <span className="adventure-status__job">
          {character.jobName}{" "}
          <span className="adventure-status__level">{`Lv ${character.level}`}</span>
        </span>
        <span className="adventure-status__money">
          <img src={purse} alt="" />
          <span aria-label="金錢">{loaded ? formatNumber(character.money) : ""}</span>
        </span>
      </div>
      <div className="adventure-status__bars">
        <Bar
          label="HP"
          tone="health"
          value={character.healthPoints}
          maximum={character.stats.maxHealthPoints}
          loaded={loaded}
        />
        <Bar
          label="SP"
          tone="mana"
          value={character.manaPoints}
          maximum={character.stats.maxManaPoints}
          loaded={loaded}
        />
        <Bar
          label="EXP"
          tone="experience"
          value={character.experience}
          maximum={character.nextLevelExperience}
          loaded={loaded}
        />
      </div>
    </div>
  </section>
)
