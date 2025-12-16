import { useState, useEffect } from 'react'
import { api } from '../../utils/api'
import AdminHeader from '../../components/AdminHeader'

const AdminCreateMember = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    trainer: '',
    dietExpert: '',
    fitnessExpert: '',
    programStartDate: '',
  })

  const [trainers, setTrainers] = useState<Array<{ user_id: number, user_full_name: string }>>([])
  const [dietExperts, setDietExperts] = useState<Array<{ user_id: number, user_full_name: string }>>([])
  const [fitnessExperts, setFitnessExperts] = useState<Array<{ user_id: number, user_full_name: string }>>([])

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const [trainersRes, dietRes, dietExpertRes] = await Promise.all([
          api.getUsers('trainer'),
          api.getUsers('diet'),
          api.getUsers('diet_expert')
        ])

        if (trainersRes.success) setTrainers(trainersRes.users)

        // Combine both diet roles to be safe
        const allDietExperts = [
          ...(dietRes.success ? dietRes.users : []),
          ...(dietExpertRes.success ? dietExpertRes.users : [])
        ]

        // Remove duplicates just in case
        const uniqueDietExperts = Array.from(new Map(allDietExperts.map(item => [item.user_id, item])).values())
        setDietExperts(uniqueDietExperts)
        // Fitness experts can be trainers or diet experts
        setFitnessExperts([...trainersRes.users || [], ...dietRes.users || []])
      } catch (error) {
        console.error('Error fetching users:', error)
      }
    }
    fetchUsers()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await api.createMember({
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber,
        email: formData.email,
        trainer: formData.trainer,
        dietExpert: formData.dietExpert,
        programStartDate: formData.programStartDate,
      })

      if (response.success) {
        alert(`Member created! Login credentials:\nEmail: ${response.credentials.email}\nPassword: ${response.credentials.password}`)

        // Reset form
        setFormData({
          fullName: '',
          phoneNumber: '',
          email: '',
          trainer: '',
          dietExpert: '',
          fitnessExpert: '',
          programStartDate: '',
        })
      } else {
        alert(response.error || 'Failed to create member')
      }
    } catch (error) {
      console.error('Error creating member:', error)
      alert('Failed to create member. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="card card-interactive animate-fade-in">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-3 text-gradient-primary">
              Add New Member
            </h1>
            <p className="text-gray-600 text-lg">
              <span className="badge badge-magenta mr-2">👑 Admin Only</span>
              Create a new member account and assign experts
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span>🏋️</span>
                  <span>Assign Trainer</span>
                </label>
                <select
                  name="trainer"
                  value={formData.trainer}
                  onChange={handleChange}
                  required
                  className="input"
                >
                  <option value="">Select Trainer</option>
                  {trainers.map((trainer) => (
                    <option key={trainer.user_id} value={trainer.user_id}>
                      {trainer.user_full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span>🥗</span>
                  <span>Assign Diet Expert</span>
                </label>
                <select
                  name="dietExpert"
                  value={formData.dietExpert}
                  onChange={handleChange}
                  required
                  className="input"
                >
                  <option value="">Select Diet Expert</option>
                  {dietExperts.map((expert) => (
                    <option key={expert.user_id} value={expert.user_id}>
                      {expert.user_full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span>💪</span>
                  <span>Assign Fitness Expert</span>
                </label>
                <select
                  name="fitnessExpert"
                  value={formData.fitnessExpert}
                  onChange={handleChange}
                  required
                  className="input"
                >
                  <option value="">Select Fitness Expert</option>
                  {fitnessExperts.map((expert) => (
                    <option key={expert.user_id} value={expert.user_id}>
                      {expert.user_full_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <span>📅</span>
                <span>Program Start Date</span>
              </label>
              <input
                type="date"
                name="programStartDate"
                value={formData.programStartDate}
                onChange={handleChange}
                required
                className="input"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full text-lg py-4 shadow-xl"
            >
              <span>✨</span>
              <span>Create Member</span>
              <span>→</span>
            </button>
          </form>

          <div className="mt-6 p-4 bg-blue-50 border-l-4 border-b2b-blue rounded-lg">
            <p className="text-sm text-gray-700 flex items-center gap-2">
              <span>ℹ️</span>
              <span>After creation, login credentials will be sent to the member's email.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminCreateMember
