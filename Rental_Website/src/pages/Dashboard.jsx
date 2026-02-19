import {
    Building2,
    DoorOpen,
    DoorClosed,
    Wallet,
    AlertCircle,
    TrendingUp,
    Users,
    Plus,
    ArrowRight,
    LogOut,
    Clock,
    MessageCircle,
    Home,
    CheckCircle,
    IndianRupee
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import StatusBadge from '../components/UI/StatusBadge'
import { useNavigate } from 'react-router-dom'
import Modal from '../components/UI/Modal'
import { useState } from 'react'
import './Dashboard.css'

function Dashboard() {
    const { user } = useAuth()
    const { getStats, tenants, complaints, payments, rooms, people, getFloorById, getRoomById, vacateTenant, deletePayment, deleteBill } = useData()
    const toast = useToast()
    const stats = getStats()
    const navigate = useNavigate()

    // Interactive Modals State
    const [activeModal, setActiveModal] = useState(null)
    const [financialTab, setFinancialTab] = useState('rent')

    const { bills: allBills } = useData()

    const getFinancialData = () => {
        const currentMonth = new Date().toISOString().slice(0, 7)
        if (activeModal === 'money-collected') {
            return {
                label: 'Collected',
                rentItems: payments.filter(p => p.month === currentMonth && (p.status === 'paid' || p.status === 'partial')),
                billItems: allBills.filter(b => b.month === currentMonth && b.status === 'paid')
            }
        }
        if (activeModal === 'money-pending') {
            return {
                label: 'Pending',
                rentItems: payments.filter(p => p.status === 'pending' || p.status === 'partial'),
                billItems: allBills.filter(b => b.status === 'pending')
            }
        }
        return { label: '', rentItems: [], billItems: [] }
    }

    const modalFinancials = getFinancialData()

    // Get recent activity
    const activeTenants = tenants
        .filter(t => t.status === 'active')
        .sort((a, b) => {
            const roomA = getRoomById(a.roomId);
            const roomB = getRoomById(b.roomId);
            const numA = roomA ? String(roomA.number) : '';
            const numB = roomB ? String(roomB.number) : '';

            // Prioritize Ground Floor (G)
            const isGA = numA.toUpperCase().startsWith('G');
            const isGB = numB.toUpperCase().startsWith('G');

            if (isGA && !isGB) return -1;
            if (!isGA && isGB) return 1;

            return numA.localeCompare(numB, undefined, { numeric: true });
        })
        .slice(0, 5)
    const recentComplaints = complaints.filter(c => c.status !== 'resolved').slice(0, 3)
    const pendingPayments = payments.filter(p => p.status === 'pending' || p.status === 'partial').slice(0, 5)

    const getGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return 'Good Morning'
        if (hour < 17) return 'Good Afternoon'
        return 'Good Evening'
    }

    const occupancyRate = stats.totalRooms > 0 ? Math.round((stats.occupiedRooms / stats.totalRooms) * 100) : 0

    return (
        <div className="dashboard-page">
            {/* Hero Section - Matching RentPayments */}
            <div className="dashboard-hero">
                <div className="dashboard-hero-content">
                    <div className="dashboard-hero-top">
                        <div>
                            <h1>{getGreeting()}, {user?.name?.split(' ')[0] || 'Owner'}! 👋</h1>
                            <p>Here's what's happening with your properties today.</p>
                        </div>
                        <div className="date-display">
                            <span className="date-label">Today</span>
                            <span className="date-value">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                        </div>
                    </div>

                    {/* Summary Stats - Inside Hero */}
                    <div className="summary-stats-grid">
                        <div className="stat-card total" onClick={() => navigate('/dashboard/rooms?filter=all')}>
                            <div className="stat-icon">
                                <Building2 />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Total Rooms</div>
                                <div className="stat-value">{stats.totalRooms}</div>
                                <div className="stat-subtext">{occupancyRate}% occupancy</div>
                            </div>
                        </div>

                        <div className="stat-card occupied" onClick={() => navigate('/dashboard/rooms?filter=occupied')}>
                            <div className="stat-icon">
                                <DoorClosed />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Occupied Rooms</div>
                                <div className="stat-value">{stats.occupiedRooms}</div>
                                <div className="stat-subtext">{people.filter(p => p.status === 'active').length} active residents</div>
                            </div>
                        </div>

                        <div className="stat-card vacant" onClick={() => navigate('/dashboard/rooms?filter=vacant')}>
                            <div className="stat-icon">
                                <DoorOpen />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Vacant Rooms</div>
                                <div className="stat-value">{stats.vacantRooms}</div>
                                <div className="stat-subtext">Ready for tenants</div>
                            </div>
                        </div>

                        <div className="stat-card collected" onClick={() => setActiveModal('money-collected')}>
                            <div className="stat-icon">
                                <CheckCircle />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Collected This Month</div>
                                <div className="stat-value">₹{stats.collectedRent?.toLocaleString() || 0}</div>
                                <div className="stat-subtext">Click to view details</div>
                            </div>
                        </div>

                        <div className="stat-card pending" onClick={() => setActiveModal('money-pending')}>
                            <div className="stat-icon">
                                <AlertCircle />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Pending Due</div>
                                <div className="stat-value">₹{stats.pendingRent?.toLocaleString() || 0}</div>
                                <div className="stat-subtext">{stats.unpaidTenantCount || 0} tenants pending</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions Section */}
            <div className="content-section">
                <div className="section-header">
                    <h2>
                        <TrendingUp size={24} />
                        Quick Actions
                    </h2>
                </div>
                <div className="quick-actions-grid">
                    <button className="quick-action-btn" onClick={() => navigate('/tenants')}>
                        <div className="qa-icon blue"><Plus size={22} /></div>
                        <span>Add Tenant</span>
                    </button>
                    <button className="quick-action-btn" onClick={() => navigate('/floors-rooms')}>
                        <div className="qa-icon teal"><DoorOpen size={22} /></div>
                        <span>Add Room</span>
                    </button>
                    <button className="quick-action-btn" onClick={() => navigate('/rent-payments')}>
                        <div className="qa-icon green"><Wallet size={22} /></div>
                        <span>Record Payment</span>
                    </button>
                    <button className="quick-action-btn" onClick={() => navigate('/reports')}>
                        <div className="qa-icon purple"><TrendingUp size={22} /></div>
                        <span>View Reports</span>
                    </button>
                </div>
            </div>

            {/* Content Grid */}
            <div className="dashboard-cards-grid">
                {/* Active Tenants */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h3><Users size={20} /> Active Residents <span>{people.filter(p => p.status === 'active').length}</span></h3>
                        <Button variant="ghost" size="sm" onClick={() => navigate('/tenants')}>
                            View All <ArrowRight size={16} />
                        </Button>
                    </div>
                    <div className="card-body">
                        {activeTenants.length > 0 ? (
                            <div className="data-list">
                                {activeTenants.map(tenant => {
                                    const room = getRoomById(tenant.roomId)
                                    return (
                                        <div key={tenant.id} className="data-list-item">
                                            <div className="item-avatar">{tenant.name.charAt(0)}</div>
                                            <div className="item-info">
                                                <h4>{tenant.name}</h4>
                                                <p>{room?.number || 'N/A'}</p>
                                            </div>
                                            <div className="item-value">₹{tenant.rent?.toLocaleString()}/mo</div>
                                            <button
                                                className="btn-icon danger"
                                                onClick={() => {
                                                    if (window.confirm(`Vacate ${tenant.name}?`)) {
                                                        vacateTenant(tenant.id)
                                                        toast.success('Tenant vacated!')
                                                    }
                                                }}
                                                title="Vacate Tenant"
                                            >
                                                <LogOut size={16} />
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="empty-state-mini">
                                <Users size={32} />
                                <p>No active tenants</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Pending Payments */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h3><Wallet size={20} /> Pending Payments <span>{pendingPayments.length}</span></h3>
                        <Button variant="ghost" size="sm" onClick={() => navigate('/rent-payments')}>
                            View All <ArrowRight size={16} />
                        </Button>
                    </div>
                    <div className="card-body">
                        {pendingPayments.length > 0 ? (
                            <div className="data-list">
                                {pendingPayments.map(payment => {
                                    const tenant = tenants.find(t => t.id === payment.tenantId)
                                    const room = getRoomById(payment.roomId)
                                    return (
                                        <div key={payment.id} className="data-list-item">
                                            <div className="item-avatar warning">{tenant?.name?.charAt(0) || '?'}</div>
                                            <div className="item-info">
                                                <h4>{tenant?.name || 'Unknown'}</h4>
                                                <p>{room?.number || 'N/A'} • {payment.month}</p>
                                            </div>
                                            <div className="item-end">
                                                <span className="item-amount">₹{payment.amount?.toLocaleString()}</span>
                                                <StatusBadge status={payment.status} size="sm" />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="empty-state-mini success">
                                <CheckCircle size={32} />
                                <p>All payments collected! 🎉</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Complaints */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h3><AlertCircle size={20} /> Active Complaints <span>{recentComplaints.length}</span></h3>
                        <Button variant="ghost" size="sm" onClick={() => navigate('/complaints')}>
                            View All <ArrowRight size={16} />
                        </Button>
                    </div>
                    <div className="card-body">
                        {recentComplaints.length > 0 ? (
                            <div className="data-list">
                                {recentComplaints.map(complaint => {
                                    const tenant = tenants.find(t => t.id === complaint.tenantId)
                                    const room = getRoomById(complaint.roomId)
                                    return (
                                        <div key={complaint.id} className="data-list-item complaint">
                                            <div className="item-info">
                                                <h4>{complaint.issue}</h4>
                                                <p>{room?.number} • {tenant?.name}</p>
                                            </div>
                                            <StatusBadge status={complaint.status} size="sm" />
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="empty-state-mini success">
                                <CheckCircle size={32} />
                                <p>No active complaints! ✨</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Room Occupancy */}
                <div className="dashboard-card occupancy-card">
                    <div className="card-header">
                        <h3><Building2 size={20} /> Room Occupancy</h3>
                    </div>
                    <div className="card-body">
                        <div className="occupancy-visual">
                            <div className="occupancy-ring">
                                <svg viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="40" className="ring-bg" />
                                    <circle
                                        cx="50" cy="50" r="40"
                                        className="ring-progress"
                                        strokeDasharray={`${occupancyRate * 2.51} 251`}
                                    />
                                </svg>
                                <div className="ring-center">
                                    <span className="ring-value">{occupancyRate}%</span>
                                    <span className="ring-label">Occupied</span>
                                </div>
                            </div>
                            <div className="occupancy-legend">
                                <div className="legend-item">
                                    <span className="legend-dot occupied"></span>
                                    <span>Occupied ({stats.occupiedRooms})</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-dot vacant"></span>
                                    <span>Vacant ({stats.vacantRooms})</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Financial Details Modal */}
            <Modal
                isOpen={!!activeModal}
                onClose={() => setActiveModal(null)}
                title={modalFinancials.label}
                size="lg"
            >
                <div>
                    <div className="modal-tabs">
                        <button
                            className={`modal-tab ${financialTab === 'rent' ? 'active' : ''}`}
                            onClick={() => setFinancialTab('rent')}
                        >
                            Rent Payments ({modalFinancials.rentItems.length})
                        </button>
                        <button
                            className={`modal-tab ${financialTab === 'bills' ? 'active' : ''}`}
                            onClick={() => setFinancialTab('bills')}
                        >
                            Utility Bills ({modalFinancials.billItems.length})
                        </button>
                    </div>

                    <div className="modal-list">
                        {financialTab === 'rent' ? (
                            modalFinancials.rentItems.length > 0 ? (
                                modalFinancials.rentItems.map(item => {
                                    const t = tenants.find(x => x.id === item.tenantId)
                                    return (
                                        <div key={item.id} className="modal-list-item">
                                            <div>
                                                <div className="modal-item-amount">₹{item.amount}</div>
                                                <div className="modal-item-meta">{t?.name || 'Unknown'} - {item.month}</div>
                                            </div>
                                            <div className="modal-item-actions">
                                                <StatusBadge status={item.status} />
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={async () => {
                                                        if (window.confirm('Delete this payment record?')) {
                                                            await deletePayment(item.id)
                                                            toast.success('Deleted payment')
                                                        }
                                                    }}
                                                >
                                                    <LogOut size={16} /> Delete
                                                </Button>
                                            </div>
                                        </div>
                                    )
                                })
                            ) : <div className="modal-empty">No rent records found</div>
                        ) : (
                            modalFinancials.billItems.length > 0 ? (
                                modalFinancials.billItems.map(item => {
                                    const r = getRoomById(item.roomId)
                                    return (
                                        <div key={item.id} className="modal-list-item">
                                            <div>
                                                <div className="modal-item-amount">₹{item.total}</div>
                                                <div className="modal-item-meta">Room {r?.number} - {item.month}</div>
                                            </div>
                                            <div className="modal-item-actions">
                                                <StatusBadge status={item.status} />
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={async () => {
                                                        if (window.confirm('Delete this bill record?')) {
                                                            await deleteBill(item.id)
                                                            toast.success('Deleted bill')
                                                        }
                                                    }}
                                                >
                                                    <LogOut size={16} /> Delete
                                                </Button>
                                            </div>
                                        </div>
                                    )
                                })
                            ) : <div className="modal-empty">No bill records found</div>
                        )}
                    </div>
                    <div className="modal-footer">
                        <Button variant="secondary" onClick={() => setActiveModal(null)}>Close</Button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}

export default Dashboard
