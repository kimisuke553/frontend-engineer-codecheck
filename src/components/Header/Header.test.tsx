import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Header } from './Header'

describe('Header', () => {
  it('アプリのタイトルを見出しとして表示する', () => {
    render(<Header selectedCount={0} onClearAll={() => {}} />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '都道府県別 人口推移グラフ',
      }),
    ).toBeInTheDocument()
  })

  it('選択数を表示し、「すべて解除」を押すと通知する', async () => {
    const user = userEvent.setup()
    const onClearAll = vi.fn()
    render(<Header selectedCount={5} onClearAll={onClearAll} />)

    expect(screen.getByText('5件選択中')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'すべて解除' }))

    expect(onClearAll).toHaveBeenCalledTimes(1)
  })

  it('何も選択していなければ「すべて解除」は押せない', () => {
    render(<Header selectedCount={0} onClearAll={() => {}} />)

    expect(screen.getByRole('button', { name: 'すべて解除' })).toBeDisabled()
  })
})
