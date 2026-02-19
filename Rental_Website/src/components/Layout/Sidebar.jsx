import { NavLink, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard,
    Building2,
    Layers,
    Users,
    Wallet,
    MessageSquare,
    Settings,
    LogOut,
    CheckCircle,
    IndianRupee,
    FileText,
    LayoutGrid
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import './Sidebar.css'

const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/approvals', icon: CheckCircle, label: 'Approvals' },
    { path: '/properties', icon: Building2, label: 'Properties' },
    { path: '/floors-rooms', icon: Layers, label: 'Floors & Rooms' },
    { path: '/tenants', icon: Users, label: 'Tenants' },
    { path: '/expenses', icon: IndianRupee, label: 'Expenses' },
    { path: '/rent-payments', icon: Wallet, label: 'Rent & Payments' },
    { path: '/complaints', icon: MessageSquare, label: 'Complaints' },
    { path: '/reports', icon: FileText, label: 'Reports' },
    { path: '/settings', icon: Settings, label: 'Settings' }
]

function Sidebar() {
    const { user, logout } = useAuth()
    const { approvalRequests } = useData()
    const navigate = useNavigate()

    const pendingApprovals = (approvalRequests || []).filter(r => r.status === 'pending').length

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="logo-icon">
                        <LayoutGrid size={24} />
                    </div>
                    <div className="logo-text">
                        <h1>Crawl Up</h1>
                        <span>Owner Portal</span>
                    </div>
                </div>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-section">
                    <div className="nav-section-title">Main Menu</div>
                    <ul className="nav-list">
                        {menuItems.map(item => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                                    end={item.path === '/'}
                                >
                                    <item.icon className="nav-icon" />
                                    <span className="nav-label">{item.label}</span>
                                    {item.label === 'Approvals' && pendingApprovals > 0 && (
                                        <span className="nav-badge">{pendingApprovals}</span>
                                    )}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="user-profile">
                    <div className="user-avatar">
                        {user?.name?.charAt(0) || 'O'}
                    </div>
                    <div className="user-info">
                        <h4>{user?.name || 'Owner'}</h4>
                        <p>{user?.email || 'owner@crawlup.com'}</p>
                    </div>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    )
}

export default Sidebar
