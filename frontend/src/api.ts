import type { Job, JobCreate, Status } from './types'

const API_URL = 'http://127.0.0.1:8000'

export async function getJobs(): Promise<Job[]> {
  const response = await fetch(`${API_URL}/jobs`)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

export async function createJob(job: JobCreate): Promise<Job> {
  const response = await fetch(`${API_URL}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(job),
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

export async function updateStatus(id: number, status: Status): Promise<Job> {
  const response = await fetch(`${API_URL}/jobs/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return response.json()
}

export async function deleteJob(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/jobs/${id}`, { method: 'DELETE' })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
}
