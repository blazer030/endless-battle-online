import type { InnVo } from "../../game/inn"
import { innPanelNames } from "../../game/innTalk"
import {
  sameRestThresholds,
  SkipLabel,
  thresholdLabel,
  type RestThresholds,
} from "../../game/innThresholds"
import { Amount } from "../kit/Amount"
import { PlaceholderRows } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { PanelButton } from "../kit/PanelButton"
import { Slider } from "../kit/Slider"

type Props = {
  open: boolean
  // 讀取中是 null
  inn: InnVo | null
  // 存好的與畫面上的門檻
  saved: RestThresholds
  thresholds: RestThresholds
  onChange: (thresholds: RestThresholds) => void
  onConfirm: () => void
}

const ThresholdStep = 5
const ThresholdMaximum = 100

const RestFee = ({ fee }: { fee: number }) => (
  <span className="flex items-center gap-[6px] text-[14px] whitespace-pre" data-testid="rest-fee">
    {"一次 "}
    {fee === 0 ? (
      <b className="font-bold text-success-200">免費</b>
    ) : (
      <>
        <Amount value={fee} />
        {" 起"}
      </>
    )}
  </span>
)

type ThresholdRowProps = {
  label: string
  fill: "hp" | "sp"
  value: number
  onChange: (value: number) => void
}

const tagFaces = { hp: "bg-error-500", sp: "bg-info-600" }

const ThresholdRow = ({ label, fill, value, onChange }: ThresholdRowProps) => (
  <div className="flex h-[60px] items-center gap-[8px] text-[14px]">
    <span
      className={`grid h-[22px] w-[34px] flex-none place-items-center rounded-[11px] text-[12px] leading-none font-bold ${tagFaces[fill]}`}
    >
      {label}
    </span>
    <span className="flex-none">低於</span>
    <div className="min-w-0 flex-1">
      <Slider
        label={`${label} 門檻`}
        fill={fill}
        minimum={0}
        maximum={ThresholdMaximum}
        step={ThresholdStep}
        offLabel={SkipLabel}
        value={value}
        onChange={onChange}
      />
    </div>
    <span
      className={`w-[44px] flex-none text-right text-[15px] tabular-nums ${value === 0 ? "font-medium text-secondary-200" : "font-bold"}`}
      data-testid={`threshold-${label}`}
    >
      {thresholdLabel(value)}
    </span>
  </div>
)

// 自動住宿：HP 或 SP 低於多少就去住；按「確認」才存
export const RestPanel = ({ open, inn, saved, thresholds, onChange, onConfirm }: Props) => (
  <Panel
    title={innPanelNames.rest}
    aside={inn === null ? undefined : <RestFee fee={inn.restFee} />}
    open={open}
  >
    {inn === null ? (
      // 跟讀完之後一樣高
      <div className="h-[192px] overflow-hidden">
        <PlaceholderRows />
      </div>
    ) : (
      <>
        <div className="px-[14px] py-[4px]">
          <ThresholdRow
            label="HP"
            fill="hp"
            value={thresholds.hp}
            onChange={(hp) => onChange({ ...thresholds, hp })}
          />
          <div className="-mb-px h-px bg-secondary-50/14" />
          <ThresholdRow
            label="SP"
            fill="sp"
            value={thresholds.sp}
            onChange={(sp) => onChange({ ...thresholds, sp })}
          />
        </div>
        <div className="mx-auto grid w-[150px] pt-[6px] pb-[14px]">
          <PanelButton
            kind="primary"
            size="large"
            disabled={sameRestThresholds(saved, thresholds)}
            onClick={onConfirm}
          >
            確認
          </PanelButton>
        </div>
      </>
    )}
  </Panel>
)
