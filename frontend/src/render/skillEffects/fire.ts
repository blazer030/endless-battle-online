import { noiseField } from "./noise"
import { clamp, easeIn, easeOut, mix, seeded, type Brush, type Point } from "./brush"
import type { ElementColors, EffectColors } from "./colors"
import { light } from "./light"
import { glowAt } from "./stamps"

// 只算噴流附近的熱度。原點是噴口，橫向一單位到命中點，縱向一單位是火柱的高度。
// 熱度座標和實際緩衝區分開，減少取樣數時不會改變火焰的高度、速度或顏色。
const SampleStep = 4 / 3
const Width = 147
const Height = 102
const Unit = 140
const OriginY = 91

const createPlume = (colors: ElementColors, hot: string) => {
  // 用畫布將主題色轉為熱度色帶，只讀回這一列一次。
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 1
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!
  const palette = ctx.createLinearGradient(0, 0, 256, 0)
  palette.addColorStop(0, colors.deep)
  palette.addColorStop(0.15, colors.deep)
  palette.addColorStop(0.43, colors.glow)
  palette.addColorStop(0.61, hot)
  palette.addColorStop(0.88, colors.core)
  palette.addColorStop(1, colors.core)
  ctx.fillStyle = palette
  ctx.fillRect(0, 0, 256, 1)
  const data = ctx.getImageData(0, 0, 256, 1).data
  for (let i = 0; i < 256; i++) data[i * 4 + 3] = 255 * clamp(i / 70)
  const ramp = new Uint32Array(data.buffer)
  canvas.width = Width
  canvas.height = Height
  const image = ctx.createImageData(Width, Height)
  return {
    canvas,
    ctx,
    ramp,
    field: noiseField(),
    image,
    pixels: new Uint32Array(image.data.buffer),
  }
}
const plumes = new WeakMap<ElementColors, ReturnType<typeof createPlume>>()

const sample = (field: Float32Array, x: number, y: number) => field[((y & 127) << 7) | (x & 127)]

// 熱氣向前輸送，撞到目標後向上翻騰。噴口先斷流，已經噴出的部分仍會往前走。
export const fireBreath = (
  brush: Brush,
  palette: EffectColors,
  from: Point,
  to: Point,
  size: number,
  progress: number,
  since: number,
  hit: boolean,
  seed: number,
) => {
  if (progress <= 0 || since >= 1) return
  const colors = palette.element("fire")
  let plume = plumes.get(colors)
  if (!plume) {
    plume = createPlume(colors, palette.element("star").glow)
    plumes.set(colors, plume)
  }
  const { pixels, field, ctx, image, canvas, ramp } = plume
  const length = to[0] - from[0]
  const scale = Math.max(112 * size, (to[1] - from[1]) * 1.88, (from[1] - to[1]) * 4.1)
  const contact = hit ? easeOut(since * 2.4) : 0
  const tail = easeIn((since - 0.22) * 1.76)
  const front = clamp(progress)
  const fade = 1 - easeIn(since)
  const time = progress * Unit
  const wind = Math.sin(progress * 12 + seed)
  pixels.fill(0)
  for (let col = 0; col < Width; col++) {
    const x = col * SampleStep
    const u = x / Unit
    const distance = Math.min(1, u)
    const heat = clamp((front - u) * 6 + 0.75) * clamp((u - tail) * 6 + 0.8)
    const billow = contact * Math.max(0, 1 - ((u - 1) * 3.5) ** 2)
    if (heat <= 0 && billow <= 0) continue
    const center = OriginY + ((Unit * (to[1] - from[1])) / scale) * (distance - 1)
    const spread = 5 + u * (22 + 5 * wind) + u * u * 11
    const rise = u * u * 10 + contact * easeIn(since) * 34
    const bend = u * 6 * Math.sin(11 * u - progress * 10 + seed)
    const drift = x - time + seed * 53
    // 只算熱氣會經過的列，前緣和邊界逐漸冷卻。
    const turbulenceScale = 0.22 + distance * 0.48
    const jetThreshold = (1 - heat) * 2.2
    const radius = billow > 0 ? 105 : spread * (1.15 + 1.8 * turbulenceScale)
    const top = Math.max(0, Math.floor((center - rise - bend - radius) / SampleStep))
    const bottom = Math.min(Height, Math.ceil((center - rise - bend + radius) / SampleStep))
    const dx = drift * 0.73
    const sx = drift * 1.8
    const edgeX = (Width - 1 - col) * SampleStep
    for (let row = top; row < bottom; row++) {
      const y = row * SampleStep
      const h = center - y
      const flow = sample(field, dx, y + time * 0.16)
      const eddy = sample(field, x + flow * 12, y + time * 0.76)
      const detail = sample(field, sx + eddy * 11, y * 1.8 + flow * 8)
      const turbulent = flow * 0.55 + eddy * 0.47 + detail * 0.31
      const core = 1 - Math.abs(h - rise - bend) / spread
      const jet = core - jetThreshold + turbulent * turbulenceScale
      const rising =
        billow * 1.06 -
        Math.abs(h - rise - 11) / (19 + contact * 26) +
        (eddy * 0.56 + detail * 0.26) * contact -
        (1 - contact) * 0.35
      const edge = Math.min(y, (Height - 1 - row) * SampleStep, edgeX)
      const intensity = Math.max(heat > 0 ? jet : -1, billow > 0 ? rising : -1) * clamp(edge / 19)
      if (intensity > 0)
        pixels[row * Width + col] = ramp[Math.min(255, Math.floor(intensity * 207))]
    }
  }
  ctx.putImageData(image, 0, 0)
  const mid = (front + tail) / 2
  const width = ((Width * SampleStep) / Unit) * length
  const height = ((Height * SampleStep) / Unit) * scale
  const power = fade * easeOut(progress * 3)
  const mx = mix(from[0], to[0], mid)
  const my = mix(from[1], to[1], mid)
  if (front > tail)
    glowAt(
      brush,
      colors,
      mx,
      my,
      Math.abs(length) * (front - tail) * 1.48,
      scale * 0.58,
      power * 0.56,
    )
  glowAt(brush, colors, mx, -2, Math.abs(length) * 1.35, scale * 0.18, power * 0.58)
  brush.stamp(
    canvas,
    from[0] + width * 0.5,
    to[1] + ((Height * SampleStep * 0.5 - OriginY) / Unit) * scale,
    width,
    height,
    power,
  )
  light(brush, colors, from[0], from[1], 36 * size, 27 * size, power * clamp(1 - tail * 8))
  light(brush, colors, mx, my - 3, Math.abs(length) * (front - tail), 21 * size, power * 0.33)
  if (hit && since >= 0) {
    light(
      brush,
      colors,
      to[0],
      to[1] - 12 * contact,
      127 * size,
      100 * size,
      fade * (0.68 - 0.42 * contact),
    )
  }
  // 火星從噴流外緣脫離，越遠越受浮力影響。
  const random = seeded(721 + seed)
  let embers = false
  for (let i = 0; i < 33; i++) {
    const age = progress * (0.84 + random() * 0.58) - random() * 1.38
    const side = random() * 2 - 1
    const speed = random()
    if (age <= 0 || age >= 1.4 || age > progress || age + 0.13 < tail) continue
    const u = Math.min(age, 1)
    const x = from[0] + length * (u + Math.max(0, age - 1) * speed * 0.65)
    const y = mix(from[1], to[1], u) + scale * (side * 0.31 * age - 0.13 * age * age)
    const alpha = clamp((1.4 - age) * 3) * clamp(age * 3) * power
    glowAt(brush, colors, x, y, 6 + speed * 8, 4 + speed * 5, alpha * 0.64)
    if (alpha < 0.08) continue
    embers = true
    brush.moveTo(x, y).lineTo(x - (1.2 + speed * 2) * alpha, y + (-side * 1.4 + age) * alpha)
  }
  if (embers) brush.stroke({ color: colors.core, width: 1.12, alpha: power })
}
