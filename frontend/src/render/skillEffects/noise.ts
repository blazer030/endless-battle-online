import { mix, seeded } from "./brush"

// 有週期的平滑雜訊。大小不同的渦流疊在同一張表，播放時移動取樣點即可。
const turbulence = () => {
  const random = seeded(1123)
  const field = new Float32Array(128 * 128)
  for (let step = 32; step >= 2; step /= 2) {
    const cells = 128 / step
    const grid = Float32Array.from({ length: cells * cells }, () => random() * 2 - 1)
    for (let y = 0; y < 128; y++) {
      const row = Math.floor(y / step)
      const upper = row * cells
      const lower = ((row + 1) % cells) * cells
      for (let x = 0; x < 128; x++) {
        const col = Math.floor(x / step)
        const next = (col + 1) % cells
        const u = (x % step) / step
        field[y * 128 + x] +=
          Math.sqrt(step / 32) *
          mix(
            mix(grid[upper + col], grid[upper + next], u),
            mix(grid[lower + col], grid[lower + next], u),
            (y % step) / step,
          )
      }
    }
  }
  return field
}

let noise: Float32Array | undefined
export const noiseField = () => (noise ??= turbulence())
