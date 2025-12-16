import { useState, useEffect } from 'react'
import { api } from '../../utils/api'

const TrainerProfile = () => {
    const [formData, setFormData] = useState({
        bio: '',
        specialties: '',
        experience: 0,
        user_full_name: '',
        user_email: ''
    })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.getTrainerProfile()
                if (res.success) {
                    setFormData({
                        bio: res.profile.bio || '',
                        specialties: res.profile.specialties || '',
                        experience: res.profile.experience_years || 0,
                        user_full_name: res.profile.user_full_name,
                        user_email: res.profile.user_email
                    })
                }
            } catch (error) {
                console.error("Failed to fetch profile", error)
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const res = await api.updateTrainerProfile({
                bio: formData.bio,
                specialties: formData.specialties,
                experience: Number(formData.experience)
            })
            if (res.success) {
                alert("Profile updated successfully!")
            } else {
                alert("Failed to update profile")
            }
        } catch (error) {
            console.error("Update error", error)
            alert("Error updating profile")
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="p-10 text-center">Loading profile...</div>

    return (
        <div className="max-w-4xl mx-auto animate-fade-in pb-12">

            <div className="relative overflow-hidden rounded-3xl p-10 text-white shadow-2xl bg-gradient-to-br from-blue-600 to-indigo-700 mb-8">
                <div className="relative z-10 flex items-center gap-6">
                    <div className="h-24 w-24 rounded-full bg-white/20 flex items-center justify-center text-4xl font-bold border-4 border-white/50 backdrop-blur-sm">
                        {formData.user_full_name.charAt(0)}
                    </div>
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Trainer Profile</h1>
                        <p className="text-lg opacity-80">{formData.user_full_name} • {formData.user_email}</p>
                    </div>
                </div>
                <div className="absolute bottom-0 right-0 -mb-10 -mr-10 h-64 w-64 rounded-full bg-indigo-500 opacity-20 blur-3xl"></div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">Edit Professional Details</h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name (Read Only)</label>
                            <input
                                type="text"
                                value={formData.user_full_name}
                                disabled
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Email (Read Only)</label>
                            <input
                                type="text"
                                value={formData.user_email}
                                disabled
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Professional Bio</label>
                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            rows={5}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                            placeholder="Tell members about your training philosophy, certifications, and success stories..."
                        />
                        <p className="text-xs text-gray-400 mt-1 text-right">Visible to your assigned members</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Specialties</label>
                            <input
                                type="text"
                                name="specialties"
                                value={formData.specialties}
                                onChange={handleChange}
                                placeholder="e.g. Strength Training, HIIT, Rehabilitation"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Years of Experience</label>
                            <input
                                type="number"
                                name="experience"
                                value={formData.experience}
                                onChange={handleChange}
                                min="0"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className={`px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl font-bold text-lg transition-all transform hover:-translate-y-1 ${saving ? 'opacity-70 cursor-wait' : ''}`}
                        >
                            {saving ? 'Saving...' : 'Save Profile Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default TrainerProfile
