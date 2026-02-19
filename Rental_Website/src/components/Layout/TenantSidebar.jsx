import { NavLink, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard,
    Wallet,
    History,
    MessageSquare,
    Bell,
    FileText,
    User,
    LogOut,
    DoorOpen,
    Home
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import CrawlUpLogo from '../UI/CrawlUpLogo'
import './Sidebar.css'

const menuItems = [
    { path: '/tenant/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/tenant/pay-rent', icon: Wallet, label: 'Pay Rent' },
    { path: '/tenant/my-payments', icon: History, label: 'My Payments' },
    { path: '/tenant/complaints', icon: MessageSquare, label: 'Complaints' },
    { path: '/tenant/notices', icon: Bell, label: 'Notices' },
    { path: '/tenant/documents', icon: FileText, label: 'Documents' },
    { path: '/tenant/profile', icon: User, label: 'Profile' },
    { path: '/tenant/vacate', icon: DoorOpen, label: 'Vacate Request' }
]

function TenantSidebar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="logo-icon" style={{ background: '#10b981' }}> {/* Green for Tenant */}
                        <CrawlUpLogo size={28} />
                    </div>
                    <div className="logo-text">
                        <span className="logo-title">Crawl Up</span>
                        <span className="logo-subtitle">Rental Management</span>
                    </div>
                </div>
            </div>

            <nav className="sidebar-nav">
                <ul className="nav-list">
                    {menuItems.map(item => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                            >
                                <item.icon size={20} className="nav-icon" />
                                <span className="nav-label">{item.label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar" style={{ background: '#10b981' }}>
                        {user?.name?.charAt(0) || 'T'}
                    </div>
                    <div className="user-details">
                        <p className="user-name">{user?.name || 'Tenant'}</p>
                        <p className="user-email">{user?.email || 'tenant@crawlup.com'}</p>
                    </div>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    )
}

export default TenantSidebar
