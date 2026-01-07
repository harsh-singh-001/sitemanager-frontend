import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { expenseService } from '../services/expenseService'
import type { ExpenseCreate, Project } from '../types'

interface ExpenseFormProps {
  projects: Project[]
  onSuccess: () => void
  onCancel: () => void
}

export default function ExpenseForm({ projects, onSuccess, onCancel }: ExpenseFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [calculatedAmount, setCalculatedAmount] = useState<number | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ExpenseCreate>()

  // Watch fields for conditional rendering
  const expenseType = watch('expense_type')
  const count = watch('count')
  const ratePerHead = watch('rate_per_head')
  const miscellaneousType = watch('miscellaneous_type')
  const amount = watch('amount')
  const amountPaid = watch('amount_paid')

  // Determine which fields to show based on expense type
  const isLabourOrMistri = expenseType === 'LABOUR' || expenseType === 'MISTRI'
  const isOtherLabourType = ['DAILY_WAGE_LABOUR', 'DAILY_WAGE_MISTRI', 'OVERTIME_LABOUR', 'OVERTIME_MISTRI', 'SUPERVISOR_PAYMENT'].includes(expenseType || '')
  const isEngineer = expenseType === 'ENGINEER'
  const isMiscellaneous = expenseType === 'MISCELLANEOUS'
  const isFood = miscellaneousType === 'Food'
  const isTransportOrDiesel = miscellaneousType === 'Transport Charges'
  const isMaterialBought = miscellaneousType === 'Material Bought'

  // Auto-calculate amount for LABOUR/MISTRI
  useEffect(() => {
    if (isLabourOrMistri && count && ratePerHead) {
      const calculated = count * ratePerHead
      setCalculatedAmount(calculated)
      setValue('amount', calculated)
    } else {
      setCalculatedAmount(null)
    }
  }, [count, ratePerHead, isLabourOrMistri, setValue])

  // Auto-calculate pending for Material Bought
  useEffect(() => {
    if (isMaterialBought && amount && amountPaid !== undefined) {
      const pending = amount - (amountPaid || 0)
      setValue('amount_pending', pending)
    }
  }, [amount, amountPaid, isMaterialBought, setValue])

  const onSubmit = async (data: ExpenseCreate) => {
    try {
      setSubmitting(true)
      setError(null)
      
      // Clean up fields based on expense type
      if (!isLabourOrMistri) {
        delete data.rate_per_head
      }
      
      if (!isLabourOrMistri && !isOtherLabourType && !isFood) {
        delete data.count
      }
      
      if (!isTransportOrDiesel && !isMaterialBought) {
        delete data.quantity
      }
      
      if (!isMaterialBought) {
        delete data.amount_paid
        delete data.amount_pending
      }
      
      if (!isMiscellaneous) {
        delete data.miscellaneous_type
        delete data.material_name
      }
      
      if (!isMaterialBought) {
        delete data.material_name
      }
      
      // Convert needs_attention checkbox to integer (0 or 1)
      if (data.needs_attention) {
        (data as any).needs_attention = 1
      } else {
        delete data.needs_attention
      }
      
      await expenseService.create(data)
      onSuccess()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create expense')
      console.error('Error creating expense:', err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="label text-sm sm:text-base">Project *</label>
        <select
          {...register('project_id', {
            required: 'Project is required',
            valueAsNumber: true,
          })}
          className="input min-h-12 text-base"
        >
          <option value="">Select Project</option>
          {projects.filter(p => p.status === 'ACTIVE').map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        {errors.project_id && <p className="text-red-600 text-sm mt-1">{errors.project_id.message}</p>}
      </div>

      <div>
        <label className="label text-sm sm:text-base">Expense Type *</label>
        <select {...register('expense_type', { required: 'Type is required' })} className="input min-h-12 text-base">
          <option value="">Select Type</option>
          <option value="LABOUR">Labour (Unskilled)</option>
          <option value="MISTRI">Mistri (Skilled)</option>
          <option value="OVERTIME_LABOUR">Overtime Labour</option>
          <option value="OVERTIME_MISTRI">Overtime Mistri</option>
          <option value="DAILY_WAGE_LABOUR">Daily Wage Labour</option>
          <option value="DAILY_WAGE_MISTRI">Daily Wage Mistri</option>
          <option value="SUPERVISOR_PAYMENT">Supervisor Payment</option>
          <option value="CONTRACTOR">Contractor Payment</option>
          <option value="ENGINEER">Engineer Payment</option>
          <option value="MISCELLANEOUS">Miscellaneous</option>
        </select>
        {errors.expense_type && <p className="text-red-600 text-sm mt-1">{errors.expense_type.message}</p>}
      </div>

      {/* CONDITIONAL FIELDS BASED ON EXPENSE TYPE */}
      
      {/* LABOUR / MISTRI: Count + Rate = Auto Amount */}
      {isLabourOrMistri && (
        <div className="border-l-4 border-blue-500 pl-4 bg-blue-50 p-4 rounded-r space-y-4">
          <h3 className="font-semibold text-blue-900 mb-2">Rate-based Calculation</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Number of Workers *</label>
              <input
                type="number"
                {...register('count', {
                  required: isLabourOrMistri ? 'Count is required' : false,
                  min: { value: 1, message: 'Must be at least 1' },
                  valueAsNumber: true,
                })}
                className="input"
                placeholder="e.g., 2"
              />
              {errors.count && <p className="text-red-600 text-sm mt-1">{errors.count.message}</p>}
            </div>

            <div>
              <label className="label">Rate per Head (₹) *</label>
              <input
                type="number"
                step="0.01"
                {...register('rate_per_head', {
                  required: isLabourOrMistri ? 'Rate is required' : false,
                  min: { value: 1, message: 'Rate must be greater than 0' },
                  valueAsNumber: true,
                })}
                className="input"
                placeholder="e.g., 250"
              />
              {errors.rate_per_head && <p className="text-red-600 text-sm mt-1">{errors.rate_per_head.message}</p>}
            </div>
          </div>

          {calculatedAmount !== null && (
            <div className="bg-green-100 border border-green-300 rounded p-3">
              <p className="text-sm text-green-800">
                <strong>Auto-calculated Amount:</strong> ₹{calculatedAmount.toLocaleString()}
                <span className="text-xs ml-2">({count} × ₹{ratePerHead})</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* OTHER LABOUR TYPES: Count + Manual Amount */}
      {isOtherLabourType && (
        <div className="border-l-4 border-purple-500 pl-4 bg-purple-50 p-4 rounded-r space-y-4">
          <div>
            <label className="label">Number of People *</label>
            <input
              type="number"
              {...register('count', {
                required: isOtherLabourType ? 'Count is required' : false,
                min: { value: 1, message: 'Must be at least 1' },
                valueAsNumber: true,
              })}
              className="input"
              placeholder="e.g., 2"
            />
            {errors.count && <p className="text-red-600 text-sm mt-1">{errors.count.message}</p>}
          </div>
        </div>
      )}

      {/* MISCELLANEOUS SECTION */}
      {isMiscellaneous && (
        <div className="border-t-2 border-orange-200 pt-4 mt-4">
          <h3 className="text-lg font-semibold text-orange-900 mb-3 flex items-center">
            <span className="bg-orange-100 rounded-full w-6 h-6 flex items-center justify-center mr-2 text-sm">📋</span>
            Miscellaneous Details
          </h3>

          <div>
            <label className="label">Miscellaneous Type *</label>
            <select {...register('miscellaneous_type', { required: isMiscellaneous ? 'Please select a type' : false })} className="input">
              <option value="">Select Type</option>
              <option value="Transport Charges">Transport Charges</option>
              <option value="Food">Food</option>
              <option value="Material Bought">Material Bought</option>
            </select>
            {errors.miscellaneous_type && <p className="text-red-600 text-sm mt-1">{errors.miscellaneous_type.message}</p>}
          </div>

          {/* Food: Optional count */}
          {isFood && (
            <div className="mt-4">
              <label className="label">Number of People (Optional)</label>
              <input
                type="number"
                {...register('count', { valueAsNumber: true })}
                className="input"
                placeholder="e.g., 2"
              />
              <p className="text-xs text-gray-500 mt-1">How many people did the food serve?</p>
            </div>
          )}

          {/* Transport/Diesel: Optional quantity */}
          {isTransportOrDiesel && (
            <div className="mt-4">
              <label className="label">Quantity (Optional)</label>
              <input
                type="text"
                {...register('quantity')}
                className="input"
                placeholder="e.g., 2L for diesel"
              />
              <p className="text-xs text-gray-500 mt-1">Example: "2L", "50km", etc.</p>
            </div>
          )}

          {/* Engineer Payment: Highlight engineer details */}
          {isEngineer && (
            <div className="mt-4 space-y-4 border-l-4 border-indigo-500 pl-4 bg-indigo-50 p-4 rounded-r">
              <h4 className="font-semibold text-indigo-900">Engineer Payment Details</h4>
              <p className="text-sm text-indigo-700">Enter engineer name in the 'Paid To' field below</p>
            </div>
          )}

          {/* Material Bought: Full tracking */}
          {isMaterialBought && (
            <div className="mt-4 space-y-4 border-l-4 border-red-500 pl-4 bg-red-50 p-4 rounded-r">
              <h4 className="font-semibold text-red-900">Material Purchase Details</h4>
              
              <div>
                <label className="label">Material Name *</label>
                <input
                  type="text"
                  {...register('material_name', { required: isMaterialBought ? 'Material name is required' : false })}
                  className="input"
                  placeholder="e.g., Cement, Steel rods, Nails"
                />
                {errors.material_name && <p className="text-red-600 text-sm mt-1">{errors.material_name.message}</p>}
              </div>

              <div>
                <label className="label">Quantity</label>
                <input
                  type="text"
                  {...register('quantity')}
                  className="input"
                  placeholder="e.g., 50kg, 10 bags, 2 bundles"
                />
                <p className="text-xs text-gray-500 mt-1">Include unit (kg, bags, pieces, etc.)</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Amount Paid (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('amount_paid', {
                      required: isMaterialBought ? 'Amount paid is required' : false,
                      min: { value: 0, message: 'Cannot be negative' },
                      valueAsNumber: true,
                    })}
                    className="input"
                    placeholder="e.g., 3000"
                  />
                  {errors.amount_paid && <p className="text-red-600 text-sm mt-1">{errors.amount_paid.message}</p>}
                </div>

                <div>
                  <label className="label">Pending Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('amount_pending', { valueAsNumber: true })}
                    className="input bg-gray-100"
                    placeholder="Auto-calculated"
                    readOnly
                  />
                  <p className="text-xs text-gray-500 mt-1">Auto: Total - Paid</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div>
        <label className="label">Description *</label>
        <textarea
          {...register('description', { required: 'Description is required' })}
          className="input"
          rows={3}
          placeholder="e.g., Daily wages for construction workers"
        />
        {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>}
      </div>

      {/* Amount field - disabled for LABOUR/MISTRI (auto-calculated) */}
      <div>
        <label className="label">
          {isLabourOrMistri ? 'Total Amount (₹) - Auto-calculated' : 'Amount (₹) *'}
        </label>
        <input
          type="number"
          step="0.01"
          {...register('amount', {
            required: !isLabourOrMistri ? 'Amount is required' : false,
            min: { value: 1, message: 'Amount must be greater than 0' },
            valueAsNumber: true,
          })}
          className={`input ${isLabourOrMistri ? 'bg-gray-100' : ''}`}
          placeholder={isMaterialBought ? "e.g., 5000 (total material cost)" : "e.g., 12000"}
          readOnly={isLabourOrMistri}
        />
        {errors.amount && <p className="text-red-600 text-sm mt-1">{errors.amount.message}</p>}
        {isMaterialBought && <p className="text-xs text-gray-500 mt-1">Enter the total cost of material</p>}
      </div>

      <div>
        <label className="label">Payment Mode *</label>
        <select {...register('payment_mode', { required: 'Payment mode is required' })} className="input">
          <option value="">Select Mode</option>
          <option value="CASH">Cash</option>
          <option value="ONLINE">Online</option>
          <option value="CHEQUE">Cheque</option>
          <option value="RTGS">RTGS</option>
        </select>
        {errors.payment_mode && <p className="text-red-600 text-sm mt-1">{errors.payment_mode.message}</p>}
      </div>

      <div>
        <label className="label">Paid To *</label>
        <input
          type="text"
          {...register('paid_to', { required: 'Recipient name is required' })}
          className="input"
          placeholder="e.g., Contractor Ram Kumar"
        />
        {errors.paid_to && <p className="text-red-600 text-sm mt-1">{errors.paid_to.message}</p>}
      </div>

      <div>
        <label className="label">Date (Optional - defaults to today)</label>
        <input type="date" {...register('date')} className="input" />
      </div>

      {/* Supervisor Notes - for attendance/payment issues */}
      <div>
        <label className="label">Supervisor Notes (Optional)</label>
        <textarea
          {...register('notes')}
          className="input resize-y min-h-[80px]"
          placeholder="e.g., Worker worked half day but took full payment, Labour Ram left early but paid full amount"
          rows={3}
        />
        <p className="text-xs text-gray-500 mt-1">Track attendance issues, payment discrepancies, or supervisor remarks</p>
      </div>

      {/* Issue Flagging - for Owner Review */}
      <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
        <input
          type="checkbox"
          {...register('needs_attention')}
          id="needs_attention"
          className="mt-1 h-5 w-5 text-amber-600 rounded focus:ring-amber-500"
        />
        <div className="flex-1">
          <label htmlFor="needs_attention" className="font-medium text-sm text-amber-900 cursor-pointer">
            🚩 Needs Owner Attention
          </label>
          <p className="text-xs text-amber-700 mt-1">
            Check this if the expense requires owner review (e.g., half-day work with full payment, disputes, quality issues, unusual expenses)
          </p>
        </div>
      </div>

      <div className="flex gap-2 sm:gap-3 pt-4 flex-col sm:flex-row">
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary flex-1 min-h-12 text-sm sm:text-base"
        >
          {submitting ? 'Adding...' : 'Add Expense'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary flex-1 min-h-12 text-sm sm:text-base"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
