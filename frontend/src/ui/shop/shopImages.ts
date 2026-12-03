import shop1 from "../../assets/shop/shop-1.webp"
import shop2 from "../../assets/shop/shop-2.webp"
import shop3 from "../../assets/shop/shop-3.webp"
import shop4 from "../../assets/shop/shop-4.webp"
import shop5 from "../../assets/shop/shop-5.webp"
import shop6 from "../../assets/shop/shop-6.webp"
import shop7 from "../../assets/shop/shop-7.webp"
import keeper1 from "../../assets/shop/keeper-1.webp"
import keeper2 from "../../assets/shop/keeper-2.webp"
import keeper3 from "../../assets/shop/keeper-3.webp"
import keeper4 from "../../assets/shop/keeper-4.webp"
import keeper5 from "../../assets/shop/keeper-5.webp"
import keeper6 from "../../assets/shop/keeper-6.webp"
import keeper7 from "../../assets/shop/keeper-7.webp"

// 各家店的店面背景與店長立繪，依等級
const backgrounds = [shop1, shop2, shop3, shop4, shop5, shop6, shop7]
const keepers = [keeper1, keeper2, keeper3, keeper4, keeper5, keeper6, keeper7]

export const shopBackground = (level: number) => backgrounds[level - 1] ?? backgrounds[0]
export const shopKeeper = (level: number) => keepers[level - 1] ?? keepers[0]
