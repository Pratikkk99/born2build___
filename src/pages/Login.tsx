import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import { api } from '../utils/api'

const Login = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking')

  useEffect(() => {
    // Check server status on mount
    const checkServer = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/health')
        const data = await response.json()
        setServerStatus(data.success ? 'online' : 'offline')
      } catch {
        setServerStatus('offline')
      }
    }
    checkServer()
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)

    try {
      const response = await api.login(email, password)

      if (response.success) {
        setSuccess(true)
        const userRole = response.user.user_role

        // Small delay to show success message
        setTimeout(() => {
          // Navigate based on role
          if (userRole === 'admin') {
            navigate('/app/admin/users')
          } else if (userRole === 'trainer') {
            navigate('/app/trainer/dashboard')
          } else if (userRole === 'diet' || userRole === 'diet_expert') {
            navigate('/app/diet/dashboard')
          } else if (userRole === 'fitness_expert') {
            navigate('/app/fitness/dashboard')
          } else {
            navigate('/app/member/dashboard')
          }
        }, 500)
      } else {
        setError(response.error || 'Login failed. Please check your credentials.')
      }
    } catch (error: any) {
      console.error('Login error:', error)
      setError(error.message || 'Login failed. Please check if the server is running and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center gradient-vibrant animate-gradient relative overflow-hidden">
      {/* Animated Background Pattern */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      ></div>

      <div className="glass-white p-10 rounded-3xl shadow-2xl w-full max-w-md animate-scale-in relative z-10 border-2 border-white/30">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-8">
          <Logo size="lg" showTagline={true} className="mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mt-2">Welcome Back!</h2>
          <p className="text-gray-600 text-sm mt-1">Login to continue your fitness journey</p>
          {serverStatus === 'checking' && (
            <div className="mt-2 text-xs text-gray-500">Checking server status...</div>
          )}
          {serverStatus === 'offline' && (
            <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
              ⚠️ Backend server is offline. Please start the server: <code className="text-xs">cd server && npm start</code>
            </div>
          )}
          {serverStatus === 'online' && (
            <div className="mt-2 text-xs text-green-600">✓ Server is online</div>
          )}
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input hover:shadow-md focus:shadow-lg"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input hover:shadow-md focus:shadow-lg"
              placeholder="••••••••"
            />
            {error && (
              <div className="mt-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                <div className="font-semibold mb-1">⚠️ Login Failed</div>
                <div>{error}</div>
              </div>
            )}
            {success && (
              <div className="mt-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg border border-green-200">
                <div className="font-semibold">✓ Login successful! Redirecting...</div>
              </div>
            )}
            <div className="flex justify-between items-center mt-3">
              <Link to="/forgot-password" className="text-sm text-b2b-blue hover:text-b2b-blue-dark transition-colors font-medium hover:underline">
                Forgot password?
              </Link>
              <Link to="/signup" className="text-sm text-gray-600 hover:text-b2b-blue transition-colors font-medium hover:underline">
                New here? Sign up
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full text-lg py-4 shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span>Logging in...</span>
                <span className="animate-spin">⏳</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <span className="text-xl">→</span>
              </>
            )}
          </button>

          <div className="text-center">
            <a href="/" className="text-sm text-b2b-blue hover:text-b2b-blue-dark transition-colors font-medium hover:underline">
              ← Back to Home
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login
