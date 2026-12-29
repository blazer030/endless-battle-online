import { sans } from "./classes"

// 只有字的條件標籤（限戰士）：外框、沒有底色
export const ConditionTag = ({ children }: { children: string }) => (
  <span
    className={`rounded-[3px] px-[6px] ${sans} text-[12px] leading-[16px] font-medium text-secondary-200 shadow-[inset_0_0_0_1px_--alpha(var(--color-secondary-50)/32%)]`}
  >
    {children}
  </span>
)
