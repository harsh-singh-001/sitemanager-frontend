import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { materialService } from '../services/materialService'
import { projectService } from '../services/projectService'
import type { Material, Project } from '../types'
import MaterialForm from '../components/MaterialForm.tsx'

export default function Materials() {
  const [materials, setMaterials] = useState<Material[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filterProject, setFilterProject] = useState<number | ''>('')

  useEffect(() => {
    loadData()
  }, [filterProject])

  const loadData = async () => {
    try {
      setLoading(true)
      const [materialsData, projectsData] = await Promise.all([
        materialService.getAll(filterProject ? { project_id: Number(filterProject) } : {}),
        projectService.getAll(),
      ])
      setMaterials(materialsData)
      setProjects(projectsData)
    } catch (err) {
      console.error('Error loading materials:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleMaterialCreated = () => {
    setShowForm(false)
    loadData()
  }

  const getProjectName = (projectId: number) => {
    return projects.find(p => p.id === projectId)?.name || 'Unknown'
  }

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Materials</h2>
        <button onClick={() => setShowForm(true)} className="btn btn-primary flex items-center w-full sm:w-auto justify-center min-h-12 text-sm sm:text-base">
          <Plus className="w-5 h-5 mr-2" />
          Add Material
        </button>
      </div>

      {/* Filter */}
      <div className="mb-6 card">
        <label className="label text-sm sm:text-base">Filter by Project</label>
        <select
          value={filterProject}
          onChange={(e) => setFilterProject(e.target.value ? Number(e.target.value) : '')}
          className="input min-h-12 text-base"
        >
          <option value="">All Projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* Material List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : materials.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-sm sm:text-base text-gray-500">No materials found. Record your first delivery!</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {materials.map((material) => (
            <div key={material.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs rounded-full font-medium">
                      {material.material_type}
                    </span>
                    <span className="text-xs sm:text-sm text-gray-600 truncate">{getProjectName(material.project_id)}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs sm:text-sm mb-2">
                    <div>
                      <span className="text-gray-600 block">Qty</span>
                      <span className="font-semibold">{material.quantity} {material.unit}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 block">Rate</span>
                      <span className="font-semibold">₹{material.rate_per_unit}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 block">Supplier</span>
                      <span className="font-semibold truncate">{material.supplier}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 block">Vehicle</span>
                      <span className="font-semibold">{material.vehicle_no || 'N/A'}</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(material.date).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <div className="text-right mt-2 sm:mt-0 min-w-max">
                  <div className="mb-2">
                    <p className="text-xs text-gray-600">Total</p>
                    <p className="text-lg sm:text-xl font-bold text-gray-900">
                      ₹{material.total_amount.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="mb-2">
                    <p className="text-xs text-gray-600">Paid</p>
                    <p className="text-xs sm:text-sm font-semibold text-green-600">
                      ₹{material.payment_made.toLocaleString('en-IN')}
                    </p>
                  </div>
                  {material.balance_pending > 0 && (
                    <div>
                      <p className="text-xs text-gray-600">Pending</p>
                      <p className="text-xs sm:text-sm font-semibold text-red-600">
                        ₹{material.balance_pending.toLocaleString('en-IN')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Material Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-lg max-w-md w-full sm:max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 sm:p-6 flex justify-between items-center rounded-t-3xl sm:rounded-t-lg">
              <h3 className="text-lg sm:text-xl font-bold">Add Material</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700 text-2xl font-bold">✕</button>
            </div>
            <div className="p-4 sm:p-6">
              <MaterialForm
                projects={projects}
                onSuccess={handleMaterialCreated}
                onCancel={() => setShowForm(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
