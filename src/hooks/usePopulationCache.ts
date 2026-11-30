import { useCallback, useRef, useState } from 'react'
import { fetchPopulationComposition } from '../api/client'
import type { PopulationComposition } from '../types/api'

export type PopulationEntry =
  | { status: 'loading' }
  | { status: 'success'; composition: PopulationComposition }
  | { status: 'error' }

/**
 * 都道府県ごとの人口構成データを取得し、取得済みのものは使い回す。
 *
 * 取得は useEffect ではなく、チェックを入れたときのイベントから `load` を呼んで行う。
 * 「ユーザーの操作をきっかけにした処理はイベントハンドラーに書く」という React の推奨に沿っている。
 */
export function usePopulationCache() {
  const [entries, setEntries] = useState<Record<number, PopulationEntry>>({})
  // 取得中・取得済みのコード。描画には使わないので state ではなく ref で持つ
  const requestedRef = useRef(new Set<number>())

  const load = useCallback((prefCode: number) => {
    if (requestedRef.current.has(prefCode)) return
    requestedRef.current.add(prefCode)

    setEntries((prev) => ({ ...prev, [prefCode]: { status: 'loading' } }))

    fetchPopulationComposition(prefCode)
      .then((composition) => {
        setEntries((prev) => ({
          ...prev,
          [prefCode]: { status: 'success', composition },
        }))
      })
      .catch(() => {
        // 失敗したものは、もう一度チェックを入れたときに再取得できるようにする
        requestedRef.current.delete(prefCode)
        setEntries((prev) => ({ ...prev, [prefCode]: { status: 'error' } }))
      })
  }, [])

  return { entries, load }
}
