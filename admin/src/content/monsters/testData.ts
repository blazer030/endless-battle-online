import { itemDto } from "../items/testData"
import { skillDto } from "../skills/testData"
import { placeDto } from "../world/testData"
import type { MonsterDto } from "./MonsterConverter"

export const monsterDto = (overrides: Partial<MonsterDto> = {}): MonsterDto => ({
  id: "monster-1",
  name: "史萊姆",
  hitPoints: 32,
  skillPoints: 100,
  physicalDamage: 19,
  magicDamage: 15,
  physicalArmor: 8,
  magicArmor: 5,
  strength: 12,
  intelligence: 10,
  agility: 2,
  spirit: 10,
  element: "Wind",
  encounterRate: 0,
  experience: 13,
  money: 3,
  drops: [
    { itemId: "item-204", dropRarity: 90, minimumMonsterLevel: null, maximumMonsterLevel: null },
  ],
  stars: [],
  skills: [{ skillId: "skill-1", level: 2, activationRate: 10 }],
  exclusiveMissionId: null,
  isNpc: false,
  npcMessage: null,
  effectiveRarity: "Common",
  effectiveHatchable: true,
  ...overrides,
})

// 存檔送出的本體：有效稀有度與可否孵化只供顯示，不送回
export const monsterBody = (dto: MonsterDto): MonsterDto => {
  const body = { ...dto }
  delete body.effectiveRarity
  delete body.effectiveHatchable
  return body
}

export const placeRecords = [
  placeDto({
    id: 1,
    name: "中央平原",
    subPlaceNames: ["香茅綠地", "綠風草地", "白沙海灣", "眠獸洞穴"],
  }),
  placeDto({ id: 2, name: "灼熱荒漠", subPlaceNames: ["黃沙古道", "枯骨谷"] }),
]

export const itemRecords = [
  itemDto({ id: "item-204", name: "錢包" }),
  itemDto({ id: "item-660", name: "黏液" }),
  itemDto({ id: "item-1", name: "布衣" }),
  itemDto({ id: "item-2", name: "布衣" }),
]

export const skillRecords = [
  skillDto({ id: "skill-1", name: "爆氣", maxLevel: 5 }),
  skillDto({ id: "skill-66", name: "水彈", maxLevel: 3 }),
]

export const missionRecords = [
  { id: "mission-2", title: "打敗米列", daily: false },
  { id: "mission-222", title: "[每日]治安維持任務", daily: true },
]
