import type { Job } from './types'

const API_URL = 'http://127.0.0.1:8000'

export async function getJobs(): Promise<Job[]> {
    const response = await fetch(`${API_URL}/jobs`)
    if(!response.ok) {
        throw new Error(`HTTP ${response.status}`)
    }
    return response.json()
}
