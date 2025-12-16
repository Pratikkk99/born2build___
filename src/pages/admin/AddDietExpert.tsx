import { useState } from 'react'
import { api } from '../../utils/api'
import AdminHeader from '../../components/AdminHeader'

const AddDietExpert = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        certification: '',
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
            const response = await api.createDietExpert({
                fullName: formData.fullName,
                email: formData.email,
                phoneNumber: formData.phoneNumber,
            })

            if (response.success) {
                alert(`Diet Expert added! Login credentials:\nEmail: ${response.credentials.email}\nPassword: ${response.credentials.password}`)
                
                // Reset form
                setFormData({
                    fullName: '',
                    email: '',
                    phoneNumber: '',
                    certification: '',
                })
            } else {
                alert(response.error || 'Failed to create diet expert')
            }
        } catch (error) {
            console.error('Error creating diet expert:', error)
            alert('Failed to create diet expert. Please try again.')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <AdminHeader />
            <div className="max-w-2xl mx-auto px-6 py-8">
                <div className="card card-interactive animate-fade-in">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-3 text-gradient-primary">
                        Add New Diet Expert
                    </h1>
                    <p className="text-gray-600 text-lg">
                        <span className="badge badge-magenta mr-2">👑 Admin Only</span>
                        Add a new diet expert to the platform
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

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Certification / Qualification
                        </label>
                        <input
                            type="text"
                            name="certification"
                            value={formData.certification}
                            onChange={handleChange}
                            required
                            className="input"
                            placeholder="e.g. Registered Dietitian, MSc Nutrition"
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-full text-lg py-4 shadow-xl"
                    >
                        <span>✨</span>
                        <span>Add Diet Expert</span>
                        <span>→</span>
                    </button>
                </form>

                <div className="mt-6 p-4 bg-blue-50 border-l-4 border-b2b-blue rounded-lg">
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        <span>ℹ️</span>
                        <span>After creation, login credentials will be sent to the diet expert's email.</span>
                    </p>
                </div>
                </div>
            </div>
        </div>
    )
}

export default AddDietExpert
