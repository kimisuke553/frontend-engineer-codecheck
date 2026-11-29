import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

const prefectures = [
  { prefCode: 1, prefName: '北海道' },
  { prefCode: 13, prefName: '東京都' },
]

const jsonResponse = (result: unknown, status = 200) =>
  new Response(JSON.stringify({ message: null, result }), { status })

/** URL に応じて偽のレスポンスを返す fetch を用意する */
function mockFetch({ prefecturesStatus = 200 } = {}) {
  const fetchMock = vi.fn(async (input: string) => {
    if (input === '/api/prefectures') {
      return jsonResponse(prefectures, prefecturesStatus)
    }
    return new Response(null, { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('App', () => {
  it('取得した都道府県をチェックボックスで表示する', async () => {
    mockFetch()
    render(<App />)

    expect(
      await screen.findByRole('checkbox', { name: '北海道' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: '東京都' })).toBeInTheDocument()
  })

  it('チェックボックスをクリックすると選択状態が切り替わる', async () => {
    const user = userEvent.setup()
    mockFetch()
    render(<App />)
    const checkbox = await screen.findByRole('checkbox', { name: '東京都' })

    await user.click(checkbox)
    expect(checkbox).toBeChecked()

    await user.click(checkbox)
    expect(checkbox).not.toBeChecked()
  })

  it('都道府県一覧の取得に失敗したらエラーを表示する', async () => {
    mockFetch({ prefecturesStatus: 500 })
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '都道府県の一覧を取得できませんでした',
    )
  })
})
