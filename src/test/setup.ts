import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Vitest のグローバル API を無効にしているため、テストごとの後片付けを明示的に登録する
afterEach(() => {
  cleanup()
})

// jsdom には ResizeObserver がないため、Recharts の ResponsiveContainer 用に代わりを用意する
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub
