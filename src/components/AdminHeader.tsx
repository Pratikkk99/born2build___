import { Link, useLocation, useNavigate } from 'react-router-dom'
import logoImage from '../assets/logo.jpg?url'

const AdminHeader = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="bg-blue-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/app/admin/users" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <img 
              src={logoImage} 
              alt="Born 2 Build Logo" 
              className="w-10 h-10 rounded object-cover"
            />
            <div className="text-2xl font-bold">Born 2 Build</div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/app/admin/users"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                location.pathname === '/app/admin/users'
                  ? 'bg-blue-700 text-white shadow-md'
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              }`}
            >
              View All Users
            </Link>
            <Link
              to="/app/admin/create-member"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                location.pathname === '/app/admin/create-member'
                  ? 'bg-blue-700 text-white shadow-md'
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              }`}
            >
              Create Member
            </Link>
            <Link
              to="/app/admin/add-trainer"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                location.pathname === '/app/admin/add-trainer'
                  ? 'bg-blue-700 text-white shadow-md'
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              }`}
            >
              Add Trainer
            </Link>
            <Link
              to="/app/admin/add-diet-expert"
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                location.pathname === '/app/admin/add-diet-expert'
                  ? 'bg-blue-700 text-white shadow-md'
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              }`}
            >
              Add Diet Expert
            </Link>
            <button
              onClick={handleLogout}
              className="ml-4 px-4 py-2 rounded-lg font-medium text-sm bg-red-600 text-white hover:bg-red-700 transition-all shadow-md hover:shadow-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminHeader

