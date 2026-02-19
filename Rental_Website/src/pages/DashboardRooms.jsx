import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import {
    Search,
    Plus,
    Building2,
    Users,
    Wallet,
    AlertCircle,
    ArrowLeft,
    Clock,
    CheckCircle,
    Phone,
    ChevronRight,
    Home,
    MonitorX
} from 'lucide-react'
import Button from '../components/UI/Button'
import StatusBadge from '../components/UI/StatusBadge'
import './DashboardRooms.css'

function DashboardRooms() {
    const [searchParams] = useSearchParams()
    const filterType = searchParams.get('filter') || 'all'
    const navigate = useNavigate()
    const { rooms, tenants, bills, payments, getFloorById } = useData()
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState(filterType)

    useEffect(() => {
        setStatusFilter(filterType)
    }, [filterType])

    // Filter Logic
    const filteredRooms = rooms.filter(room => {
        if (statusFilter !== 'all' && room.status !== statusFilter) return false
        if (searchTerm) {
            const term = searchTerm.toLowerCase()
            return room.number.toLowerCase().includes(term)
        }
        return true
    })

    // Stats
    const stats = {
        all: rooms.length,
        occupied: rooms.filter(r => r.status === 'occupied').length,
        vacant: rooms.filter(r => r.status === 'vacant').length,
        maintenance: rooms.filter(r => r.status === 'maintenance').length
    }

    return (
        <div className="rooms-page">
            {/* Hero Header - Matching RentPayments */}
            <div className="rooms-hero">
                <div className="rooms-hero-content">
                    <div className="rooms-hero-top">
                        <div className="hero-text">
                            <button className="back-link" onClick={() => navigate('/')}>
                                <ArrowLeft size={16} /> Dashboard
                            </button>
                            <h1>Room Management</h1>
                            <p>Manage floors, rooms and occupancy details.</p>
                        </div>
                        <div className="hero-actions">
                            <button className="btn-add-room">
                                <Plus size={20} /> Add New Room
                            </button>
                        </div>
                    </div>

                    {/* Summary Stats Grid - Large Cards */}
                    <div className="summary-stats-grid">
                        <div className="stat-card total" onClick={() => setStatusFilter('all')}>
                            <div className="stat-icon">
                                <Building2 />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Total Rooms</div>
                                <div className="stat-value">{stats.all}</div>
                                <div className="stat-subtext">Across all floors</div>
                            </div>
                        </div>

                        <div className="stat-card occupied" onClick={() => setStatusFilter('occupied')}>
                            <div className="stat-icon">
                                <CheckCircle />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Occupied</div>
                                <div className="stat-value">{stats.occupied}</div>
                                <div className="stat-subtext">Active rentals</div>
                            </div>
                        </div>

                        <div className="stat-card vacant" onClick={() => setStatusFilter('vacant')}>
                            <div className="stat-icon">
                                <Clock />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Vacant</div>
                                <div className="stat-value">{stats.vacant}</div>
                                <div className="stat-subtext">Available for rent</div>
                            </div>
                        </div>

                        <div className="stat-card maintenance" onClick={() => setStatusFilter('maintenance')}>
                            <div className="stat-icon">
                                <MonitorX />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Maintenance</div>
                                <div className="stat-value">{stats.maintenance}</div>
                                <div className="stat-subtext">Under repair</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="content-section">
                <div className="section-header">
                    <h2>
                        <Home size={24} />
                        All Rooms
                        <span>{filteredRooms.length}</span>
                    </h2>

                    {/* Filter Bar */}
                    <div className="filter-bar">
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search room number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="filter-tabs">
                            <button
                                className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
                                onClick={() => setStatusFilter('all')}
                            >
                                All
                            </button>
                            <button
                                className={`filter-tab ${statusFilter === 'occupied' ? 'active' : ''}`}
                                onClick={() => setStatusFilter('occupied')}
                            >
                                Occupied
                            </button>
                            <button
                                className={`filter-tab ${statusFilter === 'vacant' ? 'active' : ''}`}
                                onClick={() => setStatusFilter('vacant')}
                            >
                                Vacant
                            </button>
                        </div>
                    </div>
                </div>

                {/* Rooms Grid */}
                {filteredRooms.length > 0 ? (
                    <div className="rooms-grid">
                        {filteredRooms.map(room => {
                            const roomTenants = tenants.filter(t => t.roomId === room.id && t.status === 'active')
                            const roomBills = bills.filter(b => b.roomId === room.id && b.status === 'pending')
                            const pendingBillAmount = roomBills.reduce((sum, b) => sum + (b.total || 0), 0)
                            const roomPayments = payments.filter(p => p.roomId === room.id && p.status === 'pending')
                            const pendingRent = roomPayments.reduce((sum, p) => sum + (p.amount || 0), 0)
                            const totalDue = pendingBillAmount + pendingRent
                            const primaryTenant = roomTenants.find(t => t.isPrimary) || roomTenants[0]

                            return (
                                <div
                                    key={room.id}
                                    className="room-card"
                                    onClick={() => navigate(`/rooms/${room.id}`)}
                                >
                                    <div className={`room-card-header ${room.status}`}>
                                        <div className="room-number-badge">
                                            <span>{room.number}</span>
                                        </div>
                                        <div className="room-status-badge">
                                            {room.status}
                                        </div>
                                    </div>

                                    <div className="room-card-body">
                                        <div className="info-row highlight">
                                            <span className="label">Monthly Rent</span>
                                            <span className="value">₹{room.rent?.toLocaleString()}</span>
                                        </div>
                                        <div className="info-row">
                                            <span className="label">Floor</span>
                                            <span className="value">{getFloorById(room.floorId)?.name || 'Unknown'}</span>
                                        </div>

                                        {room.status === 'occupied' && (
                                            <div className="occupants-section">
                                                <div className="section-title">
                                                    Current Tenants
                                                </div>
                                                <div className="occupants-list">
                                                    {roomTenants.length > 0 ? (
                                                        roomTenants.slice(0, 3).map(tenant => (
                                                            <div key={tenant.id} className="occupant-item">
                                                                <div className="occupant-avatar">
                                                                    {tenant.name.charAt(0)}
                                                                </div>
                                                                <div className="occupant-info">
                                                                    <h4>{tenant.name}</h4>
                                                                    {tenant.mobile && <p>{tenant.mobile}</p>}
                                                                </div>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="no-tenants">No active tenants</div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {room.status === 'vacant' && (
                                            <div className="vacant-info">
                                                <Clock size={20} />
                                                <h4>Ready for Move-in</h4>
                                                <p>Last vacated: {room.lastVacated ? new Date(room.lastVacated).toLocaleDateString() : 'N/A'}</p>
                                            </div>
                                        )}

                                        <div className="room-card-footer">
                                            <Button variant="secondary" className="btn-view-room">
                                                View Details <ChevronRight size={16} />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <Building2 />
                        </div>
                        <h3>No Rooms Found</h3>
                        <p>Adjust your filters to see more results</p>
                        <Button onClick={() => { setStatusFilter('all'); setSearchTerm('') }}>
                            Clear Filters
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default DashboardRooms
