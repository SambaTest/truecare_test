import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Users, Plus, Eye, Pencil, LogOut, Search, Phone, Calendar,
    CheckCircle, UserX, Trash2, UserCheck, Home, ArrowRight
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import { Input, Select } from '../components/UI/Input'
import StatusBadge from '../components/UI/StatusBadge'
import './Tenants.css'

function Tenants() {
    const {
        tenants, rooms,
        addTenant, updateTenant, vacateTenant, deleteTenant,
        getRoomById
    } = useData()
    const toast = useToast()
    const navigate = useNavigate()

    // Helper to format date nicely
    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A'
        try {
            const date = new Date(dateStr)
            return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        } catch {
            return dateStr
        }
    }

    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('active') // 'active', 'vacated', 'all'
    const [showModal, setShowModal] = useState(false)
    const [editingTenant, setEditingTenant] = useState(null)
    const [viewingTenant, setViewingTenant] = useState(null)

    const [formData, setFormData] = useState({
        name: '',
        mobile: '',
        idType: 'Aadhaar',
        idNumber: '',
        moveInDate: '',
        leaseEnd: '',
        roomId: '',
        rent: '',
        rentPaymentDate: 5,
        advancePaid: '',
        occupation: '',
        numberOfPeople: 1,
        // Bill amounts
        electricityBill: '',
        waterBill: '',
        dustbinBill: '',
        wifiBill: '',
        additionalBill: '',
        additionalBillNote: ''
    })

    // Validation errors for inline display
    const [errors, setErrors] = useState({
        mobile: '',
        idNumber: ''
    })

    // Real-time validation for phone
    const validatePhone = (value) => {
        if (!value) return ''
        if (!/^\d*$/.test(value)) return 'Only digits allowed'
        if (value.length > 0 && !/^[6789]/.test(value)) return 'Must start with 6, 7, 8, or 9'
        if (value.length > 10) return 'Maximum 10 digits'
        if (value.length > 0 && value.length < 10) return `${10 - value.length} more digits needed`
        return ''
    }

    // Real-time validation for Aadhaar
    const validateAadhaar = (value, idType) => {
        if (!value) return ''
        if (idType === 'Aadhaar') {
            if (!/^\d*$/.test(value)) return 'Only digits allowed'
            if (value.length > 12) return 'Maximum 12 digits'
            if (value.length > 0 && value.length < 12) return `${12 - value.length} more digits needed`
        }
        return ''
    }

    const handleMobileChange = (e) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 10) // Only digits, max 10
        setFormData({ ...formData, mobile: value })
        setErrors({ ...errors, mobile: validatePhone(value) })
    }

    const handleIdNumberChange = (e) => {
        let value = e.target.value
        if (formData.idType === 'Aadhaar') {
            value = value.replace(/\D/g, '').slice(0, 12) // Only digits, max 12
        }
        setFormData({ ...formData, idNumber: value })
        setErrors({ ...errors, idNumber: validateAadhaar(value, formData.idType) })
    }

    const vacantRooms = rooms
        .filter(r => r.status === 'vacant')
        .sort((a, b) => {
            const numA = String(a.number);
            const numB = String(b.number);
            // Prioritize Ground Floor (G)
            const isGA = numA.toUpperCase().startsWith('G');
            const isGB = numB.toUpperCase().startsWith('G');
            if (isGA && !isGB) return -1;
            if (!isGA && isGB) return 1;
            return numA.localeCompare(numB, undefined, { numeric: true });
        })

    // Stats for tabs
    const activeTenants = tenants.filter(t => t.status === 'active')
    const vacatedTenants = tenants.filter(t => t.status === 'vacated')

    // Filtered tenants based on status and search
    const filteredTenants = tenants.filter(t => {
        // Status filter
        if (statusFilter !== 'all' && t.status !== statusFilter) return false
        // Search filter
        if (searchTerm) {
            return t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                t.mobile.includes(searchTerm)
        }
        return true
    }).sort((a, b) => {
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

    const handleOpenAdd = () => {
        setFormData({
            name: '',
            mobile: '',
            idType: 'Aadhaar',
            idNumber: '',
            moveInDate: new Date().toISOString().split('T')[0],
            leaseEnd: '',
            roomId: '',
            rent: '',
            rentPaymentDate: 5,
            advancePaid: '',
            occupation: '',
            numberOfPeople: 1,
            electricityBill: '0',
            waterBill: '0',
            dustbinBill: '0',
            wifiBill: '0',
            additionalBill: '0',
            additionalBillNote: ''
        })
        setEditingTenant(null)
        setShowModal(true)
    }

    const handleOpenEdit = (tenant) => {
        setFormData({
            name: tenant.name,
            mobile: tenant.mobile,
            idType: tenant.idType,
            idNumber: tenant.idNumber,
            moveInDate: tenant.moveInDate,
            leaseEnd: tenant.leaseEnd || '',
            roomId: tenant.roomId,
            rent: tenant.rent.toString(),
            rentPaymentDate: tenant.rentPaymentDate || 5,
            advancePaid: tenant.advancePaid.toString(),
            occupation: tenant.occupation || '',
            numberOfPeople: tenant.numberOfPeople || 1,
            electricityBill: (tenant.electricityBill || 0).toString(),
            waterBill: (tenant.waterBill || 0).toString(),
            dustbinBill: (tenant.dustbinBill || 0).toString(),
            wifiBill: (tenant.wifiBill || 0).toString(),
            additionalBill: (tenant.additionalBill || 0).toString(),
            additionalBillNote: tenant.additionalBillNote || ''
        })
        setEditingTenant(tenant)
        setShowModal(true)
    }

    const handleRoomSelect = (roomId) => {
        const room = getRoomById(Number(roomId))
        setFormData({
            ...formData,
            roomId: Number(roomId),
            rent: room ? room.rent.toString() : formData.rent,
            advancePaid: room ? room.advance.toString() : formData.advancePaid
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // ==== MANDATORY FIELD VALIDATION ====
        // Name validation
        if (!formData.name || formData.name.trim() === '') {
            toast.error('Tenant Name is required')
            return
        }

        // Mobile validation
        if (!formData.mobile) {
            toast.error('Mobile Number is required')
            return
        }

        // Room validation
        if (!formData.roomId) {
            toast.error('Please select a room')
            return
        }

        // Phone validation: 10 digits starting with 6, 7, 8, or 9
        const phoneRegex = /^[6789]\d{9}$/
        if (!phoneRegex.test(formData.mobile)) {
            toast.error('Phone number must be 10 digits starting with 6, 7, 8, or 9')
            return
        }

        // Aadhaar is mandatory
        if (!formData.idNumber || formData.idNumber.trim() === '') {
            toast.error('Aadhaar number is required')
            return
        }

        // ID validation based on type
        if (formData.idType === 'Aadhaar' && !/^\d{12}$/.test(formData.idNumber)) {
            toast.error('Aadhaar number must be exactly 12 digits')
            return
        }
        if (formData.idType === 'PAN' && !/^[A-Z]{5}\d{4}[A-Z]$/.test(formData.idNumber.toUpperCase())) {
            toast.error('PAN must be in format ABCDE1234F')
            return
        }

        // Occupation is mandatory
        if (!formData.occupation || formData.occupation.trim() === '') {
            toast.error('Occupation is required')
            return
        }

        // Rent is mandatory
        if (!formData.rent || formData.rent === '' || parseInt(formData.rent) <= 0) {
            toast.error('Monthly Rent is required and must be greater than 0')
            return
        }

        // Advance is mandatory
        if (formData.advancePaid === '' || formData.advancePaid === null || formData.advancePaid === undefined) {
            toast.error('Advance Paid is required (enter 0 if none)')
            return
        }

        // Rent Payment Date mandatory
        if (!formData.rentPaymentDate || formData.rentPaymentDate < 1 || formData.rentPaymentDate > 31) {
            toast.error('Payment Date must be between 1 and 31')
            return
        }

        // Move In Date is mandatory
        if (!formData.moveInDate) {
            toast.error('Move In Date is required')
            return
        }

        // Bill fields are optional (will default to 0 if empty)

        const data = {
            ...formData,
            roomId: Number(formData.roomId),
            rent: parseInt(formData.rent) || 0,
            rentPaymentDate: parseInt(formData.rentPaymentDate) || 5,
            advancePaid: parseInt(formData.advancePaid) || 0,
            numberOfPeople: parseInt(formData.numberOfPeople) || 1,
            electricityBill: parseInt(formData.electricityBill) || 0,
            waterBill: parseInt(formData.waterBill) || 0,
            dustbinBill: parseInt(formData.dustbinBill) || 0,
            wifiBill: parseInt(formData.wifiBill) || 0,
            additionalBill: parseInt(formData.additionalBill) || 0
        }

        try {
            if (editingTenant) {
                await updateTenant(editingTenant.id, data)
                toast.success('Tenant updated successfully!')
            } else {
                console.log('Adding new tenant')
                await addTenant(data)
                toast.success('Tenant added successfully!')
            }
            setShowModal(false)
        } catch (err) {
            console.error(err)
            toast.error('Failed to save tenant: ' + (err.message || 'Unknown error'))
        }
    }

    const handleVacate = async (tenant) => {
        if (window.confirm(`Vacate ${tenant.name}? This will mark their room as vacant.`)) {
            try {
                await vacateTenant(tenant.id)
                toast.success('Tenant vacated successfully!')
            } catch (error) {
                console.error('Failed to vacate tenant:', error)
                toast.error('Failed to vacate tenant. Please try again.')
            }
        }
    }

    return (
        <div className="tenants-page">
            {/* Hero Section - Matching RentPayments */}
            <div className="tenants-hero">
                <div className="tenants-hero-content">
                    <div className="tenants-hero-top">
                        <div>
                            <h1>Tenant Management</h1>
                            <p>Manage all your tenants in one place.</p>
                        </div>
                        <div className="hero-actions">
                            <button className="btn-add-tenant" onClick={handleOpenAdd}>
                                <Plus size={20} /> Add New Tenant
                            </button>
                        </div>
                    </div>

                    {/* Summary Stats Grid */}
                    <div className="summary-stats-grid">
                        <div className="stat-card total-tenants">
                            <div className="stat-icon">
                                <Users />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Total Tenants</div>
                                <div className="stat-value">{tenants.length}</div>
                                <div className="stat-subtext">All time records</div>
                            </div>
                        </div>

                        <div className="stat-card active-tenants">
                            <div className="stat-icon">
                                <UserCheck />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Active Tenants</div>
                                <div className="stat-value">{activeTenants.length}</div>
                                <div className="stat-subtext">Currently renting</div>
                            </div>
                        </div>

                        <div className="stat-card vacated-tenants">
                            <div className="stat-icon">
                                <UserX />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Vacated Tenants</div>
                                <div className="stat-value">{vacatedTenants.length}</div>
                                <div className="stat-subtext">Past tenants</div>
                            </div>
                        </div>

                        <div className="stat-card occupancy">
                            <div className="stat-icon">
                                <Home />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Occupancy</div>
                                <div className="stat-value">
                                    {rooms.length > 0 ? Math.round((activeTenants.length / rooms.length) * 100) : 0}%
                                </div>
                                <div className="stat-subtext">{rooms.length - activeTenants.length} rooms available</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="content-section">
                <div className="section-header">
                    <h2>
                        <Users size={24} />
                        Tenant Directory
                        <span>{filteredTenants.length} records found</span>
                    </h2>

                    {/* Search Bar */}
                    <div className="search-bar">
                        <Search size={20} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search by name or mobile..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="filter-tabs">
                    <button
                        className={`filter-tab ${statusFilter === 'active' ? 'active' : ''}`}
                        onClick={() => setStatusFilter('active')}
                    >
                        Active ({activeTenants.length})
                    </button>
                    <button
                        className={`filter-tab ${statusFilter === 'vacated' ? 'active' : ''}`}
                        onClick={() => setStatusFilter('vacated')}
                    >
                        Vacated ({vacatedTenants.length})
                    </button>
                    <button
                        className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setStatusFilter('all')}
                    >
                        All ({tenants.length})
                    </button>
                </div>

                {/* Tenant Table */}
                {filteredTenants.length > 0 ? (
                    <div className="tenants-table-wrapper">
                        <div className="tenants-grid">
                            {filteredTenants.map(tenant => {
                                const room = getRoomById(tenant.roomId)
                                return (
                                    <div
                                        key={tenant.id}
                                        className="tenant-card clickable"
                                        onClick={() => navigate(`/rooms/${tenant.roomId}`)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="tenant-card-header">
                                            <div className="tenant-profile">
                                                <div className="tenant-avatar">
                                                    {tenant.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h3>{tenant.name}</h3>
                                                    <p className="room-badge">
                                                        <Home size={12} /> {room?.number || 'N/A'}
                                                    </p>
                                                </div>
                                            </div>
                                            <StatusBadge status={tenant.status} />
                                        </div>

                                        <div className="tenant-card-body">
                                            <div className="info-row">
                                                <div className="info-item">
                                                    <span className="label">Mobile</span>
                                                    <span className="value">{tenant.mobile}</span>
                                                </div>
                                                <div className="info-item">
                                                    <span className="label">Move In</span>
                                                    <span className="value">{formatDate(tenant.moveInDate)}</span>
                                                </div>
                                            </div>
                                            <div className="info-row">
                                                <div className="info-item">
                                                    <span className="label">Rent</span>
                                                    <span className="value highlight">₹{tenant.rent.toLocaleString()}</span>
                                                </div>
                                                <div className="info-item">
                                                    <span className="label">Advance</span>
                                                    <span className="value">₹{tenant.advancePaid.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="tenant-card-footer" onClick={(e) => e.stopPropagation()}>
                                            <button
                                                className="btn-action view"
                                                onClick={(e) => { e.stopPropagation(); setViewingTenant(tenant) }}
                                                title="View Details"
                                            >
                                                <Eye size={18} /> View
                                            </button>
                                            <button
                                                className="btn-action edit"
                                                onClick={(e) => { e.stopPropagation(); handleOpenEdit(tenant) }}
                                                disabled={tenant.status === 'vacated'}
                                                title="Edit"
                                            >
                                                <Pencil size={18} />
                                            </button>
                                            {tenant.status === 'active' && (
                                                <button
                                                    className="btn-action delete"
                                                    onClick={(e) => { e.stopPropagation(); handleVacate(tenant) }}
                                                    title="Vacate Tenant"
                                                >
                                                    <LogOut size={18} />
                                                </button>
                                            )}
                                            {tenant.status === 'vacated' && (
                                                <button
                                                    className="btn-action delete"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        if (window.confirm(`Delete ${tenant.name}'s record permanently?`)) {
                                                            deleteTenant(tenant.id)
                                                            toast.success('Tenant record deleted!')
                                                        }
                                                    }}
                                                    title="Delete Record"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="empty-state">
                        <Users size={64} className="empty-state-icon" />
                        <h3>No Tenants Found</h3>
                        <p>
                            {searchTerm ? 'Try a different search term.' : 'Add your first tenant to get started.'}
                        </p>
                        {!searchTerm && (
                            <Button icon={Plus} onClick={handleOpenAdd}>
                                Add Tenant
                            </Button>
                        )}
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingTenant ? 'Edit Tenant' : 'Add Tenant'}
                size="lg"
            >
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="modal-form-row">
                        <Input
                            label="Tenant Name"
                            placeholder="Full name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <Input
                            label="Mobile Number"
                            placeholder="9876543210"
                            value={formData.mobile}
                            onChange={handleMobileChange}
                            error={errors.mobile}
                            required
                        />
                    </div>
                    <div className="modal-form-row">
                        <Input
                            label="Occupation"
                            placeholder="e.g. Software Engineer"
                            value={formData.occupation}
                            onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                            required
                        />
                        <Select
                            label="Number of People"
                            value={formData.numberOfPeople}
                            onChange={(e) => setFormData({ ...formData, numberOfPeople: parseInt(e.target.value) })}
                            options={[
                                { value: 1, label: '1 Person' },
                                { value: 2, label: '2 People' },
                                { value: 3, label: '3 People' },
                                { value: 4, label: '4 People' },
                                { value: 5, label: '5 People' },
                                { value: 6, label: '6+ People' }
                            ]}
                            disabled={editingTenant}
                            required
                        />
                    </div>
                    <div className="modal-form-row">
                        <Select
                            label="ID Proof Type"
                            value={formData.idType}
                            onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
                            options={[
                                { value: 'Aadhaar', label: 'Aadhaar Card' },
                                { value: 'PAN', label: 'PAN Card' },
                                { value: 'Passport', label: 'Passport' },
                                { value: 'Driving License', label: 'Driving License' }
                            ]}
                        />
                        <Input
                            label="Aadhaar Number *"
                            placeholder="12 digit Aadhaar number"
                            value={formData.idNumber}
                            onChange={handleIdNumberChange}
                            error={errors.idNumber}
                            required
                        />
                    </div>
                    <div className="modal-form-row">
                        <Input
                            label="Move-in Date"
                            type="date"
                            value={formData.moveInDate}
                            onChange={(e) => setFormData({ ...formData, moveInDate: e.target.value })}
                            required
                        />
                        <Select
                            label="Select Room"
                            value={formData.roomId}
                            onChange={(e) => handleRoomSelect(e.target.value)}
                            options={[
                                ...vacantRooms.map(r => ({ value: r.id, label: `Room ${r.number} - ${r.type} (₹${r.rent})` })),
                                ...(editingTenant ? [{ value: editingTenant.roomId, label: `Room ${getRoomById(editingTenant.roomId)?.number} (Current)` }] : [])
                            ]}
                            required
                            disabled={editingTenant}
                        />
                    </div>
                    <div className="modal-form-row">
                        <Input
                            label="Monthly Rent (₹)"
                            type="number"
                            placeholder="Auto-filled from room"
                            value={formData.rent}
                            onChange={(e) => setFormData({ ...formData, rent: e.target.value })}
                            required
                        />
                        <Input
                            label="Payment Day (1-31)"
                            type="number"
                            min="1"
                            max="31"
                            placeholder="e.g. 5"
                            value={formData.rentPaymentDate}
                            onChange={(e) => setFormData({ ...formData, rentPaymentDate: e.target.value })}
                            required
                        />
                    </div>
                    <div className="modal-form-row">
                        <Input
                            label="Advance Paid (₹)"
                            type="number"
                            placeholder="Auto-filled from room"
                            value={formData.advancePaid}
                            onChange={(e) => setFormData({ ...formData, advancePaid: e.target.value })}
                            required
                        />
                    </div>

                    {/* Bill Details Section */}
                    <div className="form-section-divider">
                        <span>Monthly Bills</span>
                    </div>
                    <div className="modal-form-row">
                        <Input
                            label="Electricity Bill (₹)"
                            type="number"
                            placeholder="0"
                            value={formData.electricityBill}
                            onChange={(e) => setFormData({ ...formData, electricityBill: e.target.value })}
                            required
                        />
                        <Input
                            label="Water Bill (₹)"
                            type="number"
                            placeholder="0"
                            value={formData.waterBill}
                            onChange={(e) => setFormData({ ...formData, waterBill: e.target.value })}
                            required
                        />
                    </div>
                    <div className="modal-form-row">
                        <Input
                            label="Dustbin Bill (₹)"
                            type="number"
                            placeholder="0"
                            value={formData.dustbinBill}
                            onChange={(e) => setFormData({ ...formData, dustbinBill: e.target.value })}
                            required
                        />
                        <Input
                            label="WiFi Bill (₹)"
                            type="number"
                            placeholder="0"
                            value={formData.wifiBill}
                            onChange={(e) => setFormData({ ...formData, wifiBill: e.target.value })}
                            required
                        />
                    </div>
                    <div className="modal-form-row">
                        <Input
                            label="Additional Bill (₹)"
                            type="number"
                            placeholder="0"
                            value={formData.additionalBill}
                            onChange={(e) => setFormData({ ...formData, additionalBill: e.target.value })}
                        />
                        <Input
                            label="Additional Bill Note"
                            placeholder="e.g., Parking, Maintenance"
                            value={formData.additionalBillNote}
                            onChange={(e) => setFormData({ ...formData, additionalBillNote: e.target.value })}
                        />
                    </div>

                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit">{editingTenant ? 'Update' : 'Save'} Tenant</Button>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal
                isOpen={!!viewingTenant}
                onClose={() => setViewingTenant(null)}
                title="Tenant Details"
            >
                {viewingTenant && (
                    <div className="tenant-details">
                        <div className="tenant-profile">
                            <div className="profile-avatar">
                                {viewingTenant.name.charAt(0)}
                            </div>
                            <div>
                                <h3>{viewingTenant.name}</h3>
                                <StatusBadge status={viewingTenant.status} />
                            </div>
                        </div>
                        <div className="details-grid">
                            <div className="detail-item">
                                <span className="detail-label">Mobile</span>
                                <span className="detail-value">{viewingTenant.mobile}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Occupation</span>
                                <span className="detail-value">{viewingTenant.occupation || 'N/A'}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Room</span>
                                <span className="detail-value">{getRoomById(viewingTenant.roomId)?.number}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">ID Type</span>
                                <span className="detail-value">{viewingTenant.idType}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">ID Number</span>
                                <span className="detail-value">{viewingTenant.idNumber}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Move-in Date</span>
                                <span className="detail-value">{formatDate(viewingTenant.moveInDate)}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Lease End</span>
                                <span className="detail-value">{viewingTenant.leaseEnd || 'N/A'}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Monthly Rent</span>
                                <span className="detail-value">₹{viewingTenant.rent.toLocaleString()}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Payment Day</span>
                                <span className="detail-value">{viewingTenant.rentPaymentDate || 5}th of month</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Advance Paid</span>
                                <span className="detail-value">₹{viewingTenant.advancePaid.toLocaleString()}</span>
                            </div>
                        </div>

                        {/* Monthly Bills Section */}
                        <div className="detail-section-title">Monthly Bills</div>
                        <div className="details-grid">
                            <div className="detail-item">
                                <span className="detail-label">Electricity</span>
                                <span className="detail-value">₹{(viewingTenant.electricityBill || 0).toLocaleString()}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Water</span>
                                <span className="detail-value">₹{(viewingTenant.waterBill || 0).toLocaleString()}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Dustbin</span>
                                <span className="detail-value">₹{(viewingTenant.dustbinBill || 0).toLocaleString()}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">WiFi</span>
                                <span className="detail-value">₹{(viewingTenant.wifiBill || 0).toLocaleString()}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Additional</span>
                                <span className="detail-value">
                                    ₹{(viewingTenant.additionalBill || 0).toLocaleString()}
                                    {viewingTenant.additionalBillNote && ` (${viewingTenant.additionalBillNote})`}
                                </span>
                            </div>
                            <div className="detail-item detail-item-highlight">
                                <span className="detail-label">Total Monthly</span>
                                <span className="detail-value">
                                    ₹{(
                                        viewingTenant.rent +
                                        (viewingTenant.electricityBill || 0) +
                                        (viewingTenant.waterBill || 0) +
                                        (viewingTenant.dustbinBill || 0) +
                                        (viewingTenant.wifiBill || 0) +
                                        (viewingTenant.additionalBill || 0)
                                    ).toLocaleString()}
                                </span>
                            </div>
                        </div>
                        <div className="modal-actions">
                            <Button variant="secondary" onClick={() => setViewingTenant(null)}>Close</Button>
                            {viewingTenant.status === 'active' && (
                                <Button onClick={() => {
                                    setViewingTenant(null)
                                    handleOpenEdit(viewingTenant)
                                }}>
                                    Edit Tenant
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    )
}

export default Tenants
