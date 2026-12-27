import { useMemo } from "react"
import type { InfoItemsVo } from "../../game/infoItems"
import type { InfoMonstersVo } from "../../game/infoMonsters"
import type { ItemRoute, MonsterRoute } from "../../game/infoPath"
import { InfoWindow } from "./InfoWindow"
import { ItemDetail, type DetailLinks } from "./ItemDetail"
import { MonsterDetail } from "./MonsterDetail"

type Props = {
  route: MonsterRoute | ItemRoute
  // 還沒讀到或讀取失敗時 null；路線那一種的已經讀到了
  monsters: InfoMonstersVo | null
  items: InfoItemsVo | null
  onStarsChange: (stars: number) => void
  onOpenItem: (itemId: string) => void
  onOpenMonster: (monsterId: string) => void
  onOpenArea: (areaId: string) => void
  onClose: () => void
  onBack?: () => void
}

// 怪物與道具共用一個視窗，互相連過去時只換內容
export const DetailWindow = ({
  route,
  monsters,
  items,
  onStarsChange,
  onOpenItem,
  onOpenMonster,
  onOpenArea,
  onClose,
  onBack,
}: Props) => {
  const itemsById = useMemo(() => new Map((items ?? []).map((item) => [item.id, item])), [items])
  const links: DetailLinks = {
    itemLink: (id) => (itemsById.has(id) ? () => onOpenItem(id) : undefined),
    monsterLink: (id) =>
      monsters?.monsters.some((monster) => monster.id === id) ? () => onOpenMonster(id) : undefined,
    openArea: onOpenArea,
  }

  if (route.section === "items") {
    const item = itemsById.get(route.itemId ?? "")
    return (
      item !== undefined && (
        <InfoWindow
          title="道具"
          label={item.name}
          maximumWidth={820}
          onClose={onClose}
          onBack={onBack}
        >
          <ItemDetail key={item.id} item={item} items={itemsById} links={links} />
        </InfoWindow>
      )
    )
  }

  const monster = monsters?.monsters.find(({ id }) => id === route.monsterId)
  const place = monsters?.places.find(({ id }) => id === monster?.placeId)
  return (
    monster !== undefined &&
    place !== undefined && (
      <InfoWindow
        title="怪物"
        label={monster.name}
        maximumWidth={960}
        onClose={onClose}
        onBack={onBack}
      >
        <MonsterDetail
          key={monster.id}
          monster={monster}
          place={place}
          stars={route.stars}
          itemLink={links.itemLink}
          onStarsChange={onStarsChange}
        />
      </InfoWindow>
    )
  )
}
