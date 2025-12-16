import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { format } from 'date-fns'
import { api } from '../../utils/api'

const DietLog = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    breakfast: '',
    lunch: '',
    dinner: '',
    deviation: 'no',
    notes: '',
  })
  const [images, setImages] = useState<{ [key: string]: File[] }>({
    breakfast: [],
    lunch: [],
    dinner: [],
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleImageUpload = (meal: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setImages({
        ...images,
        [meal]: [...images[meal], ...files],
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const meals = {
        breakfast: formData.breakfast,
        lunch: formData.lunch,
        dinner: formData.dinner,
      }
      const attachmentUrls: string[] = []

      const response = await api.submitDietLog({
        logDate: new Date().toISOString(),
        meals,
        deviationFlag: formData.deviation === 'yes',
        attachmentUrl: attachmentUrls.length > 0 ? attachmentUrls : null,
        notes: formData.notes,
      })

      if (response.success) {
        // Show success message (could be a toast in real app)
        // Reset or redirect
        navigate('/app/member/dashboard')
      } else {
        alert(response.error || 'Failed to submit diet log')
      }
    } catch (error) {
      console.error('Error submitting diet log:', error)
      alert('Failed to submit diet log. Please try again.')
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
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-500">
              Diet Log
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
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-teal-500"></div>

        <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-10">

          {/* Meal Sections */}
          <div className="space-y-8">
            {['breakfast', 'lunch', 'dinner'].map((meal) => (
              <div key={meal} className="group transition-all duration-300 hover:bg-gray-50 p-6 rounded-2xl border border-transparent hover:border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 rounded-xl ${meal === 'breakfast' ? 'bg-orange-100 text-orange-600' :
                      meal === 'lunch' ? 'bg-green-100 text-green-600' :
                        'bg-indigo-100 text-indigo-600'
                    }`}>
                    {meal === 'breakfast' ? '🌅' : meal === 'lunch' ? '☀️' : '🌙'}
                  </div>
                  <label className="text-xl font-bold text-gray-800 capitalize">
                    {meal}
                  </label>
                </div>

                <textarea
                  name={meal}
                  value={(formData as any)[meal]}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-xl focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all font-medium text-gray-700 placeholder-gray-400 resize-none"
                  placeholder={`What did you have for ${meal}?`}
                />

                <div className="mt-3 flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg bg-white border border-gray-200 shadow-sm hover:shadow-md hover:border-green-300 transition-all group/btn">
                    <span className="text-lg group-hover/btn:scale-110 transition-transform">📷</span>
                    <span className="text-sm font-semibold text-gray-600">Add Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleImageUpload(meal, e)}
                      className="hidden"
                    />
                  </label>
                  {images[meal].length > 0 && (
                    <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      {images[meal].length} added
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-gray-100">
            {/* Deviation */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700 uppercase tracking-wide">
                Did you deviate from the plan?
              </label>
              <div className="relative">
                <select
                  name="deviation"
                  value={formData.deviation}
                  onChange={handleChange}
                  className="w-full pl-5 pr-10 py-4 bg-gray-50 border-2 border-gray-100 rounded-xl appearance-none focus:bg-white focus:border-orange-400 focus:ring-4 focus:ring-orange-400/10 transition-all font-bold text-gray-700 cursor-pointer"
                >
                  <option value="no">No, I stuck to the plan! ✨</option>
                  <option value="yes">Yes, accidentally... ⚠️</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-xl">
                  {formData.deviation === 'no' ? '😇' : '😅'}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700 uppercase tracking-wide">
                Additional Notes
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-xl focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-400/10 transition-all font-medium"
                  placeholder="Feeling great? Bloated?"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn bg-gradient-to-r from-green-600 to-teal-600 text-white text-xl py-5 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 font-bold tracking-wide flex items-center justify-center gap-3"
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin text-2xl">⏳</span>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>✅</span>
                <span>Submit Daily Log</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default DietLog
