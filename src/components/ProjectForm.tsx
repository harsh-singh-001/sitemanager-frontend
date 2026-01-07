import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { projectService } from '../services/projectService'
import type { ProjectCreate } from '../types'

interface ProjectFormProps {
  onSuccess: () => void
  onCancel: () => void
}

export default function ProjectForm({ onSuccess, onCancel }: ProjectFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectCreate>({
    defaultValues: {
      status: 'ACTIVE',
    },
  })

  const onSubmit = async (data: ProjectCreate) => {
    try {
      setSubmitting(true)
      setError(null)
      await projectService.create(data)
      onSuccess()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create project')
      console.error('Error creating project:', err)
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
        <label className="label">Project Name *</label>
        <input
          type="text"
          {...register('name', { required: 'Project name is required' })}
          className="input"
          placeholder="e.g., Patna Highway Bridge"
        />
        {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label className="label">Location *</label>
        <input
          type="text"
          {...register('location', { required: 'Location is required' })}
          className="input"
          placeholder="e.g., Patna"
        />
        {errors.location && <p className="text-red-600 text-sm mt-1">{errors.location.message}</p>}
      </div>

      <div>
        <label className="label">Budget (₹) *</label>
        <input
          type="number"
          step="0.01"
          {...register('budget', {
            required: 'Budget is required',
            min: { value: 1, message: 'Budget must be greater than 0' },
          })}
          className="input"
          placeholder="e.g., 50000000"
        />
        {errors.budget && <p className="text-red-600 text-sm mt-1">{errors.budget.message}</p>}
      </div>

      <div>
        <label className="label">Status</label>
        <select {...register('status')} className="input">
          <option value="ACTIVE">Active</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary flex-1"
        >
          {submitting ? 'Creating...' : 'Create Project'}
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
