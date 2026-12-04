import "./LoadingStatus.css"

// 讀取中：看不見，只讓讀屏軟體知道；讀完就拿掉
export const LoadingStatus = () => (
  <span className="loading-status" role="status" aria-label="讀取中">
    讀取中
  </span>
)
