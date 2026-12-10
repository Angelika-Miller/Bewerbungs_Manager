import { describe, expect, it } from 'vitest'
import { EMPTY_FILTER, matchesFilter } from './filter'
import { makeJob } from '../../test/fixtures'

const job = makeJob({
  status: 'applied',
  job_field: 'Softwareentwicklung',
  location: 'Stuttgart',
  description: 'C# und SQL',
})

describe('matchesFilter', () => {
  it('matches everything with the empty filter', () => {
    expect(matchesFilter(job, EMPTY_FILTER)).toBe(true)
  })

  it('filters by status', () => {
    expect(matchesFilter(job, { status: 'applied', search: '' })).toBe(true)
    expect(matchesFilter(job, { status: 'open', search: '' })).toBe(false)
  })

  it('searches company, job field, location and description', () => {
    for (const search of ['muster', 'ENTWICKLUNG', 'stuttgart', 'sql']) {
      expect(matchesFilter(job, { status: 'all', search })).toBe(true)
    }
    expect(matchesFilter(job, { status: 'all', search: 'Berlin' })).toBe(false)
  })

  it('ignores surrounding spaces', () => {
    expect(matchesFilter(job, { status: 'all', search: '  muster ' })).toBe(
      true,
    )
  })
})
