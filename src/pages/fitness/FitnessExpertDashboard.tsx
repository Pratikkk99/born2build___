import { useState, useEffect } from 'react'
import { api } from '../../utils/api'

interface User {
    user_id: number;
    user_full_name: string;
    user_role: string;
    user_email: string;
}

const FitnessExpertDashboard = () => {
    const [stats, setStats] = useState({
        totalWorkouts: 0,
        activePrograms: 0,
        avgClientProgress: '0 pts/log',
    })
    const [trainers, setTrainers] = useState<any[]>([])
    const [allUsers, setAllUsers] = useState<{
        members: User[],
        dieticians: User[],
        trainers: User[]
    }>({ members: [], dieticians: [], trainers: [] })

    const [selectedTab, setSelectedTab] = useState<'members' | 'trainers' | 'dieticians'>('members')
    const [selectedUserIds, setSelectedUserIds] = useState<number[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [groupLink, setGroupLink] = useState('')
    const [sendingLink, setSendingLink] = useState(false)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.getFitnessDashboardData()
                if (res.success) {
                    setStats(res.stats)
                    setTrainers(res.realTrainers)
                    setAllUsers(res.users)
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data", error)
            }
        }
        fetchData()
    }, [])

    const handleUserSelect = (id: number) => {
        setSelectedUserIds(prev =>
            prev.includes(id) ? prev.filter(uid => uid !== id) : [...prev, id]
        )
    }

    const filteredUsers = allUsers[selectedTab].filter(user =>
        user.user_full_name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const handleSendLink = async () => {
        if (!groupLink || selectedUserIds.length === 0) {
            alert("Please select users and enter a link.")
            return;
        }

        setSendingLink(true)
        try {
            const res = await api.sendGroupLink({ userIds: selectedUserIds, link: groupLink })
            if (res.success) {
                alert("Invites sent successfully!")
                setGroupLink('')
                setSelectedUserIds([])
            } else {
                alert("Failed to send invites: " + res.error)
            }
        } catch (e) {
            console.error(e)
            alert("Error sending invites")
        } finally {
            setSendingLink(false)
        }
    }

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            {/* Header with Creative Gradient */}
            <div className="relative overflow-hidden rounded-3xl p-10 text-white shadow-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-64 w-64 rounded-full bg-white opacity-10 blur-3xl"></div>

                <div className="relative z-10">
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">Fitness Expert Command Center</h1>
                    <p className="text-lg opacity-90">Manage elite trainers and oversee global fitness progress.</p>
                </div>
            </div>

            {/* Global Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-indigo-500 hover:transform hover:scale-105 transition-all">
                    <div className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Workouts Logged</div>
                    <div className="mt-2 text-4xl font-black text-gray-800">{stats.totalWorkouts}</div>
                    <div className="mt-1 text-green-500 text-sm font-semibold">↑ Real-time updates</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500 hover:transform hover:scale-105 transition-all">
                    <div className="text-gray-500 text-sm font-medium uppercase tracking-wider">Active Members</div>
                    <div className="mt-2 text-4xl font-black text-gray-800">{stats.activePrograms}</div>
                    <div className="mt-1 text-purple-500 text-sm font-semibold">In last 30 days</div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-pink-500 hover:transform hover:scale-105 transition-all">
                    <div className="text-gray-500 text-sm font-medium uppercase tracking-wider">Avg. Workout Quality</div>
                    <div className="mt-2 text-4xl font-black text-gray-800">{stats.avgClientProgress}</div>
                    <div className="mt-1 text-indigo-500 text-sm font-semibold">High Performance</div>
                </div>
            </div>

            {/* Squad Builder & Group Link Section */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="p-6 bg-gradient-to-r from-gray-900 to-gray-800 text-white flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold">Squad Builder</h2>
                        <p className="text-gray-400 text-sm">Create cross-functional teams and invite them to WhatsApp</p>
                    </div>
                    <div className="bg-green-500 p-2 rounded-full animate-pulse shadow-lg shadow-green-500/50">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                    </div>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* User Selection Panel */}
                    <div className="lg:col-span-2 space-y-4">
                        {/* Tabs */}
                        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                            {['members', 'trainers', 'dieticians'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => { setSelectedTab(tab as any); setSearchQuery(''); }}
                                    className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold capitalize transition-all ${selectedTab === tab ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    {tab} ({allUsers[tab as keyof typeof allUsers]?.length || 0})
                                </button>
                            ))}
                        </div>

                        {/* Search */}
                        <div className="relative">
                            <input
                                type="text"
                                placeholder={`Search ${selectedTab}...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        </div>

                        {/* List */}
                        <div className="h-64 overflow-y-auto border rounded-lg bg-gray-50">
                            {filteredUsers.length === 0 ? (
                                <div className="p-8 text-center text-gray-400">No users found.</div>
                            ) : (
                                filteredUsers.map(user => (
                                    <div
                                        key={user.user_id}
                                        onClick={() => handleUserSelect(user.user_id)}
                                        className={`flex items-center p-3 border-b border-gray-100 cursor-pointer transition-colors ${selectedUserIds.includes(user.user_id) ? 'bg-indigo-50' : 'hover:bg-white'
                                            }`}
                                    >
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center mr-3 ${selectedUserIds.includes(user.user_id) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 bg-white'
                                            }`}>
                                            {selectedUserIds.includes(user.user_id) && <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-800">{user.user_full_name}</div>
                                            <div className="text-xs text-gray-500">{user.user_email}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Action Panel */}
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-gray-800 mb-2">Compose Invitation</h3>
                            <p className="text-sm text-gray-500 mb-4">Selected: <span className="font-bold text-indigo-600">{selectedUserIds.length} users</span></p>

                            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">WhatsApp Group Link</label>
                            <input
                                type="url"
                                placeholder="https://chat.whatsapp.com/..."
                                value={groupLink}
                                onChange={(e) => setGroupLink(e.target.value)}
                                className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                            />
                            <p className="text-xs text-gray-500 italic">
                                This link will be sent to the notification center of all selected users immediately.
                            </p>
                        </div>

                        <button
                            onClick={handleSendLink}
                            disabled={sendingLink || selectedUserIds.length === 0 || !groupLink}
                            className={`w-full py-3 rounded-lg font-bold text-white shadow-lg transition-all transform flex items-center justify-center gap-2 ${sendingLink || selectedUserIds.length === 0 || !groupLink ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 hover:-translate-y-1'
                                }`}
                        >
                            {sendingLink ? 'Sending...' : (
                                <>
                                    <span>Broadcast Invite</span>
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" /></svg>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Trainer Management Section (Real Data) */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h2 className="text-2xl font-bold text-gray-800">Trainer Roster</h2>
                    <button className="btn btn-primary px-6 py-2 rounded-full shadow-lg hover:shadow-xl text-sm">
                        + Recruit Trainer
                    </button>
                </div>
                {trainers.length === 0 ? (
                    <div className="p-10 text-center text-gray-500 italic">No trainers verified yet. Recruiting in progress...</div>
                ) : (
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {trainers.map((trainer) => (
                            <div key={trainer.id} className="group relative bg-gray-50 rounded-xl p-6 hover:bg-white hover:shadow-2xl hover:ring-2 hover:ring-indigo-100 transition-all duration-300">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white flex items-center justify-center text-xl font-bold">
                                        {trainer.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-800 group-hover:text-indigo-600 transition-colors">{trainer.name}</h3>
                                        <div className="text-xs text-gray-500 font-medium bg-gray-200 px-2 py-1 rounded inline-block mt-1">
                                            Role: Trainer
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center text-sm text-gray-600 mt-4 pt-4 border-t border-gray-200">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-gray-400">Reviews Done</span>
                                        <span className="font-bold text-lg">{trainer.reviewsCount || 0}</span>
                                    </div>
                                    <div className="flex flex-col text-right">
                                        <span className="text-xs text-gray-400">Status</span>
                                        <span className="font-bold text-lg text-green-500">Active</span>
                                    </div>
                                </div>

                                <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-white via-white to-transparent">
                                    <button className="w-full py-2 bg-indigo-50 text-indigo-700 font-semibold rounded-lg hover:bg-indigo-100 transition-colors">
                                        View Performance
                                    </button>
                                </div>
                                {/* Spacer for the absolute button content safe area */}
                                <div className="h-8"></div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Creative "Pulse" Section */}
            <div className="bg-gray-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="max-w-lg">
                        <h2 className="text-3xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                            Live Gym Pulse
                        </h2>
                        <p className="text-gray-400 text-lg">
                            Real-time monitoring of workout intensity across all managed facilities. Efficiency is currently peaking at 94%.
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <div className="h-24 w-2 bg-cyan-500 rounded-full animate-pulse"></div>
                        <div className="h-32 w-2 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                        <div className="h-16 w-2 bg-indigo-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                        <div className="h-28 w-2 bg-purple-500 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                        <div className="h-20 w-2 bg-pink-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default FitnessExpertDashboard
