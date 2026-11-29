import { useState, type CSSProperties } from 'react'
import { REGIONS, type RegionName } from '../../constants/regions'
import type { Prefecture } from '../../types/api'
import type { PrefectureSelection } from '../../types/selection'
import { groupByRegion } from '../../utils/groupByRegion'
import styles from './PrefectureCheckboxList.module.css'

type Props = {
  prefectures: readonly Prefecture[]
  selections: readonly PrefectureSelection[]
  onToggle: (prefCode: number, checked: boolean) => void
}

const ALL = 'すべて'
type RegionFilter = typeof ALL | RegionName
const FILTERS: readonly RegionFilter[] = [
  ALL,
  ...REGIONS.map(({ name }) => name),
]

/** 都道府県をピル型のチェックボックスで並べる。地方ごとにまとめ、タブで絞り込める */
export function PrefectureCheckboxList({
  prefectures,
  selections,
  onToggle,
}: Props) {
  const [filter, setFilter] = useState<RegionFilter>(ALL)

  const groups = groupByRegion(prefectures).filter(
    ({ region }) => filter === ALL || region === filter,
  )

  return (
    <fieldset className={styles.fieldset}>
      <legend className="visually-hidden">都道府県</legend>

      <div className={styles.tabs} role="group" aria-label="地方で絞り込む">
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            className={styles.tab}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {groups.map(({ region, prefectures: regionPrefectures }) => (
        <section key={region} className={styles.group}>
          <h2 className={styles.groupHeading}>{region}</h2>
          <ul className={styles.list}>
            {regionPrefectures.map(({ prefCode, prefName }) => {
              const color = selections.find(
                (selection) => selection.prefCode === prefCode,
              )?.color
              return (
                <li key={prefCode}>
                  <label
                    className={styles.chip}
                    // 選択中だけ、グラフの線と同じ色を CSS 変数で渡す
                    style={
                      color
                        ? ({ '--chip-color': color } as CSSProperties)
                        : undefined
                    }
                  >
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={color !== undefined}
                      onChange={(event) =>
                        onToggle(prefCode, event.target.checked)
                      }
                    />
                    <span className={styles.dot} aria-hidden="true" />
                    {prefName}
                  </label>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </fieldset>
  )
}
