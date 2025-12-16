import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../utils/api'

interface DietLog {
  memberId: string
  memberName: string
  date: string
  deviation: boolean
  imageCount: number
}

const DietExpertDashboard = () => {
  const [pendingReviews, setPendingReviews] = useState(0)
  const [dietLogs, setDietLogs] = useState<DietLog[]>([])
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [dashboardRes, membersRes] = await Promise.all([
          api.getDietDashboard(),
          api.getDietMembers()
        ])

        if (dashboardRes.success) {
          setPendingReviews(dashboardRes.pendingCount || 0)
          const logs = dashboardRes.logs.map((log: any) => ({
            memberId: log.member_id.toString(),
            memberName: log.user_full_name,
            date: new Date(log.log_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
            deviation: log.deviation_flag,
            imageCount: log.attachment_url ? (Array.isArray(log.attachment_url) ? log.attachment_url.length : 0) : 0,
          }))
          setDietLogs(logs)
        }

        if (membersRes.success) {
          setMembers(membersRes.members || [])
        }

      } catch (error) {
        console.error('Error fetching dashboard:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="gradient-success animate-gradient rounded-3xl shadow-2xl p-8 text-white">
        <h1 className="text-4xl font-bold mb-3 flex items-center gap-3">
          <span>🥗</span>
          <span>Diet Expert Dashboard</span>
        </h1>
        <div className="flex items-center gap-3">
          <div className="glass px-6 py-3 rounded-full">
            <p className="text-white font-semibold text-lg flex items-center gap-2">
              <span>📋</span>
              <span>Pending Reviews:</span>
              <span className="text-2xl font-bold">{pendingReviews}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-5 border-b-2 border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span>📝</span>
            <span>Pending Reviews</span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Member
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Deviation
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Images
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">Loading...</td>
                </tr>
              ) : dietLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">No pending reviews</td>
                </tr>
              ) : (
                dietLogs.map((log) => (
                  <tr
                    key={log.memberId}
                    className="hover:bg-gradient-to-r hover:from-green-50 hover:to-blue-50 transition-all duration-200 cursor-pointer"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {log.memberName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                      {log.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {log.deviation ? (
                        <span className="badge badge-orange transition-transform hover:scale-110">
                          <span>⚠️</span>
                          <span>YES</span>
                        </span>
                      ) : (
                        <span className="badge badge-green transition-transform hover:scale-110">
                          <span>✓</span>
                          <span>No</span>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                      <span className="flex items-center gap-2">
                        <span>📸</span>
                        <span>{log.imageCount} image{log.imageCount !== 1 ? 's' : ''}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link
                        to={`/app/diet/review/${log.memberId}`}
                        className="btn btn-primary text-sm px-4 py-2"
                      >
                        <span>👁️</span>
                        <span>Review</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card overflow-hidden mt-8">
        <div className="px-6 py-5 border-b-2 border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span>👥</span>
            <span>My Assigned Members</span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Phone</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Joined</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {members.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-4 text-center text-gray-500">No members assigned.</td></tr>
              ) : (
                members.map((m: any) => (
                  <tr key={m.member_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">{m.user_full_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{m.user_email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{m.user_phone}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(m.program_start_date).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div >
  )
}

export default DietExpertDashboard
