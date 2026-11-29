/**
 * 地方の区分。都道府県コード（JIS X 0401）は北から順に並んでいるため、
 * 「何番から何番まで」で地方を決められる。
 */
export const REGIONS = [
  { name: '北海道・東北', from: 1, to: 7 },
  { name: '関東', from: 8, to: 14 },
  { name: '中部', from: 15, to: 23 },
  { name: '近畿', from: 24, to: 30 },
  { name: '中国・四国', from: 31, to: 39 },
  { name: '九州・沖縄', from: 40, to: 47 },
] as const

export type RegionName = (typeof REGIONS)[number]['name']
