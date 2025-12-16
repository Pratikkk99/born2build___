import { useState, useEffect } from 'react'
import { api } from '../../utils/api'

interface Member {
    user_id: number;
    user_full_name: string;
    user_email: string;
    trainer_id: number | null;
    dietician_id: number | null;
    trainer_name: string | null;
    dietician_name: string | null;
    workouts: number;
    diets: number;
}

interface Staff {
    user_id: number;
    user_full_name: string;
    user_role: string;
}

const FitnessExpertAssignments = () => {
    const [members, setMembers] = useState<Member[]>([])
    const [trainers, setTrainers] = useState<Staff[]>([])
    const [dieticians, setDieticians] = useState<Staff[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedTrainer, setSelectedTrainer] = useState<{ [key: number]: number }>({})
    const [selectedDietician, setSelectedDietician] = useState<{ [key: number]: number }>({})

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const res = await api.getAssignments()
            if (res.success) {
                setMembers(res.members)
                setTrainers(res.trainers)
                setDieticians(res.dieticians)
            }
        } catch (error) {
            console.error("Failed to fetch assignments", error)
        } finally {
            setLoading(false)
        }
    }

    const handleAssign = async (memberId: number) => {
        const trainerId = selectedTrainer[memberId]
        const dieticianId = selectedDietician[memberId]

        if (!trainerId && !dieticianId) {
            alert("Please select a trainer or dietician to assign.")
            return
        }

        try {
            const res = await api.assignStaff({
                memberId,
                trainerId: trainerId || undefined,
                dieticianId: dieticianId || undefined
            })
            if (res.success) {
                alert("Staff assigned successfully!")
                fetchData() // Refresh to show updated names
            } else {
                alert("Failed to assign staff")
            }
        } catch (error) {
            console.error("Assignment error", error)
            alert("Error assigning staff")
        }
    }

    if (loading) return <div className="p-10 text-center animate-pulse">Loading assignments...</div>

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header */}
            <div className="relative overflow-hidden rounded-3xl p-10 text-white shadow-2xl bg-gradient-to-r from-teal-600 to-emerald-600">
                <div className="relative z-10">
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">Member Assignments</h1>
                    <p className="text-lg opacity-90">Manage staff allocation and track member progress.</p>
                </div>
                <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-white opacity-10 blur-3xl"></div>
            </div>

            {/* Members List */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="grid grid-cols-12 bg-gray-50 p-4 font-bold text-gray-600 text-sm uppercase tracking-wider border-b">
                    <div className="col-span-3">Member Details</div>
                    <div className="col-span-2 text-center">Progress Stats</div>
                    <div className="col-span-3">Current Staff</div>
                    <div className="col-span-3">Assign New</div>
                    <div className="col-span-1">Action</div>
                </div>

                <div className="divide-y divide-gray-100">
                    {members.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 italic">No active members found.</div>
                    ) : (
                        members.map(member => (
                            <div key={member.user_id} className="grid grid-cols-12 p-4 items-center hover:bg-gray-50 transition-colors">
                                {/* Details */}
                                <div className="col-span-3 pr-4">
                                    <div className="font-bold text-gray-800">{member.user_full_name}</div>
                                    <div className="text-xs text-gray-500 truncate" title={member.user_email}>{member.user_email}</div>
                                    <div className="mt-1">
                                        <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-blue-100 text-blue-700 font-semibold">Member</span>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="col-span-2 flex justify-center gap-4">
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-indigo-600">{member.workouts}</div>
                                        <div className="text-[10px] text-gray-400 uppercase">Workouts</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-green-600">{member.diets}</div>
                                        <div className="text-[10px] text-gray-400 uppercase">Diets</div>
                                    </div>
                                </div>

                                {/* Current Staff */}
                                <div className="col-span-3 text-sm space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-400 w-16">Trainer:</span>
                                        <span className={`font-medium ${member.trainer_name ? 'text-gray-800' : 'text-red-400 italic'}`}>
                                            {member.trainer_name || 'Not Assignments'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-400 w-16">Dietician:</span>
                                        <span className={`font-medium ${member.dietician_name ? 'text-gray-800' : 'text-red-400 italic'}`}>
                                            {member.dietician_name || 'Not Assignments'}
                                        </span>
                                    </div>
                                </div>

                                {/* Assign New */}
                                <div className="col-span-3 px-2 space-y-2">
                                    <select
                                        className="w-full text-xs border rounded p-1.5 focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                                        onChange={(e) => setSelectedTrainer({ ...selectedTrainer, [member.user_id]: parseInt(e.target.value) })}
                                        value={selectedTrainer[member.user_id] || ''}
                                    >
                                        <option value="">Select Trainer...</option>
                                        {trainers.map(t => (
                                            <option key={t.user_id} value={t.user_id}>{t.user_full_name}</option>
                                        ))}
                                    </select>
                                    <select
                                        className="w-full text-xs border rounded p-1.5 focus:ring-2 focus:ring-teal-500 outline-none bg-white"
                                        onChange={(e) => setSelectedDietician({ ...selectedDietician, [member.user_id]: parseInt(e.target.value) })}
                                        value={selectedDietician[member.user_id] || ''}
                                    >
                                        <option value="">Select Dietician...</option>
                                        {dieticians.map(d => (
                                            <option key={d.user_id} value={d.user_id}>{d.user_full_name}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Action */}
                                <div className="col-span-1 text-center">
                                    <button
                                        onClick={() => handleAssign(member.user_id)}
                                        className="p-2 bg-teal-600 text-white rounded-lg shadow hover:bg-teal-700 transition w-full flex items-center justify-center"
                                        title="Save Assignment"
                                    >
                                        <span className="text-xs font-bold">SAVE</span>
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

export default FitnessExpertAssignments
