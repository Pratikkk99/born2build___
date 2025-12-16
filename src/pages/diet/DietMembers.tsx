import { useState, useEffect } from 'react'
import { api } from '../../utils/api'
import { Link } from 'react-router-dom'

const DietMembers = () => {
    const [members, setMembers] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const res = await api.getDietMembers()
                if (res.success) {
                    setMembers(res.members)
                }
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }
        fetchMembers()
    }, [])

    if (loading) return <div className="p-10 text-center text-gray-400">Loading your squad...</div>

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-black text-gray-800 tracking-tight">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-500">
                            My Members
                        </span>
                    </h1>
                    <p className="text-gray-500 font-medium mt-1">Track progress and manage your team.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {members.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                        <p className="text-gray-400 text-xl font-bold">No members assigned yet.</p>
                    </div>
                ) : (
                    members.map(member => (
                        <div key={member.member_id} className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group">
                            <div className="h-2 bg-gradient-to-r from-green-500 to-teal-500"></div>
                            <div className="p-8">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="bg-green-50 text-green-700 font-bold rounded-full w-12 h-12 flex items-center justify-center text-xl">
                                        {member.user_full_name.charAt(0)}
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${member.onboarding_completed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {member.onboarding_completed ? 'Active' : 'Onboarding'}
                                    </span>
                                </div>

                                <h3 className="text-2xl font-black text-gray-800 mb-1">{member.user_full_name}</h3>
                                <p className="text-gray-400 text-sm font-medium mb-6">{member.user_email}</p>

                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="bg-gray-50 p-3 rounded-xl">
                                        <p className="text-xs text-gray-400 font-bold uppercase">Weight</p>
                                        <p className="font-bold text-gray-700">{member.current_weight || '-'} kg</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-xl">
                                        <p className="text-xs text-gray-400 font-bold uppercase">Goal</p>
                                        <p className="font-bold text-gray-700">{member.weight_goal || '-'}</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Link
                                        to={`/app/diet/review/${member.member_id}`}
                                        className="btn w-full bg-white border-2 border-green-100 text-green-700 hover:bg-green-50 hover:border-green-200 font-bold py-3 rounded-xl"
                                    >
                                        View Progress / Logs
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default DietMembers
