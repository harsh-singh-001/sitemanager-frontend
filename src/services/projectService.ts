import api from './api'
import type { Project, ProjectCreate } from '../types'

export const projectService = {
  // Get all projects
  getAll: async (status?: string) => {
    const params = status ? { status } : {}
    const response = await api.get<Project[]>('/api/projects', { params })
    return response.data
  },

  // Get single project
  getById: async (id: number) => {
    const response = await api.get<Project>(`/api/projects/${id}`)
    return response.data
  },

  // Create project
  create: async (data: ProjectCreate) => {
    const response = await api.post<Project>('/api/projects', data)
    return response.data
  },
}
