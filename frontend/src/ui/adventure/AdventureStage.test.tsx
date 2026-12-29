import { act, fireEvent, render, renderHook, screen, within } from "@testing-library/react"
import { useEffect, useState } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { BattleEvent } from "../../game/battleEvents"
import { applyToStage, initialStageState } from "../../game/stageModel"
import { petPlacement } from "../../game/battleSprites"
import { battleSprite, genericBattleSprite } from "../../render/contentAssets"
import { AdventureStage } from "./AdventureStage"
import { EffectLayer } from "./EffectLayer"
import {
  AdventureActionMilliseconds,
  DamageNumberMilliseconds,
  DamagePushMilliseconds,
  DropFloatIntervalMilliseconds,
  DropFloatMilliseconds,
  LevelUpMilliseconds,
  StrikeImpactDelayMilliseconds,
} from "../../motion/timings"
import { useStageMarks } from "./useStageMarks"
import { attack, encounter, heroSkill, levelUp, reward } from "./testing"

// 照樣畫特效，另外記下舞台交給它的站位
vi.mock("./EffectLayer", async (importOriginal) => {
  const original = await importOriginal<typeof import("./EffectLayer")>()
  return { ...original, EffectLayer: vi.fn(original.EffectLayer) }
})
// 吐息點用假的，不看表裡真正的數字
vi.mock("../../game/skillEffectTable", async (importOriginal) => {
  const original = await importOriginal<typeof import("../../game/skillEffectTable")>()
  const breathPoints = {
    "monster-1001": { forward: 50, up: 100 },
    "monster-1002": { forward: 90, up: 180 },
  }
  return { ...original, skillEffectTable: { ...original.skillEffectTable, breathPoints } }
})
// 怪物與寵物的吐息從身體中線往前多遠
const breathReaches = () => {
  const { monster, pet } = vi.mocked(EffectLayer).mock.lastCall![0].figures
  return { monster: monster.x - monster.breath.x, pet: pet.breath.x - pet.x }
}

const stage: { play: (events: readonly BattleEvent[]) => void; clear: (resting: boolean) => void } =
  { play: () => {}, clear: () => {} }
const play = (events: readonly BattleEvent[]) => stage.play(events)

// 舞台上的掉落飄字：名稱與延後多久飄起
const dropLabels = () =>
  [...document.querySelectorAll<HTMLElement>(".adventure-drops span")].map((label) => ({
    name: label.textContent,
    delay: label.style.getPropertyValue("--drop-delay"),
  }))

const afterIntervals = (count: number) => `${count * DropFloatIntervalMilliseconds}ms`

// 照冒險頁的接法：事件改舞台狀態，再排出一次性的提示
const Harness = ({ heroKey }: { heroKey: string }) => {
  const [state, setState] = useState(initialStageState)
  const hero = {
    jobId: heroKey.replace(/-(fe)?male$/, ""),
    sex: heroKey.endsWith("-female") ? 2 : 1,
  }
  const { marks, effects, motions, bed, show, clear } = useStageMarks("Physical", hero.jobId)
  useEffect(() => {
    stage.play = (events) => {
      setState((current) => events.reduce(applyToStage, current))
      show(events)
    }
    stage.clear = clear
  })
  return (
    <AdventureStage
      state={state}
      marks={marks}
      motions={motions}
      bed={bed}
      effects={effects}
      hero={hero}
      location={{ place: "中央平原", subPlace: "香茅綠地" }}
    />
  )
}

const renderStage = (heroKey = "job-6-male") => render(<Harness heroKey={heroKey} />)

const probes = () => [...document.querySelectorAll<HTMLImageElement>(".adventure-sprite__probe")]
// 戰鬥圖都載入好了
const loadSprites = () => probes().forEach((probe) => fireEvent.load(probe))
const picture = (name: string) => screen.getByRole("img", { name })
const frameOf = (name: string) => picture(name).dataset.frame

// 舞台上只剩主角：沒有怪物圖也沒有名牌
const monsterShown = () => screen.queryByRole("group") !== null || probes().length > 1

describe("AdventureStage", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("AdventureStage_ShowsTheMonsterNameLevelAndFullHealth_OnEncounter", () => {
    renderStage()

    act(() => play([encounter({ monsterHealthPoints: 40, monsterMaxHealthPoints: 40 })]))

    const plate = screen.getByRole("group", { name: "史萊姆" })
    expect(within(plate).getByText("史萊姆")).toBeInTheDocument()
    expect(within(plate).getByText("Lv 2")).toBeInTheDocument()
    const health = within(plate).getByRole("meter", { name: "史萊姆 HP" })
    expect(health).toHaveAttribute("aria-valuenow", "40")
    expect(health).toHaveAttribute("aria-valuemax", "40")
  })

  // 規格「Each job and monster shows its own sprite」
  it.each([
    ["job-7-female", "monster-1001"],
    ["job-6-male", "monster-1002"],
  ])("AdventureStage_ShowsTheirOwnSprites_For%sAgainst%s", (heroKey, monsterId) => {
    renderStage(heroKey)
    act(() => play([encounter({ monsterId, monsterName: "香茅史萊姆" })]))
    loadSprites()

    expect(picture("主角").style.backgroundImage).toContain(
      battleSprite("job-battle-sprites", heroKey).url,
    )
    expect(picture("香茅史萊姆").style.backgroundImage).toContain(
      battleSprite("monster-battle-sprites", monsterId).url,
    )
    expect(probes().every(({ src }) => src.startsWith("https://"))).toBe(true)
  })

  // 規格「A job without a sheet…」「A monster without a sheet keeps its name」
  it("AdventureStage_ShowsTheGenericSprites_WithoutTheirOwnSheets", () => {
    // 不存在的編號，之後補上哪一組圖都不影響
    renderStage("job-0-male")
    act(() => play([encounter({ monsterId: "monster-0", monsterName: "飛兔" })]))
    loadSprites()

    expect(picture("主角").style.backgroundImage).toContain(
      genericBattleSprite("job-battle-sprites").url,
    )
    expect(picture("飛兔").style.backgroundImage).toContain(
      genericBattleSprite("monster-battle-sprites").url,
    )
    expect(screen.getByRole("group", { name: "飛兔" })).toHaveTextContent("飛兔")
  })

  // 規格「A single physical strike」「Hit, miss and defeat」：同一次出手，主角揮擊時怪物受擊
  it("AdventureStage_PlaysTheStrikeAndTheReaction_WhenItLands", () => {
    renderStage()
    act(() => play([encounter()]))
    loadSprites()

    act(() => play([attack()]))
    act(() => vi.advanceTimersByTime(100))
    expect([frameOf("主角"), frameOf("史萊姆")]).toEqual(["3", "0"])
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds - 60))
    expect([frameOf("主角"), frameOf("史萊姆")]).toEqual(["4", "3"])
  })

  // 規格 battle-pacing：多段攻擊的後幾下跨進對方的動作時，對方照演自己的出手，跳字仍各自在命中時出
  it.each([
    ["Player", "Monster", "史萊姆", "1"],
    ["Monster", "Player", "主角", "4"],
  ] as const)(
    "AdventureStage_PlaysTheNextAction_AfterAMultiHitStrikeBy%s",
    (attacker, next, name, frame) => {
      renderStage()
      act(() => play([encounter()]))
      loadSprites()
      for (const damage of [11, 12, 13, 14, 15]) {
        act(() => play([attack({ attacker, damage })]))
        act(() => vi.advanceTimersByTime(100))
      }

      act(() => play([attack({ attacker: next, damage: 99 })]))
      act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds + 20))

      expect(frameOf(name)).toBe(frame)
      for (const damage of [11, 12, 13, 14, 15]) {
        expect(
          screen.getByText(damage).style.getPropertyValue("--adventure-damage-line-delay"),
        ).toBe("225ms")
      }
    },
  )

  // 怪物的兩下接成一次撲擊，主角仍各挨一下、各跳一個數字
  it("AdventureStage_HitsTheHeroTwice_WhenAMonsterLungeContinues", () => {
    renderStage()
    act(() => play([encounter()]))
    loadSprites()
    act(() => play([attack({ attacker: "Monster", damage: 21 })]))
    act(() => vi.advanceTimersByTime(250))
    expect(frameOf("主角")).toBe("6")
    act(() => play([attack({ attacker: "Monster", damage: 22 })]))

    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds + 150))

    // 第一下的受擊格在 565 毫秒就結束，625 毫秒還是受擊格表示第二下也打到了
    expect(frameOf("主角")).toBe("6")
    expect(frameOf("史萊姆")).toBe("1")
    for (const damage of [21, 22])
      expect(screen.getByText(damage).style.getPropertyValue("--adventure-damage-line-delay")).toBe(
        "225ms",
      )
  })

  it("AdventureStage_DropsTheHealthBarAndFloatsTheDamage_WhenTheHeroHits", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() => play([attack({ damage: 74, targetHealthPointsAfter: 46 })]))

    expect(screen.getByRole("meter", { name: "史萊姆 HP" })).toHaveAttribute("aria-valuenow", "46")
    expect(screen.getByText("74")).toBeInTheDocument()
    // 數字留到淡完：受擊那一刻跳出、飄完才收掉
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds + DamageNumberMilliseconds - 1))
    expect(screen.getByText("74")).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.queryByText("74")).not.toBeInTheDocument()
  })

  it("AdventureStage_FloatsTheDamageOverTheHero_WhenTheMonsterHits", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() => play([attack({ attacker: "Monster", damage: 12, targetHealthPointsAfter: 305 })]))

    expect(screen.getByText("12").closest(".adventure-damage-stack")).toHaveClass(
      "adventure-damage-stack--hero",
    )
  })

  // 規格「A follow-up hit pushes the first number up」「A removed group no longer pushes or is pushed」
  it("AdventureStage_PushesTheEarlierDamageUp_WhileItIsStillShown", () => {
    renderStage()
    act(() => play([encounter()]))
    const pushOf = (damage: string) =>
      screen
        .getByText(damage)
        .closest<HTMLElement>(".adventure-damage-stack")!
        .style.getPropertyValue("--adventure-damage-push")

    act(() => play([attack({ damage: 74 })]))
    expect(pushOf("74")).toBe("0")
    act(() => vi.advanceTimersByTime(300))
    act(() => play([attack({ damage: 21 })]))
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds - DamagePushMilliseconds - 1))
    expect([pushOf("74"), pushOf("21")]).toEqual(["0", "0"])
    act(() => vi.advanceTimersByTime(1))
    expect([pushOf("74"), pushOf("21")]).toEqual(["1", "0"])

    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds + DamageNumberMilliseconds))
    expect(screen.queryByText("21")).toBeNull()
    act(() => play([attack({ damage: 35 })]))
    expect(pushOf("35")).toBe("0")
  })

  it("stacks by impact time without reordering the animated elements", () => {
    const { container } = renderStage()
    act(() => play([encounter()]))
    act(() =>
      play([
        attack({ damage: 1234 }),
        heroSkill({ lasting: true, trueDamage: true, damage: 452, opponent: "Monster" }),
      ]),
    )

    const stack = (text: string) =>
      screen.getByText(text).closest<HTMLElement>(".adventure-damage-stack")!
    const first = stack("1234")
    const second = stack("452")
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds))
    expect([...container.querySelectorAll(".adventure-damage-stack")]).toEqual([first, second])
    expect(first.style.getPropertyValue("--adventure-damage-push")).toBe("0")
    expect(second.style.getPropertyValue("--adventure-damage-push")).toBe("1")
    expect(second.style.getPropertyValue("--adventure-damage-depth")).toBe("1")
    expect(second.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("keeps each hit in its own row through a five-hit combo and clears the pending queue", () => {
    const { container } = renderStage()
    act(() => play([encounter()]))
    for (const damage of [12, 23, 34, 45, 56]) {
      act(() => play([attack({ damage })]))
      act(() => vi.advanceTimersByTime(100))
    }
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds))
    const stacks = [...container.querySelectorAll<HTMLElement>(".adventure-damage-stack")]
    expect(stacks.map((stack) => stack.style.getPropertyValue("--adventure-damage-push"))).toEqual([
      "4",
      "3",
      "2",
      "1",
      "0",
    ])
    expect(
      stacks.every((stack) => stack.style.getPropertyValue("--adventure-damage-depth") === "4"),
    ).toBe(true)
    act(() => play([attack({ damage: 67 })]))
    act(() => stage.clear(false))
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds))
    expect(container.querySelector(".adventure-damage-stack")).toBeNull()
  })

  it("keeps ten ordered rows when all five punches trigger a follow-up", () => {
    const { container } = renderStage()
    act(() => play([encounter()]))
    const numbers: number[] = []
    for (let index = 0; index < 5; index++) {
      const punch = 2300 + index
      const echo = 690 + index
      numbers.push(punch, echo)
      act(() =>
        play([
          attack({ damage: punch, critical: index === 2 }),
          heroSkill({ triggered: true, triggerKind: "FollowUp" }),
          attack({ damage: echo }),
        ]),
      )
      act(() => vi.advanceTimersByTime(AdventureActionMilliseconds / 5))
    }
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds))
    const stacks = [...container.querySelectorAll<HTMLElement>(".adventure-damage-stack--monster")]
    expect(stacks.map((stack) => stack.textContent)).toEqual(numbers.map(String))
    for (const [index, stack] of stacks.entries()) {
      expect(stack).toHaveClass("adventure-damage-stack--combo")
      expect(stack.style.getPropertyValue("--adventure-damage-push")).toBe(String(9 - index))
      expect(stack.style.getPropertyValue("--adventure-damage-depth")).toBe("9")
    }
    act(() => vi.advanceTimersByTime(DamageNumberMilliseconds))
    expect(container.querySelector(".adventure-damage-stack")).toBeNull()
  })

  // 物理沒中寫 MISS；全部沒中時目標不擺受擊格
  it("AdventureStage_ShowsMissWithoutAHitFrame_WhenAPhysicalAttackMisses", () => {
    renderStage()
    act(() => play([encounter()]))
    loadSprites()

    act(() => play([attack({ hit: false, damage: 0, targetHealthPointsAfter: 120 })]))
    act(() => play([attack({ attacker: "Monster", hit: false, damage: 0 })]))

    expect(screen.getAllByText("MISS")).toHaveLength(2)
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds + 60))
    expect(frameOf("主角")).toBe("7")
    expect(frameOf("史萊姆")).not.toBe("3")
  })

  // 規格「A missed physical part beside a resisted magic part」：MISS 在上、被抵抗的魔法在下，
  // 怪物身上散出光點、血條扣 321；數字旁沒有任何字
  it("AdventureStage_StacksTheStrikeParts", () => {
    const { container } = renderStage()
    act(() => play([encounter({ monsterHealthPoints: 500, monsterMaxHealthPoints: 500 })]))

    act(() =>
      play([
        attack({
          parts: [
            {
              kind: "Physical",
              damageType: "Physical",
              hit: false,
              critical: false,
              resisted: false,
              damage: 0,
              trueDamage: 0,
            },
            {
              kind: "Magic",
              damageType: "Magic",
              hit: true,
              critical: false,
              resisted: true,
              damage: 321,
              trueDamage: 0,
            },
          ],
          damage: 321,
          targetHealthPointsAfter: 179,
        }),
      ]),
    )

    const stack = container.querySelector(".adventure-damage-stack--monster")!
    expect([...stack.children].map((line) => line.textContent)).toEqual(["MISS", "321"])
    expect(screen.getByTestId("magic-resist-motes")).toHaveClass("adventure-motes--monster")
    expect(screen.getByRole("meter", { name: "史萊姆 HP" })).toHaveAttribute("aria-valuenow", "179")
    expect(container.querySelector(".adventure-stage")).not.toHaveTextContent(/暴擊|抵抗/)
  })

  // 規格「Skill names over the caster」：施放者頭上的大字，沒有技能牌
  it.each([
    ["Player", "hero"],
    ["Monster", "monster"],
  ] as const)("AdventureStage_WritesTheSkillNameOverTheCaster_%s", (caster, place) => {
    const { container } = renderStage()
    act(() => play([encounter()]))

    act(() => play([heroSkill({ caster, skillName: "爆氣" })]))

    expect(screen.getByText("爆氣")).toHaveClass(`adventure-skill-name--${place}`)
    expect(container.querySelector(".adventure-skill-plate")).toBeNull()
    act(() => vi.advanceTimersByTime(AdventureActionMilliseconds))
    expect(screen.queryByText("爆氣")).toBeNull()
  })

  // 規格「The adventure screen plays one action at a time」：三方出手的跳字都等到命中
  it("AdventureStage_FloatsTheNumbersWhenTheStrikeLands", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() =>
      play([
        attack({ damage: 74 }),
        attack({ attacker: "Monster", damage: 12 }),
        attack({ attacker: "Pet", target: "Monster", damage: 30 }),
      ]),
    )

    const delayOf = (text: string) =>
      screen.getByText(text).style.getPropertyValue("--adventure-damage-line-delay")
    expect(["74", "12", "30"].map(delayOf)).toEqual(["225ms", "225ms", "225ms"])
  })

  it("AdventureStage_FloatsTheDropsOneAfterAnother", () => {
    renderStage()
    act(() => play([encounter()]))
    const drop = (itemId: string, name: string) => ({ itemId, name, quantity: 1, discarded: false })

    act(() => play([reward({ drops: [drop("item-1", "鐵礦石"), drop("item-2", "毒蜂的針")] })]))

    // 第二筆晚一個間隔飄起（CSS 延後）
    expect(dropLabels()).toEqual([
      { name: "鐵礦石", delay: afterIntervals(0) },
      { name: "毒蜂的針", delay: afterIntervals(1) },
    ])
  })

  // 規格 The same item dropped twice：同種合併成「名稱 ×N」，被丟棄的不顯示
  it("AdventureStage_FloatsOneLabelPerItemWithItsQuantity", () => {
    renderStage()
    act(() => play([encounter()]))
    const drop = (itemId: string, name: string, discarded = false) => ({
      itemId,
      name,
      quantity: 1,
      discarded,
    })

    act(() =>
      play([
        reward({
          drops: [
            drop("item-1", "鐵礦石"),
            drop("item-1", "鐵礦石"),
            drop("item-2", "毒蜂的針"),
            drop("item-3", "香菇", true),
          ],
        }),
      ]),
    )
    act(() => vi.advanceTimersByTime(DropFloatIntervalMilliseconds * 2))

    const labels = [...document.querySelectorAll(".adventure-drops span")].map(
      (label) => label.textContent,
    )
    expect(labels).toEqual(["鐵礦石 ×2", "毒蜂的針"])
  })

  // 分頁從背景回來時一次交出好幾場：各場的掉落接著前一場排，依序延後飄起
  it("AdventureStage_DropsOfSeveralRewardsInOneBatch_FollowOneAnother", () => {
    renderStage()
    act(() => play([encounter()]))
    const drop = (itemId: string, name: string) => ({ itemId, name, quantity: 1, discarded: false })

    act(() =>
      play([
        reward({ drops: [drop("item-1", "鐵礦石"), drop("item-2", "毒蜂的針")] }),
        encounter(),
        reward({ drops: [drop("item-3", "香菇")] }),
      ]),
    )

    expect(dropLabels()).toEqual([
      { name: "鐵礦石", delay: afterIntervals(0) },
      { name: "毒蜂的針", delay: afterIntervals(1) },
      { name: "香菇", delay: afterIntervals(2) },
    ])
    // 每筆留到自己飄完：最後一筆比第一筆晚兩個間隔收掉
    act(() => vi.advanceTimersByTime(DropFloatMilliseconds))
    expect(dropLabels().map(({ name }) => name)).toEqual(["毒蜂的針", "香菇"])
    act(() => vi.advanceTimersByTime(DropFloatIntervalMilliseconds * 2))
    expect(dropLabels()).toEqual([])
  })

  // 規格 Many rewards played in one frame：一筆接一筆，各差一個間隔，每筆留到自己飄完
  it("AdventureStage_ManyDropsInOneFrame_FollowOneAnotherAnIntervalApart", () => {
    renderStage()
    act(() => play([encounter()]))
    const names = ["一", "二", "三", "四", "五", "六", "七", "八", "九"]
    const drops = names.map((name, index) => ({
      itemId: `item-${index + 1}`,
      name,
      quantity: 1,
      discarded: false,
    }))

    act(() =>
      play([reward({ drops: drops.slice(0, 4) }), encounter(), reward({ drops: drops.slice(4) })]),
    )

    expect(dropLabels()).toEqual(
      names.map((name, index) => ({ name, delay: afterIntervals(index) })),
    )
    act(() => vi.advanceTimersByTime(8 * DropFloatIntervalMilliseconds + DropFloatMilliseconds - 1))
    expect(dropLabels().map(({ name }) => name)).toEqual(["九"])
    act(() => vi.advanceTimersByTime(1))
    expect(dropLabels()).toEqual([])
  })

  it("AdventureStage_ShowsLevelUpOverTheHero_ForAWhile", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() => play([levelUp()]))

    expect(screen.getByText("升級！")).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(LevelUpMilliseconds))
    expect(screen.queryByText("升級！")).not.toBeInTheDocument()
  })

  it("AdventureStage_ShowsNoMonster_BeforeTheFirstEncounter", () => {
    renderStage()

    loadSprites()
    expect(picture("主角")).toBeInTheDocument()
    expect(monsterShown()).toBe(false)
  })

  // 規格 Battle presentation「The hero is defeated, then rests」：打倒主角跟致命一擊同一批播出，怪物撲完 500 毫秒才消失
  it("AdventureStage_PlaysTheMonstersLunge_WhenItDefeatsTheHero", () => {
    renderStage()
    act(() => play([encounter()]))
    loadSprites()
    act(() => vi.advanceTimersByTime(1_000))
    const left = () => Number(/translate\w*\((-?[\d.]+)px/.exec(monster().style.transform)?.[1])
    const monster = () => picture("史萊姆")
    const standing = left()

    act(() =>
      play([
        attack({ attacker: "Monster", target: "Player", targetHealthPointsAfter: 0 }),
        { type: "defeat", atSeconds: 1, loser: "Player" },
      ]),
    )
    act(() => vi.advanceTimersByTime(StrikeImpactDelayMilliseconds))
    expect(left()).toBeLessThan(standing - 50)
    act(() => vi.advanceTimersByTime(499 - StrikeImpactDelayMilliseconds))
    expect(monsterShown()).toBe(true)

    act(() => vi.advanceTimersByTime(20))
    expect(monsterShown()).toBe(false)
  })

  // 規格 Defeat then rest
  it("AdventureStage_ShowsTheDownPlateCountingDown_WhenTheHeroRestsAfterADefeat", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() =>
      play([
        { type: "defeat", atSeconds: 1, loser: "Player" },
        {
          type: "rest",
          atSeconds: 2,
          cost: 0,
          experiencePenalty: false,
          waitSeconds: 15,
          defeated: true,
        },
      ]),
    )

    expect(monsterShown()).toBe(false)
    const plate = screen.getByRole("status")
    expect(plate).toHaveTextContent("倒下了")
    expect(plate).toHaveTextContent("15")
    expect(plate).toHaveTextContent("休息後回到 香茅綠地")
    act(() => vi.advanceTimersByTime(1_000))
    expect(plate).toHaveTextContent("14")
  })

  // 規格 battle-pacing「The adventure screen counts down to the next fight」
  describe("next fight plate", () => {
    const interval: BattleEvent = { type: "interval", atSeconds: 1, waitSeconds: 5 }
    const plate = () => screen.queryByRole("status")
    const wait = (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds))

    // 規格 The plate counts down after a monster is defeated、The next encounter is late
    it("AdventureStage_CountsDownToTheNextFight_OnceTheHeroMarches", () => {
      renderStage()
      act(() => play([encounter()]))
      wait(1_000)

      act(() => play([{ type: "defeat", atSeconds: 1, loser: "Monster" }, interval]))

      expect(plate()).toBeNull()
      wait(1_290)
      expect(plate()).toBeNull()
      wait(40)
      expect(plate()).toHaveTextContent("下一場4")
      wait(670)
      expect(plate()).toHaveTextContent("下一場3")
      wait(2_000)
      expect(plate()).toHaveTextContent("下一場1")
      wait(5_000)
      expect(plate()).toHaveTextContent("下一場1")
      act(() => play([encounter()]))
      expect(plate()).toBeNull()
    })

    // 規格同一個例子的第二列：真的打起來時，間隔等最後一個動作演完才播出
    it("AdventureStage_CountsFromTheInterval_WhenItIsPlayedAfterTheDefeat", () => {
      renderStage()
      act(() => play([encounter()]))
      wait(1_000)

      act(() => play([{ type: "defeat", atSeconds: 1, loser: "Monster" }]))
      wait(500)
      act(() => play([interval]))

      wait(790)
      expect(plate()).toBeNull()
      wait(40)
      expect(plate()).toHaveTextContent("下一場5")
      wait(160)
      expect(plate()).toHaveTextContent("下一場5")
      wait(20)
      expect(plate()).toHaveTextContent("下一場4")
      wait(980)
      expect(plate()).toHaveTextContent("下一場4")
      wait(20)
      expect(plate()).toHaveTextContent("下一場3")
    })

    it("AdventureStage_ShowsNoNextFightPlate_UntilTheStandOffEnds", () => {
      renderStage()
      act(() => play([encounter()]))
      wait(1_000)

      act(() => play([{ type: "timeout", atSeconds: 1, rounds: 20, damageDealt: 90 }, interval]))

      wait(1_390)
      expect(plate()).toBeNull()
      wait(40)
      expect(plate()).toHaveTextContent("下一場4")
    })

    // 鏡頭往回追時速度是負的，主角重新起步才算
    it("AdventureStage_ShowsNoNextFightPlate_UntilTheHeroIsBackFromAnEscape", () => {
      renderStage()
      act(() => play([encounter()]))
      wait(1_000)

      act(() => play([{ type: "escape", atSeconds: 1 }, interval]))

      for (let elapsed = 0; elapsed < 2_600; elapsed += 100) {
        expect(plate()).toBeNull()
        wait(100)
      }
      wait(40)
      expect(plate()).toHaveTextContent("下一場3")
    })

    // 規格 An NPC is on the stage：NPC 出現後主角還在減速，也不顯示
    it("AdventureStage_ShowsNoNextFightPlate_WhileAnNpcIsOnTheStage", () => {
      renderStage()

      act(() =>
        play([
          { type: "npc", atSeconds: 0, monsterId: "npc-1", name: "旅行商人", message: null },
          interval,
        ]),
      )

      for (let elapsed = 0; elapsed < 6_000; elapsed += 100) {
        expect(plate()).toBeNull()
        wait(100)
      }
    })

    // 規格 Nothing known yet、adventure-screen「A stage with nothing played yet」
    it("AdventureStage_ShowsNoPlate_WhenNoWaitIsKnown", () => {
      renderStage()

      wait(100)

      expect(plate()).toBeNull()
    })

    // 補播時住宿可能跟間隔在同一批
    it("AdventureStage_ShowsOnlyTheRestPlate_WhenARestFollowsTheInterval", () => {
      renderStage()

      act(() =>
        play([
          interval,
          {
            type: "rest",
            atSeconds: 2,
            cost: 0,
            experiencePenalty: false,
            waitSeconds: 20,
            defeated: true,
          },
        ]),
      )

      expect(plate()).toHaveTextContent("倒下了20")
      expect(document.querySelectorAll(".adventure-wait-plate")).toHaveLength(1)
    })
  })

  // 換了一張住宿牌（移動後放回的、同一批的下一次）時，第一秒也要滿一秒
  it("counts a full first second after a plate restarts", () => {
    renderStage()
    const rest = {
      type: "rest",
      atSeconds: 0,
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 9,
      defeated: true,
    } as const
    act(() => play([rest]))
    act(() => vi.advanceTimersByTime(1_600))
    act(() => play([{ ...rest }]))
    act(() => vi.advanceTimersByTime(500))
    expect(document.querySelector(".adventure-wait-plate")).toHaveTextContent("9")
    act(() => vi.advanceTimersByTime(500))
    expect(document.querySelector(".adventure-wait-plate")).toHaveTextContent("8")
  })

  // 規格 The next fight follows the countdown after a move：牌最低停在 1，下一場由請求帶來
  it("a restored countdown stops at 1", () => {
    renderStage()
    act(() =>
      play([
        {
          type: "rest",
          atSeconds: 0,
          cost: 0,
          experiencePenalty: false,
          waitSeconds: 3,
          defeated: true,
        },
      ]),
    )

    act(() => vi.advanceTimersByTime(5_000))

    expect(document.querySelector(".adventure-wait-plate")).toHaveTextContent("倒下了1")
  })

  // 規格 A defeated hero sees only the rest plate
  it("shows only the rest plate when the hero falls", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() =>
      play([
        { type: "defeat", atSeconds: 1, loser: "Player" },
        {
          type: "rest",
          atSeconds: 1.5,
          cost: 0,
          experiencePenalty: false,
          waitSeconds: 20,
          defeated: true,
        },
      ]),
    )

    const plate = screen.getByRole("status")
    expect(plate).toHaveTextContent("倒下了")
    expect(plate).toHaveTextContent("20")
  })

  // 住宿與 NPC 前面沒有遭遇：主角不能停在上一場倒下或逃跑的樣子
  it("AdventureStage_StandsTheHeroUp_WhenARestOrNpcFollowsWithoutAnEncounter", () => {
    renderStage()
    loadSprites()
    const rest = {
      type: "rest",
      atSeconds: 2,
      cost: 120,
      experiencePenalty: false,
      defeated: false,
    } as const
    const npc = {
      type: "npc",
      atSeconds: 4,
      monsterId: "npc-1",
      name: "旅行商人",
      message: null,
    } as const

    act(() =>
      play([
        encounter(),
        { type: "defeat", atSeconds: 1, loser: "Player" },
        { ...rest, cost: 0, waitSeconds: 2, defeated: true },
        npc,
      ]),
    )
    act(() => vi.advanceTimersByTime(20))
    expect(frameOf("主角")).toBe("0")
    expect(screen.queryByText("倒下了")).not.toBeInTheDocument()
    expect(screen.getByRole("group", { name: "旅行商人" })).toBeInTheDocument()

    act(() => play([encounter(), { type: "escape", atSeconds: 1 }, { ...rest, waitSeconds: 5 }]))
    act(() => vi.advanceTimersByTime(2_600))
    expect(screen.getByRole("status")).toHaveTextContent("旅館休息")

    act(() => play([encounter(), { type: "escape", atSeconds: 1 }, npc]))
    act(() => vi.advanceTimersByTime(20))
    expect(frameOf("主角")).toBe("0")
    expect(picture("主角").style.transform).toContain("scale(1, ")
  })

  // 規格 A resting hero is shown as a bed
  describe("bed", () => {
    const rest = (defeated: boolean): BattleEvent => ({
      type: "rest",
      atSeconds: 1.5,
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 15,
      defeated,
    })
    const bed = () => screen.queryByRole("img", { name: "床" })
    const hero = () => screen.queryByRole("img", { name: "主角" })

    it("AdventureStage_ShowsTheBedInsteadOfTheHero_WhileResting", () => {
      renderStage()
      act(() => play([encounter()]))
      loadSprites()
      expect(bed()).toBeNull()
      expect(hero()).toBeInTheDocument()

      act(() => play([rest(false)]))
      expect(bed()).toBeInTheDocument()
      expect(hero()).toBeNull()

      act(() => play([encounter()]))
      expect(bed()).toBeNull()
      expect(hero()).toBeInTheDocument()
    })

    // 規格 Battle presentation「Timeout」：墨章演滿、怪物照常淡出，之後才換床
    it("AdventureStage_FinishesTheStandOff_BeforeTheBedTakesOver", () => {
      renderStage()
      act(() => play([encounter()]))
      loadSprites()

      act(() => play([{ type: "timeout", atSeconds: 16, rounds: 20, damageDealt: 90 }]))
      act(() => vi.advanceTimersByTime(500))
      act(() => play([rest(false)]))
      expect(screen.queryByRole("status")).toBeNull()
      act(() => vi.advanceTimersByTime(899))
      expect(screen.queryByRole("status")).toBeNull()
      expect(screen.getByText("膠著")).toBeInTheDocument()
      expect(picture("史萊姆").style.opacity).toBe("1")
      expect(bed()).toBeNull()
      act(() => vi.advanceTimersByTime(1))
      expect(screen.queryByText("膠著")).toBeNull()
      expect(bed()).toBeInTheDocument()
      expect(screen.getByRole("status")).toHaveTextContent("旅館休息")
    })

    // 規格 A rest after an escape waits for the hero to come back：牌子跟床一起出現，倒數從住宿播出就在走
    it("AdventureStage_FinishesTheEscape_BeforeTheBedTakesOver", () => {
      renderStage()
      act(() => play([encounter()]))
      loadSprites()

      act(() => play([{ type: "escape", atSeconds: 1 }]))
      act(() => vi.advanceTimersByTime(500))
      act(() => play([rest(false)]))
      expect(screen.queryByRole("status")).toBeNull()
      act(() => vi.advanceTimersByTime(2_099))
      expect(bed()).toBeNull()
      expect(screen.queryByRole("status")).toBeNull()
      act(() => vi.advanceTimersByTime(1))
      expect(bed()).toBeInTheDocument()
      expect(screen.getByRole("status")).toHaveTextContent("旅館休息13")
    })

    it("AdventureStage_KeepsTheHeroDown_UntilTheBedTakesOver", () => {
      renderStage()
      act(() => play([encounter()]))
      loadSprites()

      act(() => play([{ type: "defeat", atSeconds: 1, loser: "Player" }]))
      act(() => vi.advanceTimersByTime(500))
      act(() => play([rest(true)]))
      expect(screen.getByRole("status")).toHaveTextContent("倒下了")
      act(() => vi.advanceTimersByTime(500))
      expect(frameOf("主角")).toBe("8")
      act(() => vi.advanceTimersByTime(824))
      expect(bed()).toBeNull()
      act(() => vi.advanceTimersByTime(1))
      expect(bed()).toBeInTheDocument()
      expect(hero()).toBeNull()
    })
  })

  // 規格 Paid and unpaid rests
  it("AdventureStage_ShowsWhatTheRestCost", () => {
    renderStage()
    const rest = (cost: number, experiencePenalty: boolean) =>
      ({
        type: "rest",
        atSeconds: 1,
        cost,
        experiencePenalty,
        waitSeconds: 5,
        defeated: false,
      }) as const

    act(() => play([encounter(), rest(120, false)]))
    expect(screen.getByRole("status")).toHaveTextContent("旅館休息")
    expect(screen.getByRole("status")).toHaveTextContent("付了 120 金錢")

    act(() => play([encounter(), rest(0, true)]))
    expect(screen.getByRole("status")).toHaveTextContent("旅館休息")
    expect(screen.getByRole("status")).toHaveTextContent("付不起，經驗減少")
  })

  // 補播時遭遇與下一次住宿可能在同一批
  it("AdventureStage_RestartsTheCountdown_ForTheNextRestInTheSameBatch", () => {
    renderStage()
    const rest = {
      type: "rest",
      atSeconds: 1,
      cost: 0,
      experiencePenalty: false,
      waitSeconds: 5,
      defeated: false,
    } as const
    act(() => play([encounter(), rest]))
    act(() => vi.advanceTimersByTime(2_000))
    expect(screen.getByRole("status")).toHaveTextContent("3")

    act(() => play([encounter(), rest]))

    expect(screen.getByRole("status")).toHaveTextContent("5")
  })

  const withPet = {
    petName: "飛兔",
    petMonsterId: "monster-1001",
    petLevel: 11,
    petMaxHealthPoints: 228,
    petOnField: false,
    monsterElement: 0,
    petElement: null,
  }
  const petEnter: BattleEvent = {
    type: "petEnter",
    atSeconds: 1,
    petName: "飛兔",
    healthPoints: 228,
    maxHealthPoints: 228,
  }
  const petHealth = () => screen.getByRole("meter", { name: "飛兔 HP" })

  // 規格 adventure-screen「Battle presentation」例子「Before the pet enters」「The pet enters」：
  // 用牠那隻怪物的戰鬥圖，翻過來朝右
  it("AdventureStage_DrawsThePetWithItsMonstersSprite_OnlyAfterItEnters", () => {
    renderStage()
    act(() => play([encounter(withPet)]))
    loadSprites()
    expect(screen.queryByRole("meter", { name: "飛兔 HP" })).not.toBeInTheDocument()
    expect(screen.queryByRole("img", { name: "飛兔" })).not.toBeInTheDocument()
    expect(screen.getByTestId("pet-slot")).toBeInTheDocument()

    act(() => play([petEnter]))
    expect(screen.queryByTestId("pet-slot")).not.toBeInTheDocument()
    expect(screen.queryByText("飛兔")).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(20))

    expect(picture("飛兔").style.backgroundImage).toContain(
      battleSprite("monster-battle-sprites", "monster-1001").url,
    )
    expect(picture("飛兔").style.transform).toContain("scale(-")
    expect(petHealth()).toHaveAttribute("aria-valuenow", "228")
    expect(petHealth()).toHaveAttribute("aria-valuemax", "228")
  })

  // 規格「A monster without its own sprite」：不存在的編號，之後補上哪一組圖都不影響
  it("AdventureStage_DrawsThePetWithTheGenericSprite_WithoutItsOwnSheet", () => {
    renderStage()
    act(() => play([encounter({ ...withPet, petMonsterId: "monster-0" }), petEnter]))
    loadSprites()

    expect(picture("飛兔").style.backgroundImage).toContain(
      genericBattleSprite("monster-battle-sprites").url,
    )
    expect(picture("飛兔").style.transform).toContain("scale(-")
  })

  // 規格「A monster with a breath point in the table breathes from it」：怪物照 0.5 畫，寵物照自己的縮放
  it("AdventureStage_GivesTheMonsterAndThePetTheirOwnBreathPoints", () => {
    renderStage()
    act(() => play([encounter({ ...withPet, monsterId: "monster-1002" }), petEnter]))
    loadSprites()

    const { scale } = petPlacement(battleSprite("monster-battle-sprites", "monster-1001"))
    expect(breathReaches().monster).toBeCloseTo(90 * 0.5)
    expect(breathReaches().pet).toBeCloseTo(50 * scale)
  })

  // 量的是原本那張圖的嘴巴：圖載入失敗換成通用圖時，改用固定點（往前 30）
  it("AdventureStage_BreathesFromTheFixedPoint_WhenTheSpritesFailToLoad", () => {
    renderStage()
    act(() => play([encounter({ ...withPet, monsterId: "monster-1002" }), petEnter]))

    probes().forEach((probe) => fireEvent.error(probe))

    expect(breathReaches()).toEqual({ monster: 30, pet: 30 })
  })

  // 規格「The pet does not move the hero」
  it("AdventureStage_DoesNotMoveTheHero_WhenThePetEnters", () => {
    const { container } = renderStage()
    act(() => play([encounter(withPet)]))
    loadSprites()
    act(() => play([petEnter]))
    act(() => vi.advanceTimersByTime(AdventureActionMilliseconds))

    expect(picture("主角").style.transform).toMatch(/^translate\(0px,/)
    // 寵物排在主角前面的節點：主角疊在牠上面
    const [pet, hero] = [".adventure-pet", ".adventure-hero"].map((selector) =>
      container.querySelector(selector)!,
    )
    expect(pet.compareDocumentPosition(hero)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  // 例子「Pet HP bar」：怪物打寵物，數字浮在寵物位置、不在主角頭上，量條降到 188
  it("damage on the pet floats at the pet and not over the hero", () => {
    const { container } = renderStage()
    act(() => play([encounter(withPet), petEnter]))

    act(() =>
      play([
        attack({ attacker: "Monster", target: "Pet", damage: 40, targetHealthPointsAfter: 188 }),
      ]),
    )

    expect(container.querySelector(".adventure-damage-stack--pet")).toHaveTextContent("40")
    expect(container.querySelector(".adventure-damage-stack--hero")).toBeNull()
    expect(petHealth()).toHaveAttribute("aria-valuenow", "188")
  })

  // 規格「A guard, hit and missed」「Damage over time on the pet」：擋的時候數字在 x 164，持續傷害在站位
  it.each<[string, BattleEvent, string]>([
    ["擋", attack({ attacker: "Monster", target: "Pet", damage: 12 }), "164px"],
    [
      "持續傷害",
      heroSkill({
        caster: "Monster",
        opponent: "Pet",
        lasting: true,
        trueDamage: true,
        damage: 12,
      }),
      "44px",
    ],
  ])("寵物%s的數字照落下時牠在的地方", (_, event, x) => {
    const { container } = renderStage()
    act(() => play([encounter({ ...withPet, petMonsterId: "monster-0" }), petEnter]))
    act(() => vi.advanceTimersByTime(1000))

    act(() => play([event]))

    const place = container.querySelector(".adventure-damage-stack--pet")!.parentElement!
    expect(place.style.getPropertyValue("--adventure-pet-x")).toBe(x)
  })

  const petGone = () => {
    expect(screen.queryByRole("meter", { name: "飛兔 HP" })).not.toBeInTheDocument()
    expect(screen.queryByRole("img", { name: "飛兔" })).not.toBeInTheDocument()
  }

  // 例子「The pet is defeated」：演完倒下就連血條一起不見
  it("AdventureStage_RemovesThePet_AfterItsFall", () => {
    renderStage()
    act(() => play([encounter(withPet), petEnter]))
    loadSprites()

    act(() =>
      play([
        attack({ attacker: "Monster", target: "Pet", targetHealthPointsAfter: 0 }),
        { type: "petDefeat", atSeconds: 2, petName: "飛兔" },
      ]),
    )
    act(() => vi.advanceTimersByTime(400))
    expect(frameOf("飛兔")).toBe("4")
    act(() => vi.advanceTimersByTime(450))
    petGone()
  })

  // 規格「A return after a fall at the guard place」
  it("AdventureStage_ShowsTheHealthOfTheReturnedPet", () => {
    renderStage()
    act(() => play([encounter(withPet), petEnter]))
    loadSprites()

    act(() =>
      play([
        attack({ attacker: "Monster", target: "Pet", targetHealthPointsAfter: 0 }),
        { type: "petDefeat", atSeconds: 2, petName: "飛兔" },
        heroSkill({ triggered: true, triggerKind: "PetRevived" }),
        { ...petEnter, healthPoints: 57 },
      ]),
    )
    act(() => vi.advanceTimersByTime(1050))
    expect(screen.getByRole("img", { name: "飛兔" })).toBeInTheDocument()
    expect(petHealth()).toHaveAttribute("aria-valuenow", "57")
  })

  // 規格「The pet's hit」「After a win」：打倒怪物跟致命一擊同一批播出，寵物演完那一下，600 毫秒收血條、1300 毫秒走掉
  it("AdventureStage_LetsThePetFinishItsAttackAndLeave_WhenItEndsTheFight", () => {
    renderStage()
    act(() => play([encounter(withPet), petEnter]))
    loadSprites()

    act(() =>
      play([
        attack({ attacker: "Pet", target: "Monster", damage: 120, targetHealthPointsAfter: 0 }),
        { type: "defeat", atSeconds: 1, loser: "Monster" },
      ]),
    )
    act(() => vi.advanceTimersByTime(240))
    expect([frameOf("飛兔"), frameOf("史萊姆")]).toEqual(["1", "3"])
    act(() => vi.advanceTimersByTime(340))
    expect(petHealth()).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(40))
    expect(screen.queryByRole("meter", { name: "飛兔 HP" })).not.toBeInTheDocument()
    expect(screen.getByRole("img", { name: "飛兔" })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(700))
    petGone()

    act(() => play([encounter(withPet), petEnter]))
    expect(screen.getByRole("img", { name: "飛兔" })).toBeInTheDocument()
  })

  it("AdventureStage_ThePetLeapsAtTheMonster_WhenAStrikeFollowsItsCast", () => {
    renderStage()
    act(() => play([encounter(withPet), petEnter]))
    loadSprites()

    act(() => play([attack({ attacker: "Pet", target: "Monster", kind: "Magic" })]))
    act(() => vi.advanceTimersByTime(250))
    expect(frameOf("飛兔")).toBe("2")
    act(() => play([attack({ attacker: "Pet", target: "Monster" })]))
    act(() => vi.advanceTimersByTime(240))
    expect(frameOf("飛兔")).toBe("1")
  })

  // 規格「The pet's attack lost to a stun」「The pet's skill」：暈眩牌在寵物位置、不演出手；寵物自己回的 HP 是綠字
  it("AdventureStage_ShowsTheStunPlateAndTheHealAtThePet", () => {
    renderStage()
    act(() => play([encounter(withPet), petEnter]))
    loadSprites()

    act(() => play([attack({ attacker: "Pet", target: "Monster", stunned: true, parts: [] })]))
    expect(screen.getByText("暈眩")).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(240))
    expect(frameOf("飛兔")).toBe("0")

    act(() => play([heroSkill({ caster: "Pet", heal: 30, opponent: null })]))
    expect(screen.getByText("+30 HP")).toBeInTheDocument()
  })

  it("AdventureStage_ShowsASecondNumberOverTheMonster_WhenThePetAttacks", () => {
    renderStage()
    act(() => play([encounter(withPet), petEnter]))

    act(() =>
      play([
        attack({ damage: 74, targetHealthPointsAfter: 46 }),
        attack({ attacker: "Pet", target: "Monster", damage: 30, targetHealthPointsAfter: 16 }),
      ]),
    )

    expect(screen.getByText("74")).toBeInTheDocument()
    expect(screen.getByText("30")).toBeInTheDocument()
  })

  // 規格「Damage colours」：頭上的跳字直接寫數字、不加千分位，寵物的一樣
  it("DamageNumbers_WriteDamageWithoutSeparators", () => {
    renderStage()
    act(() =>
      play([
        encounter({
          monsterHealthPoints: 9000,
          monsterMaxHealthPoints: 9000,
          ...withPet,
        }),
        petEnter,
      ]),
    )

    act(() =>
      play([
        attack({ damage: 1234, targetHealthPointsAfter: 7766 }),
        attack({ attacker: "Pet", target: "Monster", damage: 5678, targetHealthPointsAfter: 2088 }),
      ]),
    )

    expect(screen.getByText("1234")).toBeInTheDocument()
    expect(screen.getByText("5678")).toBeInTheDocument()
  })

  // 規格 NPC without a message
  it("AdventureStage_ShowsTheNpcPlateWithoutABubble_WhenItHasNoMessage", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() =>
      play([{ type: "npc", atSeconds: 1, monsterId: "npc-1", name: "探險者", message: null }]),
    )

    const plate = screen.getByRole("group", { name: "探險者" })
    expect(plate).toHaveTextContent(/^探險者$/)
    expect(within(plate).queryByRole("meter")).not.toBeInTheDocument()
    expect(screen.queryByRole("group", { name: "史萊姆" })).not.toBeInTheDocument()
  })

  it("AdventureStage_ShowsTheNpcMessageInABubble", () => {
    renderStage()

    act(() =>
      play([
        {
          type: "npc",
          atSeconds: 1,
          monsterId: "npc-1",
          name: "探險者",
          message: "這片草原上，史萊姆最愛偷吃野莓。",
        },
      ]),
    )

    expect(screen.getByRole("group", { name: "探險者" })).toHaveTextContent(
      "這片草原上，史萊姆最愛偷吃野莓。",
    )
  })

  // 規格 The view follows an escaping hero：往左跑是翻過來的行走格；下一場遭遇立刻回來
  it("AdventureStage_RunsTheHeroOff_WhenTheHeroEscapes", () => {
    renderStage()
    act(() => play([encounter()]))
    loadSprites()

    act(() => play([{ type: "escape", atSeconds: 1 }]))
    act(() => vi.advanceTimersByTime(600))
    expect(frameOf("主角")).toBe("2")
    expect(picture("主角").style.transform).toContain("scale(-1, 1)")

    act(() => play([encounter()]))
    act(() => vi.advanceTimersByTime(20))
    expect(frameOf("主角")).toBe("0")
  })

  // 規格 The hero's shadow leaves with an escaping hero
  it("AdventureStage_TheHerosShadowLeavesWithTheHero_UntilTheNextEncounter", () => {
    const { container } = renderStage()
    act(() => play([encounter()]))
    loadSprites()
    const shadow = () => container.querySelector<HTMLElement>(".adventure-shadow--hero")

    act(() => play([{ type: "escape", atSeconds: 1 }]))
    act(() => vi.advanceTimersByTime(1500))
    expect(shadow()?.style.opacity).toBe("0")

    act(() => play([encounter()]))
    act(() => vi.advanceTimersByTime(20))
    expect(shadow()?.style.opacity).toBe("1")
  })

  // 出手提示 0.8 秒後過期，帶倒下、逃跑、退場的那一層不能重掛，否則淡出會從頭再播一次
  const petAttack = attack({
    attacker: "Pet",
    target: "Monster",
    damage: 10,
    targetHealthPointsAfter: 50,
  })
  it.each<[string, string, BattleEvent[]]>([
    [
      "the monster's defeat",
      ".adventure-shadow--monster.adventure-defeated",
      [attack({ attacker: "Monster" }), { type: "defeat", atSeconds: 1, loser: "Monster" }],
    ],
    ["the dust of an escape", ".adventure-dust", [attack(), { type: "escape", atSeconds: 1 }]],
    [
      "the pet's fall",
      ".adventure-pet",
      [petAttack, { type: "petDefeat", atSeconds: 1, petName: "飛兔" }],
    ],
  ])("AdventureStage_KeepsTheSameNode_AfterTheAttackCueExpires %s", (_, selector, events) => {
    const { container } = renderStage()
    act(() => play([encounter(withPet), petEnter]))

    act(() => play(events))
    const before = container.querySelector(selector)
    act(() => vi.advanceTimersByTime(AdventureActionMilliseconds))

    expect(before).not.toBeNull()
    expect(container.querySelector(selector)).toBe(before)
  })

  // 規格 The next monster slides in from the right：名牌與影子跟著牠從右緣外進來
  it("AdventureStage_BringsThePlateAndTheShadowInWithTheMonster", () => {
    const { container } = renderStage()
    act(() => play([encounter()]))
    loadSprites()
    const shiftOf = (transform: string) => Number(/translate\w*\((-?[\d.]+)px/.exec(transform)?.[1])
    const shifts = () => ({
      monster: shiftOf(picture("史萊姆").style.transform),
      plate: shiftOf(screen.getByRole("group", { name: "史萊姆" }).style.transform),
      shadow: shiftOf(
        container.querySelector<HTMLElement>(".adventure-shadow--monster")!.style.transform,
      ),
    })

    act(() => vi.advanceTimersByTime(100))
    const entering = shifts()
    expect(entering.monster).toBeGreaterThan(20)
    expect(entering.plate).toBeCloseTo(entering.monster, 6)
    expect(entering.shadow).toBeCloseTo(entering.monster, 6)
    act(() => vi.advanceTimersByTime(900))
    const standing = shifts()
    expect(standing.plate).toBe(0)
    expect(standing.shadow).toBe(0)
  })

  // 打倒、逃跑、膠著後淡出完的怪物：畫面上看不到，輔助技術也不該讀到
  it.each<[string, BattleEvent, number]>([
    ["defeat", { type: "defeat", atSeconds: 1, loser: "Monster" }, 1_270],
    ["escape", { type: "escape", atSeconds: 1 }, 2_500],
    ["timeout", { type: "timeout", atSeconds: 16, rounds: 20, damageDealt: 90 }, 1_800],
  ])("AdventureStage_HidesTheFadedMonsterFromAssistiveTechnology after %s", (_, event, gone) => {
    renderStage()
    act(() => play([encounter()]))
    loadSprites()
    const monster = () => [
      screen.queryByRole("img", { name: "史萊姆" }),
      screen.queryByRole("group", { name: "史萊姆" }),
      screen.queryByRole("meter", { name: "史萊姆 HP" }),
    ]

    act(() => play([event]))
    act(() => vi.advanceTimersByTime(gone - 100))
    expect(monster()).not.toContain(null)
    act(() => vi.advanceTimersByTime(120))
    expect(monster()).toEqual([null, null, null])

    act(() => play([encounter()]))
    expect(monster()).not.toContain(null)
  })

  // 規格 After a timeout：墨章 1400 毫秒後收掉
  it("AdventureStage_StampsAStandOff_WhenTheFightTimesOut", () => {
    renderStage()
    act(() => play([encounter()]))

    act(() => play([{ type: "timeout", atSeconds: 16, rounds: 20, damageDealt: 90 }]))

    expect(screen.getByText("膠著")).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1_399))
    expect(screen.getByText("膠著")).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.queryByText("膠著")).not.toBeInTheDocument()
  })

  describe("potion", () => {
    const potion = (healthPoints: number, manaPoints: number) =>
      ({
        type: "potion",
        atSeconds: 1,
        itemId: "item-3",
        name: "小補給藥劑",
        healthPoints,
        manaPoints,
        remaining: 4,
      }) as const

    it("AdventureStage_ShowsTheHealthRestored_WhenAPotionRestoresHealth", () => {
      renderStage()
      act(() => play([encounter()]))

      act(() => play([potion(180, 0)]))

      expect(screen.getByText("+180 HP")).toBeInTheDocument()
      expect(screen.queryByText(/SP$/)).not.toBeInTheDocument()
    })

    it("AdventureStage_ShowsTheManaRestored_WhenAPotionRestoresMana", () => {
      renderStage()
      act(() => play([encounter()]))

      act(() => play([potion(0, 18)]))

      expect(screen.getByText("+18 SP")).toBeInTheDocument()
      expect(screen.queryByText(/HP$/)).not.toBeInTheDocument()
    })

    it("AdventureStage_ShowsBoth_WhenAPotionRestoresHealthAndMana", () => {
      renderStage()
      act(() => play([encounter()]))

      act(() => play([potion(180, 18)]))

      expect(screen.getByText("+180 HP")).toBeInTheDocument()
      expect(screen.getByText("+18 SP")).toBeInTheDocument()
    })
  })

  // 任務的進度與達成由右上的掛牌顯示，解放任務也不在舞台上提示
  it.each([
    ["mission-3", "草原清掃"],
    ["liberation:central", "解放中央大陸・2 星"],
  ])("AdventureStage_ShowsNoRibbon_WhenTheMissionIsAchieved_%s", (missionId, title) => {
    renderStage()
    act(() => play([encounter()]))

    act(() =>
      play([
        {
          type: "mission",
          atSeconds: 1,
          missionId,
          title,
          monsterId: "monster-1",
          monsterName: "史萊姆",
          progress: 10,
          required: 10,
          requiresDelivery: false,
          completed: true,
          skillTooLow: false,
        },
      ]),
    )

    expect(screen.queryByText("任務達成")).not.toBeInTheDocument()
    expect(screen.queryByText(title)).not.toBeInTheDocument()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  // 規格「Skill effects are drawn on a layer over the stage」：沒有特效在播時兩層都收起
  describe("effect layers", () => {
    const layersShown = () =>
      [...document.querySelectorAll<HTMLCanvasElement>(".adventure-effects")].map(
        ({ hidden }) => !hidden,
      )

    it("are shown only while an effect is playing", () => {
      renderStage()
      act(() => play([encounter()]))
      expect(layersShown()).toEqual([false, false])

      act(() => play([attack()]))
      expect(layersShown()).toEqual([true, true])

      act(() => vi.advanceTimersByTime(544))
      expect(layersShown()).toEqual([true, true])
      act(() => vi.advanceTimersByTime(1))
      expect(layersShown()).toEqual([false, false])
    })

    // 分頁從背景回來時，整場戰鬥與之後的等待擠在同一批
    it("are empty when a fight and the wait after it arrive together", () => {
      renderStage()

      act(() =>
        play([
          encounter(),
          heroSkill({ role: "Attack" }),
          attack(),
          { type: "interval", atSeconds: 1, waitSeconds: 5 },
        ]),
      )

      expect(layersShown()).toEqual([false, false])
    })

    it("are empty at once when the stage is cleared", () => {
      renderStage()
      act(() => play([encounter(), attack()]))

      act(() => stage.clear(false))

      expect(layersShown()).toEqual([false, false])
    })
  })

  // 等待到了：兩層馬上清空，背景從那一刻起亮回來，不會突然跳亮
  it("useStageMarks_EndsThePlayingEffects_WhenTheFightIsLeft", () => {
    const { result } = renderHook(() => useStageMarks("Physical", "job-6"))
    const playing = () => result.current.effects.map(({ cue }) => cue)
    act(() => result.current.show([encounter(), heroSkill({ role: "Attack" })]))
    act(() => vi.advanceTimersByTime(300))
    act(() => result.current.show([{ type: "interval", atSeconds: 1, waitSeconds: 5 }]))

    expect(playing()).toEqual([{ type: "dim", continues: false, endsAt: 300 }])
    act(() => vi.advanceTimersByTime(AdventureActionMilliseconds))
    expect(playing()).toEqual([])
  })

  // 規格「A new strike SHALL NOT cut short the looks still playing」
  it("useStageMarks_KeepsTheLooksStillPlaying_WhenANewStrikeComes", () => {
    const { result } = renderHook(() => useStageMarks("Physical", "job-6"))
    const playing = () => result.current.effects.length
    act(() => result.current.show([encounter(), attack()]))
    act(() => vi.advanceTimersByTime(300))
    act(() => result.current.show([attack()]))

    expect(playing()).toBe(2)
    act(() => vi.advanceTimersByTime(245))
    expect(playing()).toBe(1)
    act(() => vi.advanceTimersByTime(300))
    expect(playing()).toBe(0)
  })
})
