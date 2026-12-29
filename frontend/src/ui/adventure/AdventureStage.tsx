import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { LevelUpText, potionTexts, StandOffText, StunnedText } from "../../game/adventureScreen"
import type { StageTarget } from "../../game/battleEvents"
import {
  dropLabel,
  restPlate,
  type StageCue,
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
  PetBarLossHoldMilliseconds,
  PetBarLossMilliseconds,
  PlateFadeMilliseconds,
  WaitCountdownTickMilliseconds,
  StandOffStepMilliseconds,
  StrikeImpactDelayMilliseconds,
  ZzzCycleMilliseconds,
  ZzzStartMilliseconds,
} from "../../motion/timings"
import bedArt from "../../assets/adventure/rest-bed.webp"
import {
  HeroStandingX,
  monsterPlacement,
  petPlacement,
  skillNameSize,
  skillNameX,
} from "../../game/battleSprites"
import { portraitKey } from "../../game/portrait"
import { damagePushes } from "../../game/damagePushes"
import { escapeDust, heroPose, heroShadow, type HeroMotion } from "../../game/heroPose"
import type { PetMotion } from "../../game/petPose"
import { marchAt, type March } from "../../game/march"
import { fightShown, type FightEnd } from "../../game/fightEnd"
import { monsterCompanions, monsterPose, type MonsterMotion } from "../../game/monsterPose"
import { effectFigures } from "../../game/skillEffects"
import { skillEffectTable } from "../../game/skillEffectTable"
import { PetBar, PetFigure, PetHeal, PetHitPlace } from "./AdventurePet"
import { BattleSpriteFigure, type Veil } from "./BattleSpriteFigure"
import { EffectLayer, type PlayingEffect } from "./EffectLayer"
import { useEachFrame } from "./useEachFrame"
import { useEffectMotion } from "./useEffectMotion"
import { useBattleSprite, type LoadingSprite } from "./useBattleSprite"
import { DamageNumbers } from "./DamageNumbers"
import "./AdventureStage.css"

export type StageMark = {
  id: number
  cue: StageCue
  // 傷害的命中時間，null 代表還沒到前一組要讓位的時刻。
  landsAt?: number | null
}

// 主角、怪物與寵物的動作時間軸、收場的時刻、行進的速度與距離
export type StageMotions = {
  hero: HeroMotion
  monster: MonsterMotion
  pet: PetMotion
  fight: FightEnd
  march: March
}

// 住宿的床：shown 時取代主角與影子；fadesIn 是 false 時直接出現、不淡入
export type StageBed = { shown: boolean; fadesIn: boolean }

// hero 決定主角的戰鬥圖（鍵跟立繪同一套）與施法的出手點；location 給住宿牌寫回到哪裡
type Props = {
  state: StageState
  marks: readonly StageMark[]
  effects: readonly PlayingEffect[]
  motions: StageMotions
  bed: StageBed
  hero: { jobId: string; sex: number | null }
  location: Location
  // 怪物腳邊的名牌；別的地方已經寫了名字與 HP 時不畫
  showsPlate?: boolean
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

// 等待的牌子：圖示與標題、大數字從 wait.seconds 每秒減一，最低停在 1
// 補播時同一種等待可能在同一批，牌子沒收起；換了一次等待就從頭倒數
// shown 是 false 時先不出現，倒數照走
const WaitPlate = ({
  wait,
  icon,
  title,
  titleClassName = "",
  note = null,
  shown,
}: {
  wait: { seconds: number }
  icon: ReactNode
  title: string
  titleClassName?: string
  note?: string | null
  shown: boolean
}) => {
  const [secondsLeft, setSecondsLeft] = useState(wait.seconds)
  const [countedWait, setCountedWait] = useState(wait)
  if (countedWait !== wait) {
    setCountedWait(wait)
    setSecondsLeft(wait.seconds)
  }
  useEffect(() => {
    const timer = setInterval(
      () => setSecondsLeft((current) => Math.max(1, current - 1)),
      WaitCountdownTickMilliseconds,
    )
    return () => clearInterval(timer)
    // 換一張牌就重新計時，第一秒才會滿一秒
  }, [wait])
  return (
    <div
      className="adventure-wait-plate"
      role="status"
      style={{ visibility: shown ? undefined : "hidden" }}
    >
      <span className={`adventure-wait-plate__title ${titleClassName}`}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
          {icon}
        </svg>
        {title}
      </span>
      <span className="adventure-wait-plate__count">{secondsLeft}</span>
      {note !== null && <small>{note}</small>}
    </div>
  )
}

const RestIcon = (
  <>
    <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
    <path d="M15 4h3l-3 3h3" />
  </>
)

// 住宿牌：倒下了／旅館休息
const RestPlate = ({
  rest,
  location,
  shown,
}: {
  rest: StageRest
  location: Location
  shown: boolean
}) => (
  <WaitPlate
    wait={rest}
    icon={RestIcon}
    {...restPlate(rest, location)}
    titleClassName={rest.defeated ? "adventure-wait-plate__title--down" : ""}
    shown={shown}
  />
)

const HourglassIcon = <path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" />

// 下一場的牌子：在怪物站的位置，主角往前走才出現（剛打完的演出、鏡頭往回追逃跑的主角時都不顯示）
const NextFightPlate = ({ nextFight, march }: { nextFight: StageNextFight; march: March }) => {
  const [marchesOn, setMarchesOn] = useState(false)
  useEachFrame((now) => setMarchesOn(marchAt(march, now).speed > 0))
  return <WaitPlate wait={nextFight} icon={HourglassIcon} title="下一場" shown={marchesOn} />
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
  "--adventure-stand-off-duration": `${StandOffStepMilliseconds}ms`,
  "--adventure-stand-off-return-duration": `${MarchRampMilliseconds}ms`,
  "--adventure-plate-fade-duration": `${PlateFadeMilliseconds}ms`,
  "--adventure-bed-fade-duration": `${BedFadeMilliseconds}ms`,
  "--adventure-snore-delay": `${ZzzStartMilliseconds}ms`,
  "--adventure-snore-duration": `${ZzzCycleMilliseconds}ms`,
  "--adventure-pet-bar-loss-hold": `${PetBarLossHoldMilliseconds}ms`,
  "--adventure-pet-bar-loss-duration": `${PetBarLossMilliseconds}ms`,
  "--adventure-dust-duration": `${EscapeDustPuffMilliseconds}ms`,
} as CSSProperties

// 怪物、影子與名牌
const MonsterFigure = ({
  sprite,
  name,
  state,
  motion,
  hit,
  veilAt,
  showsPlate,
}: {
  showsPlate: boolean
  sprite: LoadingSprite
  name: string
  state: StageState
  motion: MonsterMotion
  hit: StageMark | null
  veilAt: (time: number) => Veil | null
}) => {
  const shadow = useRef<HTMLElement>(null)
  const figure = useRef<HTMLDivElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  // 名牌與影子跟著進場與退走
  useEachFrame((now) => {
    if (shadow.current === null) return
    const { sheet } = sprite
    const { dx, opacity } = monsterCompanions(motion, sheet, now)
    const pose = monsterPose(motion, state, sheet, now)
    shadow.current.style.transform = `translateX(${dx}px)`
    shadow.current.style.opacity = String(opacity)
    if (plate.current !== null) {
      plate.current.style.transform = `translateX(${dx}px)`
      plate.current.style.opacity = String(opacity)
    }
    // 淡出完就看不到了，輔助技術也不讀；下一隻進場時恢復
    const gone = pose.opacity === 0 || opacity === 0
    for (const element of [figure.current, plate.current])
      element?.setAttribute("aria-hidden", String(gone))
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
      <div ref={figure} className="adventure-monster">
        <BattleSpriteFigure
          sprite={sprite}
          label={name}
          poseAt={(sheet, now) => monsterPose(motion, state, sheet, now)}
          veilAt={veilAt}
        />
      </div>
      {showsPlate && (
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
              <em
                key={hit?.id}
                style={{ left: `${health}%`, width: `${chunk}%` } as CSSProperties}
              />
            )}
          </div>
        </div>
      )}
    </>
  )
}

// 舞台：背景由外層畫；這裡排主角、怪物與名牌，腳底貼地面線。
// 主角、怪物與寵物的格與位移由姿勢模型算（game/heroPose、monsterPose、petPose）
export const AdventureStage = ({
  state,
  marks,
  effects,
  motions,
  bed,
  hero,
  location,
  showsPlate = true,
}: Props) => {
  const { monsterId, monsterName, npc } = state
  const heroSprite = useBattleSprite("job-battle-sprites", portraitKey(hero.jobId, hero.sex))
  const monsterSprite = useBattleSprite("monster-battle-sprites", monsterId ?? "")
  const petSprite = useBattleSprite("monster-battle-sprites", state.petMonsterId ?? "")
  // 名牌、跳字與怪物的技能名跟著怪物站的地方
  const monsterPlace = monsterPlacement(monsterSprite.sheet)
  const petPlace = petPlacement(petSprite.sheet)
  const figures = effectFigures(skillEffectTable, {
    hero,
    heroSheet: heroSprite.sheet,
    monsterSheet: monsterSprite.sheet,
    petSheet: petSprite.sheet,
  })
  const placement = {
    "--adventure-pet-x": `${petPlace.x}px`,
    "--adventure-pet-head-height": `${petPlace.headHeight}px`,
    "--adventure-pet-feet": `${petPlace.feet}px`,
    "--adventure-hero-x": `${HeroStandingX}px`,
    "--adventure-monster-x": `${monsterPlace.x}px`,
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
  const { stage, dim, veilOn } = useEffectMotion(effects)
  const [fightStays, setFightStays] = useState(true)
  useEachFrame((now) => setFightStays(fightShown(motions.fight, now)))
  // 怪物被主角或寵物打中，取最近的那一下
  const monsterHit = landed(latestHitOn(marks, "monster"))
  const leveledUp = latest(marks, "levelUp") !== null
  // 膠著時雙方往後退
  const standingOff = latest(marks, "timeout") !== null
  // 就算出手順序與命中順序不同，最新命中的傷害也從底下跳出。
  const damages = marks
    .flatMap(({ id, cue, landsAt }) =>
      cue.type === "damage" && landsAt !== null && cue.lines.length > 0
        ? [{ id, target: cue.target, lines: cue.lines.length, landsAt: landsAt ?? 0 }]
        : [],
    )
    .sort((a, b) => a.landsAt - b.landsAt)
  const pushes = damagePushes(damages)
  const pushById = new Map(damages.map(({ id }, index) => [id, pushes[index]]))
  const depth = { hero: 0, monster: 0, pet: 0 }
  damages.forEach(({ target }, index) => {
    depth[target] = Math.max(depth[target], pushes[index])
  })
  const drops = marks.filter((mark) => mark.cue.type === "drop")
  return (
    <div
      ref={stage}
      className={`adventure-stage${standingOff ? " adventure-stage--stand-off" : ""}${bed.shown ? " adventure-stage--in-bed" : ""}${bed.fadesIn ? "" : " adventure-stage--bed-at-once"}`}
      style={{ ...durations, ...placement }}
    >
      <div ref={dim} className="adventure-dim" />
      <EffectLayer layer="back" effects={effects} figures={figures} />
      {/* 打倒主角的怪物演完最後一擊就消失 */}
      {monsterName !== null && (fightStays || !state.playerDown) && (
        <MonsterFigure
          sprite={monsterSprite}
          name={monsterName}
          state={state}
          motion={motions.monster}
          hit={monsterHit}
          showsPlate={showsPlate}
          veilAt={veilOn("monster")}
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
      {state.petName !== null && (
        <PetFigure
          sprite={petSprite}
          name={state.petName}
          state={state}
          motion={motions.pet}
          monsterX={monsterPlace.x}
          veilAt={veilOn("pet")}
        />
      )}
      <div className={`adventure-hero${leveledUp ? " adventure-hero--leveled" : ""}`}>
        <div className="adventure-awake" aria-hidden={bed.shown}>
          <BattleSpriteFigure
            sprite={heroSprite}
            label="主角"
            poseAt={(_, now) => heroPose(motions.hero, state, monsterPlace.x, now, motions.march)}
            veilAt={veilOn("hero")}
          />
        </div>
      </div>
      <EffectLayer layer="front" effects={effects} figures={figures} />
      {state.petName !== null && <PetBar name={state.petName} state={state} motion={motions.pet} />}
      {marks.map(({ id, cue }) => {
        switch (cue.type) {
          // 出手只動人物；數字由傷害提示畫
          case "heroAttack":
          case "monsterAttack":
          case "petAttack":
            return null
          case "damage": {
            const numbers = (
              <DamageNumbers
                key={id}
                target={cue.target}
                delay={cue.delayMilliseconds}
                push={pushById.get(id) ?? 0}
                depth={depth[cue.target]}
                lines={cue.lines}
              />
            )
            return cue.target === "pet" ? (
              <PetHitPlace
                key={id}
                motion={motions.pet}
                sheet={petSprite.sheet}
                monsterX={monsterPlace.x}
                delay={cue.delayMilliseconds}
              >
                {numbers}
              </PetHitPlace>
            ) : (
              numbers
            )
          }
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
          // 寵物回的 HP：綠字，在寵物站位
          case "petHeal":
            return <PetHeal key={id} healthPoints={cue.healthPoints} />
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
      {/* 逃跑、膠著演完才換床，牌子跟床一起出現；倒下的牌子不等床 */}
      {state.rest !== null && (
        <RestPlate rest={state.rest} location={location} shown={state.rest.defeated || bed.shown} />
      )}
      {/* NPC 站在牌子的位置 */}
      {state.nextFight !== null && npc === null && (
        <NextFightPlate nextFight={state.nextFight} march={motions.march} />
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
