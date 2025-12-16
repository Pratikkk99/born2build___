import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { api } from '../../utils/api'

const MemberDashboard = () => {
  const [user, setUser] = useState<{ name: string } | null>(null)
  const [streak, setStreak] = useState(0)
  const [points, setPoints] = useState(0)
  const [todayStatus, setTodayStatus] = useState({
    diet: 'pending',
    workout: 'pending',
    checkIn: 'due',
  })

  const [latestFeedback] = useState(
    "No feedback yet – complete your logs to receive trainer updates."
  )

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }

    const checkOnboarding = async () => {
      try {
        const response = await api.getMemberProfile()
        if (response.success && response.profile) {
          if (!response.profile.onboarding_completed) {
            window.location.href = '/app/member/onboarding'
          }
        }
      } catch (error) {
        console.error('Error checking onboarding:', error)
      }
    }

    const fetchStats = async () => {
      try {
        const response = await api.getMemberStats()
        if (response.success) {
          setPoints(response.points)
          setStreak(response.streak)
          if (response.todayStatus) {
            setTodayStatus(prev => ({
              ...prev,
              ...response.todayStatus
            }))
          }
        }
      } catch (error) {
        console.error('Error fetching stats:', error)
      }
    }

    checkOnboarding()
    fetchStats()
  }, [])

  const getStatusBadge = (status: string) => {
    if (status === 'done') {
      return <span className="badge badge-green">✓ Done</span>
    } else if (status === 'pending') {
      return <span className="badge badge-orange">⏳ Pending</span>
    } else {
      return <span className="badge badge-blue">📅 Due in 2 days</span>
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="gradient-vibrant animate-gradient rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}
        ></div>
        <div className="flex justify-between items-start relative z-10">
          <div className="animate-slide-in-left">
            <h1 className="text-4xl font-bold mb-3">
              Welcome {user?.name || 'Member'}! <span className="text-sm opacity-80">— Member Dashboard</span>
            </h1>
            <p className="text-white/90 font-medium text-lg">
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          <div className="text-right animate-slide-in-right">
            <div className="glass p-4 rounded-2xl mb-3 hover:scale-105 transition-transform">
              <div className="flex items-center gap-3">
                <span className="text-4xl animate-float">🔥</span>
                <div>
                  <div className="text-sm opacity-90">Streak</div>
                  <div className="text-3xl font-bold">{streak} Days</div>
                </div>
              </div>
            </div>
            <div className="glass p-4 rounded-2xl hover:scale-105 transition-transform">
              <div className="flex items-center gap-3">
                <span className="text-4xl animate-float">⭐</span>
                <div>
                  <div className="text-sm opacity-90">Points</div>
                  <div className="text-3xl font-bold">{points}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Tasks */}
      <div className="card card-interactive">
        <h2 className="text-3xl font-black mb-6 text-gradient-primary">Today's Tasks</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            to="/app/member/diet-log"
            className="card gradient-success text-white hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 group"
          >
            <div className="text-6xl mb-4 group-hover:scale-125 transition-transform">🍽️</div>
            <div className="font-bold text-2xl mb-2">Log Diet</div>
            <div className="text-white/80">Track your meals</div>
          </Link>

          <Link
            to="/app/member/workout-log"
            className="card gradient-primary text-white hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 group"
          >
            <div className="text-6xl mb-4 group-hover:scale-125 transition-transform">💪</div>
            <div className="font-bold text-2xl mb-2">Log Workout</div>
            <div className="text-white/80">Record your training</div>
          </Link>

          {/* UPDATED: Weekly Check-In Link */}
          <Link
            to="/app/member/weekly-checkin"
            className="card gradient-energy text-white hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 group"
          >
            <div className="text-6xl mb-4 group-hover:scale-125 transition-transform">📋</div>
            <div className="font-bold text-2xl mb-2">Weekly Check-In</div>
            <div className="text-white/80">Update your progress</div>
          </Link>
        </div>

        {/* Today's Status */}
        <div className="border-t-2 border-gray-100 pt-6">
          <h3 className="text-xl font-bold mb-4 text-gray-700 flex items-center gap-2">
            <span>📊</span> <span>Today's Status:</span>
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-semibold text-lg flex items-center gap-2">
                <span>🍽️</span> <span>Diet:</span>
              </span>
              {getStatusBadge(todayStatus.diet)}
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-semibold text-lg flex items-center gap-2">
                <span>💪</span> <span>Workout:</span>
              </span>
              {getStatusBadge(todayStatus.workout)}
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <span className="text-gray-700 font-semibold text-lg flex items-center gap-2">
                <span>📋</span> <span>Check-in:</span>
              </span>
              {getStatusBadge(todayStatus.checkIn)}
            </div>
          </div>
        </div>
      </div>

      {/* NEW: Trainer Feedback */}
      <div className="card p-6">
        <h3 className="font-bold mb-4">Latest Trainer Feedback</h3>
        <p className="text-gray-600">{latestFeedback}</p>
      </div>

      {/* View Progress */}
      <div className="text-center">
        <Link
          to="/app/member/progress"
          className="btn btn-primary text-xl px-12 py-5 shadow-2xl hover:shadow-glow inline-flex items-center gap-3"
        >
          <span>📈</span>
          <span>View Progress</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  )
}

export default MemberDashboard
