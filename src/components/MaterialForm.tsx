import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { materialService } from '../services/materialService'
import type { MaterialCreate, Project } from '../types'

interface MaterialFormProps {
  projects: Project[]
  onSuccess: () => void
  onCancel: () => void
}

export default function MaterialForm({ projects, onSuccess, onCancel }: MaterialFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<MaterialCreate>({
    defaultValues: {
      payment_made: 0,
    },
  })

  const quantity = watch('quantity')
  const ratePerUnit = watch('rate_per_unit')
  const totalAmount = (Number(quantity) || 0) * (Number(ratePerUnit) || 0)

  const onSubmit = async (data: MaterialCreate) => {
    try {
      setSubmitting(true)
      setError(null)
      await materialService.create(data)
      onSuccess()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create material record')
      console.error('Error creating material:', err)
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
        <label className="label">Project *</label>
        <select
          {...register('project_id', {
            required: 'Project is required',
            valueAsNumber: true,
          })}
          className="input"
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
        <label className="label">Material Type *</label>
        <select {...register('material_type', { required: 'Type is required' })} className="input">
          <option value="">Select Type</option>
          <option value="CEMENT">Cement</option>
          <option value="SAND">Sand</option>
          <option value="BRICKS">Bricks</option>
          <option value="STEEL">Steel</option>
          <option value="GRAVEL">Gravel</option>
          <option value="STONE">Stone</option>
          <option value="OTHER">Other</option>
        </select>
        {errors.material_type && <p className="text-red-600 text-sm mt-1">{errors.material_type.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Quantity *</label>
          <input
            type="number"
            step="0.01"
            {...register('quantity', {
              required: 'Quantity is required',
              min: { value: 0.01, message: 'Quantity must be greater than 0' },
              valueAsNumber: true,
            })}
            className="input"
            placeholder="e.g., 100"
          />
          {errors.quantity && <p className="text-red-600 text-sm mt-1">{errors.quantity.message}</p>}
        </div>

        <div>
          <label className="label">Unit *</label>
          <select {...register('unit', { required: 'Unit is required' })} className="input">
            <option value="">Select</option>
            <option value="BAG">Bag</option>
            <option value="CUBIC_METER">Cubic Meter</option>
            <option value="TONNE">Tonne</option>
            <option value="BRASS">Brass</option>
            <option value="KG">Kg</option>
            <option value="TRUCK">Truck</option>
            <option value="OTHER">Other</option>
          </select>
          {errors.unit && <p className="text-red-600 text-sm mt-1">{errors.unit.message}</p>}
        </div>
      </div>

      <div>
        <label className="label">Rate per Unit (₹) *</label>
        <input
          type="number"
          step="0.01"
          {...register('rate_per_unit', {
            required: 'Rate is required',
            min: { value: 0.01, message: 'Rate must be greater than 0' },
            valueAsNumber: true,
          })}
          className="input"
          placeholder="e.g., 400"
        />
        {errors.rate_per_unit && <p className="text-red-600 text-sm mt-1">{errors.rate_per_unit.message}</p>}
      </div>

      {totalAmount > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-sm text-blue-900">
            <span className="font-semibold">Total Amount:</span> ₹{totalAmount.toLocaleString('en-IN')}
          </p>
        </div>
      )}

      <div>
        <label className="label">Supplier *</label>
        <input
          type="text"
          {...register('supplier', { required: 'Supplier name is required' })}
          className="input"
          placeholder="e.g., Ambuja Cement Depot"
        />
        {errors.supplier && <p className="text-red-600 text-sm mt-1">{errors.supplier.message}</p>}
      </div>

      <div>
        <label className="label">Vehicle Number (Optional)</label>
        <input
          type="text"
          {...register('vehicle_no')}
          className="input"
          placeholder="e.g., BR01AB1234"
        />
      </div>

      <div>
        <label className="label">Payment Made (₹)</label>
        <input
          type="number"
          step="0.01"
          {...register('payment_made', {
            min: { value: 0, message: 'Payment cannot be negative' },
            valueAsNumber: true,
          })}
          className="input"
          placeholder="e.g., 30000"
        />
        {errors.payment_made && <p className="text-red-600 text-sm mt-1">{errors.payment_made.message}</p>}
      </div>

      <div>
        <label className="label">Date (Optional - defaults to today)</label>
        <input type="date" {...register('date')} className="input" />
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary flex-1"
        >
          {submitting ? 'Adding...' : 'Add Material'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary flex-1"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
