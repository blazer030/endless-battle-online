import { DeleteOutlined } from "@ant-design/icons"
import { Button, Form, InputNumber, Select, Space } from "antd"
import { itemRepository } from "../items/itemRepository"
import { filterChoice, namedChoices } from "./choices"
import { useContentList } from "./repository"

// 掉落清單：一列選一個道具、填掉落難度與會掉的怪物等級；放在另一個 Form.List 裡時 name 是那一列底下的路徑
export function DropList({ name = "drops" }: { name?: string | (string | number)[] }) {
  const items = useContentList(itemRepository)
  const choices = namedChoices(items.data ?? [])
  return (
    <Form.List name={name}>
      {(rows, { add, remove }) => (
        <Form.Item label="掉落（道具、掉落難度、怪物等級下限與上限）">
          {rows.map((row, index) => (
            <Space key={row.key} align="start" style={{ display: "flex", marginBottom: 8 }}>
              <Form.Item
                name={[row.name, "itemId"]}
                noStyle
                rules={[{ required: true, message: "請選擇道具" }]}
              >
                <Select
                  aria-label={`掉落道具 ${index + 1}`}
                  showSearch
                  filterOption={filterChoice}
                  options={choices}
                  style={{ width: 240 }}
                />
              </Form.Item>
              <Form.Item
                name={[row.name, "dropRarity"]}
                noStyle
                rules={[{ required: true, message: "請填寫掉落難度" }]}
              >
                <InputNumber
                  aria-label={`掉落難度 ${index + 1}`}
                  precision={0}
                  min={1}
                  placeholder="掉落難度"
                />
              </Form.Item>
              <Form.Item name={[row.name, "minimumMonsterLevel"]} noStyle>
                <InputNumber
                  aria-label={`掉落等級下限 ${index + 1}`}
                  precision={0}
                  min={1}
                  placeholder="等級下限"
                />
              </Form.Item>
              <Form.Item name={[row.name, "maximumMonsterLevel"]} noStyle>
                <InputNumber
                  aria-label={`掉落等級上限 ${index + 1}`}
                  precision={0}
                  min={1}
                  placeholder="等級上限"
                />
              </Form.Item>
              <Button
                aria-label={`刪除掉落 ${index + 1}`}
                icon={<DeleteOutlined />}
                onClick={() => remove(row.name)}
              />
            </Space>
          ))}
          <Button
            onClick={() =>
              add({ dropRarity: 100, minimumMonsterLevel: null, maximumMonsterLevel: null })
            }
          >
            新增掉落
          </Button>
        </Form.Item>
      )}
    </Form.List>
  )
}
