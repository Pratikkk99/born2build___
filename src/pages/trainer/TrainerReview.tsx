import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../../utils/api'

const TrainerReview = () => {
  const { memberId } = useParams<{ memberId: string }>()
  const navigate = useNavigate()
  const [member, setMember] = useState<{ name: string } | null>(null)
  const [workoutLogs, setWorkoutLogs] = useState<any[]>([])
  const [selectedLogId, setSelectedLogId] = useState<number | null>(null)
  const [review, setReview] = useState({
    comments: '',
    pointsAwarded: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      if (!memberId) return
      try {
        const [membersRes, logsRes] = await Promise.all([
          api.getTrainerMembers(),
          api.getMemberWorkoutLogs(memberId)
        ])

        if (membersRes.success) {
          const memberData = membersRes.members.find((m: any) => (m.member_id?.toString() || m.user_id?.toString()) === memberId)
          if (memberData) {
            setMember({ name: memberData.user_full_name || memberData.full_name })
          } else {
            // Fallback if not found in list (e.g. direct link access)
            setMember({ name: 'Member' })
          }
        }

        if (logsRes.success && logsRes.logs.length > 0) {
          setWorkoutLogs(logsRes.logs)
          setSelectedLogId(logsRes.logs[0].workout_log_id)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [memberId])

  const selectedLog = workoutLogs.find(log => log.workout_log_id === selectedLogId)

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setReview({
      ...review,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedLogId) {
      alert('Please select a workout log to review')
      return
    }

    try {
      const response = await api.submitTrainerReview({
        workoutLogId: selectedLogId,
        comments: review.comments,
        pointsAwarded: review.pointsAwarded,
      })

      if (response.success) {
        alert('Review submitted successfully!')
        navigate('/app/trainer/dashboard')
      } else {
        alert(response.error || 'Failed to submit review')
      }
    } catch (error) {
      console.error('Error submitting review:', error)
      alert('Failed to submit review. Please try again.')
    }
  }

  if (loading || !member) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Trainer Review</h1>

        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-xl font-semibold text-gray-700">Member: {member.name}</h2>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Workout Logs</h3>

          {workoutLogs.length > 0 ? (
            <>
              <select
                value={selectedLogId || ''}
                onChange={(e) => setSelectedLogId(parseInt(e.target.value))}
                className="w-full mb-4 px-4 py-2 border border-gray-300 rounded-lg"
              >
                {workoutLogs.map((log) => (
                  <option key={log.workout_log_id} value={log.workout_log_id}>
                    {new Date(log.log_date).toLocaleDateString()} - {log.completed_flag ? 'Completed' : 'Not Completed'}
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
                    <span className="font-medium text-gray-700">Energy Level: </span>
                    <span className="text-primary-600 font-bold">{selectedLog.energy_level || 'N/A'}/10</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Injury Report: </span>
                    <span className="text-gray-600">{selectedLog.injury_report || 'None'}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Workout Completed: </span>
                    <span className="text-gray-600">{selectedLog.completed_flag ? 'Yes' : 'No'}</span>
                  </div>
                  {selectedLog.trainer_comments && (
                    <div>
                      <span className="font-medium text-gray-700">Previous Comments: </span>
                      <span className="text-gray-600">{selectedLog.trainer_comments}</span>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="bg-gray-50 p-4 rounded-lg text-gray-600">No workout logs available</div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trainer Comments:
            </label>
            <textarea
              name="comments"
              value={review.comments}
              onChange={handleChange}
              rows={5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter your comments about the workout..."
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
              onClick={() => navigate('/app/trainer/dashboard')}
              className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Submit Trainer Review
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TrainerReview

