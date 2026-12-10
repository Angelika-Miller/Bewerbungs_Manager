import type { Job } from '../api/types'

export function makeJob(overrides: Partial<Job> = {}): Job {
  return {
    id: 1,
    company: 'Muster GmbH',
    contact_person: null,
    website: null,
    status: 'open',
    job_field: null,
    keywords: [],
    working_hours: null,
    location: null,
    description: null,
    ...overrides,
  }
}
