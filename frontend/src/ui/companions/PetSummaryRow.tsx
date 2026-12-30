import type { ReactNode } from "react"
import type { Pet } from "../../game/pets"
import { ContentImage } from "../ContentImage"
import { CardHeading } from "../kit/CardHeading"
import { LockMark } from "../kit/InstanceLock"
import { PetRow } from "../kit/PetRow"
import { PictureFrame } from "../kit/PictureFrame"
import { RarityTag } from "../kit/RarityTag"
import { StatusTag } from "../kit/StatusTag"

type Props = {
  pet: Pet
  // 稀有度後面的標籤
  tags?: ReactNode
  selected?: boolean
  disabled?: boolean
  onPress: () => void
}

export const PetPicture = ({ monsterId }: Pick<Pet, "monsterId">) => (
  <ContentImage category="monsters" assetKey={monsterId} alt="" />
)

// 清單裡的一隻；名字就是物種時不重複寫
export const PetSummaryRow = ({ pet, tags, ...row }: Props) => (
  <PetRow
    picture={<PetPicture {...pet} />}
    name={pet.name}
    level={pet.level}
    status={
      <>
        {pet.locked && <LockMark className="mr-[4px]" />}
        {pet.carried && <StatusTag>攜帶中</StatusTag>}
      </>
    }
    tags={
      <>
        <RarityTag rarity={pet.rarity} />
        {tags}
      </>
    }
    species={pet.name === pet.species ? undefined : pet.species}
    {...row}
  />
)

// 資料卡最上面：是哪一隻
export const PetHeading = ({ pet, showRarity = false }: { pet: Pet; showRarity?: boolean }) => (
  <CardHeading
    picture={
      <PictureFrame>
        <PetPicture {...pet} />
      </PictureFrame>
    }
    title={pet.name}
    subtitle={
      <>
        {`Lv ${pet.level}・${pet.species}`}
        {showRarity && (
          <span className="ml-[6px]">
            {pet.rarity === "Common" ? "普通" : <RarityTag rarity={pet.rarity} />}
          </span>
        )}
      </>
    }
  />
)
