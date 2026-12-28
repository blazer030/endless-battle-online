import {
  abilityRowTexts,
  keptItems,
  levelProgress,
  retainScale,
  type RebirthPreviewVo,
} from "../../game/rebirth"
import { rebirthPanelBar } from "../../game/templeTalk"
import { number, sans, serif } from "../kit/classes"
import { Panel } from "../kit/Panel"
import { ProgressBar } from "../kit/ProgressBar"
import { SectionHeading } from "../kit/SectionHeading"

const RetainBlock = ({ preview }: { preview: RebirthPreviewVo }) => {
  const { figure, marker, thresholds } = retainScale(preview)
  const at = (position: number) => ({ left: `${position * 100}%` })
  return (
    <div className="-mx-[8px] flex h-[78px] items-center gap-[34px] border-0 border-y border-solid border-secondary-50/18 pr-[34px] pl-[14px]">
      <span className="grid w-[58px] flex-none justify-items-center" data-testid="retain-figure">
        <b className={`${serif} text-[26px] leading-[30px] font-black text-tertiary-300`}>
          {figure}
        </b>
        <small className="text-[12px] leading-[16px] text-secondary-200">保留</small>
      </span>
      <span className="relative h-[52px] flex-1">
        <i className="absolute inset-x-0 top-[10px] h-[6px] rounded-[3px] bg-secondary-50/22" />
        {marker !== null && (
          <i
            className="absolute top-[10px] left-0 h-[6px] rounded-[3px] bg-tertiary-300"
            style={{ width: `${marker * 100}%` }}
          />
        )}
        {thresholds.map(({ label, position, emphasised }) => (
          <span
            key={label}
            className={`absolute top-[22px] w-[60px] -translate-x-1/2 text-center text-[13px] leading-[16px] font-bold ${emphasised ? "text-tertiary-300" : "text-secondary-200"}`}
            style={at(position)}
            data-reached={emphasised ? "" : undefined}
            data-testid="retain-threshold"
          >
            <i
              className={`absolute top-[-16px] left-1/2 h-[14px] w-[2px] -translate-x-1/2 ${emphasised ? "bg-tertiary-100" : "bg-secondary-300"}`}
            />
            {label}
          </span>
        ))}
        {marker !== null && (
          <i
            className="absolute top-[6px] size-[14px] -translate-x-1/2 rotate-45 rounded-[2px] bg-secondary-50 shadow-[0_0_0_1px_var(--color-secondary-900)]"
            style={at(marker)}
            data-testid="retain-marker"
          />
        )}
      </span>
    </div>
  )
}

const columns = "grid grid-cols-[44px_1fr_1fr_56px_68px] items-center text-right tabular-nums"

const Abilities = ({ preview }: { preview: RebirthPreviewVo }) => (
  <div className="px-[6px] pt-[4px] pb-[6px]" role="table" aria-label="能力">
    <div className={`${columns} min-h-[28px] text-[12px] text-secondary-200`} role="row">
      <span />
      {["現在", "本輪", "保留", "轉生後"].map((heading) => (
        <span key={heading} role="columnheader">
          {heading}
        </span>
      ))}
    </div>
    {abilityRowTexts(preview).map(({ name, current, growth, retained, after }) => (
      <div
        key={name}
        className={`${columns} min-h-[36px] border-0 border-t border-solid border-secondary-50/12 text-[14px] text-secondary-200 nth-2:border-t-0`}
        role="row"
      >
        <span
          className={`text-left ${serif} text-[15px] leading-none font-bold text-secondary-50`}
          role="rowheader"
        >
          {name}
        </span>
        <span role="cell">{current}</span>
        <span role="cell">{growth}</span>
        <b className="text-success-200" role="cell">
          {retained}
        </b>
        <b className="text-[17px] text-secondary-50" role="cell">
          {after}
        </b>
      </div>
    ))}
  </div>
)

const LevelProgress = ({ preview }: { preview: RebirthPreviewVo }) => {
  const { ratio } = levelProgress(preview)
  return (
    <div className="px-[32px] pt-[26px] pb-[22px] text-center">
      <b className={`mb-[10px] block ${number} text-[28px] leading-none font-bold`}>
        Lv {preview.level}
        <small className="text-[16px] text-secondary-200"> / {preview.requiredLevel}</small>
      </b>
      <ProgressBar label={`到 Lv ${preview.requiredLevel} 的進度`} value={ratio} />
    </div>
  )
}

type Props = {
  open: boolean
  jobName: string
  // 還沒讀到是 null：中間空著、鈕停用
  preview: RebirthPreviewVo | null
  onRebirth: () => void
}

export const RebirthPanel = ({ open, jobName, preview, onRebirth }: Props) => (
  <Panel
    title="轉生"
    aside={
      preview === null ? undefined : (
        <b className="text-[14px] text-tertiary-300">
          {jobName} Lv {preview.level}
        </b>
      )
    }
    tall
    open={open}
    action={{ label: "轉生", ...rebirthPanelBar(preview), onAction: onRebirth }}
  >
    {preview !== null && (
      <>
        <RetainBlock preview={preview} />
        {preview.available ? <Abilities preview={preview} /> : <LevelProgress preview={preview} />}
        <SectionHeading title="全部保留" />
        <ul
          className="m-0 flex list-none flex-wrap gap-[6px] px-[6px] pt-[8px] pb-[4px]"
          aria-label="全部保留"
        >
          {keptItems.map((item) => (
            <li
              key={item}
              className={`rounded-[3px] bg-secondary-50/12 px-[7px] ${sans} text-[13px] leading-[20px] font-medium`}
            >
              {item}
            </li>
          ))}
        </ul>
      </>
    )}
  </Panel>
)
