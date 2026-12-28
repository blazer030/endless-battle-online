// 沒有載 Preflight，瀏覽器預設的按鈕樣子由元件自己清掉（底色看元件，各自寫）
export const plainButton =
  "m-0 cursor-pointer touch-manipulation appearance-none border-0 p-0 disabled:cursor-default"

export const serif = "font-[family-name:var(--font-serif)]"
export const sans = "font-[family-name:var(--font-ui)]"
export const number = "font-[family-name:var(--font-number)]"

// 能力標籤的字。large 是舞台中間的名牌用的
export type TagSize = "medium" | "large"
export const tagSizes: Record<TagSize, string> = {
  medium: "text-[12px] leading-[17px]",
  large: "text-[13px] leading-[19px]",
}

// 紙紋按鈕的底色（平常、滑過、按下）、字與邊框
export const paperFaces = {
  primary:
    "text-secondary-50 [--edge:var(--color-primary-900)] [--face:var(--color-primary-600)] hover:[--face:var(--color-primary-500)] active:[--face:var(--color-primary-700)]",
  secondary:
    "text-secondary-900 [--edge:var(--color-secondary-700)] [--face:var(--color-secondary-100)] hover:[--face:var(--color-secondary-50)] active:[--face:var(--color-secondary-200)]",
  gold: "text-tertiary-900 [--edge:var(--color-tertiary-800)] [--face:var(--color-tertiary-300)] hover:[--face:var(--color-tertiary-200)] active:[--face:var(--color-tertiary-400)]",
  danger:
    "text-secondary-50 [--edge:var(--color-error-900)] [--face:var(--color-error-600)] hover:[--face:var(--color-error-500)] active:[--face:var(--color-error-700)]",
  disabled: "text-grey-400 [--edge:var(--color-grey-400)] [--face:var(--color-grey-200)]",
}

export type ButtonKind = Exclude<keyof typeof paperFaces, "disabled">

// 黑色半透明面板裡的平面按鈕：底色（平常、滑過、按下）與字
export const flatFaces = {
  plain: "bg-secondary-50/16 text-secondary-50 hover:bg-secondary-50/24 active:bg-secondary-50/32",
  primary: "bg-primary-600 text-secondary-50 hover:bg-primary-500 active:bg-primary-700",
  danger: "bg-error-600 text-secondary-50 hover:bg-error-500 active:bg-error-700",
  disabled: "bg-secondary-50/7 text-grey-500",
}
