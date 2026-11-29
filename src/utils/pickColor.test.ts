import { describe, expect, it } from 'vitest'
import { CHART_COLORS } from '../constants/chartColors'
import { pickColor } from './pickColor'

describe('pickColor', () => {
  it('何も使われていなければ、最初の色を返す', () => {
    expect(pickColor([])).toBe(CHART_COLORS[0])
  })

  it('使われている色を飛ばして、次の色を返す', () => {
    expect(pickColor([CHART_COLORS[0], CHART_COLORS[1]])).toBe(CHART_COLORS[2])
  })

  it('外されて空いた色があれば、その色を使い直す', () => {
    expect(pickColor([CHART_COLORS[0], CHART_COLORS[2]])).toBe(CHART_COLORS[1])
  })

  it('全色を使い切ったら、選択数に応じて順に使い回す', () => {
    expect(pickColor([...CHART_COLORS])).toBe(CHART_COLORS[0])
    expect(pickColor([...CHART_COLORS, CHART_COLORS[0]])).toBe(CHART_COLORS[1])
  })
})
