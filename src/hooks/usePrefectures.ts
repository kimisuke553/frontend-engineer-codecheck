import { useEffect, useState } from 'react'
import { fetchPrefectures } from '../api/client'
import type { Prefecture } from '../types/api'

export type PrefecturesState =
  | { status: 'loading' }
  | { status: 'success'; prefectures: Prefecture[] }
  | { status: 'error' }

/** 画面表示時に都道府県一覧を 1 回だけ取得する */
export function usePrefectures(): PrefecturesState {
  const [state, setState] = useState<PrefecturesState>({ status: 'loading' })

  useEffect(() => {
    // アンマウント後や StrictMode の再実行後に、古い結果で state を更新しないためのフラグ
    let ignore = false

    fetchPrefectures()
      .then((prefectures) => {
        if (!ignore) setState({ status: 'success', prefectures })
      })
      .catch(() => {
        if (!ignore) setState({ status: 'error' })
      })

    return () => {
      ignore = true
    }
  }, [])

  return state
}
