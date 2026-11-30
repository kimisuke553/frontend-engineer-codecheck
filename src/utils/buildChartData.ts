import type { PopulationType } from '../constants/populationTypes'
import type { PopulationComposition } from '../types/api'

export type ChartSeriesSource = {
  prefCode: number
  composition: PopulationComposition
}

/** Recharts に渡す 1 行分（1 年分）のデータ。例: { year: 2020, pref13: 14047594 } */
export type ChartRow = {
  year: number
  [seriesKey: string]: number
}

/** グラフの系列を区別するキー。都道府県名ではなくコードを使い、重複や記号の心配をなくす */
export const seriesKey = (prefCode: number) => `pref${prefCode}`

/**
 * API の「都道府県ごと」のデータを、Recharts が扱う「年ごと」の行データに変換する。
 */
export function buildChartData(
  sources: readonly ChartSeriesSource[],
  populationType: PopulationType,
): ChartRow[] {
  const rowsByYear = new Map<number, ChartRow>()

  for (const { prefCode, composition } of sources) {
    const series = composition.data.find(
      (item) => item.label === populationType,
    )
    if (!series) continue

    for (const { year, value } of series.data) {
      const row = rowsByYear.get(year) ?? { year }
      row[seriesKey(prefCode)] = value
      rowsByYear.set(year, row)
    }
  }

  return [...rowsByYear.values()].sort((a, b) => a.year - b.year)
}
