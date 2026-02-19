import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import {
    Wallet,
    AlertCircle,
    ArrowLeft,
    ChevronRight,
    MessageCircle,
    CheckCircle,
    Home,
    IndianRupee,
    Zap,
    Droplets,
    Wifi,
    Receipt,
    TrendingUp,
    TrendingDown,
    Eye,
    Phone
} from 'lucide-react'
import Button from '../components/UI/Button'
import './DashboardFinancials.css'

function DashboardFinancials() {
    const [searchParams] = useSearchParams()
    const filterType = searchParams.get('filter') || 'collected'
    const navigate = useNavigate()
    const { payments, bills, getRoomById, tenants } = useData()
    const [activeTab, setActiveTab] = useState('rent')

    const currentMonth = new Date().toISOString().slice(0, 7)
    const monthLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

    const getFinancialData = () => {
        if (filterType === 'collected') {
            return {
                title: 'Collected Payments',
                subtitle: `Payments received in ${monthLabel}`,
                icon: <CheckCircle size={28} />,
                gradient: 'success',
                rentItems: payments.filter(p => p.month === currentMonth && (p.status === 'paid' || p.status === 'partial')),
                billItems: bills.filter(b => b.month === currentMonth && b.status === 'paid')
            }
        } else {
            // For pending: Show active tenants who HAVEN'T paid for current month
            // This matches the dashboard's pendingRent calculation
            const paidTenantIds = payments
                .filter(p => p.month === currentMonth && (p.status === 'paid'))
                .map(p => p.tenantId)

            const activeTenants = tenants.filter(t => t.status === 'active')
            const unpaidTenants = activeTenants.filter(t => !paidTenantIds.includes(t.id))

            // Create virtual "pending rent" items from unpaid active tenants
            const pendingRentItems = unpaidTenants.map(t => ({
                id: `pending-${t.id}`,
                tenantId: t.id,
                roomId: t.roomId,
                amount: t.rent,
                month: currentMonth,
                status: 'pending'
            }))

            return {
                title: 'Pending Dues',
                subtitle: 'Outstanding payments requiring action',
                icon: <AlertCircle size={28} />,
                gradient: 'danger',
                rentItems: pendingRentItems,
                billItems: bills.filter(b => b.status === 'pending')
            }
        }
    }

    const data = getFinancialData()
    const totalRent = data.rentItems.reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const totalBills = data.billItems.reduce((sum, item) => sum + Number(item.total || 0), 0)
    const grandTotal = totalRent + totalBills
    const currentItems = activeTab === 'rent' ? data.rentItems : data.billItems

    return (
        <div className="dashboard-financials-page">
            {/* Hero Header */}
            <div className={`financials-hero ${data.gradient}`}>
                <button className="back-btn" onClick={() => navigate('/')}>
                    <ArrowLeft size={18} />
                    <span>Dashboard</span>
                </button>

                <div className="hero-content">
                    <div className="hero-icon">
                        {data.icon}
                    </div>
                    <div className="hero-text">
                        <h1>{data.title}</h1>
                        <p>{data.subtitle}</p>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="summary-cards">
                    <div
                        className={`summary-card ${activeTab === 'rent' ? 'active' : ''}`}
                        onClick={() => setActiveTab('rent')}
                    >
                        <div className="card-icon rent">
                            <IndianRupee size={20} />
                        </div>
                        <div className="card-info">
                            <span className="card-label">Total Rent</span>
                            <span className="card-value">₹{totalRent.toLocaleString()}</span>
                            <span className="card-count">{data.rentItems.length} records</span>
                        </div>
                        {activeTab === 'rent' && <div className="active-indicator"></div>}
                    </div>

                    <div
                        className={`summary-card ${activeTab === 'bills' ? 'active' : ''}`}
                        onClick={() => setActiveTab('bills')}
                    >
                        <div className="card-icon bills">
                            <Receipt size={20} />
                        </div>
                        <div className="card-info">
                            <span className="card-label">Utility Bills</span>
                            <span className="card-value">₹{totalBills.toLocaleString()}</span>
                            <span className="card-count">{data.billItems.length} records</span>
                        </div>
                        {activeTab === 'bills' && <div className="active-indicator"></div>}
                    </div>

                    <div className="summary-card total">
                        <div className="card-icon total">
                            <Wallet size={20} />
                        </div>
                        <div className="card-info">
                            <span className="card-label">Grand Total</span>
                            <span className="card-value grand">₹{grandTotal.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="tab-navigation">
                <button
                    className={`tab-btn ${activeTab === 'rent' ? 'active' : ''}`}
                    onClick={() => setActiveTab('rent')}
                >
                    <IndianRupee size={18} />
                    Rent Payments
                    <span className="badge">{data.rentItems.length}</span>
                </button>
                <button
                    className={`tab-btn ${activeTab === 'bills' ? 'active' : ''}`}
                    onClick={() => setActiveTab('bills')}
                >
                    <Receipt size={18} />
                    Utility Bills
                    <span className="badge">{data.billItems.length}</span>
                </button>
            </div>

            {/* Records List */}
            <div className="records-container">
                {currentItems.length > 0 ? (
                    <div className="records-grid">
                        {currentItems.map(item => {
                            const room = getRoomById(item.roomId)
                            const tenant = tenants.find(t => t.id === item.tenantId)

                            return (
                                <div
                                    key={item.id}
                                    className={`record-card ${filterType}`}
                                    onClick={() => navigate(`/rooms/${room?.id}`)}
                                >
                                    {/* Card Header */}
                                    <div className="record-header">
                                        <div className="room-badge">
                                            <Home size={16} />
                                            <span>Room {room?.number || 'N/A'}</span>
                                        </div>
                                        <div className={`status-badge ${item.status}`}>
                                            {item.status === 'paid' && <CheckCircle size={14} />}
                                            {(item.status === 'pending' || item.status === 'partial') && <AlertCircle size={14} />}
                                            <span>{item.status}</span>
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="record-body">
                                        {activeTab === 'rent' ? (
                                            <>
                                                <div className="tenant-info">
                                                    <div className="tenant-avatar">
                                                        {tenant?.name?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <h4>{tenant?.name || 'Unknown Tenant'}</h4>
                                                        <p>Rent for {item.month}</p>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <h4 className="bill-title">Utility Bill - {item.month}</h4>
                                                <div className="bill-breakdown">
                                                    {item.electricity > 0 && (
                                                        <div className="bill-item electricity">
                                                            <Zap size={14} />
                                                            <span>₹{item.electricity}</span>
                                                        </div>
                                                    )}
                                                    {item.water > 0 && (
                                                        <div className="bill-item water">
                                                            <Droplets size={14} />
                                                            <span>₹{item.water}</span>
                                                        </div>
                                                    )}
                                                    {item.wifi > 0 && (
                                                        <div className="bill-item wifi">
                                                            <Wifi size={14} />
                                                            <span>₹{item.wifi}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* Card Footer */}
                                    <div className="record-footer">
                                        <div className="amount">
                                            <span className="label">Amount</span>
                                            <span className={`value ${filterType}`}>
                                                ₹{(item.total || item.amount || 0).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="actions">
                                            {filterType === 'pending' && tenant?.mobile && (
                                                <a
                                                    href={`https://wa.me/91${tenant.mobile}?text=Hi ${tenant.name}, reminder: your payment of ₹${item.total || item.amount} for ${activeTab} (${item.month}) is pending.`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="action-btn whatsapp"
                                                    onClick={e => e.stopPropagation()}
                                                    title="Send WhatsApp Reminder"
                                                >
                                                    <MessageCircle size={16} />
                                                </a>
                                            )}
                                            {tenant?.mobile && (
                                                <a
                                                    href={`tel:${tenant.mobile}`}
                                                    className="action-btn phone"
                                                    onClick={e => e.stopPropagation()}
                                                    title="Call Tenant"
                                                >
                                                    <Phone size={16} />
                                                </a>
                                            )}
                                            <button className="action-btn view" title="View Room">
                                                <Eye size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">
                            {filterType === 'collected' ? <CheckCircle size={48} /> : <Wallet size={48} />}
                        </div>
                        <h3>No {activeTab === 'rent' ? 'Rent Payments' : 'Utility Bills'} Found</h3>
                        <p>
                            {filterType === 'collected'
                                ? `No ${activeTab} payments collected this month yet.`
                                : `Great! All ${activeTab} payments are up to date.`}
                        </p>
                        <Button onClick={() => navigate('/')}>
                            Back to Dashboard
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default DashboardFinancials
