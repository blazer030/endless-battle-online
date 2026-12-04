import { describe, expect, it } from "vitest"
import type { PlaybackItem } from "./battlePlayback"
import type { BattleEvent, Drop } from "./battleEvents"
import { refreshSignalsFor } from "./refreshSignals"

const none = { skills: false }

const event = (value: BattleEvent): PlaybackItem => ({ kind: "event", event: value })

const drop = (discarded: boolean): Drop => ({
  itemId: "wolf-fang",
  name: "狼牙",
  quantity: 1,
  discarded,
})

const reward = (jobExperience: number, drops: Drop[] = []) =>
  event({ type: "reward", atSeconds: 0, experience: 1, money: 1, jobExperience, drops })

describe("refreshSignalsFor", () => {
  it("沒有項目時都不重載", () => {
    expect(refreshSignalsFor([])).toEqual(none)
  })

  it("熟練度增加時重載技能；掉落不重載（舊外殼沒有背包分頁）", () => {
    expect(refreshSignalsFor([reward(0, [drop(false)])])).toEqual(none)
    expect(refreshSignalsFor([reward(3)])).toEqual({ skills: true })
  })

  it("喝藥水、捕捉與傭兵報告不重載", () => {
    const potion = event({
      type: "potion",
      atSeconds: 0,
      itemId: "small-potion",
      name: "小藥水",
      healthPoints: 50,
      manaPoints: 0,
      remaining: 8,
    })
    const capture = event({
      type: "capture",
      atSeconds: 0,
      itemName: "捕獸網",
      itemBroken: true,
      capturedMonsterId: null,
      capturedMonsterName: null,
      remaining: 2,
    })
    const mercenary: PlaybackItem = {
      kind: "mercenary",
      report: {
        name: "阿福",
        fights: 1,
        wins: 1,
        experience: 40,
        money: 7,
        levelsGained: 0,
        remaining: 99,
        dismissed: false,
        recent: [],
      },
    }
    expect(refreshSignalsFor([potion])).toEqual(none)
    expect(refreshSignalsFor([capture])).toEqual(none)
    expect(refreshSignalsFor([mercenary])).toEqual(none)
  })

  it("遇到 NPC 不重載任何東西，任務進度有自己的事件", () => {
    expect(
      refreshSignalsFor([
        event({ type: "npc", atSeconds: 0, monsterId: "monster-265", name: "倫魯", message: null }),
      ]),
    ).toEqual(none)
  })

  it("任務進度不再重載，升級重載技能", () => {
    const mission = event({
      type: "mission",
      atSeconds: 0,
      missionId: "m1",
      title: "清除雪精",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 1,
      required: 3,
      requiresDelivery: false,
      skillTooLow: false,
      completed: false,
    })
    const levelUp = event({
      type: "levelUp",
      atSeconds: 0,
      newLevel: 2,
      growth: {
        strength: 1,
        intelligence: 0,
        life: 0,
        vitality: 0,
        agility: 0,
        charisma: 0,
        faith: 0,
      },
    })
    // 任務進度只給舊任務分頁用；任務板改從公會前進、打開時才讀，不再需要
    expect(refreshSignalsFor([mission])).toEqual(none)
    expect(refreshSignalsFor([levelUp])).toEqual({ skills: true })
  })

  it("一批裡多種事件時旗標合併", () => {
    const encounter = event({
      type: "encounter",
      atSeconds: 0,
      monsterId: "test-wolf",
      monsterName: "測試寒狼",
      monsterLevel: 1,
      monsterHealthPoints: 60,
      monsterMaxHealthPoints: 60,
      playerHealthPoints: 120,
      playerMaxHealthPoints: 120,
      playerManaPoints: 10,
      playerMaxManaPoints: 10,
      petName: null,
      petMonsterId: null,
      petGuard: null,
    })
    expect(refreshSignalsFor([encounter, reward(2, [drop(false)])])).toEqual({ skills: true })
  })

  it("背景回來的摘要不重載", () => {
    const summary: PlaybackItem = {
      kind: "summary",
      fights: 30,
      wins: 28,
      experience: 900,
      money: 300,
      levels: 0,
      missionKills: 0,
      petsCaptured: 0,
    }
    expect(refreshSignalsFor([summary])).toEqual(none)
  })
})
