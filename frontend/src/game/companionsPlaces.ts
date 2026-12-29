// 同伴頁的流程（規格 companions-screen「Enter and leave the companions screen」）：在哪一頁、從哪裡來、返回到哪裡

// 從城鎮的「同伴」、背包與任務板的「去獸欄」、勳章所的「去派遣」
export type CompanionsOrigin = "town" | "bag" | "missions" | "honour"

export type CompanionsPlace =
  // stable、hall 是米菈、巴頓打招呼；deployment 是選冒險地
  | {
      readonly kind:
        "entrance" | "stable" | "petList" | "hall" | "roster" | "contract" | "deployment"
    }
  | { readonly kind: "pet" | "fruits" | "feeding"; readonly petId: number }

// 三間各自一個管理人與背景
export type CompanionsRoom = "entrance" | "stable" | "hall"
export const companionsRoom = ({ kind }: CompanionsPlace): CompanionsRoom => {
  switch (kind) {
    case "entrance":
      return "entrance"
    case "hall":
    case "roster":
    case "contract":
    case "deployment":
      return "hall"
    default:
      return "stable"
  }
}

// leave 是離開同伴頁，回到來的地方
export type CompanionsDestination = CompanionsPlace | "leave"

export const firstCompanionsPlace = (origin: CompanionsOrigin): CompanionsPlace => {
  switch (origin) {
    case "town":
      return { kind: "entrance" }
    case "honour":
      return { kind: "contract" }
    default:
      return { kind: "petList" }
  }
}

const originLabels: Record<CompanionsOrigin, string> = {
  town: "同伴",
  bag: "背包",
  missions: "任務板",
  honour: "勳章所",
}

// petName 只有餵果實、餵寵物兩頁用到
export const companionsBackLabel = (
  { kind }: CompanionsPlace,
  origin: CompanionsOrigin,
  petName = "寵物",
): string => {
  switch (kind) {
    case "entrance":
      return "城門"
    case "stable":
    case "petList":
      return originLabels[origin]
    case "pet":
      return "寵物"
    case "fruits":
    case "feeding":
      return petName
    case "hall":
      return "同伴"
    case "roster":
      return "傭兵所"
    case "contract":
      return origin === "honour" ? originLabels.honour : "傭兵所"
    case "deployment":
      return "契約"
  }
}

export const companionsPlaceBehind = (
  place: CompanionsPlace,
  origin: CompanionsOrigin,
): CompanionsDestination => {
  switch (place.kind) {
    case "entrance":
      return "leave"
    case "stable":
    case "petList":
      return origin === "town" ? { kind: "entrance" } : "leave"
    case "pet":
      return { kind: "petList" }
    case "fruits":
    case "feeding":
      return { kind: "pet", petId: place.petId }
    case "hall":
      return { kind: "entrance" }
    case "roster":
      return { kind: "hall" }
    case "contract":
      return afterContractEnds(origin)
    case "deployment":
      return { kind: "contract" }
  }
}

// 解約之後：巴頓的招呼，從勳章所來的回勳章所
export const afterContractEnds = (origin: CompanionsOrigin): CompanionsDestination =>
  origin === "honour" ? "leave" : { kind: "hall" }

// 讀不到時離開的選項，去處同返回鈕
export const loadFailureLeaveLabel = (place: CompanionsPlace, origin: CompanionsOrigin) =>
  `回${companionsBackLabel(place, origin)}`
