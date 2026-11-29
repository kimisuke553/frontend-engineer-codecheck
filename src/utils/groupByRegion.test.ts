import { describe, expect, it } from 'vitest'
import { groupByRegion } from './groupByRegion'

describe('groupByRegion', () => {
  it('都道府県コードの範囲で地方ごとに分ける', () => {
    const groups = groupByRegion([
      { prefCode: 1, prefName: '北海道' },
      { prefCode: 7, prefName: '福島県' },
      { prefCode: 8, prefName: '茨城県' },
      { prefCode: 47, prefName: '沖縄県' },
    ])

    expect(groups).toEqual([
      {
        region: '北海道・東北',
        prefectures: [
          { prefCode: 1, prefName: '北海道' },
          { prefCode: 7, prefName: '福島県' },
        ],
      },
      { region: '関東', prefectures: [{ prefCode: 8, prefName: '茨城県' }] },
      {
        region: '九州・沖縄',
        prefectures: [{ prefCode: 47, prefName: '沖縄県' }],
      },
    ])
  })
})
