export type Status =
  'open' | 'applied' | 'interview' | 'no_response' | 'rejected' | 'closed'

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
  status: Status
  location?: string | null
  contact_person?: string | null
  website?: string | null
  job_field?: string | null
  keywords?: string[]
  working_hours?: string | null
  description?: string | null
}

export type StorageType = 'sqlite' | 'json' | 'sqlserver'

export interface SqlServerSettings {
  server: string
  database: string
}

export interface AppConfig {
  storage: StorageType
  sqlserver: SqlServerSettings | null
}

export interface ConfigStatus {
  configured: boolean
  storage: StorageType | null
  location: string | null
  message: string | null
  recommendations_dir: string | null
}

export type Severity = 'error' | 'warning' | 'info'

export interface AtsIssue {
  severity: Severity
  message: string
  page: number | null
  snippet: string | null
}

export interface AtsPage {
  number: number
  text: string
}

export interface AtsResult {
  page_count: number
  word_count: number
  issues: AtsIssue[]
  pages: AtsPage[]
}

export interface JobOffer {
  refnr: string
  title: string
  employer: string | null
  location: string | null
  job_field: string | null
  published: string | null
  url: string
}

export interface JobSearchResult {
  total: number
  page: number
  offers: JobOffer[]
}

export interface JobOfferDetails {
  refnr: string
  description: string | null
  working_hours: string | null
}

export interface ImportResult {
  imported: number
  duplicates: number
  empty_rows: number
}

export interface Recommendation {
  id: string | null
  company: string
  title: string | null
  location: string | null
  url: string | null
  working_hours: string | null
  salary: string | null
  reason: string | null
  description: string | null
  source: string | null
  found_at: string | null
  folder: string | null
  cv_layout: string | null
  keywords: string[]
}

export type DocumentKind = 'cv' | 'cover_letter'

export type Decision = 'accepted' | 'dismissed'

export interface RecommendationDocument {
  kind: DocumentKind
  name: string
  path: string
  extension: string
}

export interface RecommendationItem {
  key: string
  decision: Decision | null
  folder_path: string | null
  documents: RecommendationDocument[]
  recommendation: Recommendation
}

export interface RecommendationList {
  configured: boolean
  folder: string | null
  file: string | null
  file_exists: boolean
  updated: string | null
  invalid_entries: number
  items: RecommendationItem[]
}
