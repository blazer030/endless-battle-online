import { EditOutlined } from "@ant-design/icons"
import { Button, Form, InputNumber } from "antd"
import type { NamePath } from "antd/es/form/interface"
import { oneDecimalPlace, requiredNumber } from "./rules"

type NumberFieldProps = { name: NamePath; label: string; min?: number }

export function NumberField({ name, label, min }: NumberFieldProps) {
  return (
    <Form.Item name={name} label={label} rules={[requiredNumber(label)]}>
      <InputNumber precision={0} min={min} style={{ width: "100%" }} />
    </Form.Item>
  )
}

// 可以寫一位小數的數字；不設 precision，多寫的位數要擋下而不是默默四捨五入
export function DecimalField({ name, label, min }: NumberFieldProps) {
  return (
    <Form.Item name={name} label={label} rules={[requiredNumber(label), oneDecimalPlace(label)]}>
      <InputNumber min={min} style={{ width: "100%" }} />
    </Form.Item>
  )
}

export function RowEditButton({ onClick }: { onClick: () => void }) {
  return <Button size="small" aria-label="編輯" icon={<EditOutlined />} onClick={onClick} />
}
