import shop1 from "../../assets/shop/shop-1.webp"
import shop2 from "../../assets/shop/shop-2.webp"
import shop3 from "../../assets/shop/shop-3.webp"
import shop4 from "../../assets/shop/shop-4.webp"
import shop5 from "../../assets/shop/shop-5.webp"
import shop6 from "../../assets/shop/shop-6.webp"
import shop7 from "../../assets/shop/shop-7.webp"
import shopCard1 from "../../assets/shop/shop-1-card.webp"
import shopCard2 from "../../assets/shop/shop-2-card.webp"
import shopCard3 from "../../assets/shop/shop-3-card.webp"
import shopCard4 from "../../assets/shop/shop-4-card.webp"
import shopCard5 from "../../assets/shop/shop-5-card.webp"
import shopCard6 from "../../assets/shop/shop-6-card.webp"
import shopCard7 from "../../assets/shop/shop-7-card.webp"
import keeper1 from "../../assets/shop/keeper-1.webp"
import keeper2 from "../../assets/shop/keeper-2.webp"
import keeper3 from "../../assets/shop/keeper-3.webp"
import keeper4 from "../../assets/shop/keeper-4.webp"
import keeper5 from "../../assets/shop/keeper-5.webp"
import keeper6 from "../../assets/shop/keeper-6.webp"
import keeper7 from "../../assets/shop/keeper-7.webp"

// 各家店的店內背景、商店街的店卡（同一張圖縮小）與店長立繪，依等級
const backgrounds = [shop1, shop2, shop3, shop4, shop5, shop6, shop7]
const cards = [shopCard1, shopCard2, shopCard3, shopCard4, shopCard5, shopCard6, shopCard7]
const keepers = [keeper1, keeper2, keeper3, keeper4, keeper5, keeper6, keeper7]

export const shopBackground = (level: number) => backgrounds[level - 1] ?? backgrounds[0]
export const shopCard = (level: number) => cards[level - 1] ?? cards[0]
export const shopKeeper = (level: number) => keepers[level - 1] ?? keepers[0]
