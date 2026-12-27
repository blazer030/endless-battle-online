import { describe, expect, it } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import { countInBag } from "./forge"

const material = (inventoryId: number, itemId: string, name: string, quantity: number) =>
  makeItem({ inventoryId, itemId, name, category: "Material", quantity })

describe("countInBag", () => {
  it("counts materials across stacks", () => {
    const inventory = makeInventory([
      material(60, "iron-ore", "鐵礦石", 4),
      material(61, "iron-ore", "鐵礦石", 3),
    ])
    expect(countInBag(inventory, "iron-ore")).toBe(7)
  })
})
