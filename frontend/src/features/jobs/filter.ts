import type { Job, Status } from '../../api/types'

export interface JobFilterValues {
  status: Status | 'all'
  search: string
}

export const EMPTY_FILTER: JobFilterValues = { status: 'all', search: '' }

export function matchesFilter(job: Job, filter: JobFilterValues): boolean {
  if (filter.status !== 'all' && job.status !== filter.status) {
    return false
  }
  const search = filter.search.trim().toLowerCase()
  if (search === '') {
    return true
  }
  return [job.company, job.job_field, job.location, job.description].some(
    (value) => value?.toLowerCase().includes(search),
  )
}
