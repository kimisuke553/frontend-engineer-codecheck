import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { POPULATION_TYPES } from './constants/populationTypes'

const prefectures = [
  { prefCode: 1, prefName: '北海道' },
  { prefCode: 13, prefName: '東京都' },
]

const composition = {
  boundaryYear: 2020,
  data: POPULATION_TYPES.map((label) => ({
    label,
    data: [{ year: 2020, value: 1000 }],
  })),
}

const jsonResponse = (result: unknown, status = 200) =>
  new Response(JSON.stringify({ message: null, result }), { status })

/** URL に応じて偽のレスポンスを返す fetch を用意する */
function mockFetch({ populationStatus = 200, prefecturesStatus = 200 } = {}) {
  const fetchMock = vi.fn(async (input: string) => {
    if (input === '/api/prefectures') {
      return jsonResponse(prefectures, prefecturesStatus)
    }
    if (input.startsWith('/api/population')) {
      return jsonResponse(composition, populationStatus)
    }
    return new Response(null, { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('App', () => {
  beforeEach(() => {
    // Recharts がサイズ 0 の描画領域に出す警告を抑える
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it('取得した都道府県をチェックボックスで表示する', async () => {
    mockFetch()
    render(<App />)

    expect(
      await screen.findByRole('checkbox', { name: '北海道' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: '東京都' })).toBeInTheDocument()
  })

  it('チェックを入れると、その都道府県の人口データを取得してグラフに反映する', async () => {
    const user = userEvent.setup()
    const fetchMock = mockFetch()
    render(<App />)

    await user.click(await screen.findByRole('checkbox', { name: '東京都' }))

    expect(fetchMock).toHaveBeenCalledWith('/api/population?prefCode=13')
    await waitFor(() => {
      expect(
        screen.queryByText(
          '都道府県を選択すると、ここにグラフが表示されます。',
        ),
      ).not.toBeInTheDocument()
    })
  })

  it('一度取得した都道府県は、チェックを入れ直しても再取得しない', async () => {
    const user = userEvent.setup()
    const fetchMock = mockFetch()
    render(<App />)
    const checkbox = await screen.findByRole('checkbox', { name: '東京都' })

    await user.click(checkbox)
    await screen.findByText(/2020年より後/)
    await user.click(checkbox)
    await user.click(checkbox)

    const populationCalls = fetchMock.mock.calls.filter(([url]) =>
      url.startsWith('/api/population'),
    )
    expect(populationCalls).toHaveLength(1)
  })

  it('都道府県一覧の取得に失敗したらエラーを表示する', async () => {
    mockFetch({ prefecturesStatus: 500 })
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '都道府県の一覧を取得できませんでした',
    )
  })

  it('人口データの取得に失敗したら、どの都道府県かを表示する', async () => {
    const user = userEvent.setup()
    mockFetch({ populationStatus: 500 })
    render(<App />)

    await user.click(await screen.findByRole('checkbox', { name: '東京都' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '東京都の人口データを取得できませんでした',
    )
  })

  it('「すべて解除」を押すと、すべてのチェックが外れて選択数が 0 に戻る', async () => {
    const user = userEvent.setup()
    mockFetch()
    render(<App />)

    await user.click(await screen.findByRole('checkbox', { name: '北海道' }))
    await user.click(screen.getByRole('checkbox', { name: '東京都' }))
    expect(screen.getByText('2件選択中')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'すべて解除' }))

    expect(screen.getByRole('checkbox', { name: '北海道' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: '東京都' })).not.toBeChecked()
    expect(screen.getByText('0件選択中')).toBeInTheDocument()
  })
})
