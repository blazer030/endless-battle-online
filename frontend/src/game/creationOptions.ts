// 建角可選的性別、出生地（來自 /api/public/settings），id 就是送給建角 API 的值
export type CreationOption = { readonly id: number; readonly name: string }

type CreationOptionsVoParams = {
  sexes: CreationOption[]
  births: CreationOption[]
}

export class CreationOptionsVo {
  readonly sexes: readonly CreationOption[]
  readonly births: readonly CreationOption[]

  private constructor(params: CreationOptionsVoParams) {
    this.sexes = params.sexes
    this.births = params.births
  }

  static create(params: CreationOptionsVoParams): CreationOptionsVo {
    return new CreationOptionsVo(params)
  }
}
