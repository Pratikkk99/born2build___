import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'
import Logo from '../components/Logo'

const SignUp = () => {
    // const navigate = useNavigate()
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: 'member'
    })
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')
    const [countryCode, setCountryCode] = useState('+91')

    const countryCodes = [
        { code: '+91', flag: '🇮🇳', name: 'India' },
        { code: '+1', flag: '🇺🇸', name: 'USA' },
        { code: '+44', flag: '🇬🇧', name: 'UK' },
        { code: '+61', flag: '🇦🇺', name: 'Australia' },
        { code: '+81', flag: '🇯🇵', name: 'Japan' },
        { code: '+86', flag: '🇨🇳', name: 'China' },
        { code: '+971', flag: '🇦🇪', name: 'UAE' },
        // Add more common codes as needed
    ]

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
        setError('')
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match')
            return
        }

        try {
            // Include country code in phone
            const fullPhone = `${countryCode} ${formData.phone} `
            const response = await api.signup({ ...formData, phone: fullPhone })

            if (response.success) {
                setSuccess(true)
                // Clear any stored auth data to enforce login
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            } else {
                setError(response.error || 'Signup failed')
            }
        } catch (error) {
            console.error('Signup error:', error)
            setError('Signup failed. Please try again.')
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
                <div className="flex flex-col items-center mb-8">
                    <Logo size="lg" showTagline={false} className="mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mt-2">Create Account</h2>
                    <p className="text-gray-600 text-sm mt-1">Join us to build your best self</p>
                </div>

                {success ? (
                    <div className="text-center py-8 animate-fade-in-up">
                        <div className="text-6xl mb-4">🎉</div>
                        <h3 className="text-2xl font-bold text-green-600 mb-2">Signup Successful!</h3>
                        <p className="text-gray-600 mb-8">
                            Your account has been created. <br />
                            Please login to access your dashboard.
                        </p>
                        <Link
                            to="/login"
                            className="btn btn-primary w-full py-3 shadow-lg hover:shadow-xl inline-block"
                        >
                            Go to Login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200">
                                ⚠️ {error}
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className="input hover:shadow-md focus:shadow-lg"
                                placeholder="John Doe"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="input hover:shadow-md focus:shadow-lg"
                                placeholder="john@example.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                            <div className="flex">
                                <select
                                    value={countryCode}
                                    onChange={(e) => setCountryCode(e.target.value)}
                                    className="input rounded-r-none border-r-0 !w-32 flex-none bg-gray-50 focus:bg-white text-lg px-2"
                                >
                                    {countryCodes.map(country => (
                                        <option key={country.code} value={country.code}>
                                            {country.flag} {country.code}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                    maxLength={15}
                                    pattern="[0-9]{10,15}"
                                    title="Please enter a valid phone number"
                                    className="input rounded-l-none hover:shadow-md focus:shadow-lg flex-1 min-w-0"
                                    placeholder="1234567890"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="input hover:shadow-md focus:shadow-lg appearance-none bg-white"
                            >
                                <option value="member">Member</option>
                                <option value="trainer">Trainer</option>
                                <option value="diet_expert">Diet Expert</option>
                                <option value="fitness_expert">Fitness Expert</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    className="input hover:shadow-md focus:shadow-lg"
                                    placeholder="••••••••"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                    className="input hover:shadow-md focus:shadow-lg"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full text-lg py-4 shadow-xl hover:shadow-2xl mt-4"
                        >
                            <span>Sign Up</span>
                            <span className="text-xl">→</span>
                        </button>

                        <div className="text-center mt-6">
                            <p className="text-sm text-gray-600">
                                Already have an account?{' '}
                                <Link to="/login" className="text-b2b-blue hover:text-b2b-blue-dark font-bold hover:underline">
                                    Login here
                                </Link>
                            </p>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}

export default SignUp
