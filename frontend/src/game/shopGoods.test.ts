import { expect, test } from "vitest"
import { makeCharacter, makeInventory, makeItem } from "../test/fixtures"
import { detailRequirements } from "./bagText"
import { clampQuantity, goodsTags, quantityLimit } from "./shopGoods"

const zero = makeItem().refineBonus
const voucher = makeItem({
  name: "背包擴充券",
  category: "Consumable",
  consumable: "BagExpansion",
  bonus: zero,
  amount: 5,
  price: 10_000,
})

// 規格 shop-screen「Upper end of the quantity」
test.each([
  [35_000, 10_000, 3],
  [9_999_999, 8, 99],
  [10_000, 10_000, 1],
  [5, 8, 1],
])("有 %i、單價 %i 時最多 %i 個", (money, price, limit) => {
  expect(quantityLimit({ ...voucher, price }, money)).toBe(limit)
})

test("裝備一次一件", () => {
  expect(quantityLimit(makeItem({ category: "Weapon", price: 1 }), 1000)).toBe(1)
})

test("數量夾在 1 到上限之間", () => {
  expect([0, 2, 9].map((quantity) => clampQuantity(voucher, 35_000, quantity))).toEqual([1, 2, 3])
})

const statTag = (name: string, value: string, negative = false) => ({
  kind: "stat",
  name,
  value,
  negative,
})

test("裝備一項加成一個標籤，戰鬥值在後，不寫孔", () => {
  const axe = makeItem({
    category: "Weapon",
    bonus: { ...zero, physicalCritical: 5, attack: 2000, magicDefense: -100 },
    holes: 2,
  })

  const tags = goodsTags(axe)

  expect(tags.slice(0, 2)).toEqual([
    statTag("物理攻擊", "+2,000"),
    statTag("魔法護甲", "-100", true),
  ])
  expect(tags).toHaveLength(3)
})

test("背包擴充券的效果是一個標籤", () => {
  expect(goodsTags(voucher)).toEqual([statTag("背包任一分類", "+5 格")])
})

test("消耗品的效果照頓號拆開；不是能力加減的用純文字", () => {
  const potion = makeItem({
    category: "Consumable",
    consumable: "Supply",
    supplyHealthPoints: 300,
    supplyManaPoints: 1200,
  })
  const egg = makeItem({ category: "Consumable", consumable: "PetEgg", eggPlaceName: "平原" })

  expect(goodsTags(potion)).toEqual([statTag("HP", "+300"), statTag("SP", "+1,200")])
  expect(goodsTags(egg)).toEqual([{ kind: "text", text: "孵出一隻「平原」的寵物" }])
})

test("材料沒有標籤", () => {
  expect(goodsTags(makeItem({ category: "Material", bonus: zero }))).toEqual([])
})

// 規格「Short of money and of a requirement」的資料：只有力量不足
test("條件一項一項判斷夠不夠", () => {
  const blade = makeItem({
    category: "Weapon",
    requires: { strength: 470, intelligence: 0, agility: 10, spirit: 0 },
  })
  const character = makeCharacter({
    baseStats: { strength: 48, intelligence: 10, agility: 30, spirit: 10 },
  })

  expect(detailRequirements(blade, character, makeInventory())).toEqual([
    { label: "力量", value: "470", met: false },
    { label: "敏捷", value: "10", met: true },
  ])
})
