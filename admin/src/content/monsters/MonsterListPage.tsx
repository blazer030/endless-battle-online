import { useQuery } from "@tanstack/react-query"
import { Button, Table, Tag } from "antd"
import { useState } from "react"
import type { ContentEditorState } from "../shared/ContentFormModal"
import { ContentListLayout, contentPageSize } from "../shared/ContentListLayout"
import { RowEditButton } from "../shared/fields"
import { matchesSearch } from "../shared/search"
import { MonsterFormModal } from "./MonsterFormModal"
import { monsterRepository } from "./monsterRepository"
import type { MonsterVo } from "./MonsterVo"
import { hatchableLabel, rarityLabels } from "./rarity"

export function MonsterListPage() {
  const monsters = useQuery({
    queryKey: monsterRepository.queryKey,
    queryFn: monsterRepository.list,
    retry: false,
  })
  const [search, setSearch] = useState("")
  const [editor, setEditor] = useState<ContentEditorState<MonsterVo>>(null)

  const rows = (monsters.data ?? []).filter((monster) => matchesSearch(monster, search))

  return (
    <ContentListLayout
      title="怪物"
      search={search}
      onSearch={setSearch}
      error={monsters.error}
      headerButtons={
        <Button type="primary" onClick={() => setEditor({ mode: "create" })}>
          新增
        </Button>
      }
    >
      <Table<MonsterVo>
        rowKey="id"
        size="small"
        loading={monsters.isLoading}
        dataSource={rows}
        pagination={{ pageSize: contentPageSize, showSizeChanger: false }}
        columns={[
          { key: "id", title: "id", dataIndex: "id" },
          {
            key: "name",
            title: "名稱",
            render: (_, monster) => (
              <>
                {monster.name}
                {monster.isNpc && <Tag style={{ marginLeft: 8 }}>NPC</Tag>}
              </>
            ),
          },
          { key: "hitPoints", title: "HP", dataIndex: "hitPoints" },
          { key: "money", title: "金錢", dataIndex: "money" },
          {
            key: "rarity",
            title: "稀有度",
            render: (_, monster) => rarityLabels[monster.effectiveRarity],
          },
          {
            key: "hatchable",
            title: "可孵化",
            render: (_, monster) => hatchableLabel(monster.effectiveHatchable),
          },
          {
            key: "actions",
            title: "",
            width: 56,
            render: (_, monster) => (
              <RowEditButton onClick={() => setEditor({ mode: "edit", record: monster })} />
            ),
          },
        ]}
      />
      <MonsterFormModal
        state={editor}
        monsters={monsters.data ?? []}
        onClose={() => setEditor(null)}
      />
    </ContentListLayout>
  )
}
