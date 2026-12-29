import { activationText } from "../../game/companions"
import { arrangedPets, type PetView } from "../../game/petList"
import { personalityLabel, type Pet, type PetsVo } from "../../game/pets"
import { ItemTags } from "../items/ItemTags"
import { EmptyList, PlaceholderRows, RowList } from "../kit/ListRow"
import { Panel } from "../kit/Panel"
import { PetFilterBar } from "./PetFilterBar"
import { PetSummaryRow } from "./PetSummaryRow"

type Props = {
  open: boolean
  // 還沒讀到是 null
  stable: PetsVo | null
  failed: boolean
  view: PetView
  onViewChange: (view: PetView) => void
  onSelect: (pet: Pet) => void
}

const listTags = (pet: Pet) => (
  <ItemTags
    tags={[
      { kind: "text", text: personalityLabel(pet.personality) },
      {
        kind: "stat",
        name: "登場率",
        value: activationText(pet.activationPercent),
        negative: false,
      },
    ]}
  />
)

// 寵物清單：攜帶中的固定在最上面，下面是篩選、排序與其他寵物
export const PetListPanel = ({ open, stable, failed, view, onViewChange, onSelect }: Props) => {
  const pets = stable?.pets ?? []
  const { carried, others } = arrangedPets(pets, view)
  const row = (pet: Pet) => (
    <PetSummaryRow pet={pet} tags={listTags(pet)} onPress={() => onSelect(pet)} />
  )
  return (
    <Panel
      title="寵物"
      aside={stable === null ? undefined : `${pets.length} / ${stable.maxPets}`}
      tall
      open={open}
      // 換篩選或排序就從頭看
      scrollKey={`${view.filter}-${view.sort.key}-${view.sort.descending}`}
      header={
        pets.length > 0 && (
          <>
            {carried !== null && (
              <div className="mx-[8px] mt-[8px] mb-[4px] flex-none rounded-[5px] bg-secondary-50/12 shadow-[0_1px_0_var(--color-tertiary-300)]">
                {row(carried)}
              </div>
            )}
            <PetFilterBar pets={pets} view={view} onViewChange={onViewChange} />
          </>
        )
      }
    >
      {stable === null && !failed && <PlaceholderRows />}
      {stable !== null &&
        (others.length > 0 ? (
          <RowList>
            {others.map((pet) => (
              <li key={pet.id}>{row(pet)}</li>
            ))}
          </RowList>
        ) : (
          <EmptyList>{pets.length === 0 ? "獸欄是空的" : "沒有符合的寵物"}</EmptyList>
        ))}
    </Panel>
  )
}
