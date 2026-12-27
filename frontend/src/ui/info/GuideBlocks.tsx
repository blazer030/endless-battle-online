import type { GuideBlock, GuideCell, GuideStep, GuideTable } from "../../game/infoGuidePage"
import { serif } from "../kit/classes"
import { cell } from "./classes"
import { line } from "./DetailSection"
import { SectionStatus } from "./SectionStatus"
import type { SectionData } from "./useSectionData"

type Props = {
  blocks: readonly GuideBlock[]
  // missing 那一塊顯示它的讀取狀態
  section: SectionData<unknown>
}

export const GuideBlocks = ({ blocks, section }: Props) => (
  <div className="grid content-start gap-[10px]">
    {blocks.map((block, index) => (
      <Block key={index} block={block} section={section} />
    ))}
  </div>
)

const Block = ({ block, section }: { block: GuideBlock; section: SectionData<unknown> }) => {
  switch (block.kind) {
    case "paragraph":
      return <p className="m-0">{block.text}</p>
    case "formula":
      return (
        <p className="m-0 rounded-[4px] bg-secondary-50/12 px-[10px] py-[8px] text-[13px] font-bold md:px-[14px] md:py-[9px] md:text-[15px]">
          {block.text}
        </p>
      )
    case "list":
      return <List items={block.items} />
    case "cycle":
      return <Cycle items={block.items} />
    case "cells":
      return <Cells cells={block.cells} caption={block.caption} />
    case "table":
      return <Table table={block} />
    case "steps":
      return <Steps columns={block.columns} />
    case "flow":
      return <Flow steps={block.steps} />
    case "columns":
      return (
        <div className="grid gap-[10px] md:grid-cols-2 md:gap-x-[44px]">
          {block.columns.map((blocks, index) => (
            <GuideBlocks key={index} blocks={blocks} section={section} />
          ))}
        </div>
      )
    case "missing":
      return (
        <div
          className={`${cell} rounded-[6px] py-[24px] text-center text-secondary-200`}
          role="status"
        >
          <SectionStatus section={section} />
        </div>
      )
  }
}

const List = ({ items }: { items: readonly string[] }) => (
  <ul className="m-0 list-none p-0">
    {items.map((item) => (
      <li
        key={item}
        className="relative py-[2px] pl-[16px] before:absolute before:top-[11px] before:left-[2px] before:size-[5px] before:rotate-45 before:bg-tertiary-300 before:content-[''] md:before:top-[12px]"
      >
        {item}
      </li>
    ))}
  </ul>
)

const Cycle = ({ items }: { items: readonly string[] }) => (
  <div className="flex max-w-[440px] items-center justify-between">
    {items.map((item, index) => (
      <span key={index} className="contents">
        {index > 0 && (
          <span className="font-bold text-tertiary-300" aria-hidden>
            ›
          </span>
        )}
        <span
          className={`size-[34px] rounded-full text-center ${serif} text-[17px] leading-[34px] font-black shadow-[inset_0_0_0_2px_var(--color-tertiary-300)] md:size-[38px] md:leading-[38px]`}
        >
          {item}
        </span>
      </span>
    ))}
  </div>
)

const cellColumns: Record<number, string> = {
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  // 手機一列五格
  10: "grid-cols-5 md:grid-cols-10 max-md:[&>:nth-child(6)]:border-l-0 max-md:[&>:nth-child(n+6)]:border-t",
}

const Cells = ({ cells, caption }: { cells: readonly GuideCell[]; caption?: string }) => (
  <div>
    <dl className={`m-0 grid ${cellColumns[cells.length] ?? "grid-cols-5"}`}>
      {cells.map(({ label, value, isMarked }) => (
        <div
          key={label}
          className={`${line} border-l px-[2px] py-[8px] text-center first:border-l-0 md:px-[6px] md:py-[10px]`}
        >
          <dt className="text-[12px] text-secondary-200 md:text-[13px]">{label}</dt>
          <dd
            className={`m-0 text-[15px] font-bold whitespace-nowrap tabular-nums md:text-[17px] ${isMarked ? "text-tertiary-300" : ""}`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
    {caption !== undefined && (
      <p className="m-0 mt-[6px] text-[13px] text-secondary-200">{caption}</p>
    )}
  </div>
)

const Table = ({ table: { title, headers, rows } }: { table: GuideTable }) => {
  // 六欄的手機放不下，字小一點、欄距窄一點
  const isDense = headers.length > 4
  const padding = `${isDense ? "px-[3px] md:px-[6px]" : "px-[6px]"} py-[8px] first:pl-0`
  return (
    <table className="w-full border-collapse whitespace-nowrap tabular-nums [table+&]:mt-[4px]">
      {title !== undefined && (
        <caption className="pb-[2px] text-left font-bold text-tertiary-100">{title}</caption>
      )}
      <thead>
        <tr className="text-[13px] text-secondary-200">
          {headers.map((header) => (
            <th
              key={header}
              className={`${padding} ${line} border-b text-right font-normal first:text-left`}
            >
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className={isDense ? "text-[13px] md:text-[15px]" : ""}>
        {rows.map(([name, ...values]) => (
          <tr key={name} className="[&:last-child>*]:border-b-0">
            <th className={`${padding} ${line} border-b text-left font-bold`} scope="row">
              {name}
            </th>
            {values.map((value, index) => (
              <td key={index} className={`${padding} ${line} border-b text-right`}>
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const Steps = ({
  columns,
}: {
  columns: readonly { readonly title: string; readonly steps: readonly GuideStep[] }[]
}) => (
  <div className="grid gap-[12px] md:grid-cols-2 md:gap-x-[44px]">
    {columns.map(({ title, steps }, column) => {
      // 編號接著前一欄
      const start = columns
        .slice(0, column)
        .reduce((count, before) => count + before.steps.length, 1)
      return (
        <div key={title}>
          <h3 className="m-0 border-0 border-b-2 border-solid border-tertiary-300 pb-[8px] text-[14px] font-bold text-secondary-200">
            {title}
          </h3>
          <ol className="m-0 list-none p-0" start={start}>
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="relative flex gap-[14px] py-[13px] not-last:after:absolute not-last:after:top-[46px] not-last:after:-bottom-[10px] not-last:after:left-[14px] not-last:after:w-[2px] not-last:after:bg-tertiary-300/45 not-last:after:content-['']"
              >
                <span className="size-[30px] flex-none rounded-full bg-primary-600 text-center font-[family-name:var(--font-number)] text-[15px] leading-[30px] font-bold">
                  {start + index}
                </span>
                <div>
                  <b className="text-[16px]">{step.title}</b>
                  <p className="m-0 text-secondary-100">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )
    })}
  </div>
)

const Flow = ({ steps }: { steps: readonly GuideStep[] }) => (
  <ol className="m-0 grid list-none gap-[20px] p-0 md:auto-cols-fr md:grid-flow-col md:gap-[26px]">
    {steps.map(({ title, text }) => (
      <li
        key={title}
        className={`${cell} relative rounded-[6px] px-[14px] py-[12px] not-last:after:absolute not-last:after:size-[8px] not-last:after:border-0 not-last:after:border-t-2 not-last:after:border-r-2 not-last:after:border-solid not-last:after:border-tertiary-300 not-last:after:content-[''] max-md:not-last:after:-bottom-[13px] max-md:not-last:after:left-1/2 max-md:not-last:after:-ml-[5px] max-md:not-last:after:rotate-135 md:not-last:after:top-1/2 md:not-last:after:-right-[18px] md:not-last:after:-mt-[5px] md:not-last:after:rotate-45`}
      >
        <b className="text-[16px]">{title}</b>
        <p className="m-0 mt-[2px] text-[14px] leading-[1.55] text-secondary-100">{text}</p>
      </li>
    ))}
  </ol>
)
