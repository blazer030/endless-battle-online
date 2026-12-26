import { readFileSync } from "node:fs"
import type { StorybookConfig } from "@storybook/react-vite"

// 字型跟遊戲用同一組：直接取 index.html 的 Google Fonts 連結
const fontLinks = () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8")
  return [...html.matchAll(/<link\s[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>/g)]
    .map(([link]) => link)
    .join("\n")
}

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/ui/kit/**/*.stories.tsx"],
  core: { disableTelemetry: true },
  previewHead: (head) => `${head ?? ""}\n${fontLinks()}`,
}

export default config
