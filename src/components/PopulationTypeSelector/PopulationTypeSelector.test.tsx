import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PopulationTypeSelector } from './PopulationTypeSelector'

describe('PopulationTypeSelector', () => {
  it('4 種類の人口を選択肢として表示し、現在の値を選択状態にする', () => {
    render(<PopulationTypeSelector value="年少人口" onChange={() => {}} />)

    expect(screen.getAllByRole('radio')).toHaveLength(4)
    expect(screen.getByRole('radio', { name: '年少人口' })).toBeChecked()
  })

  it('選択肢を選ぶと、その値を通知する', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<PopulationTypeSelector value="総人口" onChange={onChange} />)

    await user.click(screen.getByRole('radio', { name: '老年人口' }))

    expect(onChange).toHaveBeenCalledWith('老年人口')
  })
})
