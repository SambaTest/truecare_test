import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Wallet, AlertCircle, Clock, CheckCircle, Home } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import Button from '../components/UI/Button'
import './TenantDashboard.css'

function TenantDashboard() {
    const { user } = useAuth()
    const { tenants, payments, complaints, getRoomById } = useData()
    const navigate = useNavigate()

    // Find tenant by email first, then fallback to roomId from user object
    // This handles both real tenant logins and demo/fallback logins
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)

    const room = tenant ? getRoomById(tenant.roomId) : null
    const currentMonth = new Date().toISOString().slice(0, 7)

    const [stats, setStats] = useState({
        rentStatus: 'paid',
        daysLeft: 0,
        pendingComplaints: 0
    })

    useEffect(() => {
        if (tenant) {
            // Check rent status
            const thisMonthPayment = payments.find(p => p.tenantId === tenant.id && p.month === currentMonth)
            const isPaid = thisMonthPayment && thisMonthPayment.status === 'paid'

            // Check lease days
            const end = new Date(tenant.leaseEnd)
            const now = new Date()
            const diffTime = Math.abs(end - now)
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

            // Check complaints
            const pending = complaints.filter(c => c.tenantId === tenant.id && c.status !== 'Resolved').length

            setStats({
                rentStatus: isPaid ? 'paid' : 'pending',
                daysLeft: diffDays,
                pendingComplaints: pending
            })
        }
    }, [tenant, payments, complaints, currentMonth])

    if (!tenant) return <div className="p-8">Loading Tenant Profile...</div>

    return (
        <div className="tenant-dashboard page-container">
            {/* Welcome Section */}
            <section className="welcome-section">
                <div className="welcome-content">
                    <h1>Welcome back, {tenant.name.split(' ')[0]}! 👋</h1>
                    <p>Here's what's happening with your home today.</p>
                </div>
            </section>

            {/* Status Grid */}
            {/* Status Grid - 5 Cards as requested */}
            <section className="status-grid">
                {/* 1. Room Number */}
                <div className="status-card">
                    <div className="status-header">
                        <Home size={20} className="text-purple-500" />
                        <span>Room Number</span>
                    </div>
                    <div>
                        <div className="status-value">{room?.number || 'N/A'}</div>
                        <p className="status-footer">Floor {room?.floorId || 'G'}</p>
                    </div>
                </div>

                {/* 2. Total Monthly Amount */}
                <div className="status-card clickable" onClick={() => navigate('/tenant/pay-rent')}>
                    <div className="status-header">
                        <Wallet size={20} className="text-blue-500" />
                        <span>Total Monthly</span>
                    </div>
                    <div>
                        <div className="status-value">
                            ₹{(
                                tenant.rent +
                                (tenant.electricityBill || 0) +
                                (tenant.waterBill || 0) +
                                (tenant.dustbinBill || 0) +
                                (tenant.wifiBill || 0) +
                                (tenant.additionalBill || 0)
                            ).toLocaleString()}
                        </div>
                        <p className="status-footer">Click to pay</p>
                    </div>
                </div>

                {/* 3. Next Rent Due Date */}
                <div className="status-card">
                    <div className="status-header">
                        <Calendar size={20} className="text-orange-500" />
                        <span>Next Due Date</span>
                    </div>
                    <div>
                        <div className="status-value">
                            {new Date().getDate() > 5
                                ? `05-${new Date(new Date().setMonth(new Date().getMonth() + 1)).toLocaleString('default', { month: 'short' })}`
                                : `05-${new Date().toLocaleString('default', { month: 'short' })}`
                            }
                        </div>
                        <p className="status-footer">Don't miss it!</p>
                    </div>
                </div>

                {/* 4. Payment Status */}
                <div className="status-card">
                    <div className="status-header">
                        {stats.rentStatus === 'paid'
                            ? <CheckCircle size={20} className="text-green-500" />
                            : <AlertCircle size={20} className="text-red-500" />
                        }
                        <span>Payment Status</span>
                    </div>
                    <div>
                        <div className={`status-value ${stats.rentStatus === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                            {stats.rentStatus === 'paid' ? 'Paid' : 'Pending'}
                        </div>
                        <p className="status-footer">for {new Date().toLocaleString('default', { month: 'long' })}</p>
                    </div>
                    {stats.rentStatus !== 'paid' && (
                        <Button
                            className="pay-now-btn"
                            onClick={() => navigate('/tenant/pay-rent')}
                        >
                            Pay Now
                        </Button>
                    )}
                </div>

                {/* 5. Active Complaints */}
                <div className="status-card">
                    <div className="status-header">
                        <AlertCircle size={20} className={stats.pendingComplaints > 0 ? 'text-orange-500' : 'text-gray-400'} />
                        <span>Active Complaints</span>
                    </div>
                    <div>
                        <div className="status-value">{stats.pendingComplaints}</div>
                        <p className="status-footer">issues open</p>
                    </div>
                    <Button
                        variant="secondary"
                        className="mt-auto"
                        onClick={() => navigate('/tenant/complaints')}
                    >
                        View
                    </Button>
                </div>
            </section>

            {/* Monthly Bills Section */}
            <section className="bills-section">
                <h2 className="section-title">Your Monthly Bills</h2>
                <div className="bills-grid">
                    <div className="bill-item">
                        <span className="bill-label">Base Rent</span>
                        <span className="bill-amount">₹{tenant.rent.toLocaleString()}</span>
                    </div>
                    <div className="bill-item">
                        <span className="bill-label">Electricity</span>
                        <span className="bill-amount">₹{(tenant.electricityBill || 0).toLocaleString()}</span>
                    </div>
                    <div className="bill-item">
                        <span className="bill-label">Water</span>
                        <span className="bill-amount">₹{(tenant.waterBill || 0).toLocaleString()}</span>
                    </div>
                    <div className="bill-item">
                        <span className="bill-label">Dustbin</span>
                        <span className="bill-amount">₹{(tenant.dustbinBill || 0).toLocaleString()}</span>
                    </div>
                    <div className="bill-item">
                        <span className="bill-label">WiFi</span>
                        <span className="bill-amount">₹{(tenant.wifiBill || 0).toLocaleString()}</span>
                    </div>
                    {tenant.additionalBill > 0 && (
                        <div className="bill-item">
                            <span className="bill-label">{tenant.additionalBillNote || 'Additional'}</span>
                            <span className="bill-amount">₹{tenant.additionalBill.toLocaleString()}</span>
                        </div>
                    )}
                    <div className="bill-item bill-total">
                        <span className="bill-label">Total Monthly</span>
                        <span className="bill-amount">
                            ₹{(
                                tenant.rent +
                                (tenant.electricityBill || 0) +
                                (tenant.waterBill || 0) +
                                (tenant.dustbinBill || 0) +
                                (tenant.wifiBill || 0) +
                                (tenant.additionalBill || 0)
                            ).toLocaleString()}
                        </span>
                    </div>
                </div>
            </section>

            {/* Recent Activity / Announcements could go here */}
            <div className="dashboard-grid">
                {/* Recent Payments Preview */}
                <div className="dashboard-card">
                    <div className="card-header">
                        <h3 className="card-title pl-0">
                            <Clock size={18} />
                            Recent Activity
                        </h3>
                    </div>
                    <div className="card-content">
                        {/* Placeholder for activity feed */}
                        <div className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0">
                            <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                                <Wallet size={16} />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">Rent Payment</p>
                                <p className="text-sm text-gray-500">Paid ₹{tenant.rent.toLocaleString()} via UPI</p>
                            </div>
                            <span className="ml-auto text-xs text-gray-400">2 days ago</span>
                        </div>
                    </div>
                </div>

                {/* Important Notice */}
                <div className="dashboard-card announcement-card">
                    <div className="card-header border-b-white/20">
                        <h3 className="card-title pl-0">
                            Announcements
                        </h3>
                    </div>
                    <div className="card-content flex flex-col gap-3">
                        <div className="announcement-item">
                            <h4 className="font-medium text-gray-900 mb-1">Building Maintenance</h4>
                            <p className="text-sm text-gray-600">
                                Water tank cleaning scheduled for this Sunday (10 AM - 2 PM). Please store water accordingly.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TenantDashboard
