import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PopulationChart } from './PopulationChart'

describe('PopulationChart', () => {
  it('都道府県が選ばれていなければ案内文を表示する', () => {
    render(<PopulationChart populationType="総人口" data={[]} lines={[]} />)

    expect(screen.getByText('総人口の推移')).toBeInTheDocument()
    expect(
      screen.getByText('都道府県を選択すると、ここにグラフが表示されます。'),
    ).toBeInTheDocument()
  })

  it('系列があれば案内文を出さず、推計値の注記を表示する', () => {
    render(
      <PopulationChart
        populationType="老年人口"
        data={[{ year: 2020, pref1: 100 }]}
        lines={[{ dataKey: 'pref1', name: '北海道', color: '#000' }]}
        boundaryYear={2020}
      />,
    )

    expect(screen.getByText('老年人口の推移')).toBeInTheDocument()
    expect(
      screen.queryByText('都道府県を選択すると、ここにグラフが表示されます。'),
    ).not.toBeInTheDocument()
    expect(screen.getByText(/2020年より後/)).toBeInTheDocument()
  })
})
