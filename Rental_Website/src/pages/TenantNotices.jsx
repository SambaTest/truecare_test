import { Bell, Check, Info } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import StatusBadge from '../components/UI/StatusBadge'

function TenantNotices() {
    const { user } = useAuth()
    const { notices, tenants, markNoticeRead } = useData()
    // Find tenant by email first, then fallback to roomId from user object
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)

    // Filter logic if needed, currently showing all sample notices
    // In real app, filter by propertyId or global

    // Sort by Date Descending
    const sortedNotices = [...(notices || [])].sort((a, b) => new Date(b.date) - new Date(a.date))

    const handleRead = (notice) => {
        if (!notice.readBy.includes(tenant.id)) {
            markNoticeRead(notice.id, tenant.id)
        }
    }

    if (!tenant) return <div>Loading...</div>

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Notices</h1>
                    <p className="page-subtitle">Messages from your property owner</p>
                </div>
            </div>

            <div className="space-y-4">
                {sortedNotices.map(notice => {
                    const isRead = notice.readBy.includes(tenant.id)
                    return (
                        <div
                            key={notice.id}
                            onClick={() => handleRead(notice)}
                            className={`
                                relative p-6 rounded-xl border transition-all cursor-pointer
                                ${isRead ? 'bg-white border-gray-200' : 'bg-blue-50 border-blue-200 shadow-sm'}
                            `}
                        >
                            <div className="flex items-start gap-4">
                                <div className={`
                                    w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                                    ${isRead ? 'bg-gray-100 text-gray-500' : 'bg-blue-100 text-blue-600'}
                                `}>
                                    {isRead ? <Check size={20} /> : <Bell size={20} />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className={`font-semibold text-lg ${isRead ? 'text-gray-900' : 'text-blue-900'}`}>
                                            {notice.title}
                                        </h3>
                                        <span className="text-sm text-gray-500">{notice.date}</span>
                                    </div>
                                    <p className={`${isRead ? 'text-gray-600' : 'text-blue-800'}`}>
                                        {notice.message}
                                    </p>
                                    <div className="mt-3 flex items-center gap-2">
                                        <span className={`text-xs px-2 py-1 rounded bg-gray-100 text-gray-600 font-medium`}>
                                            {notice.type}
                                        </span>
                                        {!isRead && (
                                            <span className="text-xs text-blue-600 font-medium animate-pulse">
                                                New Message
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default TenantNotices
