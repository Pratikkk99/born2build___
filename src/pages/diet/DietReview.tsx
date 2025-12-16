import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../../utils/api'

const DietReview = () => {
  const { memberId } = useParams<{ memberId: string }>()
  const navigate = useNavigate()
  const [member, setMember] = useState<{ name: string } | null>(null)
  const [dietLogs, setDietLogs] = useState<any[]>([])
  const [selectedLogId, setSelectedLogId] = useState<number | null>(null)
  const [review, setReview] = useState({
    nutritionScore: 7,
    comments: '',
    pointsAwarded: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!memberId) return
      try {
        const logsRes = await api.getMemberDietLogs(memberId)

        if (logsRes.success) {
          setDietLogs(logsRes.logs)

          if (logsRes.logs.length > 0) {
            setSelectedLogId(logsRes.logs[0].diet_log_id)
            setMember({ name: logsRes.logs[0].user_full_name || 'Member' })
          } else {
            // No logs, fetch member info to display name at least
            try {
              const memsRes = await api.getDietMembers()
              if (memsRes.success) {
                const m = memsRes.members.find((m: any) => (m.member_id?.toString() || m.user_id?.toString()) === memberId)
                if (m) setMember({ name: m.user_full_name || m.full_name })
                else setMember({ name: 'Member (No Logs)' })
              }
            } catch (e) {
              console.error("Error fetching member details for empty logs", e)
              setMember({ name: 'Member' })
            }
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [memberId])

  const selectedLog = dietLogs.find(log => log.diet_log_id === selectedLogId)

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setReview({
      ...review,
      [e.target.name]: e.target.value,
    })
  }

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setReview({
      ...review,
      nutritionScore: parseInt(e.target.value),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedLogId) {
      alert('Please select a diet log to review')
      return
    }

    try {
      const response = await api.submitDietReview({
        dietLogId: selectedLogId,
        comments: review.comments,
        nutritionScore: review.nutritionScore,
        pointsAwarded: review.pointsAwarded,
      })

      if (response.success) {
        alert('Nutrition review saved successfully!')
        navigate('/app/diet/dashboard')
      } else {
        alert(response.error || 'Failed to save review')
      }
    } catch (error) {
      console.error('Error submitting review:', error)
      alert('Failed to save review. Please try again.')
    }
  }

  if (loading || !member) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Diet Review</h1>

        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-xl font-semibold text-gray-700">Member: {member.name}</h2>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Diet Logs</h3>

          {dietLogs.length > 0 ? (
            <>
              <select
                value={selectedLogId || ''}
                onChange={(e) => setSelectedLogId(parseInt(e.target.value))}
                className="w-full mb-4 px-4 py-2 border border-gray-300 rounded-lg"
              >
                {dietLogs.map((log) => (
                  <option key={log.diet_log_id} value={log.diet_log_id}>
                    {new Date(log.log_date).toLocaleDateString()} - {log.deviation_flag ? 'Deviation' : 'On Track'}
                  </option>
                ))}
              </select>

              {selectedLog && (
                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div>
                    <span className="font-medium text-gray-700">Date: </span>
                    <span className="text-gray-600">{new Date(selectedLog.log_date).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Deviation: </span>
                    {selectedLog.deviation_flag ? (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                        YES
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                        No
                      </span>
                    )}
                  </div>
                  {selectedLog.meals && (
                    <div>
                      <span className="font-medium text-gray-700">Meals: </span>
                      <div className="mt-2 space-y-1">
                        {selectedLog.meals.breakfast && <div>Breakfast: {selectedLog.meals.breakfast}</div>}
                        {selectedLog.meals.lunch && <div>Lunch: {selectedLog.meals.lunch}</div>}
                        {selectedLog.meals.dinner && <div>Dinner: {selectedLog.meals.dinner}</div>}
                      </div>
                    </div>
                  )}
                  <div>
                    <span className="font-medium text-gray-700">Meal Photos: </span>
                    <div className="flex gap-2 mt-2">
                      {selectedLog.attachment_url && Array.isArray(selectedLog.attachment_url) && selectedLog.attachment_url.length > 0 ? (
                        selectedLog.attachment_url.map((_url: string, index: number) => (
                          <div
                            key={index}
                            className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center text-2xl"
                          >
                            📷
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-500">No images</span>
                      )}
                    </div>
                  </div>
                  {selectedLog.dietitian_comments && (
                    <div>
                      <span className="font-medium text-gray-700">Previous Comments: </span>
                      <span className="text-gray-600">{selectedLog.dietitian_comments}</span>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="bg-gray-50 p-4 rounded-lg text-gray-600">No diet logs available</div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nutrition Score (1–10): {review.nutritionScore}
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={review.nutritionScore}
              onChange={handleScoreChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Poor</span>
              <span>Excellent</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comments:
            </label>
            <textarea
              name="comments"
              value={review.comments}
              onChange={handleChange}
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter your nutrition review comments..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Points Awarded:
            </label>
            <input
              type="number"
              min="0"
              value={review.pointsAwarded}
              onChange={(e) => setReview({ ...review, pointsAwarded: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter points to award"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/app/diet/dashboard')}
              className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Save Nutrition Review
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DietReview
