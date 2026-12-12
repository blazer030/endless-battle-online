import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Alert, Form, Modal, Select, type FormInstance } from "antd"
import type { NamePath } from "antd/es/form/interface"
import { useMemo, type ReactNode } from "react"
import { filterChoice } from "./choices"
import type { ContentRepository } from "./repository"
import { saveErrorField, saveErrorMessage } from "./saveError"

export type ContentEditorState<TVo> = { mode: "edit"; record: TVo } | { mode: "create" } | null

// 遭遇沒有名稱，複製來源只列 id
type ContentVo = { readonly id: string | number; readonly name?: string }

type Props<TVo extends ContentVo, TValues extends object> = {
  label: string
  state: ContentEditorState<TVo>
  onClose: () => void
  repository: ContentRepository<TVo>
  records: readonly TVo[]
  blankValues: TValues
  toValues: (vo: TVo) => TValues
  toVo: (values: TValues) => TVo
  children: (form: FormInstance<TValues>, mode: "edit" | "create") => ReactNode
  // 表單選單的讀取錯誤；選單有問題時不能存檔，例如等級上限檢查會少了依據
  useOptionError?: () => Error | null
  // 驗證沒過時收到有問題的欄位路徑，例如要切到那個欄位所在的分頁
  onValidationFailed?: (fieldNames: readonly (readonly (string | number)[])[]) => void
  // API 拒絕時指出的欄位路徑對到表單的哪個欄位；對得到的就把錯誤也顯示在那個欄位底下
  fieldNameOf?: (apiField: string) => NamePath | null
}

const noOptionError = () => null

// 編輯與新增共用的彈窗：成功才關閉並更新列表與草稿狀態，失敗時留著並顯示錯誤
export function ContentFormModal<TVo extends ContentVo, TValues extends object>(
  props: Props<TVo, TValues>,
) {
  return props.state ? <OpenFormModal {...props} state={props.state} /> : null
}

function OpenFormModal<TVo extends ContentVo, TValues extends object>({
  label,
  state,
  onClose,
  repository,
  records,
  blankValues,
  toValues,
  toVo,
  children,
  useOptionError = noOptionError,
  onValidationFailed,
  fieldNameOf,
}: Props<TVo, TValues> & { state: NonNullable<ContentEditorState<TVo>> }) {
  const [form] = Form.useForm<TValues>()
  const optionError = useOptionError()
  // 道具有三千多筆，不要每次重繪都重建
  const copyChoices = useMemo(
    () =>
      records.map((record) => {
        const label = record.name === undefined ? String(record.id) : `${record.id} ${record.name}`
        return { value: record.id, label, searchText: label }
      }),
    [records],
  )
  const queryClient = useQueryClient()
  const save = useMutation({
    mutationFn: (vo: TVo) =>
      state.mode === "edit"
        ? repository.update(String(state.record.id), vo)
        : repository.create(vo),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] })
      onClose()
    },
    onError: (error) => {
      const refusal = saveErrorField(error)
      const name = refusal === null ? null : (fieldNameOf?.(refusal.field) ?? null)
      if (refusal !== null && name !== null) {
        form.setFields([{ name: name as never, errors: [refusal.message] }])
      }
    },
  })

  // 先回到空白表單：能力值是巢狀物件，直接設值會和上一筆合併，留下新紀錄沒有的數值
  const copyFrom = (id: string | number | undefined) => {
    form.resetFields()
    const source = records.find((record) => record.id === id)
    if (source) {
      form.setFieldsValue({
        ...toValues(source),
        id: (blankValues as { id?: unknown }).id,
      } as never)
    }
  }

  return (
    <Modal
      open
      forceRender
      maskClosable={false}
      width={760}
      title={state.mode === "edit" ? `編輯${label}：${state.record.id}` : `新增${label}`}
      okText="儲存"
      cancelText="取消"
      confirmLoading={save.isPending}
      okButtonProps={{ disabled: optionError !== null }}
      onOk={() => form.submit()}
      onCancel={onClose}
    >
      {optionError && (
        <Alert type="error" showIcon style={{ marginBottom: 16 }} message={optionError.message} />
      )}
      {save.error && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          message={saveErrorMessage(save.error)}
        />
      )}
      {state.mode === "create" && (
        <Form.Item label="複製自" htmlFor="content-copy-from" layout="vertical">
          <Select
            id="content-copy-from"
            showSearch
            allowClear
            placeholder="從空白開始"
            filterOption={filterChoice}
            options={copyChoices}
            onChange={copyFrom}
          />
        </Form.Item>
      )}
      <Form
        form={form}
        layout="vertical"
        initialValues={state.mode === "edit" ? toValues(state.record) : blankValues}
        onFinish={() => save.mutate(toVo(form.getFieldsValue(true)))}
        onFinishFailed={({ errorFields }) =>
          onValidationFailed?.(errorFields.map((field) => field.name))
        }
      >
        {children(form, state.mode)}
      </Form>
    </Modal>
  )
}
