import { User, Mail, Phone, Lock, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import Button from '../components/UI/Button'
import { useNavigate } from 'react-router-dom'

function TenantProfile() {
    const { user, logout } = useAuth()
    const { tenants } = useData()
    const navigate = useNavigate()

    // Find tenant by email first, then fallback to roomId from user object
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    if (!tenant) return <div>Loading...</div>

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">My Profile</h1>
                    <p className="page-subtitle">Manage your personal information</p>
                </div>
            </div>

            <div className="max-w-2xl mx-auto space-y-8">
                {/* Profile Card */}
                <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm text-center">
                    <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-green-600 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                        {tenant.name.charAt(0)}
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{tenant.name}</h2>
                    <p className="text-gray-500">Tenant • Joined {new Date(tenant.joinDate).getFullYear()}</p>
                </div>

                {/* Info List */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                    <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                        <User className="text-gray-400" size={20} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-medium">Full Name</p>
                            <p className="text-gray-900 font-medium">{tenant.name}</p>
                        </div>
                    </div>
                    <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                        <Mail className="text-gray-400" size={20} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-medium">Email Address</p>
                            <p className="text-gray-900 font-medium">{tenant.email}</p>
                        </div>
                    </div>
                    <div className="p-4 flex items-center gap-3">
                        <Phone className="text-gray-400" size={20} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-medium">Phone Number</p>
                            <p className="text-gray-900 font-medium">{tenant.phone}</p>
                        </div>
                    </div>
                </div>

                {/* Security Section */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm p-6">
                    <h3 className="font-semibold mb-6 flex items-center gap-2">
                        <Lock size={20} className="text-gray-400" />
                        Security
                    </h3>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-gray-900">Password</p>
                            <p className="text-sm text-gray-500">Last changed 3 months ago</p>
                        </div>
                        <Button variant="secondary" size="sm">Change Password</Button>
                    </div>
                </div>

                <Button
                    variant="ghost"
                    className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                    icon={LogOut}
                    onClick={handleLogout}
                >
                    Sign Out
                </Button>
            </div>
        </div>
    )
}

export default TenantProfile
