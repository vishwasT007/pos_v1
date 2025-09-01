import { describe, it, expect } from '@jest/globals'

describe('Example Unit Test', () => {
  it('should pass a basic test', () => {
    expect(1 + 1).toBe(2)
  })

  it('should handle string operations', () => {
    const message = 'Hello, Krushi Kendra!'
    expect(message).toContain('Krushi Kendra')
    expect(message.length).toBeGreaterThan(10)
  })

  it('should work with arrays', () => {
    const numbers = [1, 2, 3, 4, 5]
    expect(numbers).toHaveLength(5)
    expect(numbers[0]).toBe(1)
    expect(numbers).toContain(3)
  })
})
