import { memo, useId } from "react"

// 自繪的跳字。每個字面高 26、寬 18，預留描邊與斜體伸出的空間。
const outlines: Readonly<Record<string, string>> = {
  "0": "M7 0H11Q18 0 18 8V18Q18 26 11 26H7Q0 26 0 18V8Q0 0 7 0ZM9 5Q6.5 5 6.5 8V18Q6.5 21 9 21Q11.5 21 11.5 18V8Q11.5 5 9 5Z",
  "1": "M2 5L8 0H14V20H18V26H1V20H6.8V8L2 11Z",
  "2": "M0 8Q0 0 8 0H11Q18 0 18 7V9Q18 13 13 16L7 20H18V26H0V21Q0 17 5 14L10 10Q13 7 10 5.5Q6 4 6 9H0Z",
  "3": "M0 7Q0 0 8 0H11Q18 0 18 7Q18 11 14 12Q18 13 18 18Q18 26 10 26H8Q0 26 0 18H6Q7 22 10 20.5Q14 18 10 15H5V10H9Q13 9 11 6Q8 4 6 7Z",
  "4": "M7 0H16V15H19V20H16V26H10V20H0V15ZM10 6L5.5 15H10Z",
  "5": "M1 0H18V6H7L6.5 10Q18 6 18 17Q18 26 9 26Q0 26 0 18H6Q7 22 10 20Q13 18 11 15Q9 13 6 15H0Z",
  "6": "M17 1L15 6Q9 4 6.5 11Q18 7 18 18Q18 26 9 26Q0 26 0 17V13Q0 0 11 0Q15 0 17 1ZM9 14Q6 14 6 17.5Q6 21 9 21Q12 21 12 17.5Q12 14 9 14Z",
  "7": "M0 0H18V6Q11 15 10 26H3Q4 15 11 6H6V9H0Z",
  "8": "M9 0Q18 0 18 7Q18 11 14.5 12.5Q18 14 18 18Q18 26 9 26Q0 26 0 18Q0 14 3.5 12.5Q0 11 0 7Q0 0 9 0ZM9 5Q6 5 6 7.8Q6 10.5 9 10.5Q12 10.5 12 7.8Q12 5 9 5ZM9 15Q6 15 6 18Q6 21 9 21Q12 21 12 18Q12 15 9 15Z",
  "9": "M1 25L3 20Q9 22 11.5 15Q0 19 0 8Q0 0 9 0Q18 0 18 9V13Q18 26 7 26Q3 26 1 25ZM9 5Q6 5 6 8.5Q6 12 9 12Q12 12 12 8.5Q12 5 9 5Z",
  M: "M0 26V0H6L10 10L14 0H20V26H14V12L10 21L6 12V26Z",
  I: "M1 0H15V5H11V21H15V26H1V21H5V5H1Z",
  S: "M0 18H6Q7 22 11 20Q14 18 9 16L5 14Q0 12 0 7Q0 0 9 0Q18 0 18 8H12Q11 4 7 6Q5 8 9 10L13 12Q18 14 18 19Q18 26 9 26Q0 26 0 18Z",
}

// 同一組輪廓重用於外框、立體底邊與漸層字面。跳動只移動整行，連擊推高時也不用重畫。
export const DamageGlyphs = memo(function DamageGlyphs({ text }: { text: string }) {
  const id = useId()
  const width = 21 * text.length + 7
  return (
    <svg
      aria-hidden="true"
      className="adventure-damage-glyphs"
      preserveAspectRatio="none"
      viewBox={`0 0 ${width} 36`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--damage-highlight)" />
          <stop offset=".46" stopColor="var(--damage-light)" />
          <stop offset=".5" stopColor="var(--damage-text)" />
          <stop offset="1" stopColor="var(--damage-shade)" />
        </linearGradient>
        <g id={`${id}-face`} transform="translate(6.5 4) skewX(-7)" fillRule="evenodd">
          {Array.from(text, (character, index) => (
            <path
              key={index}
              d={outlines[character]}
              transform={`translate(${index * 21} ${index % 2 === 0 ? 0 : -0.7})`}
            />
          ))}
        </g>
      </defs>
      <g strokeLinejoin="round" stroke="var(--damage-edge)" strokeWidth="4.4">
        <use href={`#${id}-face`} y="2" fill="var(--damage-edge)" />
        <use href={`#${id}-face`} fill={`url(#${id})`} paintOrder="stroke" />
      </g>
      <use href={`#${id}-face`} stroke="var(--damage-highlight)" strokeWidth=".75" fill="none" />
    </svg>
  )
})
