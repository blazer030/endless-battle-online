// 「、」「＋」分開的每一段不拆行，只在段與段之間換行
export const PhrasedText = ({ text }: { text: string }) =>
  (text.match(/[^、＋]+[、＋]?/g) ?? []).map((phrase, index) => (
    <span key={index} className="inline-block">
      {phrase}
    </span>
  ))
