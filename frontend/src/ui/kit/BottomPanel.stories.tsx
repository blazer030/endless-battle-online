import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { BottomPanel } from "./BottomPanel"
import { PanelButton } from "./PanelButton"
import { StoryStage } from "./StoryStage"
import { Tabs } from "./Tabs"

const areas = ["中央大陸", "魔法王國", "蠻荒邊境", "末日王城", "禁區"]

const Example = () => {
  const [area, setArea] = useState(areas[0])
  const [detailOpen, setDetailOpen] = useState(false)
  return (
    <StoryStage height={624}>
      <BottomPanel label="選單" open={!detailOpen}>
        <Tabs
          label="大陸"
          tabs={areas.map((name) => ({ id: name, label: name }))}
          selected={area}
          look="spread"
          onSelect={setArea}
        />
        <div className="flex h-[48px] items-center justify-end px-[12px]">
          <PanelButton kind="plain" onClick={() => setDetailOpen(true)}>
            明細
          </PanelButton>
        </div>
      </BottomPanel>
      <BottomPanel
        label="明細"
        open={detailOpen}
        height={348}
        heading={{ title: area, note: "建議 Lv 1–5", onClose: () => setDetailOpen(false) }}
      >
        <p className="m-0 px-[14px]">內容</p>
      </BottomPanel>
    </StoryStage>
  )
}

const meta = { title: "面板/貼底面板", component: Example } satisfies Meta<typeof Example>

export default meta

export const MenuAndDetail: StoryObj<typeof meta> = { name: "選單與明細互換" }
