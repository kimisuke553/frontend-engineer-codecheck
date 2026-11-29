import { CHART_COLORS } from '../constants/chartColors'

/**
 * 新しく選んだ都道府県に割り当てる色を決める。
 *
 * まだ使われていない色を上から順に探すので、途中の都道府県を外しても、
 * ほかの都道府県の色は変わらない。全色を使い切ったら、選択数に応じて順に使い回す。
 */
export function pickColor(usedColors: readonly string[]): string {
  const unused = CHART_COLORS.find((color) => !usedColors.includes(color))
  return unused ?? CHART_COLORS[usedColors.length % CHART_COLORS.length]
}
