import type { Preview } from "@storybook/react-vite"
import "../src/ui/theme.css"

const scene = "var(--color-secondary-900)"
const panel = "rgb(from var(--color-black) r g b / 0.7)"

const preview: Preview = {
  parameters: {
    // 元件都疊在場景上：深色場景，或場景上再蓋一層面板的黑色半透明
    backgrounds: {
      options: {
        scene: { name: "深色場景", value: scene },
        panel: { name: "黑色半透明面板", value: `linear-gradient(${panel}, ${panel}), ${scene}` },
      },
    },
  },
  initialGlobals: { backgrounds: { value: "scene" } },
}

export default preview
