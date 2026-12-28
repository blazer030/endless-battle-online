import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import type { ApiClient } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import { formatNumber } from "../../game/format"
import type { MissionAttention } from "../../game/missionAttention"
import { portraitKey } from "../../game/portrait"
import {
  isSwipe,
  facilitySign,
  figureScale,
  panoramaOffsets,
  panoramaScale,
  swipeTarget,
  type TownFacility,
  type FacilitySignKey,
  type TownSegment,
} from "../../game/town"
import { SwipeClickGuardMilliseconds } from "../../motion/timings"
import { hasContentArt } from "../../render/contentAssets"
import { townHeroLeft } from "../../render/portraitFigure"
import { ContentImage } from "../ContentImage"
import { PortraitFigure } from "../PortraitFigure"
import { useStage } from "../stage/stageContext"
import { TownBonuses } from "./TownBonuses"
import type { BonusesApi } from "./useBonuses"
import { useTimeOfDay } from "../title/useTimeOfDay"
import iconBag from "../../assets/town/icon-bag.webp"
import iconCharacter from "../../assets/town/icon-character.webp"
import iconCompanions from "../../assets/town/icon-companions.webp"
import purse from "../../assets/town/purse.webp"
import "./TownScreen.css"

export type TownApi = BonusesApi & Pick<ApiClient, "getMissions">

type Props = {
  api: TownApi
  // 進城鎮那一刻的角色；城鎮不連線，所以停留期間不會變
  character: CharacterVo
  onOpen: (facility: TownFacility) => void
  // 從旅館回來停在市集；其他時候從城門口開始
  initialSegment?: TownSegment
  // 任務板名牌紅點的上一次結果；城鎮每次顯示都重新讀，讀到之前沿用
  missionAttention: MissionAttention
}

// 立繪人物（頭頂到腳底）在基準全景上的高，跟全景一起縮
const HeroHeight = 560

const percent = (value: number, maximum: number) =>
  maximum <= 0 ? 0 : Math.round((Math.min(value, maximum) / maximum) * 100)

const Bar = ({ label, value, maximum }: { label: "HP" | "SP"; value: number; maximum: number }) => (
  <div className={`town-status__row town-status__row--${label.toLowerCase()}`}>
    <span className="town-status__label">{label}</span>
    <div className="town-status__bar">
      <i
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={maximum}
        aria-valuenow={value}
        style={{ width: `${percent(value, maximum)}%` }}
      />
    </div>
  </div>
)

type SignProps = {
  className: string
  style?: CSSProperties
  label?: string
  onClick: () => void
  children: ReactNode
}

const Sign = ({ className, style, label, onClick, children }: SignProps) => (
  <button
    type="button"
    className={`town-paper ${className}`}
    style={style}
    aria-label={label}
    onClick={onClick}
  >
    {children}
  </button>
)

const Arrow = ({ direction }: { direction: "left" | "right" }) => (
  <svg
    className={`town-arrow town-arrow--${direction}`}
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={direction === "right" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
  </svg>
)

// 每段的紙籤只在那一段可見、可點；不在的段落對輔助技術隱藏、也不能操作
const Segment = ({ active, children }: { active: boolean; children: ReactNode }) => (
  <div
    className={`town-segment${active ? "" : " town-segment--away"}`}
    aria-hidden={!active}
    inert={!active}
  >
    {children}
  </div>
)

// 城鎮：三段全景（城門口、市集、公會前），點紙籤或左右滑換段；上方固定名字、狀態與金錢
export const TownScreen = ({
  api,
  character,
  onOpen,
  initialSegment = 0,
  missionAttention,
}: Props) => {
  const stage = useStage()
  const time = useTimeOfDay()
  const [segment, setSegmentState] = useState<TownSegment>(initialSegment)
  const [bonusOpen, setBonusOpen] = useState(false)
  // 換段時收起加成清單
  const setSegment = (target: TownSegment) => {
    setSegmentState(target)
    setBonusOpen(false)
  }
  const [missionDot, setMissionDot] = useState(() => missionAttention.shown)
  // 城鎮顯示出來讀一次任務板；讀不到不亮也不報錯（同加成列）
  useEffect(() => {
    let isCurrent = true
    api.getMissions().then(
      (board) => {
        if (!isCurrent) return
        missionAttention.read(board)
        setMissionDot(missionAttention.shown)
      },
      () => {
        if (!isCurrent) return
        missionAttention.fail()
        setMissionDot(missionAttention.shown)
      },
    )
    return () => {
      isCurrent = false
    }
  }, [api, missionAttention])
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const swipedAt = useRef(Number.NEGATIVE_INFINITY)

  const offsets = panoramaOffsets(stage.height)
  const scale = figureScale(stage.height)
  const heroKey = portraitKey(character.jobId, character.sex)
  const heroHeight = HeroHeight * scale
  // 載入失敗的立繪：佔位圖沒有量過的身體中心，跟缺圖一樣置中
  const [failedHeroKey, setFailedHeroKey] = useState<string | null>(null)
  const heroLeft = failedHeroKey === heroKey ? null : townHeroLeft(heroKey, heroHeight, scale)
  const heroAlt = `${character.name}（${character.jobName}）`
  // 剛滑完的那一下不算點擊：從紙籤上開始滑時，放開會再觸發紙籤
  const justSwiped = () => Date.now() - swipedAt.current < SwipeClickGuardMilliseconds
  const goTo = (target: TownSegment) => {
    if (!justSwiped()) setSegment(target)
  }
  const open = (facility: TownFacility, at: TownSegment) => {
    if (segment === at && !justSwiped()) onOpen(facility)
  }

  const worldStyle = {
    "--k": `${scale}`,
    "--kp": `${panoramaScale(stage.height)}`,
    "--p1": `${offsets[1]}px`,
    "--p2": `${offsets[2]}px`,
    transform: `translateX(-${offsets[segment]}px)`,
  } as CSSProperties
  // 名牌在全景裡的位置＝該段顯示時的舞台位置＋該段的平移
  const signStyle = (key: FacilitySignKey, rotate = 0) => {
    const sign = facilitySign(key, stage.height)
    return {
      left: sign.left + offsets[sign.segment],
      top: sign.top,
      width: sign.width,
      "--r": `${rotate}deg`,
    } as CSSProperties
  }

  return (
    <div
      className="town"
      onPointerDown={(event) => {
        pointer.current = { x: event.clientX, y: event.clientY }
      }}
      onPointerUp={(event) => {
        const start = pointer.current
        pointer.current = null
        if (start === null) return
        // 視窗 px 換成舞台 px
        const deltaX = (event.clientX - start.x) / stage.scale
        const deltaY = (event.clientY - start.y) / stage.scale
        const target = swipeTarget(segment, deltaX, deltaY)
        if (isSwipe(deltaX, deltaY)) swipedAt.current = Date.now()
        if (target !== segment) setSegment(target)
      }}
      onPointerCancel={() => {
        pointer.current = null
      }}
    >
      <div
        className={`town-world town-world--${time}`}
        data-testid="town-world"
        data-segment={segment}
        style={worldStyle}
      >
        <div className="town-world__fade" aria-hidden="true" />

        <div
          className="town-hero"
          // 沒量過身體中心的與佔位圖照 CSS 置中
          style={
            hasContentArt("portraits", heroKey) && heroLeft !== null
              ? { left: heroLeft, justifyContent: "flex-start" }
              : undefined
          }
        >
          {hasContentArt("portraits", heroKey) ? (
            <PortraitFigure
              className="town-hero__image"
              portraitKey={heroKey}
              height={heroHeight}
              alt={heroAlt}
              onPlaceholder={() => setFailedHeroKey(heroKey)}
            />
          ) : (
            <ContentImage
              className="town-hero__image town-hero__image--placeholder"
              category="portraits"
              assetKey={heroKey}
              alt={heroAlt}
            />
          )}
        </div>

        <Segment active={segment === 0}>
          <Sign
            className="town-menu"
            style={{ left: 222, top: 168, "--r": "-2deg" } as CSSProperties}
            label={`角色 Lv ${character.level}`}
            onClick={() => open("character", 0)}
          >
            <img src={iconCharacter} alt="" />
            <b>角色</b>
            <small>{`Lv ${character.level}`}</small>
          </Sign>
          <Sign
            className="town-menu"
            style={{ left: 230, top: 230, "--r": "1.5deg" } as CSSProperties}
            onClick={() => open("bag", 0)}
          >
            <img src={iconBag} alt="" />
            <b>背包</b>
          </Sign>
          <Sign
            className="town-menu"
            style={{ left: 218, top: 292, "--r": "-1deg" } as CSSProperties}
            onClick={() => open("companions", 0)}
          >
            <img src={iconCompanions} alt="" />
            <b>同伴</b>
          </Sign>
          <Sign className="town-turn town-turn--to-market town-fade" onClick={() => goTo(1)}>
            <b>市集</b>
            <Arrow direction="right" />
          </Sign>
          <button
            type="button"
            className="town-compass"
            aria-label={`出發 ${character.placeName}`}
            onClick={() => open("adventure", 0)}
          >
            <span>
              <b>出發</b>
              <small>{character.placeName}</small>
            </span>
          </button>
        </Segment>

        <Segment active={segment === 1}>
          <Sign className="town-turn town-turn--to-gate town-fade" onClick={() => goTo(0)}>
            <Arrow direction="left" />
            <b>城門口</b>
          </Sign>
          <Sign
            className="town-sign town-fade"
            style={signStyle("inn", -2)}
            label="旅館"
            onClick={() => open("inn", 1)}
          >
            旅館<i>休息</i>
          </Sign>
          <Sign
            className="town-sign town-fade"
            style={signStyle("shop")}
            label="商店街"
            onClick={() => open("shop", 1)}
          >
            商店街<i>買賣</i>
          </Sign>
          <Sign
            className="town-sign town-fade"
            style={signStyle("forge")}
            label="鐵舖"
            onClick={() => open("forge", 1)}
          >
            鐵舖<i>精鍊・鑲嵌</i>
          </Sign>
          <Sign className="town-turn town-turn--to-guild town-fade" onClick={() => goTo(2)}>
            <b>公會前</b>
            <Arrow direction="right" />
          </Sign>
        </Segment>

        <Segment active={segment === 2}>
          <Sign className="town-turn town-turn--to-market-back town-fade" onClick={() => goTo(1)}>
            <Arrow direction="left" />
            <b>市集</b>
          </Sign>
          <Sign
            className="town-sign town-fade"
            style={signStyle("honour", 2)}
            onClick={() => open("honour", 2)}
          >
            勳章所
          </Sign>
          <Sign
            className="town-sign town-fade"
            style={signStyle("missions")}
            label={missionDot ? "任務板，有委託要處理" : undefined}
            onClick={() => open("missions", 2)}
          >
            任務板
            {missionDot && <span className="town-mission-dot" aria-hidden="true" />}
          </Sign>
          <Sign
            className="town-sign town-fade"
            style={signStyle("temple")}
            label="神殿"
            onClick={() => open("temple", 2)}
          >
            神殿<i>轉職・轉生</i>
          </Sign>
        </Segment>
      </div>

      <section className="town-status" aria-label="角色狀態">
        <div className="town-status__identity">
          <span className="town-status__name">{character.name}</span>
          <span className="town-status__job">{character.jobName}</span>
          <span className="town-status__level">{`Lv ${character.level}`}</span>
        </div>
        <Bar label="HP" value={character.healthPoints} maximum={character.stats.maxHealthPoints} />
        <Bar label="SP" value={character.manaPoints} maximum={character.stats.maxManaPoints} />
      </section>

      <TownBonuses
        api={api}
        className="town-bonuses--town"
        open={bonusOpen}
        onToggle={() => setBonusOpen((current) => !current)}
        onClose={() => setBonusOpen(false)}
      />

      <div className="town-money" aria-label="金錢">
        <img src={purse} alt="" />
        <span>{formatNumber(character.money)}</span>
      </div>
    </div>
  )
}
