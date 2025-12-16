import { useState, useEffect } from 'react'
import { api } from '../../utils/api'
import { format } from 'date-fns'

const MemberTeam = () => {
    const [team, setTeam] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [dietPlan, setDietPlan] = useState<any>(null)
    const [workoutPlan, setWorkoutPlan] = useState<any>(null)
    const [activeTab, setActiveTab] = useState<'team' | 'diet_plan' | 'workout_plan'>('team')

    useEffect(() => {
        const fetchData = async () => {
            try {
                const teamRes = await api.getMemberTeam()
                if (teamRes.success && teamRes.team) {
                    setTeam(teamRes.team)
                }

                // Fetch Plans
                const dietRes = await api.getWeeklyPlan('diet')
                if (dietRes.success) setDietPlan(dietRes.plan)

                const workoutRes = await api.getWeeklyPlan('workout')
                if (workoutRes.success) setWorkoutPlan(workoutRes.plan)

            } catch (error) {
                console.error("Failed to fetch data", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) return (
        <div className="max-w-6xl mx-auto p-8 animate-pulse text-center">
            <div className="text-2xl text-gray-300 font-bold">Loading Squad & Plans...</div>
        </div>
    )

    const renderPlan = (plan: any, type: 'Diet' | 'Workout') => {
        if (!plan) return (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100">
                <div className="text-6xl mb-4 text-gray-300">{type === 'Diet' ? '🥗' : '💪'}</div>
                <h3 className="text-xl font-bold text-gray-500">No {type} Plan Assigned Yet</h3>
                <p className="text-gray-400 mt-2">Your expert hasn't assigned a weekly {type.toLowerCase()} plan for this week.</p>
            </div>
        )

        const content = plan.content || {}
        // content structure expected: { monday: ..., tuesday: ... } or generic text
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

        return (
            <div className="animate-fade-in">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 mb-8">
                    <div className={`h-3 w-full bg-gradient-to-r ${type === 'Diet' ? 'from-green-400 to-teal-500' : 'from-blue-500 to-indigo-600'}`}></div>
                    <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">Current Weekly Plan</h2>
                            <p className="text-gray-500 font-medium">Week of {format(new Date(plan.week_start_date), 'MMMM d, yyyy')}</p>
                        </div>
                        <span className="badge badge-green">Active</span>
                    </div>
                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {days.map(day => {
                                const dayKey = day.toLowerCase()
                                const dayData = content[dayKey] || 'Rest / No specific plan'
                                return (
                                    <div key={day} className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-all">
                                        <h3 className={`text-lg font-bold mb-3 ${type === 'Diet' ? 'text-green-700' : 'text-blue-700'}`}>{day}</h3>
                                        <p className="text-gray-600 whitespace-pre-wrap text-sm leading-relaxed font-medium">
                                            {dayData}
                                        </p>
                                    </div>
                                )
                            })}
                        </div>
                        {content.notes && (
                            <div className="mt-8 bg-yellow-50 p-6 rounded-2xl border border-yellow-100">
                                <h4 className="font-bold text-yellow-800 mb-2">💡 Coach Notes</h4>
                                <p className="text-yellow-900">{content.notes}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-7xl mx-auto animate-fade-in pb-12 space-y-8">
            {/* Header with Tabs */}
            <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-gray-200 pb-6">
                <div>
                    <h1 className="text-4xl font-black text-gray-800 tracking-tight">
                        My Fitness Squad
                    </h1>
                    <p className="text-gray-500 mt-2 font-medium">Your experts & weekly battle plans</p>
                </div>

                <div className="flex bg-white p-1.5 rounded-xl shadow-sm border border-gray-200">
                    {[
                        { id: 'team', label: '👥 The Team' },
                        { id: 'diet_plan', label: '🥗 Diet Plan' },
                        { id: 'workout_plan', label: '💪 Workout Plan' }
                    ].map((tab: any) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all duration-200 ${activeTab === tab.id
                                    ? 'bg-gray-900 text-white shadow-md'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {activeTab === 'team' && (
                !team ? (
                    <div className="bg-white rounded-3xl shadow-xl p-12 text-center border border-gray-100">
                        <div className="text-6xl mb-4">🔍</div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">No Assignments Yet</h2>
                        <p className="text-gray-500 max-w-md mx-auto">
                            Your Fitness Expert is currently reviewing your profile and will assign your specialized team soon.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Details from previous code, enhanced style... keeping it simple for now as requested */}
                        {/* Reuse existing card logic with slightly better container */}
                        {['trainer', 'dietician'].map((role) => {
                            const isTrainer = role === 'trainer'
                            const prefix = isTrainer ? 'trainer' : 'dietician'
                            const color = isTrainer ? 'blue' : 'green'
                            const emoji = isTrainer ? '🏋️' : '🥗'
                            const name = team[`${prefix}_name`]

                            return (
                                <div key={role} className="group relative bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
                                    <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${isTrainer ? 'from-blue-500 to-indigo-600' : 'from-green-500 to-teal-600'}`}></div>
                                    <div className="p-8">
                                        <div className="flex items-center gap-5 mb-8">
                                            <div className={`h-20 w-20 rounded-2xl ${isTrainer ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'} flex items-center justify-center text-4xl shadow-sm`}>
                                                {emoji}
                                            </div>
                                            <div>
                                                <h3 className={`text-xs font-black uppercase tracking-widest ${isTrainer ? 'text-blue-600' : 'text-green-600'}`}>
                                                    {isTrainer ? 'Personal Trainer' : 'Nutrition Expert'}
                                                </h3>
                                                <h2 className="text-3xl font-black text-gray-900 mt-1">
                                                    {name || 'Pending...'}
                                                </h2>
                                            </div>
                                        </div>

                                        {name ? (
                                            <div className="space-y-6">
                                                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                                                    <p className="text-gray-600 italic font-medium">
                                                        "{team[`${prefix}_bio`] || 'Ready to help you crush your goals.'}"
                                                    </p>
                                                </div>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="text-xs font-bold text-gray-400 uppercase">Specialty</label>
                                                        <p className="font-bold text-gray-800">{team[`${prefix}_specialties`] || 'General'}</p>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs font-bold text-gray-400 uppercase">Contact</label>
                                                        <p className="font-bold text-gray-800 truncate">{team[`${prefix}_email`]}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="p-6 bg-gray-50 rounded-xl text-center">
                                                <p className="text-gray-400 font-medium">We are matching you with the perfect expert.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )
            )}

            {activeTab === 'diet_plan' && renderPlan(dietPlan, 'Diet')}
            {activeTab === 'workout_plan' && renderPlan(workoutPlan, 'Workout')}

        </div>
    )
}

export default MemberTeam
