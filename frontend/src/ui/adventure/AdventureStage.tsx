import { useEffect, useState, type CSSProperties } from "react"
import { LevelUpText, potionTexts, StandOffText, StunnedText } from "../../game/adventureScreen"
import {
  dropLabel,
  restPlate,
  type StageCue,
  type StageTarget,
  type StageNextFight,
  type StageRest,
  type StageState,
} from "../../game/stageModel"
import {
  AdventureActionMilliseconds,
  DropFloatIntervalMilliseconds,
  DropFloatMilliseconds,
  LevelUpMilliseconds,
  MonsterFadeMilliseconds,
  NextFightFadeInMilliseconds,
  PetRetireMilliseconds,
  PlateFadeMilliseconds,
  RestCountdownTickMilliseconds,
  RibbonMilliseconds,
  FightIntervalMilliseconds,
} from "../../motion/timings"
import heroArt from "../../assets/adventure/hero.webp"
import monsterArt from "../../assets/adventure/monster.webp"
import petArt from "../../assets/companions/pet-silhouette.webp"
import { DamageNumbers } from "./DamageNumbers"
import "./AdventureStage.css"

export type StageMark = { id: number; cue: StageCue }

// passExpired：禁區通行證到期，主角站著、沒有怪物；location 給住宿牌寫回到哪裡
type Props = {
  state: StageState
  marks: readonly StageMark[]
  passExpired: boolean
  location: Location
}

const percent = (value: number, maximum: number) =>
  maximum > 0 ? Math.round((Math.min(Math.max(value, 0), maximum) / maximum) * 100) : 0

const latest = (marks: readonly StageMark[], type: StageCue["type"]) =>
  marks.reduce<StageMark | null>((found, mark) => (mark.cue.type === type ? mark : found), null)

const landed = (mark: StageMark | null) =>
  mark !== null && "damage" in mark.cue && mark.cue.damage !== null ? mark : null

// 打在某個位置上的最近一下出手（主角、怪物、寵物的出手都算）
const latestHitOn = (marks: readonly StageMark[], target: StageTarget) =>
  marks.reduce<StageMark | null>(
    (found, mark) =>
      (mark.cue.type === "heroAttack" ||
        mark.cue.type === "monsterAttack" ||
        mark.cue.type === "petAttack") &&
      mark.cue.target === target
        ? mark
        : found,
    null,
  )

type Location = { place: string; subPlace: string | null }

// 住宿牌：倒下了／旅館休息，大數字倒數等待秒數
// 補播時遭遇與下一次住宿可能在同一批，牌子沒收起；換了一次住宿就從頭倒數；最低停在 1，等下一場遭遇收起
const RestPlate = ({ rest, location }: { rest: StageRest; location: Location }) => {
  const [secondsLeft, setSecondsLeft] = useState(rest.seconds)
  const [countedRest, setCountedRest] = useState(rest)
  if (countedRest !== rest) {
    setCountedRest(rest)
    setSecondsLeft(rest.seconds)
  }
  useEffect(() => {
    const timer = setInterval(
      () => setSecondsLeft((current) => Math.max(1, current - 1)),
      RestCountdownTickMilliseconds,
    )
    return () => clearInterval(timer)
    // 換一張牌就重新計時，第一秒才會滿一秒
  }, [rest])
  const { title, note } = restPlate(rest, location)
  return (
    <div className="adventure-rest" role="status">
      <span
        className={`adventure-rest__title${rest.defeated ? " adventure-rest__title--down" : ""}`}
      >
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
          <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
          <path d="M15 4h3l-3 3h3" />
        </svg>
        {title}
      </span>
      <span className="adventure-rest__count">{secondsLeft}</span>
      {note !== null && <small>{note}</small>}
    </div>
  )
}

// 下一場倒數牌：一場結束後等下一隻怪物，每秒減一、停在 1，下一場遭遇、NPC 或住宿時收起
// 補播時好幾次間隔可能在同一批，牌子沒收起；換了一次間隔就從頭倒數
const NextFightPlate = ({ nextFight }: { nextFight: StageNextFight }) => {
  const [secondsLeft, setSecondsLeft] = useState(nextFight.seconds)
  const [countedNextFight, setCountedNextFight] = useState(nextFight)
  if (countedNextFight !== nextFight) {
    setCountedNextFight(nextFight)
    setSecondsLeft(nextFight.seconds)
  }
  useEffect(() => {
    const timer = setInterval(
      () => setSecondsLeft((current) => Math.max(1, current - 1)),
      RestCountdownTickMilliseconds,
    )
    return () => clearInterval(timer)
    // 換一張牌就重新計時，第一秒才會滿一秒
  }, [nextFight])
  return (
    <div className="adventure-next-fight" role="status" aria-label="下一場">
      <span className="adventure-next-fight__title">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24">
          <path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" />
        </svg>
        下一場
      </span>
      <span className="adventure-next-fight__count">{secondsLeft}</span>
    </div>
  )
}

const durations = {
  "--adventure-action-duration": `${AdventureActionMilliseconds}ms`,
  "--adventure-drop-duration": `${DropFloatMilliseconds}ms`,
  // 掉落飄完一趟經過幾個間隔：每個間隔升過一個字高（加一點空隙），下一筆出現時前一筆已讓開
  "--adventure-drop-intervals": DropFloatMilliseconds / DropFloatIntervalMilliseconds,
  "--adventure-level-up-duration": `${LevelUpMilliseconds}ms`,
  "--adventure-monster-fade-duration": `${MonsterFadeMilliseconds}ms`,
  "--adventure-next-fight-fade-duration": `${NextFightFadeInMilliseconds}ms`,
  "--adventure-plate-fade-duration": `${PlateFadeMilliseconds}ms`,
  "--adventure-pet-retire-duration": `${PetRetireMilliseconds}ms`,
  "--adventure-ribbon-duration": `${RibbonMilliseconds}ms`,
  "--adventure-fight-interval-duration": `${FightIntervalMilliseconds}ms`,
} as CSSProperties

// 舞台：背景由外層畫；這裡排主角、怪物與名牌，腳底貼地面線。
// 各職業、各怪物還沒有自己的圖，主角與怪物都用同一張示意圖。
// 出手時內層前衝、被打時圖片抖動閃色；換一次出手就換內層的 key 重播動畫，
// 倒下、逃跑、退場放在不換 key 的外層，出手提示過期時不會重播
export const AdventureStage = ({ state, marks, passExpired, location }: Props) => {
  const monsterName = passExpired ? null : state.monsterName
  const npc = passExpired ? null : state.npc
  const heroAttack = latest(marks, "heroAttack")
  const monsterAttack = latest(marks, "monsterAttack")
  const petAttack = latest(marks, "petAttack")
  const heroHit = landed(latestHitOn(marks, "hero"))
  // 怪物被主角或寵物打中，取最近的那一下；寵物被怪物打中時閃一下、留在原位
  const monsterHit = landed(latestHitOn(marks, "monster"))
  const petHit = landed(latestHitOn(marks, "pet"))
  const leveledUp = latest(marks, "levelUp") !== null
  // 膠著時雙方往後退；喝藥時主角發綠光
  const standingOff = latest(marks, "timeout") !== null
  const healing = latest(marks, "potion") !== null
  const monsterHealth = percent(state.monsterHp, state.monsterHpMax)
  // 白色掉血段：這一擊之前的血量到現在的血量
  const chunk =
    monsterHit !== null && "damage" in monsterHit.cue && monsterHit.cue.damage !== null
      ? percent(state.monsterHp + monsterHit.cue.damage, state.monsterHpMax) - monsterHealth
      : 0
  const defeated = state.monsterDefeated ? " adventure-defeated" : ""
  const drops = marks.filter((mark) => mark.cue.type === "drop")
  // 寵物登場後才出現；倒下時灰掉淡出，名牌一起，下一回合起整場不顯示
  const petName = state.petOnField || state.petDefeated ? state.petName : null
  const petRetired = state.petDefeated ? " adventure-pet--retired" : ""
  // 這回合不動：只灰掉圖，不淡出，下一回合恢復
  const petIdle = state.petIdle && !state.petDefeated ? " adventure-pet--idle" : ""
  return (
    <div
      className={`adventure-stage${petName === null ? "" : " adventure-stage--pet"}${standingOff ? " adventure-stage--stand-off" : ""}`}
      style={durations}
    >
      <i
        className={`adventure-shadow adventure-shadow--hero${state.playerEscaped ? " adventure-shadow--escaping" : ""}`}
      />
      <div
        className={`adventure-hero${leveledUp ? " adventure-hero--leveled" : ""}${state.playerDown ? " adventure-hero--down" : ""}${state.playerEscaped ? " adventure-hero--escaping" : ""}${healing ? " adventure-hero--healing" : ""}`}
      >
        <div
          key={`hero-${heroAttack?.id ?? 0}`}
          className={`adventure-figure${heroAttack === null ? "" : " adventure-hero--lunging"}`}
        >
          <img
            key={`hero-hit-${heroHit?.id ?? 0}`}
            className={heroHit === null ? undefined : "adventure-hero--hit"}
            src={heroArt}
            alt="主角"
          />
        </div>
      </div>
      {petName !== null && (
        <>
          <div className={`adventure-pet${petRetired}${petIdle}`}>
            <div
              key={`pet-${petAttack?.id ?? 0}`}
              className={`adventure-figure${petAttack === null ? "" : " adventure-pet--attacking"}`}
            >
              <img
                key={`pet-hit-${petHit?.id ?? 0}`}
                className={petHit === null ? undefined : "adventure-pet--guarding"}
                src={petArt}
                alt={petName}
              />
            </div>
          </div>
          <div className={`adventure-pet-plate${petRetired}`} role="group" aria-label={petName}>
            <b>{petName}</b>
            <div
              className="adventure-pet-plate__bar"
              role="meter"
              aria-label={`${petName} HP`}
              aria-valuemin={0}
              aria-valuemax={state.petHpMax}
              aria-valuenow={state.petHp}
            >
              <i style={{ width: `${percent(state.petHp, state.petHpMax)}%` } as CSSProperties} />
            </div>
          </div>
        </>
      )}
      {monsterName !== null && (
        <>
          <i className={`adventure-shadow adventure-shadow--monster${defeated}`} />
          <div className={`adventure-monster${defeated}`}>
            <div
              key={`monster-${monsterAttack?.id ?? 0}`}
              className={`adventure-figure${monsterAttack === null ? "" : " adventure-monster--lunging"}`}
            >
              <img
                key={`monster-hit-${monsterHit?.id ?? 0}`}
                className={monsterHit === null ? undefined : "adventure-monster--hit"}
                src={monsterArt}
                alt={monsterName}
              />
            </div>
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
          // 出手只動人物；數字由傷害提示畫
          case "heroAttack":
          case "monsterAttack":
          case "petAttack":
            return null
          case "damage":
            return <DamageNumbers key={id} target={cue.target} lines={cue.lines} />
          case "skill":
            return (
              <span key={id} className="adventure-skill-plate">
                {cue.name}
              </span>
            )
          // 出手被暈掉：暈眩牌在被暈的那一方的位置
          case "stunned":
            return (
              <span
                key={id}
                className={`adventure-skill-plate adventure-skill-plate--${cue.target}`}
              >
                {StunnedText}
              </span>
            )
          // 寵物自己回的 HP：喝藥的綠字，在寵物位置
          case "petHeal":
            return (
              <div key={id} className="adventure-potion">
                {potionTexts(cue.healthPoints, 0).map((text) => (
                  <span
                    key={text}
                    className="adventure-potion__amount adventure-potion__amount--pet"
                  >
                    {text}
                  </span>
                ))}
              </div>
            )
          // 喝藥：瓶子在主角頭上、綠色回復量
          case "potion":
            return (
              <div key={id} className="adventure-potion">
                <svg
                  aria-hidden="true"
                  className="adventure-potion__flask"
                  width="26"
                  height="30"
                  viewBox="0 0 26 30"
                >
                  <path
                    className="adventure-potion__glass"
                    d="M9 2h8M10 2v8L3.5 22a4 4 0 0 0 3.5 6h12a4 4 0 0 0 3.5-6L16 10V2"
                  />
                  <path
                    className="adventure-potion__liquid"
                    d="M5.6 19h14.8l1.4 3a2.6 2.6 0 0 1-2.4 3.6H6.6A2.6 2.6 0 0 1 4.2 22z"
                  />
                </svg>
                {potionTexts(cue.healthPoints, cue.manaPoints).map((text) => (
                  <span key={text} className="adventure-potion__amount">
                    {text}
                  </span>
                ))}
              </div>
            )
          // 任務達成：舞台中間的紅緞帶
          case "ribbon":
            return (
              <div key={id} className="adventure-ribbon" role="status">
                <b>{cue.title}</b>
                <small>{cue.detail}</small>
              </div>
            )
          case "timeout":
            return (
              <div key={id} className="adventure-stand-off">
                {StandOffText}
              </div>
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
      {npc !== null && (
        // NPC：沒有血條與等級的名牌，有台詞時加對話泡泡
        <div className="adventure-npc" role="group" aria-label={npc.name}>
          <span className="adventure-npc__name">{npc.name}</span>
          {npc.message !== null && <span className="adventure-npc__line">{npc.message}</span>}
        </div>
      )}
      {state.playerEscaped && (
        <>
          <i className="adventure-dust" />
          <i className="adventure-dust adventure-dust--later" />
        </>
      )}
      {state.rest !== null && <RestPlate rest={state.rest} location={location} />}
      {state.nextFight !== null && state.rest === null && (
        <NextFightPlate nextFight={state.nextFight} />
      )}
      {drops.length > 0 && (
        <div className="adventure-drops">
          {drops.map(({ id, cue }) =>
            cue.type === "drop" ? (
              <span
                key={id}
                style={{ "--drop-delay": `${cue.delayMilliseconds}ms` } as CSSProperties}
              >
                {dropLabel(cue)}
              </span>
            ) : null,
          )}
        </div>
      )}
    </div>
  )
}
