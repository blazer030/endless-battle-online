import { useEffect, useRef, useState, type CSSProperties } from "react"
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
  BedFadeMilliseconds,
  DropFloatIntervalMilliseconds,
  DropFloatMilliseconds,
  EscapeDustPuffMilliseconds,
  LevelUpMilliseconds,
  MarchRampMilliseconds,
  MonsterDefeatFadeDelayMilliseconds,
  MonsterDefeatFadeMilliseconds,
  NextFightFadeInMilliseconds,
  PetRetireMilliseconds,
  PlateFadeMilliseconds,
  RestCountdownTickMilliseconds,
  RibbonMilliseconds,
  StandOffStepMilliseconds,
  StrikeImpactDelayMilliseconds,
  ZzzCycleMilliseconds,
} from "../../motion/timings"
import bedArt from "../../assets/adventure/rest-bed.webp"
import petArt from "../../assets/companions/pet-silhouette.webp"
import {
  clampMonsterFrame,
  HeroStandingX,
  monsterPlacement,
  monsterStandOffStep,
  skillNameSize,
  skillNameX,
} from "../../game/battleSprites"
import { escapeDust, heroPose, heroShadow, type HeroMotion } from "../../game/heroPose"
import type { March } from "../../game/march"
import { monsterCompanions, monsterPose, type MonsterMotion } from "../../game/monsterPose"
import { BattleSpriteFigure } from "./BattleSpriteFigure"
import { useEachFrame } from "./useEachFrame"
import { useBattleSprite, type LoadingSprite } from "./useBattleSprite"
import { DamageNumbers } from "./DamageNumbers"
import "./AdventureStage.css"

export type StageMark = { id: number; cue: StageCue }

// 主角與怪物的動作時間軸、行進的速度與距離
export type StageMotions = { hero: HeroMotion; monster: MonsterMotion; march: March }

// 住宿的床：shown 時取代主角與影子；fadesIn 是 false 時直接出現、不淡入
export type StageBed = { shown: boolean; fadesIn: boolean }

// heroKey 是主角的戰鬥圖鍵（跟立繪同一套）；location 給住宿牌寫回到哪裡
type Props = {
  state: StageState
  marks: readonly StageMark[]
  motions: StageMotions
  bed: StageBed
  heroKey: string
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

// 床的圖（原圖 390×255）縮到幾成、圖裡哪一點對在哪裡：橫的是床的中心，直的是床腳
const BedWidth = 390 * 0.44
const BedHeight = 255 * 0.44
const BedCenter = { x: 0.4128, y: 0.9294 }
const BedCenterX = HeroStandingX - 24

// 逃跑的三團煙塵，每團五個圓：從腳邊飄到哪裡（往右、往下為正）、散開後的半徑
const DustPuffs = [
  [
    [0.4, -9.2, 10.6],
    [4.3, -9.6, 11.8],
    [11.2, -9.7, 11.8],
    [16.5, -7.3, 9.6],
    [15.1, -6.2, 8.5],
  ],
  [
    [7, -9.8, 10.8],
    [-5.1, -12.4, 11],
    [20.3, -6.3, 7.7],
    [12.4, -7.4, 10],
    [7.9, -6.7, 6.5],
  ],
  [
    [-0.1, -14.7, 7.2],
    [7.7, -6.9, 10.2],
    [13.9, -12.2, 11.5],
    [1.2, -11.9, 9.2],
    [-1.4, -9.6, 10.3],
  ],
] as const

const durations = {
  "--adventure-action-duration": `${AdventureActionMilliseconds}ms`,
  "--adventure-drop-duration": `${DropFloatMilliseconds}ms`,
  // 掉落飄完一趟經過幾個間隔：每個間隔升過一個字高（加一點空隙），下一筆出現時前一筆已讓開
  "--adventure-drop-intervals": DropFloatMilliseconds / DropFloatIntervalMilliseconds,
  "--adventure-level-up-duration": `${LevelUpMilliseconds}ms`,
  "--adventure-monster-fade-delay": `${StrikeImpactDelayMilliseconds + MonsterDefeatFadeDelayMilliseconds}ms`,
  "--adventure-monster-fade-duration": `${MonsterDefeatFadeMilliseconds}ms`,
  "--adventure-next-fight-fade-duration": `${NextFightFadeInMilliseconds}ms`,
  "--adventure-stand-off-duration": `${StandOffStepMilliseconds}ms`,
  "--adventure-stand-off-return-duration": `${MarchRampMilliseconds}ms`,
  "--adventure-plate-fade-duration": `${PlateFadeMilliseconds}ms`,
  "--adventure-pet-retire-duration": `${PetRetireMilliseconds}ms`,
  "--adventure-ribbon-duration": `${RibbonMilliseconds}ms`,
  "--adventure-bed-fade-duration": `${BedFadeMilliseconds}ms`,
  "--adventure-snore-duration": `${ZzzCycleMilliseconds}ms`,
  "--adventure-dust-duration": `${EscapeDustPuffMilliseconds}ms`,
} as CSSProperties

// 怪物、影子與名牌
const MonsterFigure = ({
  sprite,
  name,
  state,
  motion,
  hit,
}: {
  sprite: LoadingSprite
  name: string
  state: StageState
  motion: MonsterMotion
  hit: StageMark | null
}) => {
  const shadow = useRef<HTMLElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  // 名牌與影子跟著進場與退走；影子另外跟著太寬的格往左移
  useEachFrame((now) => {
    if (shadow.current === null || plate.current === null) return
    const { sheet } = sprite
    const { dx, opacity } = monsterCompanions(motion, sheet, now)
    const { shadowX } = clampMonsterFrame(sheet, monsterPose(motion, state, sheet, now))
    shadow.current.style.setProperty("--adventure-monster-shadow-x", `${shadowX + dx}px`)
    shadow.current.style.opacity = String(opacity)
    plate.current.style.transform = `translateX(${dx}px)`
    plate.current.style.opacity = String(opacity)
  })
  const health = percent(state.monsterHp, state.monsterHpMax)
  // 白色掉血段：這一擊之前的血量到現在的血量
  const chunk =
    hit !== null && "damage" in hit.cue && hit.cue.damage !== null
      ? percent(state.monsterHp + hit.cue.damage, state.monsterHpMax) - health
      : 0
  const defeated = state.monsterDefeated ? " adventure-defeated" : ""
  return (
    <>
      {/* 換一隻怪物就換一個影子，不留著上一隻的位置 */}
      <i
        key={sprite.sheet.url}
        ref={shadow}
        className={`adventure-shadow adventure-shadow--monster${defeated}`}
      />
      <div className="adventure-monster">
        <BattleSpriteFigure
          sprite={sprite}
          label={name}
          poseAt={(sheet, now) => monsterPose(motion, state, sheet, now)}
        />
      </div>
      <div ref={plate} className={`adventure-plate${defeated}`} role="group" aria-label={name}>
        <div className="adventure-plate__name">
          <b>{name}</b>
          <small>Lv {state.monsterLevel}</small>
        </div>
        <div
          className="adventure-plate__bar"
          role="meter"
          aria-label={`${name} HP`}
          aria-valuemin={0}
          aria-valuemax={state.monsterHpMax}
          aria-valuenow={state.monsterHp}
        >
          <i style={{ width: `${health}%` } as CSSProperties} />
          {chunk > 0 && (
            <em key={hit?.id} style={{ left: `${health}%`, width: `${chunk}%` } as CSSProperties} />
          )}
        </div>
      </div>
    </>
  )
}

// 舞台：背景由外層畫；這裡排主角、怪物與名牌，腳底貼地面線。
// 主角與怪物的格與位移由姿勢模型算（game/heroPose、monsterPose）；
// 寵物出手時內層前衝、被打時圖片閃色：換一次出手就換內層的 key 重播動畫，
// 退場放在不換 key 的外層，出手提示過期時不會重播
export const AdventureStage = ({ state, marks, motions, bed, heroKey, location }: Props) => {
  const { monsterId, monsterName, npc } = state
  const heroSprite = useBattleSprite("job-battle-sprites", heroKey)
  const monsterSprite = useBattleSprite("monster-battle-sprites", monsterId ?? "")
  // 怪物站的地方照牠的戰鬥圖算，名牌、跳字與牠的技能名跟著
  const monsterPlace = monsterPlacement(monsterSprite.sheet)
  const placement = {
    "--adventure-hero-x": `${HeroStandingX}px`,
    "--adventure-monster-x": `${monsterPlace.x}px`,
    "--adventure-monster-stand-off-step": `${monsterStandOffStep(monsterSprite.sheet)}px`,
    "--adventure-plate-top": `${monsterPlace.plateTop}px`,
    "--adventure-plate-left": `${monsterPlace.plateLeft}px`,
    "--adventure-monster-skill-name-height": `${monsterPlace.monsterSkillNameHeight}px`,
  }
  const shadow = useRef<HTMLElement>(null)
  useEachFrame((now) => {
    if (shadow.current === null) return
    const { dx, opacity } = heroShadow(motions.hero, now)
    shadow.current.style.transform = `translateX(${dx}px)`
    shadow.current.style.opacity = String(opacity)
  })
  const petAttack = latest(marks, "petAttack")
  // 怪物被主角或寵物打中，取最近的那一下；寵物被怪物打中時閃一下、留在原位
  const monsterHit = landed(latestHitOn(marks, "monster"))
  const petHit = landed(latestHitOn(marks, "pet"))
  const leveledUp = latest(marks, "levelUp") !== null
  // 膠著時雙方往後退
  const standingOff = latest(marks, "timeout") !== null
  const drops = marks.filter((mark) => mark.cue.type === "drop")
  // 寵物登場後才出現；倒下時灰掉淡出，名牌一起，下一回合起整場不顯示
  const petName = state.petOnField || state.petDefeated ? state.petName : null
  const petRetired = state.petDefeated ? " adventure-pet--retired" : ""
  // 這回合不動：只灰掉圖，不淡出，下一回合恢復
  const petIdle = state.petIdle && !state.petDefeated ? " adventure-pet--idle" : ""
  return (
    <div
      className={`adventure-stage${standingOff ? " adventure-stage--stand-off" : ""}${bed.shown ? " adventure-stage--in-bed" : ""}${bed.fadesIn ? "" : " adventure-stage--bed-at-once"}`}
      style={{ ...durations, ...placement }}
    >
      {monsterName !== null && (
        <MonsterFigure
          sprite={monsterSprite}
          name={monsterName}
          state={state}
          motion={motions.monster}
          hit={monsterHit}
        />
      )}
      <div className="adventure-awake">
        <i ref={shadow} className="adventure-shadow adventure-shadow--hero" />
      </div>
      <div
        className="adventure-bed"
        style={{
          left: BedCenterX - BedCenter.x * BedWidth,
          top: `calc(var(--adventure-ground-line) - ${BedCenter.y * BedHeight}px)`,
        }}
        aria-hidden={!bed.shown}
      >
        <img src={bedArt} alt="床" width={BedWidth} height={BedHeight} />
      </div>
      {petName !== null && (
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
      )}
      <div className={`adventure-hero${leveledUp ? " adventure-hero--leveled" : ""}`}>
        <div className="adventure-awake" aria-hidden={bed.shown}>
          <BattleSpriteFigure
            sprite={heroSprite}
            label="主角"
            poseAt={(_, now) => heroPose(motions.hero, state, monsterPlace.x, now, motions.march)}
          />
        </div>
      </div>
      {petName !== null && (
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
      )}
      {marks.map(({ id, cue }) => {
        switch (cue.type) {
          // 出手只動人物；數字由傷害提示畫
          case "heroAttack":
          case "monsterAttack":
          case "petAttack":
            return null
          case "damage":
            return (
              <DamageNumbers
                key={id}
                target={cue.target}
                delay={cue.delayMilliseconds}
                lines={cue.lines}
              />
            )
          case "skill":
            return (
              <span
                key={id}
                className={`adventure-skill-name adventure-skill-name--${cue.caster}`}
                style={{
                  left: skillNameX(cue.caster, cue.name, monsterPlace.x),
                  fontSize: skillNameSize(cue.name),
                }}
              >
                {cue.name}
              </span>
            )
          // 出手被暈掉：暈眩牌在被暈的那一方的位置
          case "stunned":
            return (
              <span key={id} className={`adventure-stun-plate adventure-stun-plate--${cue.target}`}>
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
          // 喝藥：主角頭上綠色的回復量，瓶子畫在喝藥格裡
          case "potion":
            return (
              <div key={id} className="adventure-potion">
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
          {escapeDust.map(({ at, dx }, puff) => (
            <div
              key={at}
              className="adventure-dust"
              style={
                {
                  "--adventure-dust-shift": `${dx}px`,
                  "--adventure-dust-delay": `${at}ms`,
                } as CSSProperties
              }
            >
              {DustPuffs[puff].map(([x, y, radius]) => (
                <i
                  key={`${x} ${y}`}
                  style={
                    {
                      width: radius * 2,
                      height: radius * 2,
                      margin: -radius,
                      "--adventure-dust-drift": `${x}px, ${y}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          ))}
        </>
      )}
      {bed.shown && (
        <div className="adventure-snore" aria-hidden="true">
          <b>Z</b>
          <b>Z</b>
          <b>Z</b>
        </div>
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
