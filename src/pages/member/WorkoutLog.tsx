import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { format } from 'date-fns'
import { api } from '../../utils/api'

const WorkoutLog = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    workoutCompleted: '',
    energyLevel: 5,
    injuryNotes: '',
  })
  const [mediaFiles, setMediaFiles] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleEnergyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      energyLevel: parseInt(e.target.value),
    })
  }

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setMediaFiles([...mediaFiles, ...files])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const attachments: string[] = []

      const response = await api.submitWorkoutLog({
        logDate: new Date().toISOString(),
        completedFlag: formData.workoutCompleted !== 'missed',
        energyLevel: formData.energyLevel ? parseInt(formData.energyLevel.toString()) : null,
        injuryReport: formData.injuryNotes || null,
        attachments: attachments.length > 0 ? attachments : null,
        notes: null,
      })

      if (response.success) {
        navigate('/app/member/dashboard')
      } else {
        alert(response.error || 'Failed to submit workout log')
      }
    } catch (error) {
      console.error('Error submitting workout log:', error)
      alert('Failed to submit workout log. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-800 tracking-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Workout Log
            </span>
          </h1>
          <p className="text-gray-500 font-medium mt-1">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <Link
          to="/app/member/history"
          className="btn bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 shadow-sm"
        >
          <span>📜</span> View History
        </Link>
      </div>

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-indigo-600"></div>

        <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-10">

          {/* Workout Status */}
          <div className="space-y-4">
            <label className="block text-xl font-bold text-gray-800">
              Did you complete your workout?
            </label>
            <div className="grid grid-cols-3 gap-4">
              {[
                { value: 'full', label: 'Compete', emoji: '🔥', color: 'bg-green-50 border-green-200 text-green-700 peer-checked:bg-green-100 peer-checked:border-green-500' },
                { value: 'partial', label: 'Partial', emoji: '⚠️', color: 'bg-yellow-50 border-yellow-200 text-yellow-700 peer-checked:bg-yellow-100 peer-checked:border-yellow-500' },
                { value: 'missed', label: 'Missed', emoji: '💤', color: 'bg-red-50 border-red-200 text-red-700 peer-checked:bg-red-100 peer-checked:border-red-500' }
              ].map((option) => (
                <label key={option.value} className="cursor-pointer group">
                  <input
                    type="radio"
                    name="workoutCompleted"
                    value={option.value}
                    checked={formData.workoutCompleted === option.value}
                    onChange={handleChange}
                    className="hidden peer"
                    required
                  />
                  <div className={`
                            h-full p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-2
                            hover:shadow-md ${option.color}
                            peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-blue-500
                        `}>
                    <span className="text-3xl group-hover:scale-125 transition-transform">{option.emoji}</span>
                    <span className="font-bold">{option.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Energy Level */}
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <label className="block text-lg font-bold text-gray-800 mb-4 flex justify-between">
                <span>Energy Level</span>
                <span className="text-blue-600">{formData.energyLevel}/10</span>
              </label>
              <input
                type="range"
                name="energyLevel"
                min="1"
                max="10"
                value={formData.energyLevel}
                onChange={handleEnergyChange}
                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-2 font-bold uppercase tracking-wider">
                <span>😴 Lethargic</span>
                <span>⚡ Unstoppable</span>
              </div>
            </div>

            {/* Upload */}
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-center">
              <label className="block text-lg font-bold text-gray-800 mb-4">
                Upload Proof
              </label>
              <label className="flex-1 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center p-6 cursor-pointer hover:border-blue-400 hover:bg-white transition-all group">
                <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">📎</span>
                <span className="font-medium text-gray-500 group-hover:text-blue-600">Click to upload Video/Pic</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleMediaUpload}
                  className="hidden"
                />
              </label>
              {mediaFiles.length > 0 && (
                <div className="mt-3 text-center">
                  <span className="badge badge-blue">{mediaFiles.length} files selected</span>
                </div>
              )}
            </div>
          </div>

          {/* Injury Notes */}
          <div className="space-y-3">
            <label className="block text-lg font-bold text-gray-800">
              Injury / Pain Report
            </label>
            <textarea
              name="injuryNotes"
              value={formData.injuryNotes}
              onChange={handleChange}
              rows={3}
              className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-xl focus:bg-white focus:border-red-400 focus:ring-4 focus:ring-red-400/10 transition-all font-medium placeholder-gray-400"
              placeholder="Feeling any pain or discomfort? Let your trainer know..."
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xl py-5 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 font-bold tracking-wide flex items-center justify-center gap-3"
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin text-2xl">⏳</span>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>💪</span>
                <span>Submit Workout Log</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default WorkoutLog
