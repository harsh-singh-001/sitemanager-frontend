import api from './api'
import type { Expense, ExpenseCreate, ExpenseSummaryByType, ExpenseSummaryByProject } from '../types'

export const expenseService = {
  // Get all expenses
  getAll: async (params?: {
    project_id?: number
    expense_type?: string
    start_date?: string
    end_date?: string
  }) => {
    const response = await api.get<Expense[]>('/api/expenses', { params })
    return response.data
  },

  // Create expense
  create: async (data: ExpenseCreate) => {
    const response = await api.post<Expense>('/api/expenses', data)
    return response.data
  },

  // Get summary by type
  getSummaryByType: async (project_id?: number) => {
    const params = project_id ? { project_id } : {}
    const response = await api.get<ExpenseSummaryByType[]>('/api/expenses/summary/by-type', { params })
    return response.data
  },

  // Get summary by project
  getSummaryByProject: async () => {
    const response = await api.get<ExpenseSummaryByProject[]>('/api/expenses/summary/by-project')
    return response.data
  },
}
