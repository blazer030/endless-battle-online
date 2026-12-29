import { expect, test, vi } from "vitest"
import { noSources } from "../../test/fixtures"
import {
  click,
  clickAndWait,
  clickInPanel,
  allShown,
  optionNames,
  panel,
  renderForge,
  weaponRecipe,
} from "./forgeScreenTesting"

// 規格 forge-screen「Arriving from the missions screen」

const recipes = [
  weaponRecipe("a", "鐵刃", { ...noSources, recipeIds: ["b"] }),
  weaponRecipe("b", "獠牙"),
]
const arrive = (options: Parameters<typeof renderForge>[0] = {}) =>
  renderForge({ recipes, arrivalRecipeId: "a", ...options })

test("opens on the recipe without the entrance, and back leaves", async () => {
  const { onBack } = await arrive()

  expect(allShown("status")).toHaveLength(0)
  expect(panel()).toHaveAccessibleName("鐵刃")
  expect(optionNames()[0]).toBe("任務板")

  click("任務板")
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("a recipe followed from there goes back to the first one", async () => {
  const { onBack } = await arrive()

  clickInPanel("配方")
  expect(panel()).toHaveAccessibleName("獠牙")
  click("上一張")

  expect(panel()).toHaveAccessibleName("鐵刃")
  expect(optionNames()[0]).toBe("任務板")
  expect(onBack).not.toHaveBeenCalled()
})

test("a failed load offers the way back to the missions", async () => {
  const getInventory = vi.fn().mockRejectedValue(new Error("offline"))
  const { onBack } = await arrive({ api: { getInventory } })
  expect(optionNames()).toEqual(["再試一次", "回任務板"])

  await clickAndWait("回任務板")

  expect(onBack).toHaveBeenCalledTimes(1)
})

test("a recipe that is not listed leaves at once", async () => {
  const { onBack } = await arrive({ arrivalRecipeId: "gone" })

  expect(onBack).toHaveBeenCalledTimes(1)
})
