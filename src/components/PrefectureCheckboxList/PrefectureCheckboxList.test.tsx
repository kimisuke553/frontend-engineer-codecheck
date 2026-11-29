import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PrefectureCheckboxList } from './PrefectureCheckboxList'

const prefectures = [
  { prefCode: 1, prefName: '北海道' },
  { prefCode: 2, prefName: '青森県' },
  { prefCode: 13, prefName: '東京都' },
]

const selections = [{ prefCode: 2, color: '#2563eb' }]

describe('PrefectureCheckboxList', () => {
  it('都道府県ごとにチェックボックスを表示し、選択中のものにチェックを付ける', () => {
    render(
      <PrefectureCheckboxList
        prefectures={prefectures}
        selections={selections}
        onToggle={() => {}}
      />,
    )

    expect(screen.getByRole('checkbox', { name: '北海道' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: '青森県' })).toBeChecked()
  })

  it('地方ごとの見出しの下に並べる', () => {
    render(
      <PrefectureCheckboxList
        prefectures={prefectures}
        selections={selections}
        onToggle={() => {}}
      />,
    )

    expect(
      screen.getByRole('heading', { name: '北海道・東北' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '関東' })).toBeInTheDocument()
  })

  it('チェックを切り替えると、コードと新しい状態を通知する', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(
      <PrefectureCheckboxList
        prefectures={prefectures}
        selections={selections}
        onToggle={onToggle}
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: '北海道' }))
    await user.click(screen.getByRole('checkbox', { name: '青森県' }))

    expect(onToggle).toHaveBeenNthCalledWith(1, 1, true)
    expect(onToggle).toHaveBeenNthCalledWith(2, 2, false)
  })

  it('地方のタブを押すと、その地方の都道府県だけを表示する', async () => {
    const user = userEvent.setup()
    render(
      <PrefectureCheckboxList
        prefectures={prefectures}
        selections={selections}
        onToggle={() => {}}
      />,
    )

    await user.click(screen.getByRole('button', { name: '関東' }))

    expect(screen.getByRole('button', { name: '関東' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('checkbox', { name: '東京都' })).toBeInTheDocument()
    expect(
      screen.queryByRole('checkbox', { name: '北海道' }),
    ).not.toBeInTheDocument()
  })
})
