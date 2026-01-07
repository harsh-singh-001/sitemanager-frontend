import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { expenseService } from '../services/expenseService'
import { projectService } from '../services/projectService'
import type { Expense, Project } from '../types'
import ExpenseForm from '../components/ExpenseForm.tsx'

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([])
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
      const [expensesData, projectsData] = await Promise.all([
        expenseService.getAll(filterProject ? { project_id: Number(filterProject) } : {}),
        projectService.getAll(),
      ])
      setExpenses(expensesData)
      setProjects(projectsData)
    } catch (err) {
      console.error('Error loading expenses:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleExpenseCreated = () => {
    setShowForm(false)
    loadData()
  }

  const getExpenseTypeColor = (type: string) => {
    switch (type) {
      case 'LABOR':
        return 'bg-blue-100 text-blue-800'
      case 'MACHINERY':
        return 'bg-purple-100 text-purple-800'
      case 'CONTRACTOR':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getProjectName = (projectId: number) => {
    return projects.find(p => p.id === projectId)?.name || 'Unknown'
  }

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Expenses</h2>
        <button onClick={() => setShowForm(true)} className="btn btn-primary flex items-center w-full sm:w-auto justify-center min-h-12 text-sm sm:text-base">
          <Plus className="w-5 h-5 mr-2" />
          Add Expense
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

      {/* Expense List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : expenses.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-sm sm:text-base text-gray-500">No expenses found. Record your first expense!</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {expenses.map((expense) => (
            <div key={expense.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${getExpenseTypeColor(expense.expense_type)}`}>
                      {expense.expense_type}
                    </span>
                    <span className="text-xs sm:text-sm text-gray-600 truncate">{getProjectName(expense.project_id)}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 break-words">{expense.description}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">
                    Paid to: {expense.paid_to}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Mode: {expense.payment_mode}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(expense.date).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <div className="text-right mt-2 sm:mt-0">
                  <p className="text-xl sm:text-2xl font-bold text-primary-600">
                    ₹{expense.amount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Expense Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-lg max-w-md w-full sm:max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 sm:p-6 flex justify-between items-center rounded-t-3xl sm:rounded-t-lg">
              <h3 className="text-lg sm:text-xl font-bold">Add Expense</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700 text-2xl font-bold">✕</button>
            </div>
            <div className="p-4 sm:p-6">
              <ExpenseForm
                projects={projects}
                onSuccess={handleExpenseCreated}
                onCancel={() => setShowForm(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
