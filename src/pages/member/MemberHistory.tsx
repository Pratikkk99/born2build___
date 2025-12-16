import { useState, useEffect } from 'react'
import { api } from '../../utils/api'
import { format } from 'date-fns'

interface Log {
    id: number;
    date: string;
    type: 'Diet' | 'Workout' | 'CheckIn';
    details: any;
    status: string;
}

const MemberHistory = () => {
    const [activeTab, setActiveTab] = useState<'diet' | 'workout' | 'checkin'>('diet')
    const [logs, setLogs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchLogs()
    }, [activeTab])

    const fetchLogs = async () => {
        setLoading(true)
        try {
            let response;
            if (activeTab === 'diet') {
                response = await api.getDietLogs(30) // Get last 30
            } else if (activeTab === 'workout') {
                response = await api.getWorkoutLogs(30)
            } else {
                // For checkins, we might not have a specific endpoint, reused progress for now or make one
                // Let's assume we can use progress checkin data or I need to add getCheckIns to API
                // I will add getCheckIns to API next.
                // For now, let's use a placeholder empty or reuse something
                response = await api.getCheckIns(30)
            }

            if (response.success && response.logs) {
                setLogs(response.logs)
            } else {
                setLogs([])
            }
        } catch (error) {
            console.error("Failed to fetch logs", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="animate-fade-in space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-800">History & Logs</h1>
                <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                    <button
                        onClick={() => setActiveTab('diet')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'diet' ? 'bg-green-100 text-green-700 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Diet Logs
                    </button>
                    <button
                        onClick={() => setActiveTab('workout')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'workout' ? 'bg-blue-100 text-blue-700 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Workout Logs
                    </button>
                    <button
                        onClick={() => setActiveTab('checkin')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'checkin' ? 'bg-purple-100 text-purple-700 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        Check-Ins
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-b2b-primary"></div>
                    </div>
                ) : logs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                        <span className="text-4xl mb-2">📭</span>
                        <p>No logs found for this category yet.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {logs.map((log: any, index: number) => (
                            <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`
                                            w-10 h-10 rounded-full flex items-center justify-center text-xl
                                            ${activeTab === 'diet' ? 'bg-green-100 text-green-600' :
                                                activeTab === 'workout' ? 'bg-blue-100 text-blue-600' :
                                                    'bg-purple-100 text-purple-600'}
                                        `}>
                                            {activeTab === 'diet' ? '🥗' : activeTab === 'workout' ? '💪' : '📋'}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-800">
                                                {format(new Date(log.log_date || log.checkin_date), 'EEEE, MMMM d, yyyy')}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {format(new Date(log.log_date || log.checkin_date), 'h:mm a')}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {log.points_awarded > 0 && (
                                            <span className="badge badge-orange text-xs">
                                                +{log.points_awarded} pts
                                            </span>
                                        )}
                                        {/* Status Badge */}
                                        {(log.reviewed_by_trainer || log.reviewed_by_dietitian) ? (
                                            <span className="badge badge-green text-xs">✓ Reviewed</span>
                                        ) : (
                                            <span className="badge badge-blue text-xs">⏳ Pending Review</span>
                                        )}
                                    </div>
                                </div>

                                {/* Content Details */}
                                <div className="pl-13 ml-13 border-l-2 border-gray-100 pl-4">
                                    {activeTab === 'diet' && (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                            {log.meals && Object.entries(log.meals).map(([meal, desc]: any) => (
                                                <div key={meal}>
                                                    <span className="font-semibold text-gray-600 uppercase text-xs">{meal}</span>
                                                    <p className="text-gray-800 mt-1">{desc || 'No entry'}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {activeTab === 'workout' && (
                                        <div className="space-y-2 text-sm">
                                            <div className="flex items-center gap-4">
                                                <span className="text-gray-600">Status: <span className="font-semibold text-gray-900 capitalize">{log.completed_flag ? 'Completed' : 'Missed'}</span></span>
                                                <span className="text-gray-600">Energy: <span className="font-semibold text-gray-900">{log.energy_level}/10</span></span>
                                            </div>
                                            {log.injury_report && (
                                                <div className="bg-red-50 p-2 rounded text-red-700 text-xs mt-2">
                                                    🚨 Injury/Pain: {log.injury_report}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Feedback Section */}
                                    {(log.dietitian_comments || log.trainer_comments) && (
                                        <div className="mt-4 bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                                            <p className="text-xs font-bold text-yellow-800 mb-1 uppercase tracking-wide">
                                                Expert Feedback
                                            </p>
                                            <p className="text-sm text-yellow-900 italic">
                                                "{log.dietitian_comments || log.trainer_comments}"
                                            </p>
                                            {log.nutrition_score && (
                                                <div className="mt-1 text-xs font-semibold text-yellow-800">
                                                    Score: {log.nutrition_score}/10
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {activeTab === 'checkin' && (
                <p className="text-center text-gray-500 text-sm">Check-in history API coming soon. View "Progress" for charts.</p>
            )}
        </div>
    )
}

export default MemberHistory
