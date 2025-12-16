import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../utils/api'

interface Member {
  id: string
  name: string
  diet: boolean
  workout: boolean
  flags: string[]
}

const TrainerDashboard = () => {
  const [filter, setFilter] = useState<'today' | 'week' | 'missing'>('today')
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await api.getTrainerDashboard()
        if (response.success) {
          const memberList = response.members.map((m: any) => ({
            id: m.member_id.toString(),
            name: m.user_full_name,
            diet: m.diet_logged,
            workout: m.workout_logged,
            flags: [],
          }))
          setMembers(memberList)
        }
      } catch (error) {
        console.error('Error fetching members:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchMembers()
  }, [])

  const getFilteredMembers = () => {
    if (filter === 'missing') {
      return members.filter(m => !m.diet || !m.workout)
    }
    return members
  }

  const getStatusIcon = (status: boolean) => {
    return status ? '✔' : '✖'
  }

  const getStatusColor = (status: boolean) => {
    return status ? 'text-green-600' : 'text-red-600'
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="gradient-energy animate-gradient rounded-3xl shadow-2xl p-8 text-white">
        <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
          <span>🏋️</span>
          <span>Trainer Dashboard</span>
        </h1>
        <p className="text-white/90 text-lg">Monitor your members' progress and provide guidance</p>
      </div>

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Member Overview</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setFilter('today')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${filter === 'today'
              ? 'bg-gradient-to-r from-b2b-orange to-b2b-coral text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md hover:shadow-lg'
              }`}
          >
            Today
          </button>
          <button
            onClick={() => setFilter('week')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${filter === 'week'
              ? 'bg-gradient-to-r from-b2b-orange to-b2b-coral text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md hover:shadow-lg'
              }`}
          >
            Week
          </button>
          <button
            onClick={() => setFilter('missing')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${filter === 'missing'
              ? 'bg-gradient-to-r from-b2b-orange to-b2b-coral text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md hover:shadow-lg'
              }`}
          >
            Missing Only
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Member
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Diet
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Workout
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Flags
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">Loading...</td>
                </tr>
              ) : getFilteredMembers().length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">No members found</td>
                </tr>
              ) : (
                getFilteredMembers().map((member) => (
                  <tr
                    key={member.id}
                    className="hover:bg-gradient-to-r hover:from-orange-50 hover:to-coral-50 transition-all duration-200 cursor-pointer"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {member.name}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold text-xl ${getStatusColor(member.diet)}`}>
                      {getStatusIcon(member.diet)}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold text-xl ${getStatusColor(member.workout)}`}>
                      {getStatusIcon(member.workout)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-2">
                        {member.flags.map((flag, index) => (
                          <span
                            key={index}
                            className={`px-3 py-1 text-xs font-semibold rounded-full transition-transform hover:scale-110 ${flag === 'Excellent'
                              ? 'badge-green'
                              : flag === 'Low Energy' || flag === 'Missed meals'
                                ? 'badge-orange'
                                : 'bg-red-100 text-red-800 border border-red-300'
                              }`}
                          >
                            {flag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link
                        to={`/app/trainer/review/${member.id}`}
                        className="btn btn-primary text-sm px-4 py-2"
                      >
                        <span>👁️</span>
                        <span>View Logs</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default TrainerDashboard
