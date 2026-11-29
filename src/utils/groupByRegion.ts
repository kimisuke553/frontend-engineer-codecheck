import { REGIONS, type RegionName } from '../constants/regions'
import type { Prefecture } from '../types/api'

export type RegionGroup = {
  region: RegionName
  prefectures: Prefecture[]
}

/** 都道府県の一覧を、地方ごとのまとまりに分ける（都道府県がない地方は含めない） */
export function groupByRegion(
  prefectures: readonly Prefecture[],
): RegionGroup[] {
  return REGIONS.map(({ name, from, to }) => ({
    region: name,
    prefectures: prefectures.filter(
      ({ prefCode }) => prefCode >= from && prefCode <= to,
    ),
  })).filter((group) => group.prefectures.length > 0)
}
