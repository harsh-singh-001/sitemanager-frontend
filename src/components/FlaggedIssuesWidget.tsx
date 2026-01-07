import { useState, useEffect } from 'react'
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react'
import type { FlaggedExpense } from '../types'

interface FlaggedIssuesWidgetProps {
  projectId?: number
}

export default function FlaggedIssuesWidget({ projectId }: FlaggedIssuesWidgetProps) {
  const [flaggedIssues, setFlaggedIssues] = useState<FlaggedExpense[]>([])
  const [loading, setLoading] = useState(false)
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [days, setDays] = useState(7)

  useEffect(() => {
    loadFlaggedIssues()
  }, [projectId, days])

  const loadFlaggedIssues = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({ days: days.toString() })
      if (projectId) params.append('project_id', projectId.toString())
      
      const response = await fetch(`http://localhost:8000/api/summary/flagged-issues?${params}`)
      if (!response.ok) throw new Error('Failed to load flagged issues')
      const data = await response.json()
      setFlaggedIssues(data)
    } catch (err) {
      console.error('Error loading flagged issues:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatExpenseType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0) + word.slice(1).toLowerCase()
    ).join(' ')
  }

  // Don't show widget if no issues
  if (!loading && flaggedIssues.length === 0) {
    return null
  }

  if (loading) {
    return (
      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 animate-pulse">
        <div className="h-6 bg-red-200 rounded w-1/2 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-red-200 rounded"></div>
          <div className="h-4 bg-red-200 rounded w-3/4"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-red-50 border-2 border-red-300 rounded-xl shadow-lg p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-100 rounded-lg">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-red-900">
              🚩 Issues Requiring Attention
            </h3>
            <p className="text-sm text-red-700">
              {flaggedIssues.length} expense{flaggedIssues.length !== 1 ? 's' : ''} flagged for review
            </p>
          </div>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="text-sm border border-red-300 rounded-lg px-3 py-2 bg-white text-red-900"
        >
          <option value={7}>Last 7 days</option>
          <option value={15}>Last 15 days</option>
          <option value={30}>Last 30 days</option>
        </select>
      </div>

      {/* Issues List */}
      <div className="space-y-3">
        {flaggedIssues.map((issue) => (
          <div
            key={issue.id}
            className="bg-white border border-red-200 rounded-lg overflow-hidden"
          >
            {/* Issue Summary */}
            <div
              onClick={() => setExpandedId(expandedId === issue.id ? null : issue.id)}
              className="p-4 cursor-pointer hover:bg-red-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium px-2 py-1 bg-red-100 text-red-800 rounded">
                      {formatExpenseType(issue.expense_type)}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(issue.date).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <p className="font-medium text-gray-900">{issue.description}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Paid to: {issue.paid_to} • {formatCurrency(issue.amount)}
                  </p>
                  {!projectId && (
                    <p className="text-xs text-gray-500 mt-1">
                      Project: {issue.project_name}
                    </p>
                  )}
                </div>
                {expandedId === issue.id ? (
                  <ChevronUp className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                )}
              </div>
            </div>

            {/* Expanded Details */}
            {expandedId === issue.id && issue.notes && (
              <div className="px-4 pb-4 pt-2 border-t border-red-100 bg-red-25">
                <p className="text-sm font-medium text-gray-700 mb-1">Supervisor Notes:</p>
                <p className="text-sm text-gray-600 bg-white p-3 rounded border border-red-100">
                  {issue.notes}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-4 border-t border-red-200">
        <p className="text-xs text-red-700 text-center">
          💡 Review these expenses and resolve discrepancies with supervisors
        </p>
      </div>
    </div>
  )
}
