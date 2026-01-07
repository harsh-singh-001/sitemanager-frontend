import { useState, useEffect } from 'react'
import type { Payable, Receivable, AdvancePayment, PaymentStatusSummary, Project, PayableCreate, ReceivableCreate, AdvancePaymentCreate } from '../types'
import { 
  getPayables, getReceivables, getAdvancePayments, 
  getPaymentStatusSummary, createPayable, createReceivable, createAdvancePayment
} from '../services/paymentStatusService'
import { projectService } from '../services/projectService'
import PayableForm from '../components/PayableForm'
import ReceivableForm from '../components/ReceivableForm'
import AdvanceForm from '../components/AdvanceForm'

export default function PaymentStatus() {
  const [activeTab, setActiveTab] = useState<'payables' | 'receivables' | 'advances'>('payables')
  const [payables, setPayables] = useState<Payable[]>([])
  const [receivables, setReceivables] = useState<Receivable[]>([])
  const [advances, setAdvances] = useState<AdvancePayment[]>([])
  const [summary, setSummary] = useState<PaymentStatusSummary | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<number | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [showPayableForm, setShowPayableForm] = useState(false)
  const [showReceivableForm, setShowReceivableForm] = useState(false)
  const [showAdvanceForm, setShowAdvanceForm] = useState(false)

  useEffect(() => {
    loadProjects()
  }, [])

  useEffect(() => {
    loadData()
  }, [selectedProject])

  const loadProjects = async () => {
    try {
      const data = await projectService.getAll()
      setProjects(data)
    } catch (error) {
      console.error('Failed to load projects:', error)
    }
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [payablesData, receivablesData, advancesData, summaryData] = await Promise.all([
        getPayables(selectedProject),
        getReceivables(selectedProject),
        getAdvancePayments(selectedProject),
        getPaymentStatusSummary(selectedProject)
      ])
      
      setPayables(payablesData)
      setReceivables(receivablesData)
      setAdvances(advancesData)
      setSummary(summaryData)
    } catch (error) {
      console.error('Failed to load payment status data:', error)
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

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-IN')
  }

  const handleAddPayable = async (data: PayableCreate) => {
    try {
      await createPayable(data)
      setShowPayableForm(false)
      loadData() // Reload data
      alert('Payable added successfully!')
    } catch (error) {
      console.error('Failed to add payable:', error)
      alert('Failed to add payable. Please try again.')
    }
  }

  const handleAddReceivable = async (data: ReceivableCreate) => {
    try {
      await createReceivable(data)
      setShowReceivableForm(false)
      loadData() // Reload data
      alert('Receivable added successfully!')
    } catch (error) {
      console.error('Failed to add receivable:', error)
      alert('Failed to add receivable. Please try again.')
    }
  }

  const handleAddAdvance = async (data: AdvancePaymentCreate) => {
    try {
      await createAdvancePayment(data)
      setShowAdvanceForm(false)
      loadData() // Reload data
      alert('Advance payment recorded successfully!')
    } catch (error) {
      console.error('Failed to add advance:', error)
      alert('Failed to record advance. Please try again.')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">💰 Payment Status</h1>
          
          {/* Project Filter */}
          <select
            value={selectedProject || ''}
            onChange={(e) => setSelectedProject(e.target.value ? Number(e.target.value) : undefined)}
            className="input w-64"
          >
            <option value="">All Projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card bg-red-50 border-l-4 border-red-500">
              <h3 className="text-sm font-medium text-red-800">We Owe (Payable)</h3>
              <p className="text-2xl font-bold text-red-900">{formatCurrency(summary.total_payable)}</p>
              <p className="text-xs text-red-600">{summary.payables_count} pending payments</p>
            </div>

            <div className="card bg-green-50 border-l-4 border-green-500">
              <h3 className="text-sm font-medium text-green-800">They Owe (Receivable)</h3>
              <p className="text-2xl font-bold text-green-900">{formatCurrency(summary.total_receivable)}</p>
              <p className="text-xs text-green-600">{summary.receivables_count} pending bills</p>
            </div>

            <div className="card bg-blue-50 border-l-4 border-blue-500">
              <h3 className="text-sm font-medium text-blue-800">Advance Balance</h3>
              <p className="text-2xl font-bold text-blue-900">{formatCurrency(summary.total_advance_balance)}</p>
              <p className="text-xs text-blue-600">{summary.advances_count} active advances</p>
            </div>

            <div className={`card border-l-4 ${summary.net_position >= 0 ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
              <h3 className={`text-sm font-medium ${summary.net_position >= 0 ? 'text-green-800' : 'text-red-800'}`}>
                Net Position
              </h3>
              <p className={`text-2xl font-bold ${summary.net_position >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                {formatCurrency(summary.net_position)}
              </p>
              <p className={`text-xs ${summary.net_position >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {summary.net_position >= 0 ? 'Positive cash flow' : 'Negative cash flow'}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('payables')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'payables'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🔴 We Owe ({payables.length})
            </button>
            <button
              onClick={() => setActiveTab('receivables')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'receivables'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🟢 They Owe Us ({receivables.length})
            </button>
            <button
              onClick={() => setActiveTab('advances')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'advances'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🔵 Advances ({advances.length})
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading payment status...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* PAYABLES TAB */}
            {activeTab === 'payables' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-red-900">Pending Payments to Vendors</h2>
                  <button onClick={() => setShowPayableForm(true)} className="btn btn-primary">+ Add Payable</button>
                </div>

                {payables.length === 0 ? (
                  <div className="card text-center py-8">
                    <p className="text-gray-500">No pending payables</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {payables.map((payable) => (
                      <div key={payable.id} className="card hover:shadow-md transition-shadow border-l-4 border-red-500">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">{payable.vendor_name}</h3>
                              <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">{payable.vendor_type}</span>
                              {payable.id < 0 && (
                                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded font-medium">
                                  📦 From Materials
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{payable.description}</p>
                            {payable.bill_number && (
                              <p className="text-xs text-gray-500 mt-1">Bill: {payable.bill_number}</p>
                            )}
                            {payable.due_date && (
                              <p className="text-xs text-gray-500">Due: {formatDate(payable.due_date)}</p>
                            )}
                          </div>
                          
                          <div className="text-right">
                            <p className="text-sm text-gray-600">Total: {formatCurrency(payable.total_amount)}</p>
                            <p className="text-sm text-gray-600">Paid: {formatCurrency(payable.paid_amount)}</p>
                            <p className="text-lg font-bold text-red-600">Pending: {formatCurrency(payable.pending_amount)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* RECEIVABLES TAB */}
            {activeTab === 'receivables' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-green-900">Pending Bills from Clients</h2>
                  <button onClick={() => setShowReceivableForm(true)} className="btn btn-primary">+ Add Receivable</button>
                </div>

                {receivables.length === 0 ? (
                  <div className="card text-center py-8">
                    <p className="text-gray-500">No pending receivables</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {receivables.map((receivable) => (
                      <div key={receivable.id} className="card hover:shadow-md transition-shadow border-l-4 border-green-500">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">{receivable.client_name}</h3>
                              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">{receivable.bill_type}</span>
                              <span className={`px-2 py-1 text-xs rounded ${
                                receivable.status === 'Paid' ? 'bg-green-100 text-green-700' :
                                receivable.status === 'Partially Paid' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {receivable.status}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-gray-700 mt-1">Bill: {receivable.bill_number}</p>
                            <p className="text-xs text-gray-500">Submitted: {formatDate(receivable.bill_date)}</p>
                            {receivable.expected_date && (
                              <p className="text-xs text-gray-500">Expected: {formatDate(receivable.expected_date)}</p>
                            )}
                            {receivable.notes && (
                              <p className="text-xs text-gray-600 mt-1 italic">{receivable.notes}</p>
                            )}
                          </div>
                          
                          <div className="text-right">
                            <p className="text-sm text-gray-600">Total: {formatCurrency(receivable.total_amount)}</p>
                            <p className="text-sm text-gray-600">Received: {formatCurrency(receivable.received_amount)}</p>
                            <p className="text-lg font-bold text-green-600">Pending: {formatCurrency(receivable.pending_amount)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ADVANCES TAB */}
            {activeTab === 'advances' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-blue-900">Advance Payments Given</h2>
                  <button onClick={() => setShowAdvanceForm(true)} className="btn btn-primary">+ Give Advance</button>
                </div>

                {advances.length === 0 ? (
                  <div className="card text-center py-8">
                    <p className="text-gray-500">No active advances</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {advances.map((advance) => (
                      <div key={advance.id} className="card hover:shadow-md transition-shadow border-l-4 border-blue-500">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-gray-900">{advance.recipient_name}</h3>
                              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">{advance.recipient_type}</span>
                              <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">{advance.payment_mode}</span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{advance.purpose}</p>
                            <p className="text-xs text-gray-500">Given: {formatDate(advance.given_date)}</p>
                            {advance.notes && (
                              <p className="text-xs text-gray-600 mt-1 italic">{advance.notes}</p>
                            )}
                          </div>
                          
                          <div className="text-right">
                            <p className="text-sm text-gray-600">Advance: {formatCurrency(advance.advance_amount)}</p>
                            <p className="text-sm text-gray-600">Used: {formatCurrency(advance.used_amount)}</p>
                            <p className="text-lg font-bold text-blue-600">Balance: {formatCurrency(advance.balance_amount)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Forms */}
      {showPayableForm && (
        <PayableForm 
          onSubmit={handleAddPayable}
          onCancel={() => setShowPayableForm(false)}
        />
      )}

      {showReceivableForm && (
        <ReceivableForm 
          onSubmit={handleAddReceivable}
          onCancel={() => setShowReceivableForm(false)}
        />
      )}

      {showAdvanceForm && (
        <AdvanceForm 
          onSubmit={handleAddAdvance}
          onCancel={() => setShowAdvanceForm(false)}
        />
      )}
    </div>
  )
}
