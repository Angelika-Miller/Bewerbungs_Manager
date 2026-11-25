export type Status = 'open' | 'applied' | 'rejected' | 'interview'

export interface Job {
  id: number
  company: string
  contact_person: string | null
  website: string | null
  status: Status
  job_field: string | null
  keywords: string[]
  working_hours: string | null
  location: string | null
  description: string | null
}

export interface JobCreate {
    company: string
    location: string | null
    status: Status
}