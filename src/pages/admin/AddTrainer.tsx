import { useState } from 'react'
import { api } from '../../utils/api'
import AdminHeader from '../../components/AdminHeader'

const AddTrainer = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        specialization: '',
        experience: '',
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await api.createTrainer({
                fullName: formData.fullName,
                email: formData.email,
                phoneNumber: formData.phoneNumber,
            })

            if (response.success) {
                alert(`Trainer added! Login credentials:\nEmail: ${response.credentials.email}\nPassword: ${response.credentials.password}`)
                
                // Reset form
                setFormData({
                    fullName: '',
                    email: '',
                    phoneNumber: '',
                    specialization: '',
                    experience: '',
                })
            } else {
                alert(response.error || 'Failed to create trainer')
            }
        } catch (error) {
            console.error('Error creating trainer:', error)
            alert('Failed to create trainer. Please try again.')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <AdminHeader />
            <div className="max-w-2xl mx-auto px-6 py-8">
                <div className="card card-interactive animate-fade-in">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-3 text-gradient-primary">
                        Add New Trainer
                    </h1>
                    <p className="text-gray-600 text-lg">
                        <span className="badge badge-magenta mr-2">👑 Admin Only</span>
                        Add a new trainer to the platform
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                required
                                className="input"
                                placeholder="Enter full name"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                required
                                className="input"
                                placeholder="Enter phone number"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Email ID
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="input"
                            placeholder="Enter email address"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Specialization
                            </label>
                            <input
                                type="text"
                                name="specialization"
                                value={formData.specialization}
                                onChange={handleChange}
                                required
                                className="input"
                                placeholder="e.g. Strength, Cardio"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Experience (years)
                            </label>
                            <input
                                type="number"
                                name="experience"
                                value={formData.experience}
                                onChange={handleChange}
                                required
                                min="0"
                                className="input"
                                placeholder="e.g. 5"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-full text-lg py-4 shadow-xl"
                    >
                        <span>✨</span>
                        <span>Add Trainer</span>
                        <span>→</span>
                    </button>
                </form>

                <div className="mt-6 p-4 bg-blue-50 border-l-4 border-b2b-blue rounded-lg">
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        <span>ℹ️</span>
                        <span>After creation, login credentials will be sent to the trainer's email.</span>
                    </p>
                </div>
                </div>
            </div>
        </div>
    )
}

export default AddTrainer
