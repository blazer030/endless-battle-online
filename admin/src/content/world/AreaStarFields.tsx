import { DeleteOutlined } from "@ant-design/icons"
import { Button, Form, InputNumber, Space } from "antd"
import { requiredNumber } from "../shared/rules"
import type { AreaStarVo } from "./WorldVo"

const maximumStars = 5
const maximumLevelBonus = 200

// 新的星先帶最後一星的數值：加級不能比前一星低
const nextStar = (last: AreaStarVo | undefined): AreaStarVo => ({
  levelBonus: last?.levelBonus ?? 0,
  experienceMultiplier: last?.experienceMultiplier ?? 1,
  liberation: { title: "", kills: [], deliver: [] },
})

// 大區的星（表單欄位 stars）：第 1 星固定不能改，最多五星，只能從最後一星刪
export function AreaStarFields() {
  const form = Form.useFormInstance<{ stars: AreaStarVo[] }>()
  return (
    <Form.List name="stars">
      {(rows, { add, remove }) => (
        <Form.Item label="星（加級、經驗倍率）">
          {rows.map((row, index) => (
            <div key={row.key} style={{ marginBottom: 16 }}>
              <Space align="center">
                <span>第 {index + 1} 星</span>
                <Form.Item
                  name={[row.name, "levelBonus"]}
                  noStyle
                  rules={[requiredNumber(`第 ${index + 1} 星加級`)]}
                >
                  <InputNumber
                    aria-label={`第 ${index + 1} 星加級`}
                    precision={0}
                    min={0}
                    max={maximumLevelBonus}
                    disabled={index === 0}
                  />
                </Form.Item>
                <Form.Item
                  name={[row.name, "experienceMultiplier"]}
                  noStyle
                  rules={[requiredNumber(`第 ${index + 1} 星經驗倍率`)]}
                >
                  <InputNumber
                    aria-label={`第 ${index + 1} 星經驗倍率`}
                    min={0.01}
                    max={100}
                    step={0.1}
                    disabled={index === 0}
                  />
                </Form.Item>
                {index > 0 && index === rows.length - 1 && (
                  <Button
                    aria-label={`刪除第 ${index + 1} 星`}
                    icon={<DeleteOutlined />}
                    onClick={() => remove(row.name)}
                  />
                )}
              </Space>
            </div>
          ))}
          {rows.length < maximumStars && (
            <Button onClick={() => add(nextStar(form.getFieldValue("stars").at(-1)))}>
              新增一顆星
            </Button>
          )}
        </Form.Item>
      )}
    </Form.List>
  )
}
