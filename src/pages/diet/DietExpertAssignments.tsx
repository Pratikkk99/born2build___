import { useState, useEffect } from 'react'
import { api } from '../../utils/api'
import { format, startOfWeek } from 'date-fns'

const DietExpertAssignments = () => {
    const [members, setMembers] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedMember, setSelectedMember] = useState<any>(null)
    const [weekStart, setWeekStart] = useState(format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'))

    // Weekly Plan State - Array of 7 days text
    const [planContent, setPlanContent] = useState<any>({
        monday: '', tuesday: '', wednesday: '', thursday: '', friday: '', saturday: '', sunday: '', notes: ''
    })
    const [submitting, setSubmitting] = useState(false)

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

    const handlePlanChange = (day: string, value: string) => {
        setPlanContent({ ...planContent, [day]: value })
    }

    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedMember) return
        setSubmitting(true)

        try {
            const res = await api.assignDietPlan({
                memberId: selectedMember.member_id,
                weekStartDate: weekStart,
                content: planContent
            })
            if (res.success) {
                alert('Weekly Diet Plan Assigned Successfully!')
                setSelectedMember(null) // Reset
                setPlanContent({ monday: '', tuesday: '', wednesday: '', thursday: '', friday: '', saturday: '', sunday: '', notes: '' })
            } else {
                alert('Failed to assign plan')
            }
        } catch (error) {
            console.error(error)
            alert('Error assigning plan')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <div className="p-8 text-center text-gray-500">Loading Members...</div>

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-black text-gray-800 tracking-tight">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-500">
                            Weekly Plan Assignments
                        </span>
                    </h1>
                    <p className="text-gray-500 font-medium mt-1">Create and assign diet plans to your squad.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Member List */}
                <div className="lg:col-span-1 bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col h-[600px]">
                    <div className="p-6 bg-green-50 border-b border-green-100">
                        <h2 className="text-xl font-bold text-green-800">Your Members</h2>
                    </div>
                    <div className="overflow-y-auto p-4 space-y-3 flex-1">
                        {members.length === 0 ? (
                            <p className="text-center text-gray-400 py-10">No members assigned.</p>
                        ) : (
                            members.map(member => (
                                <div
                                    key={member.member_id}
                                    onClick={() => setSelectedMember(member)}
                                    className={`p-4 rounded-xl cursor-pointer transition-all border ${selectedMember?.member_id === member.member_id
                                        ? 'bg-green-600 text-white shadow-lg border-green-600'
                                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-100'
                                        }`}
                                >
                                    <div className="font-bold">{member.user_full_name}</div>
                                    <div className={`text-sm ${selectedMember?.member_id === member.member_id ? 'text-green-100' : 'text-gray-400'}`}>
                                        {member.user_email}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Assignment Form */}
                <div className="lg:col-span-2">
                    {selectedMember ? (
                        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-500 to-teal-600"></div>
                            <div className="p-8">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-black text-gray-800">
                                        Plan for {selectedMember.full_name}
                                    </h2>
                                    <input
                                        type="date"
                                        value={weekStart}
                                        onChange={(e) => setWeekStart(e.target.value)}
                                        className="border border-gray-300 rounded-lg px-4 py-2 font-bold text-gray-700 focus:ring-2 focus:ring-green-400 outline-none"
                                    />
                                </div>

                                <form onSubmit={handleAssign} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                                            <div key={day} className="space-y-2">
                                                <label className="text-xs font-bold uppercase text-gray-400 block ml-1">{day}</label>
                                                <textarea
                                                    value={planContent[day]}
                                                    onChange={(e) => handlePlanChange(day, e.target.value)}
                                                    placeholder={`Plan for ${day}...`}
                                                    rows={3}
                                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 focus:bg-white focus:border-green-400 focus:ring-4 focus:ring-green-100 transition-all font-medium text-sm"
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    <div className="pt-4 border-t border-gray-100">
                                        <label className="text-xs font-bold uppercase text-gray-400 block ml-1 mb-2">Weekly Notes / Focus</label>
                                        <textarea
                                            value={planContent.notes}
                                            onChange={(e) => handlePlanChange('notes', e.target.value)}
                                            rows={3}
                                            className="w-full bg-yellow-50 border border-yellow-200 rounded-xl p-4 focus:bg-white focus:border-yellow-400 focus:ring-4 focus:ring-yellow-100 transition-all font-medium text-gray-700"
                                            placeholder="General advice, focus points, or motivational message..."
                                        />
                                    </div>

                                    <div className="flex justify-end pt-4">
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="btn bg-gradient-to-r from-green-600 to-teal-600 text-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all font-bold"
                                        >
                                            {submitting ? 'Assigning...' : 'Assign Plan 🚀'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-gray-400 p-12">
                            <div className="text-6xl mb-4">👈</div>
                            <p className="text-xl font-bold">Select a member to assign a plan</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DietExpertAssignments
