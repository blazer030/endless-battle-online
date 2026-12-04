import "./LoadingStatus.css"

// 看不見的通報：畫面上已用別的方式表示（或沒地方放字）時，只讓讀屏軟體念出來
export const HiddenAlert = ({ text }: { text: string }) => (
  <p className="loading-status" role="alert">
    {text}
  </p>
)
