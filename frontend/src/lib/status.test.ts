import { describe, expect, it } from 'vitest'
import { sortByStatus } from './status'
import { makeJob } from '../test/fixtures'
import type { Status } from '../api/types'

function job(id: number, status: Status) {
  return makeJob({ id, status })
}

describe('sortByStatus', () => {
  it('lists active applications first and rejections last', () => {
    const jobs = [
      job(1, 'rejected'),
      job(2, 'no_response'),
      job(3, 'open'),
      job(4, 'closed'),
      job(5, 'interview'),
      job(6, 'applied'),
    ]
    expect(sortByStatus(jobs).map((entry) => entry.status)).toEqual([
      'open',
      'applied',
      'interview',
      'closed',
      'no_response',
      'rejected',
    ])
  })

  it('keeps the order within the same status and does not mutate', () => {
    const jobs = [job(1, 'rejected'), job(2, 'open'), job(3, 'rejected')]
    expect(sortByStatus(jobs).map((entry) => entry.id)).toEqual([2, 1, 3])
    expect(jobs.map((entry) => entry.id)).toEqual([1, 2, 3])
  })
})
