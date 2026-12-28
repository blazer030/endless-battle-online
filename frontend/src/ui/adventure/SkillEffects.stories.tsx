import type { Meta, StoryObj } from "@storybook/react-vite"
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { adventureLayout } from "../../game/adventureScreen"
import type { AttackEvent, BattleEvent, CombatSide, SkillEvent } from "../../game/battleEvents"
import {
  HeroStandingX,
  monsterPlacement,
  MonsterStandingX,
  petPlacement,
  skillNameSize,
  skillNameX,
} from "../../game/battleSprites"
import type { AttackKind } from "../../game/character"
import { heroPose, playOnHero, restingHero } from "../../game/heroPose"
import { standingMarch } from "../../game/march"
import { monsterPose, playOnMonster, restingMonster } from "../../game/monsterPose"
import { still } from "../../game/poseTimeline"
import { effectFigures, effectMilliseconds } from "../../game/skillEffects"
import { skillEffectTable, type StrikeLooks } from "../../game/skillEffectTable"
import {
  initialEffectState,
  stageEffectsForBatch,
  type EffectCue,
  type EffectState,
} from "../../game/stageModel"
import { AdventureActionMilliseconds, StrikeImpactDelayMilliseconds } from "../../motion/timings"
import { genericBattleSprite, type BattleSpriteCategory } from "../../render/contentAssets"
import { StageContext } from "../stage/stageContext"
import { BattleSpriteFigure } from "./BattleSpriteFigure"
import { EffectLayer, type PlayingEffect } from "./EffectLayer"
import { MarchBackground } from "./MarchBackground"
import { useEffectMotion } from "./useEffectMotion"
import "./AdventureScreen.css"
import "./AdventureStage.css"

// 技能名稱、誰在用、打幾下讀正式內容；只有這個展示頁讀，遊戲與測試都不讀
type ContentSkill = {
  id: string
  name: string
  slotType: "Active" | "Passive"
  role: "Attack" | "Support"
  levels: {
    strikes?: { hits?: number; source: "PhysicalDamage" | "MagicDamage" | string }[]
  }[]
}
type Named = { id: string; name: string }

const contentFiles = import.meta.glob<Record<string, unknown[]>>(
  [
    "../../../../backend/content/skills.json",
    "../../../../backend/content/job-skills.json",
    "../../../../backend/content/monster-skills.json",
    "../../../../backend/content/items.json",
    "../../../../backend/content/jobs.json",
    "../../../../backend/content/monsters.json",
  ],
  { eager: true, import: "default" },
)
const content = <Row,>(file: string, key: string) => {
  const rows = contentFiles[`../../../../backend/content/${file}.json`]?.[key]
  if (rows === undefined) throw new Error(`讀不到 backend/content/${file}.json 的 ${key}`)
  return rows as Row[]
}

const skills = new Map(content<ContentSkill>("skills", "skills").map((skill) => [skill.id, skill]))
const nameOf = (rows: readonly Named[]) => {
  const names = new Map(rows.map(({ id, name }) => [id, name]))
  return (id: string) => names.get(id) ?? id
}
const jobs = content<Named & { masterySkillId?: string }>("jobs", "jobs")
const jobName = nameOf(jobs)
const monsterName = nameOf(content<Named>("monsters", "monsters"))

const usersOf = (uses: readonly { skillId: string; user: string }[]) => {
  const users = new Map<string, string[]>()
  for (const { skillId, user } of uses) users.set(skillId, [...(users.get(skillId) ?? []), user])
  return users
}
// 職業會的技能，加上精通技能
const jobSkills = [
  ...content<{ jobId: string; skillId: string }>("job-skills", "jobSkills"),
  ...jobs.flatMap(({ id, masterySkillId }) =>
    masterySkillId ? [{ jobId: id, skillId: masterySkillId }] : [],
  ),
]
const jobUsers = usersOf(jobSkills.map(({ jobId, skillId }) => ({ skillId, user: jobName(jobId) })))
const weaponUsers = usersOf(
  content<Named & { weaponSkill?: { skillId: string } }>("items", "items").flatMap((item) =>
    item.weaponSkill ? [{ skillId: item.weaponSkill.skillId, user: item.name }] : [],
  ),
)
const monsterUsers = usersOf(
  content<{ monsterId: string; skillId: string }>("monster-skills", "monsterSkills").map(
    ({ monsterId, skillId }) => ({ skillId, user: monsterName(monsterId) }),
  ),
)

const Groups = ["職業", "武器", "怪物", "普攻", "輔助", "未分配（後備外觀）"] as const
type Group = (typeof Groups)[number]

type Entry = {
  key: string
  name: string
  group: Group
  // 誰在用
  by: string
  caster: "Player" | "Monster"
  // 展示這一筆時主角換成哪個職業；null 是照畫面上選的
  jobId: string | null
  monsterElement: number
  skillId: string | null
  role: "Attack" | "Support"
  kinds: readonly AttackKind[]
  hits: number
  looks: string
}

const groupOf = (id: string): Group =>
  jobUsers.has(id) ? "職業" : weaponUsers.has(id) ? "武器" : "怪物"
const casterOf = (id: string) =>
  !jobUsers.has(id) && !weaponUsers.has(id) && monsterUsers.has(id) ? "Monster" : "Player"
const usersText = (id: string) => {
  const users = [jobUsers, weaponUsers, monsterUsers].flatMap((group) => group.get(id) ?? [])
  return users.length === 0
    ? "沒有人在用"
    : `${users.slice(0, 2).join("、")}${users.length > 2 ? ` 等 ${users.length}` : ""}`
}
const looksText = ({ physical, magic }: StrikeLooks) =>
  [
    physical && [...physical.trails, physical.impact, physical.color, physical.size].join("・"),
    magic && [magic.delivery, magic.element, magic.shape, magic.impact, magic.size].join("・"),
  ]
    .filter(Boolean)
    .join("＋")

const strikesOf = (id: string) => skills.get(id)?.levels.at(-1)?.strikes ?? []
const hitsOf = (id: string) =>
  Math.max(
    1,
    strikesOf(id).reduce((total, { hits = 1 }) => total + hits, 0),
  )
const kindsOf = (looks: StrikeLooks): AttackKind[] => [
  ...(looks.physical ? (["Physical"] as const) : []),
  ...(looks.magic ? (["Magic"] as const) : []),
]

const skillEntry = (
  id: string,
  group: Group,
  kinds: readonly AttackKind[],
  looks: string,
): Entry => ({
  key: id,
  name: skills.get(id)?.name ?? id,
  group,
  by: usersText(id),
  caster: casterOf(id),
  jobId: jobSkills.find(({ skillId }) => skillId === id)?.jobId ?? null,
  monsterElement: 0,
  skillId: id,
  role: skills.get(id)?.role ?? "Attack",
  kinds,
  hits: hitsOf(id),
  looks,
})

const ElementNames = ["無", "地", "水", "火", "木", "風", "毒"]
const normalAttack = {
  group: "普攻",
  skillId: null,
  role: "Attack",
  kinds: ["Magic"],
  hits: 1,
} as const

const { attackSkills, supportSkills, jobMagicAttacks, elementMagicAttacks } = skillEffectTable
const entries: readonly Entry[] = [
  ...Object.entries(attackSkills).map(([id, looks]) =>
    skillEntry(id, groupOf(id), kindsOf(looks), looksText(looks)),
  ),
  ...Object.entries(jobMagicAttacks).map(([jobId, magic]): Entry => ({
    ...normalAttack,
    key: jobId,
    name: `${jobName(jobId)}的普攻`,
    by: "法術面",
    caster: "Player",
    jobId,
    monsterElement: 0,
    looks: looksText({ magic }),
  })),
  ...Object.entries(elementMagicAttacks).map(([element, magic]): Entry => ({
    ...normalAttack,
    key: `element-${element}`,
    name: `怪物的普攻（${ElementNames[Number(element)]}）`,
    by: "法術面",
    caster: "Monster",
    jobId: null,
    monsterElement: Number(element),
    looks: looksText({ magic }),
  })),
  ...Object.entries(supportSkills).map(([id, looks]) =>
    skillEntry(
      id,
      "輔助",
      [],
      looks.map(({ kind, element, shape }) => [kind, element, shape].join("・")).join("＋"),
    ),
  ),
  // 主動、有人在用、表裡卻沒有的
  ...[...skills.values()]
    .filter(
      ({ id, slotType }) =>
        slotType === "Active" &&
        !(id in attackSkills) &&
        !(id in supportSkills) &&
        [jobUsers, weaponUsers, monsterUsers].some((users) => users.has(id)),
    )
    .map(({ id }) => {
      const magic = strikesOf(id).some(({ source }) => source === "MagicDamage")
      return skillEntry(id, "未分配（後備外觀）", [magic ? "Magic" : "Physical"], "後備外觀")
    }),
]
const inGroup = (group: Group) => entries.filter((entry) => entry.group === group)

const attackOf = ({ caster, kinds, skillId }: Entry): AttackEvent => ({
  type: "attack",
  atSeconds: 0,
  attacker: caster,
  target: caster === "Player" ? "Monster" : "Player",
  parts: kinds.map((kind) => ({
    kind,
    damageType: kind,
    hit: true,
    critical: false,
    resisted: false,
    damage: 10,
    trueDamage: 0,
  })),
  damage: 10,
  elementMultiplier: 1,
  targetHealthPointsAfter: 100,
  targetManaPointsLoss: 0,
  stunned: false,
  skillId,
  nextHit: false,
})

const castOf = (
  { name, role }: Entry,
  skillId: string,
  caster: CombatSide,
  overrides: Partial<SkillEvent> = {},
): SkillEvent => ({
  type: "skill",
  atSeconds: 0,
  caster,
  skillId,
  skillName: name,
  role,
  level: 1,
  manaPointsAfter: 0,
  heal: 0,
  damage: 0,
  opponentHealthPointsAfter: null,
  healthPointsCost: 0,
  manaPointsCost: 0,
  moneyCost: 0,
  opponentManaPointsLoss: 0,
  manaPointsGain: 0,
  lasting: false,
  trueDamage: false,
  triggered: false,
  triggerKind: null,
  opponent: null,
  silenceRounds: 0,
  critical: false,
  layers: null,
  slot: null,
  cooldownRounds: null,
  cooldownReductions: [],
  ...overrides,
})

type Timed = { at: number; event: BattleEvent }

// 照遊戲的節奏：施放占一個動作，連打平分下一個動作
const timelineOf = (entry: Entry): Timed[] => {
  const { skillId, caster, role, hits } = entry
  const casts: Timed[] = []
  if (skillId !== null) {
    const heals = (supportSkills[skillId] ?? []).find(({ kind }) => kind === "heal")
    const restores = { heal: heals !== undefined && !heals.onPet ? 100 : 0 }
    casts.push({ at: 0, event: castOf(entry, skillId, caster, restores) })
    if (heals?.onPet) {
      const onPet = { heal: 100, triggered: true }
      casts.push({ at: 0, event: castOf(entry, skillId, "Pet", onPet) })
    }
  }
  if (role === "Support") return casts
  const start = casts.length * AdventureActionMilliseconds
  return [
    ...casts,
    ...Array.from({ length: hits }, (_, hit) => ({
      at: start + (hit * AdventureActionMilliseconds) / hits,
      event: attackOf(entry),
    })),
  ]
}

const cuesOf = (timeline: readonly Timed[], jobId: string, state: EffectState) => {
  const cues: { at: number; cue: EffectCue }[] = []
  let current = state
  for (const { at, event } of timeline) {
    const played = stageEffectsForBatch(current, [event], jobId)
    current = played.state
    cues.push(...played.cues.map((cue) => ({ at, cue })))
  }
  return cues
}

const PauseMilliseconds = 500
const SlowSpeed = 0.2

// 從 0 走到 length 再重來；at 不是 null 時停在那一刻
const useStoryClock = (length: number, speed: number, at: number | null, serial: number) => {
  // now 是這一幀的 performance.now()
  const [frame, setFrame] = useState({ elapsed: 0, now: 0 })
  const latest = useRef({ length, speed })
  useEffect(() => {
    latest.current = { length, speed }
  })
  useEffect(() => {
    let [played, last] = [0, performance.now()]
    let request = requestAnimationFrame(function step(now) {
      played = (played + Math.max(0, now - last) * latest.current.speed) % latest.current.length
      last = now
      setFrame({ elapsed: played, now })
      request = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(request)
  }, [serial])
  return at === null ? frame : { ...frame, elapsed: at }
}

const useGenericSprite = (category: BattleSpriteCategory) => {
  const sheet = useMemo(() => genericBattleSprite(category), [category])
  return { sheet, loaded: true, onLoad: () => {}, onError: () => {} }
}

// 舞台：人物用通用戰鬥圖，特效層、外觀的選擇與時間都是遊戲的
const EffectStage = ({
  entry,
  hero,
  elapsed,
  now,
}: {
  entry: Entry
  hero: { jobId: string; sex: number }
  elapsed: number
  now: number
}) => {
  const heroSprite = useGenericSprite("job-battle-sprites")
  const monsterSprite = useGenericSprite("monster-battle-sprites")
  const petPlace = petPlacement(monsterSprite.sheet)
  const startedAt = now - elapsed
  const timeline = timelineOf(entry)
  const played = timeline.filter(({ at }) => at <= elapsed)
  const state = { ...initialEffectState, monsterElement: entry.monsterElement, petOnField: true }
  const effects = cuesOf(timeline, hero.jobId, state).flatMap(({ at, cue }, id): PlayingEffect[] =>
    at <= elapsed && elapsed < at + effectMilliseconds(cue)
      ? [{ id, cue, startedAt: startedAt + at }]
      : [],
  )
  const dominant = entry.kinds[0] ?? "Magic"
  const heroMotion = played.reduce(
    (motion, { at, event }) => playOnHero(motion, event, dominant, startedAt + at),
    restingHero,
  )
  const monsterMotion = played.reduce(
    (motion, { at, event }) => playOnMonster(motion, event, dominant, startedAt + at),
    restingMonster,
  )
  const march = standingMarch(startedAt)
  const figures = effectFigures(skillEffectTable, {
    hero,
    heroSheet: heroSprite.sheet,
    monsterSheet: monsterSprite.sheet,
    petSheet: monsterSprite.sheet,
  })
  const { stage, dim, veilOn } = useEffectMotion(effects)
  const layout = adventureLayout(StoryHeight)
  const style = {
    "--adventure-ground-line": `${layout.groundLine}px`,
    "--adventure-picture-height": `${layout.stageHeight}px`,
    "--adventure-hero-x": `${HeroStandingX}px`,
    "--adventure-monster-x": `${MonsterStandingX}px`,
    "--adventure-monster-skill-name-height": `${monsterPlacement(monsterSprite.sheet).monsterSkillNameHeight}px`,
    "--adventure-action-duration": `${AdventureActionMilliseconds}ms`,
    height: layout.stageHeight,
  } as CSSProperties
  const caster = entry.caster === "Player" ? "hero" : "monster"
  const named = entry.skillId !== null && elapsed < AdventureActionMilliseconds
  return (
    <div className="relative w-[390px] shrink-0 overflow-hidden" style={style}>
      <div className="adventure-picture">
        <MarchBackground placeId={0} march={march} groundLine={layout.groundLine} />
      </div>
      <div ref={stage} className="adventure-stage">
        <div ref={dim} className="adventure-dim" />
        <EffectLayer layer="back" effects={effects} figures={figures} />
        <i className="adventure-shadow adventure-shadow--hero" />
        <i className="adventure-shadow adventure-shadow--monster" />
        <div className="adventure-monster">
          <BattleSpriteFigure
            sprite={monsterSprite}
            label="怪物"
            poseAt={(sheet, time) =>
              monsterPose(monsterMotion, { monsterDefeated: false }, sheet, time)
            }
            veilAt={veilOn("monster")}
          />
        </div>
        <div
          className="absolute"
          style={{ left: petPlace.x, top: layout.groundLine - petPlace.feet - petPlace.lift }}
        >
          <BattleSpriteFigure
            sprite={monsterSprite}
            label="寵物"
            scale={petPlace.scale}
            poseAt={() => still}
            veilAt={veilOn("pet")}
          />
        </div>
        <div className="adventure-hero">
          <BattleSpriteFigure
            sprite={heroSprite}
            label="主角"
            poseAt={(_, time) =>
              heroPose(heroMotion, { playerDown: false }, MonsterStandingX, time, march)
            }
            veilAt={veilOn("hero")}
          />
        </div>
        <EffectLayer layer="front" effects={effects} figures={figures} />
        {named && (
          <span
            className={`adventure-skill-name adventure-skill-name--${caster}`}
            style={{
              left: skillNameX(caster, entry.name, MonsterStandingX),
              fontSize: skillNameSize(entry.name),
              animation: "none",
              opacity: 1,
            }}
          >
            {entry.name}
          </span>
        )}
      </div>
    </div>
  )
}

const StoryHeight = 624
const chip = (chosen: boolean) =>
  `cursor-pointer rounded border px-2 py-1 text-[13px] ${
    chosen
      ? "border-primary-300 bg-primary-300 text-black"
      : "border-secondary-500 bg-transparent text-white"
  }`

type ShowcaseProps = {
  // 一開始選哪一筆：技能 id、職業 id（普攻）或 element-<屬性編號>
  entry: string
  // 停在開始後第幾毫秒；空著就連續播放
  freezeAt?: number
  jobId: string
  sex: "男" | "女"
}

const Showcase = ({ entry: firstKey, freezeAt, jobId, sex }: ShowcaseProps) => {
  const [chosenKey, setChosenKey] = useState(firstKey)
  const [slow, setSlow] = useState(false)
  const [serial, setSerial] = useState(0)
  const entry = entries.find(({ key }) => key === chosenKey) ?? entries[0]
  const [group, setGroup] = useState<Group>(entry.group)
  const end = Math.max(
    ...cuesOf(timelineOf(entry), jobId, { ...initialEffectState, petOnField: true }).map(
      ({ at, cue }) => at + effectMilliseconds(cue),
    ),
    StrikeImpactDelayMilliseconds,
  )
  const { elapsed, now } = useStoryClock(
    end + PauseMilliseconds,
    slow ? SlowSpeed : 1,
    freezeAt ?? null,
    serial,
  )
  const replay = (key: string) => {
    setChosenKey(key)
    setSerial((count) => count + 1)
  }
  return (
    <StageContext value={{ height: StoryHeight, scale: 1 }}>
      <div className="flex gap-4 font-[family-name:var(--font-ui)] text-white">
        <div className="flex flex-col gap-2">
          <EffectStage
            entry={entry}
            hero={{ jobId: entry.jobId ?? jobId, sex: sex === "女" ? 2 : 1 }}
            elapsed={elapsed}
            now={now}
          />
          <p className="m-0 text-[15px] font-bold">
            {entry.name}
            <span className="ml-2 text-[13px] font-normal">{entry.by}</span>
          </p>
          <p className="m-0 text-[13px]">{entry.looks}</p>
          <div className="flex gap-2">
            <button type="button" className={chip(false)} onClick={() => replay(entry.key)}>
              重播
            </button>
            <button type="button" className={chip(!slow)} onClick={() => setSlow(false)}>
              正常速度
            </button>
            <button type="button" className={chip(slow)} onClick={() => setSlow(true)}>
              慢動作
            </button>
          </div>
        </div>
        <div className="flex max-w-[560px] flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {Groups.map((name) => (
              <button
                key={name}
                type="button"
                className={chip(name === group)}
                onClick={() => setGroup(name)}
              >
                {name} {inGroup(name).length}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap content-start gap-2">
            {inGroup(group).map(({ key, name, by }) => (
              <button
                key={key}
                type="button"
                title={by}
                className={chip(key === entry.key)}
                onClick={() => replay(key)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </StageContext>
  )
}

const meta = {
  title: "戰鬥/技能特效",
  component: Showcase,
  args: { entry: "skill-701", jobId: "job-7", sex: "男" },
  argTypes: {
    entry: { control: "text", name: "一開始的技能" },
    freezeAt: { control: { type: "number", min: 0, step: 20 }, name: "停在第幾毫秒" },
    jobId: {
      control: {
        type: "select",
        labels: Object.fromEntries(jobs.map(({ id, name }) => [id, name])),
      },
      options: jobs.map(({ id }) => id),
      name: "主角的職業（出手點）",
    },
    sex: { control: "inline-radio", options: ["男", "女"], name: "主角的性別" },
  },
} satisfies Meta<typeof Showcase>

export default meta

export const All: StoryObj<typeof meta> = { name: "全部技能" }
