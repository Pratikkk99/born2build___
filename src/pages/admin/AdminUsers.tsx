import { useState, useEffect } from 'react'

import { api } from '../../utils/api'
import AdminHeader from '../../components/AdminHeader'

interface User {
  user_id: number
  user_full_name: string
  user_email: string
  user_phone: string
  user_role: string
  user_status: string
  last_update_dt: string
}

const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([])
  const [expandedUserId, setExpandedUserId] = useState<number | null>(null)
  const [filter, setFilter] = useState<'all' | 'member' | 'trainer' | 'diet' | 'admin'>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.getUsers()
        if (response.success) {
          setUsers(response.users || [])
        }
      } catch (error) {
        console.error('Error fetching users:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

  const getFilteredUsers = () => {
    if (filter === 'all') return users
    if (filter === 'diet') {
      return users.filter(user => user.user_role === 'diet' || user.user_role === 'diet_expert')
    }
    return users.filter(user => user.user_role === filter)
  }

  const getRoleCount = (role: string) => {
    if (role === 'all') return users.length
    if (role === 'diet') {
      return users.filter(user => user.user_role === 'diet' || user.user_role === 'diet_expert').length
    }
    return users.filter(user => user.user_role === role).length
  }

  const getRoleBadgeColor = (role: string, userId: number) => {
    // Use userId to consistently assign colors (so same user always gets same color)
    const colorIndex = userId % 3
    switch (role) {
      case 'member':
        // Consistent colors for members (blue, orange, green)
        const colors = ['bg-blue-100 text-blue-800 border-blue-300', 'bg-orange-100 text-orange-800 border-orange-300', 'bg-green-100 text-green-800 border-green-300']
        return colors[colorIndex]
      case 'trainer':
        return 'bg-purple-100 text-purple-800 border-purple-300'
      case 'diet':
      case 'diet_expert':
        return 'bg-teal-100 text-teal-800 border-teal-300'
      case 'admin':
        return 'bg-purple-100 text-purple-800 border-purple-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'member':
        return 'Member'
      case 'trainer':
        return 'Trainer'
      case 'diet':
      case 'diet_expert':
        return 'Diet Expert'
      case 'admin':
        return 'Admin'
      default:
        return role
    }
  }

  const filteredUsers = getFilteredUsers()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Navigation with Logo */}
      <AdminHeader />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Category Tabs */}
        <div className="mb-6 flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setFilter('all')}
            className={`px-6 py-3 font-medium text-sm transition-all border-b-2 ${filter === 'all'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
          >
            All Users ({getRoleCount('all')})
          </button>
          <button
            onClick={() => setFilter('member')}
            className={`px-6 py-3 font-medium text-sm transition-all border-b-2 ${filter === 'member'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
          >
            Members ({getRoleCount('member')})
          </button>
          <button
            onClick={() => setFilter('trainer')}
            className={`px-6 py-3 font-medium text-sm transition-all border-b-2 ${filter === 'trainer'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
          >
            Trainers ({getRoleCount('trainer')})
          </button>
          <button
            onClick={() => setFilter('diet')}
            className={`px-6 py-3 font-medium text-sm transition-all border-b-2 ${filter === 'diet'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
          >
            Diet Experts ({getRoleCount('diet')})
          </button>
          <button
            onClick={() => setFilter('admin')}
            className={`px-6 py-3 font-medium text-sm transition-all border-b-2 ${filter === 'admin'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
          >
            Admins ({getRoleCount('admin')})
          </button>
        </div>

        {/* User Cards Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-500">Loading users...</div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500">No users found</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map((user) => (
              <div
                key={user.user_id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-100 relative"
              >
                {/* Status Badge */}
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-300">
                    Active
                  </span>
                </div>

                {/* User Name */}
                <h3 className="text-xl font-bold text-gray-800 mb-4 pr-20">
                  {user.user_full_name}
                </h3>

                {/* Role Badge */}
                <div className="mb-4">
                  <span className={`px-3 py-1 rounded-md text-xs font-semibold border ${getRoleBadgeColor(user.user_role, user.user_id)}`}>
                    {getRoleLabel(user.user_role)}
                  </span>
                </div>

                {/* Contact Information */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-lg">📧</span>
                    <span className="text-sm">{user.user_email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-lg">📞</span>
                    <span className="text-sm">{user.user_phone || 'N/A'}</span>
                  </div>
                </div>

                {/* View Details Button */}
                <button
                  onClick={() => setExpandedUserId(expandedUserId === user.user_id ? null : user.user_id)}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  {expandedUserId === user.user_id ? 'Hide Details' : 'View Details'}
                </button>

                {/* Expanded Details */}
                {expandedUserId === user.user_id && (
                  <div className="mt-4 pt-4 border-t border-gray-100 animate-fade-in text-sm text-gray-600">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="font-semibold block text-gray-700">User ID:</span>
                        #{user.user_id}
                      </div>
                      <div>
                        <span className="font-semibold block text-gray-700">Created/Updated:</span>
                        {new Date(user.last_update_dt).toLocaleDateString()}
                      </div>
                      <div className="col-span-2 mt-2">
                        <span className="font-semibold block text-gray-700">Account Status:</span>
                        <span className="capitalize">{user.user_status}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminUsers
