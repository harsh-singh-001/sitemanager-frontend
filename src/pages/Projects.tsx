import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { projectService } from '../services/projectService'
import type { Project } from '../types'
import ProjectForm from '../components/ProjectForm.tsx'

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<string>('')

  useEffect(() => {
    loadProjects()
  }, [filter])

  const loadProjects = async () => {
    try {
      setLoading(true)
      const data = await projectService.getAll(filter || undefined)
      setProjects(data)
    } catch (err) {
      console.error('Error loading projects:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleProjectCreated = () => {
    setShowForm(false)
    loadProjects()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800'
      case 'ON_HOLD':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Projects</h2>
        <button onClick={() => setShowForm(true)} className="btn btn-primary flex items-center w-full sm:w-auto justify-center min-h-12 text-sm sm:text-base">
          <Plus className="w-5 h-5 mr-2" />
          New Project
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex flex-nowrap gap-2 pb-2">
          <button
            onClick={() => setFilter('')}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm rounded-lg transition-colors min-h-10 whitespace-nowrap ${
              filter === '' ? 'bg-primary-600 text-white' : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('ACTIVE')}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm rounded-lg transition-colors min-h-10 whitespace-nowrap ${
              filter === 'ACTIVE' ? 'bg-primary-600 text-white' : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter('COMPLETED')}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm rounded-lg transition-colors min-h-10 whitespace-nowrap ${
              filter === 'COMPLETED' ? 'bg-primary-600 text-white' : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Project List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-sm sm:text-base text-gray-500">No projects found. Create your first project!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
          {projects.map((project) => (
            <div key={project.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start gap-2 mb-3">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex-1 break-words">{project.name}</h3>
                <span className={`px-2 py-1 text-xs rounded-full flex-shrink-0 ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
              </div>
              <p className="text-gray-600 text-xs sm:text-sm mb-4">{project.location}</p>
              <div className="border-t pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm text-gray-600">Budget:</span>
                  <span className="text-base sm:text-lg font-semibold text-primary-600">
                    ₹{project.budget.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Project Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-lg max-w-md w-full sm:max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 sm:p-6 flex justify-between items-center rounded-t-3xl sm:rounded-t-lg">
              <h3 className="text-lg sm:text-xl font-bold">Create New Project</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700 text-2xl font-bold">✕</button>
            </div>
            <div className="p-4 sm:p-6">
              <ProjectForm
                onSuccess={handleProjectCreated}
                onCancel={() => setShowForm(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
