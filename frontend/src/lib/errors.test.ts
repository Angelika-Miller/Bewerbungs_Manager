import { describe, expect, it } from 'vitest'
import { errorMessage } from './errors'

describe('errorMessage', () => {
  it('uses the message of an Error', () => {
    expect(errorMessage(new Error('Kaputt'), 'Fallback')).toBe('Kaputt')
  })

  it('falls back for anything else', () => {
    expect(errorMessage('Kaputt', 'Fallback')).toBe('Fallback')
  })
})
