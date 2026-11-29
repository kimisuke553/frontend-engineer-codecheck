import { useState } from 'react'
import styles from './App.module.css'
import { Header } from './components/Header/Header'
import { PrefectureCheckboxList } from './components/PrefectureCheckboxList/PrefectureCheckboxList'
import { usePrefectures } from './hooks/usePrefectures'
import type { PrefectureSelection } from './types/selection'
import { pickColor } from './utils/pickColor'

function App() {
  const prefecturesState = usePrefectures()
  // 選択中の都道府県と、その色。選んだときに色を決めて、外すまで同じ色を使い続ける
  const [selections, setSelections] = useState<PrefectureSelection[]>([])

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
    } else {
      setSelections((prev) =>
        prev.filter((selection) => selection.prefCode !== prefCode),
      )
    }
  }

  return (
    <div className={styles.layout}>
      <Header />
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
      </main>
    </div>
  )
}

export default App
