import { fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { expect, test } from "vitest"
import { NameInput } from "./NameInput"

const Example = ({ initial = "葛雷" }: { initial?: string }) => {
  const [value, setValue] = useState(initial)
  return <NameInput value={value} maxLength={8} onChange={setValue} />
}
const input = () => screen.getByRole("textbox", { name: "名字" })
const type = (value: string) => fireEvent.change(input(), { target: { value } })

// 名字長度以 Unicode 字元計，與伺服器一致；emoji 算一個字
test("NameInput_CountsEmojiAsOneCharacter", () => {
  render(<Example />)
  type("😀😀😀😀😀😀😀😀")

  expect(input()).toHaveValue("😀😀😀😀😀😀😀😀")
  expect(screen.getByText("8 / 8")).toBeInTheDocument()
})

// 貼上過長的名字截到上限，不整筆退回
test("NameInput_ClipsBeyondTheLimit", () => {
  render(<Example />)
  type("  一二三四五六七八九十")

  expect(input()).toHaveValue("  一二三四五六七八")
  expect(screen.getByText("8 / 8")).toBeInTheDocument()
})

// 名字滿了在中間插字：新打的打不進去，原本的字都留著
test("NameInput_InsertingIntoAFullNameKeepsIt", () => {
  render(<Example initial="一二三四五六七八" />)

  type("一X二三四五六七八")
  expect(input()).toHaveValue("一二三四五六七八")
})

// 注音、拼音選字中不擋，選完才截
test("NameInput_LetsCompositionFinishBeforeClipping", () => {
  render(<Example initial="一二三四五六七" />)

  fireEvent.compositionStart(input())
  type("一二三四五六七ㄌㄟˊ")
  expect(input()).toHaveValue("一二三四五六七ㄌㄟˊ")
  type("一二三四五六七雷電")
  fireEvent.compositionEnd(input())
  expect(input()).toHaveValue("一二三四五六七雷")
})
