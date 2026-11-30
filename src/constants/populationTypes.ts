/** グラフで切り替えられる人口の種類（API の label と同じ文字列） */
export const POPULATION_TYPES = [
  '総人口',
  '年少人口',
  '生産年齢人口',
  '老年人口',
] as const

export type PopulationType = (typeof POPULATION_TYPES)[number]

export const DEFAULT_POPULATION_TYPE: PopulationType = '総人口'
