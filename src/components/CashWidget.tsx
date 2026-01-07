import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Wallet, TrendingDown, TrendingUp, AlertTriangle, Plus, X } from 'lucide-react'
import type { CashSummary, CashReceivedCreate, Project } from '../types'

interface CashWidgetProps {
  projects: Project[]
}

export default function CashWidget({ projects }: CashWidgetProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null)
  const [cashSummary, setCashSummary] = useState<CashSummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [showAddCashModal, setShowAddCashModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CashReceivedCreate>()

  // Load cash summary for selected project
  useEffect(() => {
    if (selectedProjectId) {
      loadCashSummary(selectedProjectId)
    } else {
      // Auto-select first active project
      const activeProject = projects.find(p => p.status === 'ACTIVE')
      if (activeProject) {
        setSelectedProjectId(activeProject.id)
      }
    }
  }, [selectedProjectId, projects])

  const loadCashSummary = async (projectId: number) => {
    try {
      setLoading(true)
      const response = await fetch(`http://localhost:8000/api/cash-ledger/summary/${projectId}`)
      if (!response.ok) throw new Error('Failed to load cash summary')
      const data = await response.json()
      setCashSummary(data)
    } catch (err) {
      console.error('Error loading cash summary:', err)
    } finally {
      setLoading(false)
    }
  }

  const onSubmitCashReceived = async (data: CashReceivedCreate) => {
    if (!selectedProjectId) return

    try {
      setSubmitting(true)
      setError(null)

      const response = await fetch('http://localhost:8000/api/cash-ledger/cash-received', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: selectedProjectId,
          amount: data.amount,
          received_from: data.received_from,
          notes: data.notes
        })
      })

      if (!response.ok) throw new Error('Failed to record cash')
      
      // Reload summary
      await loadCashSummary(selectedProjectId)
      setShowAddCashModal(false)
      reset()
    } catch (err: any) {
      setError(err.message || 'Failed to record cash')
    } finally {
      setSubmitting(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-md p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Wallet className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-800">Cash in Hand</h3>
              <p className="text-sm text-gray-500">Physical cash at site</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddCashModal(true)}
            className="btn btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Cash
          </button>
        </div>

        {/* Project Selector */}
        {projects.filter(p => p.status === 'ACTIVE').length > 1 && (
          <div className="mb-4">
            <select
              value={selectedProjectId || ''}
              onChange={(e) => setSelectedProjectId(Number(e.target.value))}
              className="input text-sm"
            >
              {projects.filter(p => p.status === 'ACTIVE').map(project => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Cash Summary */}
        {cashSummary ? (
          <div className="space-y-4">
            {/* Replenishment Alert */}
            {cashSummary.needs_replenishment && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm text-red-900">Cash Running Low</p>
                  <p className="text-xs text-red-700">
                    Only {cashSummary.days_of_cash_available?.toFixed(1)} days of cash available. Consider replenishment.
                  </p>
                </div>
              </div>
            )}

            {/* Current Balance */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-600 mb-1">Opening Balance</p>
                <p className="text-2xl font-bold text-blue-900">
                  {formatCurrency(cashSummary.opening_balance)}
                </p>
              </div>
              <div className={`p-4 rounded-lg ${
                cashSummary.closing_balance > 0 ? 'bg-green-50' : 'bg-red-50'
              }`}>
                <p className={`text-sm mb-1 ${
                  cashSummary.closing_balance > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  Closing Balance
                </p>
                <p className={`text-2xl font-bold ${
                  cashSummary.closing_balance > 0 ? 'text-green-900' : 'text-red-900'
                }`}>
                  {formatCurrency(cashSummary.closing_balance)}
                </p>
              </div>
            </div>

            {/* Today's Transactions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <div className="flex-1">
                  <p className="text-xs text-green-600">Received</p>
                  <p className="font-semibold text-green-900">
                    {formatCurrency(cashSummary.cash_received)}
                  </p>
                  {cashSummary.cash_received_from && (
                    <p className="text-xs text-green-700 mt-1">
                      from {cashSummary.cash_received_from}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <TrendingDown className="h-5 w-5 text-red-600" />
                <div className="flex-1">
                  <p className="text-xs text-red-600">Spent</p>
                  <p className="font-semibold text-red-900">
                    {formatCurrency(cashSummary.cash_spent)}
                  </p>
                  <p className="text-xs text-red-700 mt-1">from expenses</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-500 text-center">
              Date: {new Date(cashSummary.date).toLocaleDateString('en-IN')}
            </p>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No cash tracking data yet</p>
            <p className="text-sm">Add cash received to start tracking</p>
          </div>
        )}
      </div>

      {/* Add Cash Modal */}
      {showAddCashModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-xl max-w-md w-full sm:max-h-[90vh] p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Record Cash Received</h3>
              <button
                onClick={() => {
                  setShowAddCashModal(false)
                  reset()
                  setError(null)
                }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-red-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmitCashReceived)} className="space-y-4">
              <div>
                <label className="label">Amount Received (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('amount', {
                    required: 'Amount is required',
                    min: { value: 1, message: 'Amount must be greater than 0' },
                    valueAsNumber: true
                  })}
                  className="input"
                  placeholder="e.g., 50000"
                />
                {errors.amount && <p className="text-red-600 text-sm mt-1">{errors.amount.message}</p>}
              </div>

              <div>
                <label className="label">Received From *</label>
                <select {...register('received_from', { required: 'Source is required' })} className="input">
                  <option value="">Select Source</option>
                  <option value="PWD Department">PWD Department</option>
                  <option value="Client Payment">Client Payment</option>
                  <option value="Bank Withdrawal">Bank Withdrawal</option>
                  <option value="Owner Cash">Owner Cash</option>
                  <option value="Other">Other</option>
                </select>
                {errors.received_from && <p className="text-red-600 text-sm mt-1">{errors.received_from.message}</p>}
              </div>

              <div>
                <label className="label">Notes (Optional)</label>
                <textarea
                  {...register('notes')}
                  className="input resize-y min-h-[80px]"
                  placeholder="e.g., Running Account bill payment"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary flex-1"
                >
                  {submitting ? 'Recording...' : 'Record Cash'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddCashModal(false)
                    reset()
                    setError(null)
                  }}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
