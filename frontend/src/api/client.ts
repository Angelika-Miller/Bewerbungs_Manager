import type {
  AppConfig,
  AtsResult,
  ConfigStatus,
  ImportResult,
  Job,
  JobCreate,
  JobOfferDetails,
  JobSearchResult,
  RecommendationList,
  Status,
} from './types'

const API_URL = import.meta.env.DEV ? 'http://127.0.0.1:8000' : ''

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init)
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const detail =
      typeof body?.detail === 'string' ? body.detail : `HTTP ${response.status}`
    throw new Error(detail)
  }
  if (response.status === 204) {
    return undefined as T
  }
  return response.json()
}

function jsonBody(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}

export function getConfig(): Promise<ConfigStatus> {
  return request('/config')
}

export function saveConfig(config: AppConfig): Promise<ConfigStatus> {
  return request('/config', jsonBody('PUT', config))
}

export function getJobs(): Promise<Job[]> {
  return request('/jobs')
}

export function createJob(job: JobCreate): Promise<Job> {
  return request('/jobs', jsonBody('POST', job))
}

export function updateJob(id: number, job: JobCreate): Promise<Job> {
  return request(`/jobs/${id}`, jsonBody('PUT', job))
}

export function updateStatus(id: number, status: Status): Promise<Job> {
  return request(`/jobs/${id}/status`, jsonBody('PATCH', { status }))
}

export function deleteJob(id: number): Promise<void> {
  return request(`/jobs/${id}`, { method: 'DELETE' })
}

async function downloadFile(path: string, fileName: string): Promise<void> {
  const response = await fetch(`${API_URL}${path}`)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const url = URL.createObjectURL(await response.blob())
  try {
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function downloadJobsExcel(): Promise<void> {
  return downloadFile('/export/jobs.xlsx', 'bewerbungen.xlsx')
}

function fileUpload(file: File): RequestInit {
  const body = new FormData()
  body.append('file', file)
  return { method: 'POST', body }
}

export function checkResume(file: File): Promise<AtsResult> {
  return request('/ats/check', fileUpload(file))
}

export interface JobSearchQuery {
  query: string
  location: string
  radius: number
}

export function searchJobOffers(
  search: JobSearchQuery,
  page: number,
): Promise<JobSearchResult> {
  const params = new URLSearchParams({
    query: search.query,
    location: search.location,
    radius: String(search.radius),
    page: String(page),
  })
  return request(`/jobsearch?${params}`)
}

export function getJobOfferDetails(refnr: string): Promise<JobOfferDetails> {
  return request(`/jobsearch/${encodeURIComponent(refnr)}`)
}

export function importJobsExcel(file: File): Promise<ImportResult> {
  return request('/import/jobs.xlsx', fileUpload(file))
}

export function getRecommendations(): Promise<RecommendationList> {
  return request('/recommendations')
}

function recommendationAction<T>(action: string, key: string): Promise<T> {
  const params = new URLSearchParams({ key })
  return request(`/recommendations/${action}?${params}`, { method: 'POST' })
}

export function acceptRecommendation(key: string): Promise<Job> {
  return recommendationAction('accept', key)
}

export function dismissRecommendation(key: string): Promise<void> {
  return recommendationAction('dismiss', key)
}

export function restoreRecommendation(key: string): Promise<void> {
  return recommendationAction('restore', key)
}

export function setRecommendationsDir(path: string): Promise<ConfigStatus> {
  return request('/config/recommendations-dir', jsonBody('PUT', { path }))
}

export function recommendationDocumentUrl(key: string, name: string): string {
  const params = new URLSearchParams({ key, name })
  return `${API_URL}/recommendations/document?${params}`
}

export function checkRecommendationCv(
  key: string,
  name: string,
): Promise<AtsResult> {
  const params = new URLSearchParams({ key, name })
  return request(`/recommendations/ats-check?${params}`, { method: 'POST' })
}
