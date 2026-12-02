import { Notify } from 'quasar'
import { vi, type MockInstance } from 'vitest'

export interface TestQuasarMock {
  notify: ReturnType<typeof vi.fn>;
  loading: {
    show: ReturnType<typeof vi.fn>;
    hide: ReturnType<typeof vi.fn>;
  };
  dialog: ReturnType<typeof vi.fn>;
}

export function createNotifySpy(): MockInstance {
  return vi.spyOn(Notify, 'create').mockImplementation(() => () => {})
}

export function createQuasarMock(
  overrides: Partial<TestQuasarMock> = {},
): TestQuasarMock {
  return {
    notify: vi.fn(),
    loading: {
      show: vi.fn(),
      hide: vi.fn(),
    },
    dialog: vi.fn(),
    ...overrides,
  }
}
