import { IdleBreathMilliseconds } from "../motion/timings"

// 舞台上一個人此刻的樣子：第幾格、離站位多遠（往右、往下為正）、傾斜、縮放（以腳底為準）、
// 透明度與白閃的強度
export type Pose = {
  readonly frame: number
  readonly dx: number
  readonly dy: number
  // 往右倒為正（弧度，以腳底為準）
  readonly tilt: number
  // 整格左右翻：主角朝左
  readonly mirrored: boolean
  readonly scaleX: number
  readonly scaleY: number
  readonly opacity: number
  readonly flash: number
}

export const still: Pose = {
  frame: 0,
  dx: 0,
  dy: 0,
  tilt: 0,
  mirrored: false,
  scaleX: 1,
  scaleY: 1,
  opacity: 1,
  flash: 0,
}

export const idlePose = (now: number): Pose => ({
  ...still,
  scaleY: 1 + 0.025 * Math.sin((now / IdleBreathMilliseconds) * 2 * Math.PI),
})

const clamp = (value: number) => Math.min(1, Math.max(0, value))
// 從 start 起歷時 duration，走到幾成（0～1）
export const progress = (elapsed: number, start: number, duration: number) =>
  clamp((elapsed - start) / duration)
export const easeOut = (value: number) => 1 - (1 - value) ** 3
export const easeIn = (value: number) => value * value
export const easeInOut = (value: number) =>
  value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2
// 0 → 1 → 0 的弧
export const arc = (value: number) => Math.sin(value * Math.PI)

type Scheduled = { readonly startsAt: number; readonly type: string }

// 正在播的動作：最晚開始的那一個；同時開始時後加的蓋掉先加的
export const currentAction = <Action extends Scheduled>(
  actions: readonly Action[],
  now: number,
): Action | null =>
  actions.reduce<Action | null>(
    (found, action) =>
      action.startsAt <= now && (found === null || action.startsAt >= found.startsAt)
        ? action
        : found,
    null,
  )

// 加上新的動作；已經被蓋掉的順便丟掉
export const schedule = <Action extends Scheduled>(
  actions: readonly Action[],
  added: readonly Action[],
  now: number,
): readonly Action[] => {
  const current = currentAction(actions, now)
  return [...actions.filter((action) => action === current || action.startsAt > now), ...added]
}

// 挨打的反應：排在對方命中的時刻，比事件晚
const reactions: readonly string[] = ["hit", "dodge", "hop"]

// 自己的新動作：對方上一個動作晚到的反應（多段攻擊的後幾下）不再演，免得蓋掉這個動作
export const startAction = <Action extends Scheduled>(
  actions: readonly Action[],
  action: Action,
  now: number,
): readonly Action[] =>
  schedule(
    actions.filter(({ type, startsAt }) => startsAt <= now || !reactions.includes(type)),
    [action],
    now,
  )
