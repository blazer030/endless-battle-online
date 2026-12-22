import { DeleteOutlined } from "@ant-design/icons"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { App, Button, Col, Form, Popconfirm, Row, Select, Space, Table } from "antd"
import { useState } from "react"
import { filterChoice, namedChoices } from "../shared/choices"
import { ContentFormModal, type ContentEditorState } from "../shared/ContentFormModal"
import { ContentListLayout, contentPageSize } from "../shared/ContentListLayout"
import { NumberField, RowEditButton } from "../shared/fields"
import {
  globalPlaceId,
  globalPlaceName,
  placeNameOf,
  usePlaceOptions,
} from "../shared/placeOptions"
import { useContentList } from "../shared/repository"
import { saveErrorMessage } from "../shared/saveError"
import { matchesSearch } from "../shared/search"
import { monsterRepository } from "../monsters/monsterRepository"
import type { PlaceVo } from "../world/WorldVo"
import { encounterRepository } from "./encounterRepository"
import { EncounterVo } from "./EncounterVo"

type EncounterFormValues = {
  placeId: number | null
  subPlace: number | null
  monsterId: string | null
  minimumLevel: number
  maximumLevel: number
  minimumStars: number
}

const blankEncounterValues: EncounterFormValues = {
  placeId: null,
  subPlace: null,
  monsterId: null,
  minimumLevel: 1,
  maximumLevel: 1,
  minimumStars: 1,
}

const encounterToValues = (encounter: EncounterVo): EncounterFormValues => ({
  placeId: encounter.placeId,
  subPlace: encounter.subPlace,
  monsterId: encounter.monsterId,
  minimumLevel: encounter.minimumLevel,
  maximumLevel: encounter.maximumLevel,
  minimumStars: encounter.minimumStars,
})

// 必填欄位由表單規則擋下，送出時都有值
const encounterFromValues = (values: EncounterFormValues): EncounterVo =>
  EncounterVo.create({
    placeId: values.placeId ?? globalPlaceId,
    subPlace: values.subPlace ?? null,
    monsterId: values.monsterId ?? "",
    minimumLevel: values.minimumLevel,
    maximumLevel: values.maximumLevel,
    minimumStars: values.minimumStars,
  })

// 分區編號從 1 開始，對應地點的分區名稱順序
const subPlaceNameOf = (places: readonly PlaceVo[], placeId: number, subPlace: number | null) =>
  subPlace === null
    ? ""
    : (places.find((place) => place.id === placeId)?.subPlaceNames[subPlace - 1] ??
      String(subPlace))

const placeChoices = (places: readonly PlaceVo[]) => [
  {
    value: globalPlaceId,
    label: globalPlaceName,
    searchText: `${globalPlaceId} ${globalPlaceName}`,
  },
  ...namedChoices(places),
]

function EncounterFields({ mode }: { mode: "edit" | "create" }) {
  const places = usePlaceOptions()
  const monsters = useContentList(monsterRepository)
  const form = Form.useFormInstance<EncounterFormValues>()
  const placeId = Form.useWatch("placeId", form)
  const subPlaceNames = places.data?.find((place) => place.id === placeId)?.subPlaceNames ?? []
  const locked = mode === "edit"
  return (
    <>
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            name="placeId"
            label="地點"
            rules={[{ required: true, message: "請選擇地點" }]}
          >
            <Select
              showSearch
              disabled={locked}
              filterOption={filterChoice}
              options={placeChoices(places.data ?? [])}
              onChange={() => form.setFieldValue("subPlace", null)}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name="subPlace"
            label="分區"
            rules={[{ required: subPlaceNames.length > 0, message: "請選擇分區" }]}
          >
            <Select
              disabled={locked || subPlaceNames.length === 0}
              options={subPlaceNames.map((name, index) => ({ value: index + 1, label: name }))}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name="monsterId"
            label="怪物"
            rules={[{ required: true, message: "請選擇怪物" }]}
          >
            <Select
              showSearch
              disabled={locked}
              filterOption={filterChoice}
              options={namedChoices(monsters.data ?? [])}
            />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={8}>
          <NumberField name="minimumLevel" label="最低等級" min={1} />
        </Col>
        <Col span={8}>
          <NumberField name="maximumLevel" label="最高等級" min={1} />
        </Col>
        <Col span={8}>
          <NumberField name="minimumStars" label="幾星以上" min={1} />
        </Col>
      </Row>
    </>
  )
}

export function EncounterListPage() {
  const encounters = useContentList(encounterRepository)
  const places = usePlaceOptions()
  const monsters = useContentList(monsterRepository)
  const queryClient = useQueryClient()
  const { notification } = App.useApp()
  const [search, setSearch] = useState("")
  const [placeFilter, setPlaceFilter] = useState<number>()
  const [editor, setEditor] = useState<ContentEditorState<EncounterVo>>(null)
  const remove = useMutation({
    mutationFn: encounterRepository.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
    onError: (error) => notification.error({ message: saveErrorMessage(error) }),
  })

  const placeList = places.data ?? []
  const monsterList = monsters.data ?? []
  const monsterNameOf = (monsterId: string) =>
    monsterList.find((monster) => monster.id === monsterId)?.name ?? monsterId
  const rows = (encounters.data ?? []).filter(
    (encounter) =>
      matchesSearch(
        { id: encounter.monsterId, name: monsterNameOf(encounter.monsterId) },
        search,
      ) &&
      (placeFilter === undefined || encounter.placeId === placeFilter),
  )

  return (
    <ContentListLayout
      title="遭遇"
      search={search}
      onSearch={setSearch}
      error={encounters.error ?? places.error ?? monsters.error}
      headerButtons={
        <Button type="primary" onClick={() => setEditor({ mode: "create" })}>
          新增
        </Button>
      }
      filters={
        <Select
          allowClear
          showSearch
          aria-label="地點"
          placeholder="地點"
          style={{ width: 160 }}
          value={placeFilter}
          onChange={setPlaceFilter}
          filterOption={filterChoice}
          options={placeChoices(placeList)}
        />
      }
    >
      <Table<EncounterVo>
        rowKey="id"
        size="small"
        loading={encounters.isLoading}
        dataSource={rows}
        pagination={{ pageSize: contentPageSize, showSizeChanger: false }}
        columns={[
          { key: "place", title: "地點", render: (_, row) => placeNameOf(placeList, row.placeId) },
          {
            key: "subPlace",
            title: "分區",
            render: (_, row) => subPlaceNameOf(placeList, row.placeId, row.subPlace),
          },
          { key: "monster", title: "怪物", render: (_, row) => monsterNameOf(row.monsterId) },
          {
            key: "levels",
            title: "等級",
            render: (_, row) => `${row.minimumLevel}～${row.maximumLevel}`,
          },
          { key: "minimumStars", title: "幾星以上", dataIndex: "minimumStars" },
          {
            key: "actions",
            title: "",
            width: 96,
            render: (_, row) => (
              <Space>
                <RowEditButton onClick={() => setEditor({ mode: "edit", record: row })} />
                <Popconfirm
                  title="刪除這一列？"
                  okText="確定刪除"
                  cancelText="取消"
                  onConfirm={() => remove.mutateAsync(row.id)}
                >
                  <Button size="small" danger aria-label="刪除" icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
      <ContentFormModal
        label="遭遇"
        state={editor}
        onClose={() => setEditor(null)}
        repository={encounterRepository}
        records={encounters.data ?? []}
        blankValues={blankEncounterValues}
        toValues={encounterToValues}
        toVo={encounterFromValues}
      >
        {(_, mode) => <EncounterFields mode={mode} />}
      </ContentFormModal>
    </ContentListLayout>
  )
}
