import { gemImages } from "../bag/gemImages"

// 商店賣的都是新品：孔全是空孔，畫在道具圖下緣
export const PictureHoles = ({ holes }: { holes: number }) =>
  holes > 0 ? (
    <span className="shop-holes">
      {Array.from({ length: holes }, (_, index) => (
        <img key={index} src={gemImages.empty} alt="" data-testid="hole" data-gem="empty" />
      ))}
    </span>
  ) : null
