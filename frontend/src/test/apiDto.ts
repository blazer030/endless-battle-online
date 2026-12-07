// 測試把 Vo 序列化成回應本體：Vo 沿用舊的顯示欄位，API 的道具加成、精鍊範圍與角色戰鬥數值用新名稱

const bonusNames: Record<string, string> = {
  attack: "physicalAttack",
  defense: "physicalArmor",
  magicDefense: "magicArmor",
}

const statsNames: Record<string, string> = {
  attack: "physicalDamage",
  magicAttack: "magicDamage",
  defense: "physicalArmor",
  magicDefense: "magicArmor",
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const rename = (value: Record<string, unknown>, names: Record<string, string>) =>
  Object.fromEntries(Object.entries(value).map(([key, field]) => [names[key] ?? key, field]))

const looksLikeBonus = (value: Record<string, unknown>) =>
  "magicAttack" in value && "maxHealthPoints" in value && !("maxManaPoints" in value)

const looksLikeStats = (value: Record<string, unknown>) =>
  "magicAttack" in value && "maxManaPoints" in value

const looksLikeRefineRange = (value: Record<string, unknown>) =>
  typeof value.stat === "string" && "minimum" in value && "maximum" in value

const toApiNames = (_key: string, value: unknown): unknown => {
  if (!isRecord(value)) return value
  if (looksLikeBonus(value)) return { ...rename(value, bonusNames), armorPenetration: 0 }
  if (looksLikeStats(value)) return { ...rename(value, statsNames), hit: 0, evasion: 0 }
  if (looksLikeRefineRange(value))
    return { ...value, stat: bonusNames[value.stat as string] ?? value.stat }
  return value
}

export const toApiJson = (value: unknown): string => JSON.stringify(value, toApiNames)

export const asApiDto = (value: unknown): Record<string, unknown> => JSON.parse(toApiJson(value))
