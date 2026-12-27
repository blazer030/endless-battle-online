import { describe, expect, it } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import { findForgeItem } from "./forgeRules"

const sword = makeItem({ inventoryId: 1, itemId: "sword", name: "彎刀" })

describe("findForgeItem", () => {
  it("身上與背包都找得到", () => {
    const inventory = makeInventory([makeItem({ inventoryId: 2 })], {
      equipment: [{ slot: "Weapon", quantity: 1, item: sword, active: true }],
    })

    expect(findForgeItem(inventory, 1)?.name).toBe("彎刀")
    expect(findForgeItem(inventory, 2)?.inventoryId).toBe(2)
    expect(findForgeItem(inventory, 3)).toBeNull()
  })
})
