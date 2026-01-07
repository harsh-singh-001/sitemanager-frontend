import { useEffect, useState } from 'react'
import { Package, Users, IndianRupee } from 'lucide-react'
import { dashboardService } from '../services/dashboardService'
import { projectService } from '../services/projectService'
import CashWidget from '../components/CashWidget'
import FlaggedIssuesWidget from '../components/FlaggedIssuesWidget'
import type { DashboardSummary, Project } from '../types'

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [summaryData, projectsData] = await Promise.all([
        dashboardService.getTodaySummary(),
        projectService.getAll()
      ])
      setSummary(summaryData)
      setProjects(projectsData)
      setError(null)
    } catch (err) {
      setError('Failed to load dashboard data')
      console.error('Error loading dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {error}
      </div>
    )
  }

  const cards = [
    {
      title: "Today's Expenses",
      value: `₹${summary?.today_total_expenses.toLocaleString('en-IN') || 0}`,
      icon: IndianRupee,
      color: 'bg-blue-500',
    },
    {
      title: 'Material Deliveries',
      value: summary?.today_materials_count || 0,
      icon: Package,
      color: 'bg-green-500',
    },
    {
      title: 'Workers Present',
      value: summary?.today_workers_count || 0,
      icon: Users,
      color: 'bg-purple-500',
    },
  ]

  return (
    <div className="px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm sm:text-base text-gray-600 mt-1">Today's Summary - {new Date().toLocaleDateString('en-IN')}</p>
      </div>

      {/* Flagged Issues Alert - Shows only if there are issues */}
      <div className="mb-6 sm:mb-8">
        <FlaggedIssuesWidget />
      </div>

      {/* Cash in Hand Widget */}
      <div className="mb-6 sm:mb-8">
        <CashWidget projects={projects} />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.title} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between gap-3 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm text-gray-600 mb-1 truncate">{card.title}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 break-words">{card.value}</p>
                </div>
                <div className={`${card.color} p-2 sm:p-3 rounded-lg flex-shrink-0`}>
                  <Icon className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Labour Breakdown - Only show if workers present */}
      {summary && summary.today_workers_count > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          {/* Worker Breakdown */}
          <div className="card bg-gradient-to-br from-blue-50 to-white border-2 border-blue-200">
            <h3 className="text-base sm:text-lg font-semibold text-blue-900 mb-3">👷 Labour Breakdown</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-white rounded text-sm sm:text-base">
                <span className="text-gray-700">🔨 Unskilled Workers</span>
                <span className="text-lg sm:text-xl font-bold text-blue-600">{summary.today_unskilled_count}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-white rounded text-sm sm:text-base">
                <span className="text-gray-700">👨‍🔧 Skilled (Mistri)</span>
                <span className="text-lg sm:text-xl font-bold text-blue-600">{summary.today_skilled_count}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-blue-100 rounded border-2 border-blue-300">
                <span className="text-blue-900 font-semibold text-sm sm:text-base">👥 Total Workers</span>
                <span className="text-xl sm:text-2xl font-bold text-blue-900">{summary.today_workers_count}</span>
              </div>
            </div>
          </div>

          {/* Overtime Info */}
          <div className="card bg-gradient-to-br from-orange-50 to-white border-2 border-orange-200">
            <h3 className="text-base sm:text-lg font-semibold text-orange-900 mb-3">⏰ Overtime Today</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-white rounded text-sm sm:text-base">
                <span className="text-gray-700">Workers on Overtime</span>
                <span className="text-lg sm:text-xl font-bold text-orange-600">{summary.today_overtime_count}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-orange-100 rounded border-2 border-orange-300">
                <span className="text-orange-900 font-semibold text-sm sm:text-base">Overtime Cost</span>
                <span className="text-lg sm:text-2xl font-bold text-orange-900">
                  ₹{summary.today_overtime_cost.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            {summary.today_overtime_count === 0 && (
              <p className="text-xs sm:text-sm text-gray-500 mt-2 italic">No overtime recorded today</p>
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-base sm:text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          <button
            onClick={() => window.location.href = '/expenses'}
            className="btn btn-primary min-h-12 text-xs sm:text-sm py-2 sm:py-3 w-full"
          >
            Add Expense
          </button>
          <button
            onClick={() => window.location.href = '/materials'}
            className="btn btn-primary min-h-12 text-xs sm:text-sm py-2 sm:py-3 w-full"
          >
            Add Material
          </button>
          <button
            onClick={() => window.location.href = '/projects'}
            className="btn btn-secondary min-h-12 text-xs sm:text-sm py-2 sm:py-3 w-full"
          >
            View Projects
          </button>
          <button
            onClick={() => window.location.href = '/reports'}
            className="btn btn-secondary min-h-12 text-xs sm:text-sm py-2 sm:py-3 w-full"
          >
            View Reports
          </button>
        </div>
      </div>
    </div>
  )
}
