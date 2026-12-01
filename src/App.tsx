import { useState } from 'react'
import styles from './App.module.css'
import { Header } from './components/Header/Header'
import { PopulationChart } from './components/PopulationChart/PopulationChart'
import { PopulationTypeSelector } from './components/PopulationTypeSelector/PopulationTypeSelector'
import { PrefectureCheckboxList } from './components/PrefectureCheckboxList/PrefectureCheckboxList'
import {
  DEFAULT_POPULATION_TYPE,
  type PopulationType,
} from './constants/populationTypes'
import { usePopulationCache } from './hooks/usePopulationCache'
import { usePrefectures } from './hooks/usePrefectures'
import type { PrefectureSelection } from './types/selection'
import { buildChartData, seriesKey } from './utils/buildChartData'
import { pickColor } from './utils/pickColor'

function App() {
  const prefecturesState = usePrefectures()
  const { entries, load } = usePopulationCache()
  // 選択中の都道府県と、その色。選んだときに色を決めて、外すまで同じ色を使い続ける
  const [selections, setSelections] = useState<PrefectureSelection[]>([])
  const [populationType, setPopulationType] = useState<PopulationType>(
    DEFAULT_POPULATION_TYPE,
  )

  const handleToggle = (prefCode: number, checked: boolean) => {
    if (checked) {
      setSelections((prev) =>
        prev.some((selection) => selection.prefCode === prefCode)
          ? prev
          : [
              ...prev,
              { prefCode, color: pickColor(prev.map(({ color }) => color)) },
            ],
      )
      load(prefCode)
    } else {
      setSelections((prev) =>
        prev.filter((selection) => selection.prefCode !== prefCode),
      )
    }
  }

  const handleClearAll = () => {
    setSelections([])
  }

  // 一覧の並び順（都道府県コード順）でグラフの系列をそろえる
  const prefectures =
    prefecturesState.status === 'success' ? prefecturesState.prefectures : []
  const selectedPrefectures = prefectures.flatMap((prefecture) => {
    const selection = selections.find(
      ({ prefCode }) => prefCode === prefecture.prefCode,
    )
    return selection ? [{ ...prefecture, color: selection.color }] : []
  })

  const loaded = selectedPrefectures.flatMap((prefecture) => {
    const entry = entries[prefecture.prefCode]
    return entry?.status === 'success'
      ? [{ prefecture, composition: entry.composition }]
      : []
  })
  const isLoading = selectedPrefectures.some(
    ({ prefCode }) => entries[prefCode]?.status === 'loading',
  )
  const failedPrefectures = selectedPrefectures.filter(
    ({ prefCode }) => entries[prefCode]?.status === 'error',
  )

  const chartData = buildChartData(
    loaded.map(({ prefecture, composition }) => ({
      prefCode: prefecture.prefCode,
      composition,
    })),
    populationType,
  )
  const chartLines = loaded.map(({ prefecture }) => ({
    dataKey: seriesKey(prefecture.prefCode),
    name: prefecture.prefName,
    color: prefecture.color,
  }))

  return (
    <div className={styles.layout}>
      <Header selectedCount={selections.length} onClearAll={handleClearAll} />
      <main className={styles.main}>
        <section className={styles.sidebar} aria-label="都道府県の選択">
          {prefecturesState.status === 'loading' && (
            <p role="status">都道府県を読み込み中です…</p>
          )}
          {prefecturesState.status === 'error' && (
            <p role="alert" className={styles.error}>
              都道府県の一覧を取得できませんでした。時間をおいて再読み込みしてください。
            </p>
          )}
          {prefecturesState.status === 'success' && (
            <PrefectureCheckboxList
              prefectures={prefecturesState.prefectures}
              selections={selections}
              onToggle={handleToggle}
            />
          )}
        </section>

        <div className={styles.content}>
          <PopulationChart
            populationType={populationType}
            data={chartData}
            lines={chartLines}
            boundaryYear={loaded[0]?.composition.boundaryYear}
            toolbar={
              <PopulationTypeSelector
                value={populationType}
                onChange={setPopulationType}
              />
            }
          >
            {isLoading && (
              <p role="status" className={styles.message}>
                人口データを読み込み中です…
              </p>
            )}
            {failedPrefectures.length > 0 && (
              <p role="alert" className={`${styles.message} ${styles.error}`}>
                {failedPrefectures.map(({ prefName }) => prefName).join('、')}
                の人口データを取得できませんでした。チェックを入れ直すと再取得します。
              </p>
            )}
          </PopulationChart>
        </div>
      </main>
    </div>
  )
}

export default App
