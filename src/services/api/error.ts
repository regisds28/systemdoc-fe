function isObjectLike(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getNestedString(
  source: Record<string, unknown>,
  keys: string[],
): string | null {
  let current: unknown = source

  for (const key of keys) {
    if (!isObjectLike(current) || !(key in current)) {
      return null
    }

    current = current[key]
  }

  return typeof current === 'string' && current.trim().length > 0 ? current : null
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (isObjectLike(error)) {
    const detail = getNestedString(error, ['response', 'data', 'detail'])
    if (detail) {
      return detail
    }

    const message = getNestedString(error, ['message'])
    if (message) {
      return message
    }
  }

  return fallback
}
