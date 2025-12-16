import { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { api } from '../../utils/api'

const ViewProgress = () => {
  const [weightData, setWeightData] = useState<any[]>([])
  const [adherenceData, setAdherenceData] = useState<any[]>([])
  const [energyData, setEnergyData] = useState<any[]>([])
  const [checkInData, setCheckInData] = useState<any[]>([])
  const [feedbackData, setFeedbackData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const response = await api.getProgress()
        if (response.success) {
          // Transform weight data
          const weight = response.weightData.map((item: any, index: number) => ({
            week: `Week ${index + 1}`,
            weight: item.weight,
          }))
          setWeightData(weight.length > 0 ? weight : [])

          // Transform adherence data
          const adherence = response.adherenceData.map((item: any, index: number) => ({
            week: `Week ${index + 1}`,
            diet: item.adherence || 0,
            workout: item.score || 0,
          }))
          setAdherenceData(adherence.length > 0 ? adherence : [])

          // Transform energy data
          const energy = response.energyData.map((item: any, index: number) => ({
            week: `Week ${index + 1}`,
            energy: item.energy || 0,
          }))
          setEnergyData(energy.length > 0 ? energy : [])

          setCheckInData(response.checkInData || [])
          setFeedbackData(response.feedback || [])
        }
      } catch (error) {
        console.error('Error fetching progress:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchProgress()
  }, [])

  const handleDownloadPDF = () => {
    alert('PDF download functionality - to be implemented')
  }

  const handleExportCSV = () => {
    alert('CSV export functionality - to be implemented')
  }

  if (loading) {
    return <div className="text-center py-8">Loading progress data...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">View My Progress</h1>
        <div className="flex gap-3">
          <button
            onClick={handleDownloadPDF}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Download PDF
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Export CSV
          </button>
        </div>
      </div>

      {weightData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">📈 Weight Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weightData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="weight" stroke="#0054a6" strokeWidth={2} name="Weight (kg)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {adherenceData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">🔥 Diet Adherence % vs Workout Success %</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={adherenceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="diet" fill="#10b981" name="Diet Adherence %" />
              <Bar dataKey="workout" fill="#3b82f6" name="Workout Success %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {energyData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">📉 Energy Levels Over Time</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={energyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="energy" stroke="#f59e0b" strokeWidth={2} name="Energy Level" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Expert Feedback Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">💬 Recent Expert Feedback</h2>
        {feedbackData.length > 0 ? (
          <div className="space-y-4">
            {feedbackData.map((fb: any, index: number) => (
              <div key={index} className={`p-4 rounded-lg border-l-4 ${fb.type === 'Diet' ? 'bg-green-50 border-green-500' : 'bg-blue-50 border-blue-500'}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded ${fb.type === 'Diet' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                    {fb.type} Feedback
                  </span>
                  <span className="text-sm text-gray-500">{new Date(fb.log_date).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-700 italic">"{fb.comments}"</p>
                {fb.score && (
                  <div className="mt-2 text-sm font-medium text-gray-600">
                    Nutrition Score: <span className="text-gray-900">{fb.score}/10</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 italic text-center py-4">No expert feedback received yet.</p>
        )}
      </div>

      {checkInData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Weekly Check-in Summary</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Week
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {checkInData.map((checkIn: any, index: number) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {checkIn.week || `Week ${index + 1}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {checkIn.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {checkIn.status === 'Completed' ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Completed
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {checkIn.notes || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {weightData.length === 0 && adherenceData.length === 0 && energyData.length === 0 && (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600">No progress data available yet. Start logging your diet and workouts to see your progress!</p>
        </div>
      )}
    </div>
  )
}

export default ViewProgress
