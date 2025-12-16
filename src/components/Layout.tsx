import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import Logo from './Logo'
import { api } from '../utils/api'

const Layout = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState<{ user_role?: string; role?: string; user_full_name?: string; name?: string } | null>(null)

  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  // Notifications state
  const [notifications, setNotifications] = useState<any[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const notificationRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      // Normalize user role
      if (parsedUser.user_role && !parsedUser.role) {
        parsedUser.role = parsedUser.user_role
      }
      if (parsedUser.user_full_name && !parsedUser.name) {
        parsedUser.name = parsedUser.user_full_name
      }
      setUser(parsedUser)

      // Initial fetch
      fetchNotifications()

      // Poll every 30 seconds
      const interval = setInterval(fetchNotifications, 30000)
      return () => clearInterval(interval)

    } else {
      navigate('/login')
    }
  }, [navigate])

  const fetchNotifications = async () => {
    try {
      const res = await api.getNotifications()
      if (res.success) {
        setNotifications(res.notifications)
        setUnreadCount(res.notifications.filter((n: any) => !n.is_read).length)
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e)
    }
  }

  // Close notifications when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleNotificationClick = async (notification: any) => {
    if (!notification.is_read) {
      await api.markNotificationRead(notification.notification_id)
      setNotifications(prev => prev.map(n => n.notification_id === notification.notification_id ? { ...n, is_read: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    }
    if (notification.link) window.open(notification.link, '_blank')
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    navigate('/')
  }

  const getNavigationLinks = (role: string) => {
    switch (role) {
      case 'member':
        return [
          { path: '/app/member/dashboard', label: 'Dashboard', icon: '🏠' },
          { path: '/app/member/weekly-checkin', label: 'Check-In', icon: '📅' },
          { path: '/app/member/diet-log', label: 'Diet Log', icon: '🥗' },
          { path: '/app/member/workout-log', label: 'Workout Log', icon: '💪' },
          { path: '/app/member/progress', label: 'Progress', icon: '📈' },
          { path: '/app/member/history', label: 'Logs History', icon: '📜' },
          { path: '/app/member/my-team', label: 'My Squad', icon: '👥' },
        ]
      case 'diet':
        return [
          { path: '/app/diet/dashboard', label: 'Dashboard', icon: '🏠' },
          { path: '/app/diet/members', label: 'My Members', icon: '👥' },
          { path: '/app/diet/assignments', label: 'Assignments', icon: '📋' },
          { path: '/app/diet/profile', label: 'Profile', icon: '👤' },
        ]
      case 'fitness':
        return [
          { path: '/app/fitness/dashboard', label: 'Dashboard', icon: '🏠' },
          { path: '/app/fitness/assignments', label: 'My Members', icon: '👥' },
          { path: '/app/fitness/plans', label: 'Workout Plans', icon: '💪' },
          { path: '/app/fitness/profile', label: 'Profile', icon: '👤' },
        ]
      case 'admin':
        return [
          { path: '/app/admin/dashboard', label: 'Dashboard', icon: '🏠' },
          { path: '/app/admin/users', label: 'User Management', icon: '👥' },
          { path: '/app/admin/logs', label: 'System Logs', icon: '⚠️' },
        ]
      case 'trainer':
        return [
          { path: '/app/trainer/dashboard', label: 'Dashboard', icon: '🏠' },
          { path: '/app/trainer/members', label: 'My Members', icon: '👥' },
          { path: '/app/trainer/assignments', label: 'Workout Plans', icon: '💪' },
          { path: '/app/trainer/profile', label: 'Profile', icon: '👤' },
        ]
      default:
        // Try to handle mapped roles if necessary, e.g. 'diet_expert' -> 'diet'
        if (role === 'diet_expert') return getNavigationLinks('diet');
        if (role === 'fitness_expert') return getNavigationLinks('fitness');
        return []
    }
  }

  if (!user) return null

  const userRole = user.role || 'member';
  const navLinks = getNavigationLinks(userRole)
  const isAdminPage = location.pathname.startsWith('/app/admin/')

  if (isAdminPage) {
    return (
      <div className="min-h-screen">
        <Outlet />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside
        className={`
           fixed inset-y-0 left-0 z-50 bg-white shadow-2xl transition-all duration-300 transform 
           ${isSidebarOpen ? 'w-64 translate-x-0' : 'w-20 translate-x-0'}
           flex flex-col
         `}
      >
        <div className="h-20 flex items-center justify-center border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2 overflow-hidden px-4">
            <Logo size="sm" showTagline={false} />
            {isSidebarOpen && <span className="font-bold text-gray-800 text-lg whitespace-nowrap">Born2Build</span>}
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path
            return (
              <Link
                key={link.path}
                to={link.path}
                title={!isSidebarOpen ? link.label : ''}
                className={`
                          flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                          ${isActive
                    ? 'bg-gradient-to-r from-b2b-blue to-b2b-primary text-white shadow-lg shadow-blue-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-b2b-blue-dark'
                  }
                        `}
              >
                <span className={`text-xl ${isActive ? 'text-white' : 'text-gray-500 group-hover:scale-110 transition-transform'}`}>{link.icon}</span>
                {isSidebarOpen && <span className="font-medium whitespace-nowrap">{link.label}</span>}
              </Link>
            )
          })}
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-gray-200 to-gray-300 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-gray-600">{user.name?.charAt(0)}</span>
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-gray-800 truncate">{user.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role?.replace('_', ' ')}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={`
                    w-full flex items-center gap-2 px-4 py-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors
                    ${!isSidebarOpen && 'justify-center'}
                 `}
          >
            <span>🚪</span>
            {isSidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute top-24 -right-3 w-6 h-6 bg-white border border-gray-200 rounded-full shadow-md flex items-center justify-center text-gray-500 hover:text-b2b-blue z-50"
        >
          {isSidebarOpen ? '◀' : '▶'}
        </button>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}
      >
        {/* Top Header for Notifications */}
        <header className="h-20 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-gray-100 flex items-center justify-between px-8">
          <h2 className="text-xl font-bold text-gray-800 capitalize">
            {user.role === 'member' && 'Member Area'}
            {user.role === 'trainer' && 'Trainer Portal'}
            {user.role === 'diet_expert' && 'Dietician Portal'}
            {user.role === 'fitness_expert' && 'Fitness Expert Portal'}
            {user.role === 'admin' && 'Admin Dashboard'}
          </h2>

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-600 relative transition-colors"
            >
              <span className="text-xl">🔔</span>
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse border-2 border-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in border border-gray-100 ring-1 ring-black/5">
                <div className="p-3 bg-gray-50 font-bold text-gray-700 border-b flex justify-between">
                  <span>Notifications</span>
                  {unreadCount > 0 && <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{unreadCount} New</span>}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 text-sm">No notifications</div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.notification_id}
                        onClick={() => handleNotificationClick(notif)}
                        className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors ${!notif.is_read ? 'bg-blue-50/50' : 'bg-white'}`}
                      >
                        <p className={`text-sm mb-1 ${!notif.is_read ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>
                          {notif.message}
                        </p>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-blue-500 font-medium truncate max-w-[150px]">
                            {notif.link ? '🔗 Open Link' : ''}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            {new Date(notif.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
