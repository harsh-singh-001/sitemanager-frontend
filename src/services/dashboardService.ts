import api from './api'
import type { DashboardSummary } from '../types'

export const dashboardService = {
  // Get today's summary
  getTodaySummary: async () => {
    const response = await api.get<DashboardSummary>('/api/dashboard/summary/today')
    return response.data
  },
}
