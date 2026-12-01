import styles from './Header.module.css'

type Props = {
  selectedCount: number
  onClearAll: () => void
}

export function Header({ selectedCount, onClearAll }: Props) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>都道府県別 人口推移グラフ</h1>
      <div className={styles.actions}>
        <span className={styles.badge}>{selectedCount}件選択中</span>
        <button
          type="button"
          className={styles.clearButton}
          onClick={onClearAll}
          disabled={selectedCount === 0}
        >
          すべて解除
        </button>
      </div>
    </header>
  )
}
