import type { CSSProperties } from "react"
import { LevelUpText } from "../../game/adventureScreen"
import { formatNumber } from "../../game/format"
import type { StageCue, StageState } from "../../game/stageModel"
import {
  AdventureRoundMilliseconds,
  DropFloatMilliseconds,
  LevelUpMilliseconds,
  MonsterFadeMilliseconds,
  PlateFadeMilliseconds,
} from "../../motion/timings"
import heroArt from "../../assets/adventure/hero.webp"
import monsterArt from "../../assets/adventure/monster.webp"
import "./AdventureStage.css"

export type StageMark = { id: number; cue: StageCue }

// passExpired：禁區通行證到期，主角站著、沒有怪物
type Props = { state: StageState; marks: readonly StageMark[]; passExpired: boolean }

const percent = (value: number, maximum: number) =>
  maximum > 0 ? Math.round((Math.min(Math.max(value, 0), maximum) / maximum) * 100) : 0

const latest = (marks: readonly StageMark[], type: StageCue["type"]) =>
  marks.reduce<StageMark | null>((found, mark) => (mark.cue.type === type ? mark : found), null)

const landed = (mark: StageMark | null) =>
  mark !== null && "damage" in mark.cue && mark.cue.damage !== null ? mark : null

const durations = {
  "--adventure-round-duration": `${AdventureRoundMilliseconds}ms`,
  "--adventure-drop-duration": `${DropFloatMilliseconds}ms`,
  "--adventure-level-up-duration": `${LevelUpMilliseconds}ms`,
  "--adventure-monster-fade-duration": `${MonsterFadeMilliseconds}ms`,
  "--adventure-plate-fade-duration": `${PlateFadeMilliseconds}ms`,
} as CSSProperties

// 舞台：背景由外層畫；這裡排主角、怪物與名牌，腳底貼地面線。
// 各職業、各怪物還沒有自己的圖，主角與怪物都用同一張示意圖。
// 出手時容器前衝、被打時圖片抖動閃色；換一次出手就換 key 重播動畫
export const AdventureStage = ({ state, marks, passExpired }: Props) => {
  const monsterName = passExpired ? null : state.monsterName
  const heroAttack = latest(marks, "heroAttack")
  const monsterAttack = latest(marks, "monsterAttack")
  const heroHit = landed(monsterAttack)
  const monsterHit = landed(heroAttack)
  const leveledUp = latest(marks, "levelUp") !== null
  const monsterHealth = percent(state.monsterHp, state.monsterHpMax)
  // 白色掉血段：這一擊之前的血量到現在的血量
  const chunk =
    monsterHit !== null && "damage" in monsterHit.cue && monsterHit.cue.damage !== null
      ? percent(state.monsterHp + monsterHit.cue.damage, state.monsterHpMax) - monsterHealth
      : 0
  const defeated = state.monsterDefeated ? " adventure-defeated" : ""
  const drops = marks.filter((mark) => mark.cue.type === "drop")
  return (
    <div className="adventure-stage" style={durations}>
      <i className="adventure-shadow adventure-shadow--hero" />
      <div
        key={`hero-${heroAttack?.id ?? 0}`}
        className={`adventure-hero${heroAttack === null ? "" : " adventure-hero--lunging"}${leveledUp ? " adventure-hero--leveled" : ""}`}
      >
        <img
          key={`hero-hit-${heroHit?.id ?? 0}`}
          className={heroHit === null ? undefined : "adventure-hero--hit"}
          src={heroArt}
          alt="主角"
        />
      </div>
      {monsterName !== null && (
        <>
          <i className={`adventure-shadow adventure-shadow--monster${defeated}`} />
          <div
            key={`monster-${monsterAttack?.id ?? 0}`}
            className={`adventure-monster${monsterAttack === null ? "" : " adventure-monster--lunging"}${defeated}`}
          >
            <img
              key={`monster-hit-${monsterHit?.id ?? 0}`}
              className={monsterHit === null ? undefined : "adventure-monster--hit"}
              src={monsterArt}
              alt={monsterName}
            />
          </div>
          <div className={`adventure-plate${defeated}`} role="group" aria-label={monsterName}>
            <div className="adventure-plate__name">
              <b>{monsterName}</b>
              <small>Lv {state.monsterLevel}</small>
            </div>
            <div
              className="adventure-plate__bar"
              role="meter"
              aria-label={`${monsterName} HP`}
              aria-valuemin={0}
              aria-valuemax={state.monsterHpMax}
              aria-valuenow={state.monsterHp}
            >
              <i style={{ width: `${monsterHealth}%` } as CSSProperties} />
              {chunk > 0 && (
                <em
                  key={monsterHit?.id}
                  style={{ left: `${monsterHealth}%`, width: `${chunk}%` } as CSSProperties}
                />
              )}
            </div>
          </div>
        </>
      )}
      {marks.map(({ id, cue }) => {
        switch (cue.type) {
          case "heroAttack":
          case "monsterAttack":
            // 落空沒有數字
            return cue.damage === null ? null : (
              <span
                key={id}
                className={`adventure-damage adventure-damage--${cue.type === "heroAttack" ? "monster" : "hero"}`}
              >
                {formatNumber(cue.damage)}
              </span>
            )
          case "skill":
            return (
              <span key={id} className="adventure-skill-plate">
                {cue.name}
              </span>
            )
          case "levelUp":
            return (
              <div key={id} className="adventure-level-up" role="status">
                <b>{LevelUpText}</b>
              </div>
            )
          default:
            return null
        }
      })}
      {drops.length > 0 && (
        <div className="adventure-drops">
          {drops.map(({ id, cue }) =>
            cue.type === "drop" ? <span key={id}>{cue.name}</span> : null,
          )}
        </div>
      )}
    </div>
  )
}
