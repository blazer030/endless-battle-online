import { describe, expect, it } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import { countInBag, forgeTargets } from "./forge"

const sword = makeItem({ inventoryId: 1, name: "測試劍", refineLevel: 2, refineMax: 4 })
const helmet = makeItem({ inventoryId: 2, name: "皮帽", category: "Head" })
const refineStone = makeItem({
  inventoryId: 30,
  itemId: "iron-refine-stone-lv3",
  refineStoneLevel: 3,
  name: "鋼鐵精鍊石 Lv3",
  category: "RefineStone",
})
const material = (inventoryId: number, itemId: string, name: string, quantity: number) =>
  makeItem({ inventoryId, itemId, name, category: "Material", quantity })

describe("forgeTargets", () => {
  it("lists equipped gear first, then equipment in the bag", () => {
    const worn = makeItem({ inventoryId: 9, name: "精鋼劍" })
    const inventory = makeInventory([sword, helmet, refineStone], {
      equipment: [
        { slot: "Weapon", quantity: 1, item: worn, active: true },
        {
          slot: "Supply",
          quantity: 5,
          item: makeItem({ inventoryId: 10, category: "Consumable" }),
          active: true,
        },
      ],
    })
    expect(forgeTargets(inventory).map((item) => item.inventoryId)).toEqual([9, 1, 2])
  })
})

describe("countInBag", () => {
  it("counts materials across stacks", () => {
    const inventory = makeInventory([
      material(60, "iron-ore", "鐵礦石", 4),
      material(61, "iron-ore", "鐵礦石", 3),
    ])
    expect(countInBag(inventory, "iron-ore")).toBe(7)
  })
})
