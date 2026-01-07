import api from './api'
import type { Material, MaterialCreate } from '../types'

export const materialService = {
  // Get all materials
  getAll: async (params?: {
    project_id?: number
    material_type?: string
    start_date?: string
    end_date?: string
  }) => {
    const response = await api.get<Material[]>('/api/materials', { params })
    return response.data
  },

  // Get single material
  getById: async (id: number) => {
    const response = await api.get<Material>(`/api/materials/${id}`)
    return response.data
  },

  // Create material
  create: async (data: MaterialCreate) => {
    const response = await api.post<Material>('/api/materials', data)
    return response.data
  },
}
