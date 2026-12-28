import { render } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { pressBack } from "../../test/deviceBack"
import { BackButton } from "./BackButton"

// 規格 device-back-key「Disabled back control」
test("BackButton_Disabled_BlocksTheDeviceBack", () => {
  const onClick = vi.fn()
  const { rerender } = render(<BackButton label="同伴" disabled onClick={onClick} />)
  expect(pressBack()).toBe("blocked")

  rerender(<BackButton label="同伴" onClick={onClick} />)
  expect(pressBack()).toBe("done")
  expect(onClick).toHaveBeenCalledTimes(1)
})
