import { describe, expect, it } from 'vitest'
import type { PopulationComposition } from '../types/api'
import { buildChartData, seriesKey } from './buildChartData'

const composition = (
  values: Record<string, [number, number][]>,
): PopulationComposition => ({
  boundaryYear: 2020,
  data: Object.entries(values).map(([label, points]) => ({
    label,
    data: points.map(([year, value]) => ({ year, value })),
  })),
})

describe('buildChartData', () => {
  it('複数の都道府県のデータを年ごとの行にまとめる', () => {
    const result = buildChartData(
      [
        {
          prefCode: 1,
          composition: composition({
            総人口: [
              [1980, 100],
              [1985, 110],
            ],
          }),
        },
        {
          prefCode: 13,
          composition: composition({
            総人口: [
              [1980, 200],
              [1985, 220],
            ],
          }),
        },
      ],
      '総人口',
    )

    expect(result).toEqual([
      { year: 1980, pref1: 100, pref13: 200 },
      { year: 1985, pref1: 110, pref13: 220 },
    ])
  })

  it('選択した人口の種類のデータだけを使う', () => {
    const result = buildChartData(
      [
        {
          prefCode: 1,
          composition: composition({
            総人口: [[1980, 100]],
            年少人口: [[1980, 30]],
          }),
        },
      ],
      '年少人口',
    )

    expect(result).toEqual([{ year: 1980, pref1: 30 }])
  })

  it('年の昇順に並べる', () => {
    const result = buildChartData(
      [
        {
          prefCode: 1,
          composition: composition({
            総人口: [
              [1990, 3],
              [1980, 1],
              [1985, 2],
            ],
          }),
        },
      ],
      '総人口',
    )

    expect(result.map((row) => row.year)).toEqual([1980, 1985, 1990])
  })

  it('データがなければ空配列を返す', () => {
    expect(buildChartData([], '総人口')).toEqual([])
  })
})

describe('seriesKey', () => {
  it('都道府県コードから系列のキーを作る', () => {
    expect(seriesKey(13)).toBe('pref13')
  })
})
