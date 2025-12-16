import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { format } from 'date-fns'
import { api } from '../../utils/api'

const MemberCheckIn = () => {
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        weight: '',
        mood: '5',
        energyLevel: '5',
        waterIntake: '',
        notes: '',
    })
    const [images, setImages] = useState<File[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        })
    }

    // For range slider standardizing int parsing
    const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setImages(Array.from(e.target.files))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            // Note: In real app, upload images first
            const photos: string[] = []

            const res = await api.submitCheckIn({
                weight: parseFloat(formData.weight),
                mood: `Mood Level ${formData.mood}`, // Simple string representation
                energy: parseInt(formData.energyLevel),
                water: parseInt(formData.waterIntake),
                notes: formData.notes,
                photos: photos.length > 0 ? photos : null
            })

            if (res.success) {
                navigate('/app/member/dashboard')
            } else {
                alert(res.error || 'Failed to submit check-in')
            }
        } catch (error) {
            console.error(error)
            alert('Error submitting check-in')
        } finally {
            setIsSubmitting(false)
        }
    }

    const getMoodEmoji = (value: string) => {
        const val = parseInt(value);
        if (val <= 2) return '😢';
        if (val <= 4) return '😐';
        if (val <= 6) return '🙂';
        return '🤩';
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-800 tracking-tight">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">
                            Weekly Check-In
                        </span>
                    </h1>
                    <p className="text-gray-500 font-medium mt-1">
                        {format(new Date(), 'EEEE, MMMM d, yyyy')}
                    </p>
                </div>
                <Link
                    to="/app/member/history"
                    className="btn bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 shadow-sm"
                >
                    <span>📜</span> View History
                </Link>
            </div>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 relative">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-500 to-pink-600"></div>

                <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-10">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Weight */}
                        <div className="space-y-3">
                            <label className="block text-lg font-bold text-gray-700">
                                Current Weight (kg)
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl">⚖️</span>
                                <input
                                    type="number"
                                    name="weight"
                                    value={formData.weight}
                                    onChange={handleChange}
                                    required
                                    step="0.1"
                                    className="w-full pl-14 pr-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-xl focus:bg-white focus:border-purple-400 focus:ring-4 focus:ring-purple-400/10 transition-all font-bold text-xl text-gray-800 placeholder-gray-300"
                                    placeholder="0.0"
                                />
                            </div>
                        </div>

                        {/* Water */}
                        <div className="space-y-3">
                            <label className="block text-lg font-bold text-gray-700">
                                Water Intake (Daily Avg)
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl">💧</span>
                                <input
                                    type="number"
                                    name="waterIntake"
                                    value={formData.waterIntake}
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-14 pr-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-xl focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-400/10 transition-all font-bold text-xl text-gray-800 placeholder-gray-300"
                                    placeholder="Glasses"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-gray-100">
                        {/* Mood Slider */}
                        <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-lg font-bold text-gray-700">Mood</label>
                                <span className="text-3xl animate-bounce-subtle">{getMoodEmoji(formData.mood)}</span>
                            </div>
                            <input
                                type="range"
                                name="mood"
                                min="1"
                                max="7"
                                value={formData.mood}
                                onChange={handleRangeChange}
                                className="w-full h-3 bg-gradient-to-r from-red-300 via-yellow-300 to-green-300 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-xs font-bold text-gray-400 uppercase">
                                <span>Rough Week</span>
                                <span>Amazing</span>
                            </div>
                        </div>

                        {/* Energy Slider */}
                        <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                            <div className="flex justify-between items-center">
                                <label className="text-lg font-bold text-gray-700">Energy</label>
                                <span className="text-xl font-bold text-purple-600">{formData.energyLevel}/10</span>
                            </div>
                            <input
                                type="range"
                                name="energyLevel"
                                min="1"
                                max="10"
                                value={formData.energyLevel}
                                onChange={handleRangeChange}
                                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                            />
                            <div className="flex justify-between text-xs font-bold text-gray-400 uppercase">
                                <span>Low</span>
                                <span>High</span>
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-3">
                        <label className="block text-lg font-bold text-gray-700">
                            Weekly Reflection / Notes
                        </label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows={4}
                            className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-xl focus:bg-white focus:border-pink-400 focus:ring-4 focus:ring-pink-400/10 transition-all font-medium placeholder-gray-400"
                            placeholder="How did you feel overall? Any victories?"
                        />
                    </div>

                    {/* Upload Wrapper */}
                    <div className="p-8 border-2 border-dashed border-gray-200 rounded-2xl hover:border-purple-400 hover:bg-purple-50/30 transition-all text-center group cursor-pointer relative">
                        <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">📸</div>
                        <p className="font-bold text-gray-700">Upload Progress Photos</p>
                        <p className="text-sm text-gray-400 mt-1">Front, Side, Back views recommended</p>
                        {images.length > 0 && (
                            <div className="mt-4 inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full font-bold text-sm">
                                <span>✅ {images.length} photos selected</span>
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full btn bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xl py-5 rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 font-bold tracking-wide"
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Weekly Check-In'}
                    </button>

                </form>
            </div>
        </div>
    )
}

export default MemberCheckIn
