import { useId, type ReactNode } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PopulationType } from '../../constants/populationTypes'
import type { ChartRow } from '../../utils/buildChartData'
import styles from './PopulationChart.module.css'

export type ChartLine = {
  /** ChartRow 内のキー（例: pref13） */
  dataKey: string
  /** 凡例とツールチップに表示する名前 */
  name: string
  color: string
}

type Props = {
  populationType: PopulationType
  data: readonly ChartRow[]
  lines: readonly ChartLine[]
  /** 実績値と推計値の区切りの年。指定すると縦線を引く */
  boundaryYear?: number
  /** カードの右上に置く操作（人口の種類の切り替えなど） */
  toolbar?: ReactNode
  /** 見出しとグラフの間に出すお知らせ（読み込み中・エラーなど） */
  children?: ReactNode
}

/** グラフの線以外（軸・目盛り・補助線）は控えめな色にして、線を目立たせる */
const AXIS_COLOR = '#64748b'
const GRID_COLOR = '#f1f5f9'
const REFERENCE_LINE_COLOR = '#94a3b8'

const formatAxisTick = (value: number) =>
  value >= 10_000 ? `${(value / 10_000).toLocaleString()}万人` : String(value)

export function PopulationChart({
  populationType,
  data,
  lines,
  boundaryYear,
  toolbar,
  children,
}: Props) {
  const titleId = useId()
  const firstYear = data[0]?.year
  const lastYear = data.at(-1)?.year

  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <div className={styles.header}>
        <div>
          <h2 id={titleId} className={styles.title}>
            {populationType}の推移
          </h2>
          {lines.length > 0 && firstYear !== undefined && (
            <p className={styles.subtitle}>
              {firstYear}年〜{lastYear}年（一部推計）
            </p>
          )}
        </div>
        {toolbar}
      </div>

      {children}

      {lines.length === 0 ? (
        <p className={styles.empty}>
          都道府県を選択すると、ここにグラフが表示されます。
        </p>
      ) : (
        <>
          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={[...data]}
                margin={{ top: 24, right: 16, bottom: 0, left: 0 }}
              >
                {/* 横線だけを薄く引き、縦線と外枠は描かない */}
                <CartesianGrid vertical={false} stroke={GRID_COLOR} />
                <XAxis
                  dataKey="year"
                  tickFormatter={(year) => `${year}年`}
                  tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: GRID_COLOR }}
                  tickMargin={8}
                  // 5 年ごとのデータだが、目盛りは 10 年ごとにする。狭い画面では重ならないよう自動で間引く
                  ticks={data
                    .map(({ year }) => year)
                    .filter((year) => year % 10 === 0)}
                  interval="preserveStartEnd"
                  minTickGap={8}
                />
                <YAxis
                  tickFormatter={formatAxisTick}
                  tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  width={72}
                />
                <Tooltip
                  formatter={(value) =>
                    typeof value === 'number'
                      ? `${value.toLocaleString()}人`
                      : value
                  }
                  labelFormatter={(year) => `${year}年`}
                  // 人口の多い順に並べると、線の上下の並びと一致して読みやすい
                  itemSorter={(item) =>
                    typeof item.value === 'number' ? -item.value : 0
                  }
                  contentStyle={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    boxShadow: '0 4px 12px rgb(15 23 42 / 0.08)',
                    fontSize: 13,
                  }}
                />
                <Legend
                  verticalAlign="top"
                  align="left"
                  iconType="plainline"
                  // 名前順に並べ替えず、都道府県コード順（チップと同じ順）のままにする
                  itemSorter={null}
                  wrapperStyle={{ paddingBottom: 8, fontSize: 13 }}
                />
                {boundaryYear !== undefined && (
                  <ReferenceLine
                    x={boundaryYear}
                    stroke={REFERENCE_LINE_COLOR}
                    strokeDasharray="4 4"
                    label={{
                      value: '推計値 →',
                      position: 'insideTopRight',
                      fill: AXIS_COLOR,
                      fontSize: 12,
                    }}
                  />
                )}
                {lines.map(({ dataKey, name, color }) => (
                  <Line
                    key={dataKey}
                    type="monotone"
                    dataKey={dataKey}
                    name={name}
                    stroke={color}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, stroke: '#ffffff', strokeWidth: 2 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          {boundaryYear !== undefined && (
            <p className={styles.note}>
              ※ {boundaryYear}年より後（点線の右側）は推計値です。
            </p>
          )}
        </>
      )}
    </section>
  )
}
