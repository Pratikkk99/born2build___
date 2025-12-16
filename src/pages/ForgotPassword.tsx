import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

const ForgotPassword = () => {
    const [email, setEmail] = useState('')
    const [submitted, setSubmitted] = useState(false)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        // Handle password reset logic here
        console.log('Reset Password for:', email)
        setSubmitted(true)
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
                    <h2 className="text-2xl font-bold text-gray-800 mt-2">Forgot Password?</h2>
                    <p className="text-gray-600 text-sm mt-1">Enter your email to reset your password</p>
                </div>

                {!submitted ? (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="input hover:shadow-md focus:shadow-lg"
                                placeholder="your@email.com"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-full text-lg py-4 shadow-xl hover:shadow-2xl"
                        >
                            <span>Send Reset Link</span>
                            <span className="text-xl">→</span>
                        </button>
                    </form>
                ) : (
                    <div className="text-center space-y-4 animate-fade-in">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-3xl">
                            ✅
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">Check your email</h3>
                        <p className="text-gray-600">
                            We have sent a password reset link to <br />
                            <span className="font-semibold text-gray-800">{email}</span>
                        </p>
                        <button
                            onClick={() => setSubmitted(false)}
                            className="text-b2b-blue hover:underline font-medium"
                        >
                            Try another email
                        </button>
                    </div>
                )}

                <div className="text-center mt-8 pt-6 border-t border-gray-200">
                    <Link to="/login" className="text-gray-600 hover:text-b2b-blue font-medium flex items-center justify-center gap-2 transition-colors">
                        <span>←</span>
                        <span>Back to Login</span>
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword
