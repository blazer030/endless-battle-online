import type { CSSProperties } from "react"
import type { StageTarget } from "../../game/battleEvents"
import type { DamageLine } from "../../game/stageModel"
import {
  DamageLineStaggerMilliseconds,
  DamageNumberMilliseconds,
  DamagePushMilliseconds,
  MagicResistMotesMilliseconds,
} from "../../motion/timings"
import { DamageGlyphs } from "./DamageGlyphs"

type Target = StageTarget

const lineDelay = (delay: number, index: number) => delay + DamageLineStaggerMilliseconds * index

const lineClass = (line: DamageLine) =>
  [
    "adventure-damage-line",
    `adventure-damage-line--${line.kind === "True" ? "true" : line.kind === "Magic" ? "magic" : "physical"}`,
    line.missed ? "adventure-damage-line--missed" : null,
    line.critical && !line.missed ? "adventure-damage-line--critical" : null,
    line.resisted ? "adventure-damage-line--resisted" : null,
  ]
    .filter((name): name is string => name !== null)
    .join(" ")

// 光點：散在受擊方身上（黃金角排開、離中心 8～37），往外 20～30、往上 10～16 飄，直徑 5～11；
// 暴擊又被抵抗時多 7 顆、飄遠 1.3 倍
type Mote = { x: number; y: number; dx: number; dy: number; size: number }

const motesOf = (count: number, reach: number): Mote[] =>
  Array.from({ length: count }, (_, index) => {
    const angle = (index * 137.5 * Math.PI) / 180
    const start = 8 + ((index * 11) % 30)
    const travel = (20 + ((index * 3) % 11)) * reach
    const rise = (10 + ((index * 5) % 7)) * reach
    return {
      x: Math.round(Math.cos(angle) * start),
      y: Math.round(Math.sin(angle) * start * 0.8),
      dx: Math.round(Math.cos(angle) * travel),
      dy: Math.round(Math.sin(angle) * travel * 0.5 - rise),
      size: 5 + ((index * 5) % 7),
    }
  })

const plainMotes = motesOf(14, 1)
const denseMotes = motesOf(21, 1.3)

const Motes = ({ target, dense, delay }: { target: Target; dense: boolean; delay: number }) => (
  <div
    className={`adventure-motes adventure-motes--${target}`}
    aria-hidden="true"
    data-testid="magic-resist-motes"
    style={
      {
        "--adventure-motes-delay": `${delay}ms`,
        "--adventure-motes-duration": `${MagicResistMotesMilliseconds}ms`,
      } as CSSProperties
    }
  >
    {(dense ? denseMotes : plainMotes).map((mote, index) => (
      <i
        key={index}
        style={
          {
            "--x": `${mote.x}px`,
            "--y": `${mote.y}px`,
            "--dx": `${mote.dx}px`,
            "--dy": `${mote.dy}px`,
            "--size": `${mote.size}px`,
          } as CSSProperties
        }
      />
    ))}
  </div>
)

// 受擊方頭上的傷害數字：由上到下物理、魔法，每行晚一點；沒中的物理寫 MISS，數字不加千分位、旁邊不加任何字
export const DamageNumbers = ({
  target,
  delay,
  push,
  depth,
  lines,
}: {
  target: Target
  // 第一行過多久跳出
  delay: number
  // 被後面的數字往上推幾行
  push: number
  // 同一目標最上方的一組往上推幾行
  depth: number
  lines: readonly DamageLine[]
}) => {
  const combo = depth > 0 || lines.length > 1
  const resistedIndex = lines.findIndex((line) => line.resisted)
  return (
    <>
      <div
        className={`adventure-damage-stack adventure-damage-stack--${target}${combo ? " adventure-damage-stack--combo" : ""}`}
        style={
          {
            "--adventure-damage-duration": `${DamageNumberMilliseconds}ms`,
            "--adventure-damage-push": push,
            "--adventure-damage-depth": depth,
            "--adventure-damage-push-duration": `${DamagePushMilliseconds}ms`,
          } as CSSProperties
        }
      >
        {lines.map((line, index) => {
          const text = line.missed ? "MISS" : String(line.damage)
          return (
            <span
              key={index}
              className={lineClass(line)}
              style={
                { "--adventure-damage-line-delay": `${lineDelay(delay, index)}ms` } as CSSProperties
              }
            >
              {text}
              <DamageGlyphs text={text} />
            </span>
          )
        })}
      </div>
      {resistedIndex >= 0 && (
        <Motes
          target={target}
          dense={lines[resistedIndex].critical}
          delay={lineDelay(delay, resistedIndex)}
        />
      )}
    </>
  )
}
