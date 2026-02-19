import { Home, FileText, Wifi, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import Button from '../components/UI/Button'
import StatusBadge from '../components/UI/StatusBadge'

function MyRoom() {
    const { user } = useAuth()
    const { tenants, getRoomById } = useData()

    // Find tenant by email first, then fallback to roomId from user object
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)
    const room = tenant ? getRoomById(tenant.roomId) : null

    if (!tenant || !room) return <div className="p-8">Loading...</div>

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">My Room</h1>
                    <p className="page-subtitle">Details about your current stay</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Room Details Card */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                        <div className="h-48 bg-gray-100 relative">
                            {/* Placeholder for Room Image */}
                            <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                                <Home size={64} />
                            </div>
                            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-lg shadow-sm">
                                <h2 className="text-xl font-bold text-gray-900">Room {room.number}</h2>
                                <p className="text-sm text-gray-600">{room.type} • Floor {room.floor}</p>
                            </div>
                        </div>
                        <div className="p-6">
                            <h3 className="font-semibold text-lg mb-4">Amenities</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-3 text-gray-600 bg-gray-50 p-3 rounded-lg">
                                    <Wifi size={20} className="text-blue-500" />
                                    <span>High-Speed Wi-Fi</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600 bg-gray-50 p-3 rounded-lg">
                                    <Lock size={20} className="text-green-500" />
                                    <span>Smart Lock</span>
                                </div>
                                {/* Add more static amenities for demo */}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                            <FileText size={20} />
                            Lease Information
                        </h3>
                        <div className="grid grid-cols-2 gap-y-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Lease Start</p>
                                <p className="font-medium">{tenant.joinDate}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Lease End</p>
                                <p className="font-medium text-orange-600">{tenant.leaseEnd}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Monthly Rent</p>
                                <p className="font-medium text-xl">₹{tenant.rent.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Security Deposit</p>
                                <p className="font-medium">₹{tenant.securityDeposit.toLocaleString()}</p>
                            </div>
                        </div>
                        <div className="mt-8 pt-6 border-t border-gray-100">
                            <Button variant="secondary" className="w-full justify-center">Download Lease Agreement</Button>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h3 className="font-semibold mb-4">Mates</h3>
                        {/* Filter other tenants in same room */}
                        <div className="space-y-4">
                            {tenants.filter(t => t.roomId === room.id && t.id !== tenant.id).map(mate => (
                                <div key={mate.id} className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                                        {mate.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">{mate.name}</p>
                                        <StatusBadge status={mate.status} />
                                    </div>
                                </div>
                            ))}
                            {tenants.filter(t => t.roomId === room.id && t.id !== tenant.id).length === 0 && (
                                <p className="text-gray-500 text-sm">You have this room to yourself!</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MyRoom
