import { useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
    Users, FileText, IndianRupee, Clock, ArrowLeft,
    Plus, Phone, MessageCircle, AlertCircle, CheckCircle,
    Trash2, Edit, Zap, Droplets, Wifi, Printer, Download, LogOut,
    Wallet, CreditCard
} from 'lucide-react'
import { useData } from '../context/DataContext'
import Button from '../components/UI/Button'
import StatusBadge from '../components/UI/StatusBadge'
import { useToast } from '../components/UI/Toast'
import Modal from '../components/UI/Modal'
import { Input, Select } from '../components/UI/Input'
import './RoomDetail.css'

function RoomDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const location = useLocation()
    const toast = useToast()
    const {
        getRoomById, getFloorById, getPropertyById,
        people, bills, payments, auditLogs, tenants,
        addPerson, updatePerson, removePerson,
        addBill, markBillAsPaid, deleteBill, createApprovalRequest, vacateRoom, deleteRoom
    } = useData()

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

    const roomId = parseInt(id)
    const room = getRoomById(roomId)
    const floor = room ? getFloorById(room.floorId) : null
    const property = room ? getPropertyById(room.propertyId) : null

    // Filter Data
    // Filter Data
    const roomPeople = (people || []).filter(p => p.roomId === roomId && p.status === 'active')
    const roomBills = (bills || []).filter(b => b.roomId === roomId)
    const roomPayments = (payments || []).filter(p => p.roomId === roomId)

    // Split payments by type
    const rentPayments = roomPayments.filter(p => !p.type || p.type === 'rent')
    const billPayments = roomPayments.filter(p => p.type === 'bill' || p.type === 'bills')

    // Sort by date desc
    rentPayments.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    billPayments.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))

    const roomLogs = (auditLogs || []).filter(l => {
        const roomNum = room ? room.number : '';
        const searchStr = 'Room ' + roomNum;
        const isRoomEntity = l.entity === 'Room' && l.entityId === roomId;
        const hasDetails = l.details && typeof l.details === 'string' && l.details.includes(searchStr);
        return isRoomEntity || hasDetails;
    });

    const [activeTab, setActiveTab] = useState('people')
    const [showPersonModal, setShowPersonModal] = useState(false)
    const [showBillModal, setShowBillModal] = useState(false)
    const [showPayModal, setShowPayModal] = useState(false)
    const [selectedBillToPay, setSelectedBillToPay] = useState(null)
    const [payElectricity, setPayElectricity] = useState('')

    // Auto-open modal if redirected with action
    useState(() => {
        const params = new URLSearchParams(location.search)
        if (params.get('action') === 'add_members') {
            setShowPersonModal(true)
        }
    }, [location])

    // Forms
    const [personForm, setPersonForm] = useState({
        name: '', mobile: '', idType: 'Aadhaar', idNumber: '',
        relation: 'Self', isPrimary: false, occupation: ''
    })

    const [billForm, setBillForm] = useState({
        month: new Date().toISOString().slice(0, 7),
        electricity: '', water: '', wifi: '', dustbin: '', other: ''
    })

    const [personErrors, setPersonErrors] = useState({ mobile: '', idNumber: '' })

    const validatePhone = (value) => {
        if (!value) return ''
        if (!/^\d*$/.test(value)) return 'Only digits allowed'
        if (value.length > 0 && !/^[6789]/.test(value)) return 'Must start with 6, 7, 8, or 9'
        if (value.length > 10) return 'Maximum 10 digits'
        return ''
    }

    const validateAadhaar = (value) => {
        if (!value) return ''
        if (!/^\d*$/.test(value)) return 'Only digits allowed'
        if (value.length > 12) return 'Maximum 12 digits'
        return ''
    }

    const handlePersonMobileChange = (e) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 10)
        setPersonForm({ ...personForm, mobile: value })
        setPersonErrors({ ...personErrors, mobile: validatePhone(value) })
    }

    const handlePersonIdChange = (e) => {
        let value = e.target.value.replace(/\D/g, '').slice(0, 12)
        setPersonForm({ ...personForm, idNumber: value })
        setPersonErrors({ ...personErrors, idNumber: validateAadhaar(value) })
    }

    if (!room) return <div className="p-8">Room not found</div>

    const roomTenant = tenants.find(t => t.roomId === roomId && t.status === 'active')
    const pendingBills = roomBills.filter(b => b.status === 'pending')
        .reduce((sum, b) => sum + b.total, 0)

    // Handlers (truncated for brevity, preserving logic)
    const handleAddPerson = (e) => {
        e.preventDefault()
        if (!personForm.name || !personForm.mobile || !personForm.occupation) {
            toast.error('Name, Mobile, and Occupation are required')
            return
        }
        try {
            if (personForm.id) {
                updatePerson(personForm.id, personForm)
                toast.success('Person updated successfully')
            } else {
                addPerson({ ...personForm, roomId })
                toast.success('Person added successfully')
            }
            setShowPersonModal(false)
            setPersonForm({ name: '', mobile: '', idType: 'Aadhaar', idNumber: '', isPrimary: false, occupation: '', relation: 'Self' })
        } catch (err) { toast.error(err.message) }
    }

    const handlePayClick = (bill) => {
        setSelectedBillToPay(bill)
        setPayElectricity(bill.electricity || '')
        setShowPayModal(true)
    }

    const handleConfirmPayment = async (e) => {
        e.preventDefault()
        if (!selectedBillToPay) return

        if (payElectricity === '' || payElectricity === null || payElectricity === undefined) {
            toast.error('Please enter the electricity bill amount')
            return
        }

        try {
            // 1. Update bill with new electricity amount if changed
            const electricityAmount = parseFloat(payElectricity) || 0
            if (electricityAmount < 0) {
                toast.error('Electricity bill cannot be negative')
                return
            }

            const newTotal =
                electricityAmount +
                (selectedBillToPay.water || 0) +
                (selectedBillToPay.wifi || 0) +
                (selectedBillToPay.dustbin || 0) +
                (selectedBillToPay.other || 0)

            if (electricityAmount !== selectedBillToPay.electricity) {
                await updateBill(selectedBillToPay.id, {
                    electricity: electricityAmount,
                    total: newTotal
                })
            }

            // 2. Mark as paid (Pass the new total to ensure payment record is correct)
            await markBillAsPaid(selectedBillToPay.id, { amount: newTotal })
            toast.success('Bill paid successfully!')
            setShowPayModal(false)
        } catch (err) {
            console.error(err)
            toast.error('Failed to process payment')
        }
    }

    const handleDeleteRoom = (id) => {
        if (window.confirm('Delete Room ' + room.number + '? This cannot be undone.')) {
            try { deleteRoom(id); toast.success('Room deleted'); navigate('/floors-rooms') }
            catch (error) { toast.error('Failed to delete room') }
        }
    }

    const handleOpenBillModalWithDefaults = () => {
        const currentMonth = new Date().toISOString().slice(0, 7)
        if (roomBills.find(b => b.month === currentMonth)) {
            toast.error('Bill already exists for ' + currentMonth)
            return
        }
        setBillForm({
            month: currentMonth, electricity: '',
            water: roomTenant?.waterBill || '', wifi: roomTenant?.wifiBill || '',
            dustbin: roomTenant?.dustbinBill || '', other: roomTenant?.additionalBill || ''
        })
        setShowBillModal(true)
    }

    const handleAddBill = (e) => {
        e.preventDefault()
        const total = (Number(billForm.electricity) || 0) + (Number(billForm.water) || 0) +
            (Number(billForm.wifi) || 0) + (Number(billForm.dustbin) || 0) + (Number(billForm.other) || 0)
        addBill({
            ...billForm, roomId, total, status: 'pending',
            electricity: Number(billForm.electricity) || 0,
            water: Number(billForm.water) || 0,
            wifi: Number(billForm.wifi) || 0,
            dustbin: Number(billForm.dustbin) || 0,
            other: Number(billForm.other) || 0
        })
        setShowBillModal(false)
        toast.success('Bill added successfully')
    }

    // --- Render ---

    return (
        <div className="room-detail-page">
            <Button variant="ghost" onClick={() => navigate(-1)} className="back-btn">
                <ArrowLeft size={16} /> Back to Dashboard
            </Button>

            {/* 1. Header Card */}
            <div className="room-header-card">
                <div className="room-header-top">
                    <div className="room-title-group">
                        <h1 className="room-number">{room.number}</h1>
                        <div className="room-meta">
                            <span>{property?.name}</span> • <span>{floor?.name}</span> • <span>{room.type}</span>
                        </div>
                    </div>
                    <div className="room-status-group">
                        <div className="status-badge-wrapper">
                            <span className="label">STATUS</span>
                            <StatusBadge status={room.status} />
                        </div>
                        <div className="rent-display">
                            <span className="label">RENT</span>
                            <span className="value">₹{room.rent.toLocaleString()}</span>
                        </div>
                        <div className="dues-display">
                            <span className="label">PENDING DUES</span>
                            <span className={`value ${pendingBills > 0 ? 'text-red' : 'text-green'}`}>
                                ₹{pendingBills.toLocaleString()}
                            </span>
                        </div>
                    </div>
                    <div className="room-header-actions">
                        {room.status === 'occupied' && (
                            <button className="action-btn-ghost vacate" onClick={() => {
                                if (window.confirm('Vacate all?')) { vacateRoom(roomId); toast.success('Vacated!'); }
                            }}>
                                <LogOut size={16} /> Vacate Room
                            </button>
                        )}
                        <button className="action-btn-ghost download" onClick={() => toast.info('Report download started...')}>
                            <Download size={16} /> Download Report
                        </button>
                        <button className="action-btn-ghost delete" onClick={() => handleDeleteRoom(roomId)}>
                            <Trash2 size={16} /> Delete Room
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. Action Required Alert */}
            {roomTenant && (roomTenant.numberOfPeople - roomPeople.length > 0) && (
                <div className="action-alert-banner">
                    <div className="alert-content">
                        <AlertCircle size={24} />
                        <div className="alert-text">
                            <h3>Action Required</h3>
                            <p>Please enter remaining {roomTenant.numberOfPeople - roomPeople.length} tenants data</p>
                        </div>
                    </div>
                    <Button variant="danger" size="sm" onClick={() => setShowPersonModal(true)}>
                        Add Person Now
                    </Button>
                </div>
            )}

            {/* 3. Main Content Grid */}
            <div className="room-content-grid">
                {/* Left Column */}
                <div className="room-left-column">
                    <div className="detail-tabs">
                        {['people', 'bills', 'payments', 'history'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                            >
                                {tab}
                                {tab === 'people' && <span className="count-badge">{roomPeople.length}</span>}
                            </button>
                        ))}
                    </div>

                    <div className="tab-content">
                        {activeTab === 'people' && (
                            <div className="people-list">
                                <div className="section-header">
                                    <h3>Occupants</h3>
                                    <Button size="sm" icon={Plus} onClick={() => setShowPersonModal(true)}>Add Person</Button>
                                </div>
                                {roomPeople.length > 0 ? (
                                    <div className="people-grid-container">
                                        {[...roomPeople].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0)).map(person => (
                                            <div key={person.id} className="person-card-premium">
                                                {person.isPrimary && <span className="primary-tag">Primary</span>}
                                                <div className="person-avatar-large">{person.name.charAt(0)}</div>
                                                <div className="person-details">
                                                    <h4 className="person-name">{person.name}</h4>
                                                    <span className="person-role">{person.occupation || 'Tenant'}</span>
                                                    <div className="person-meta">
                                                        <span><Phone size={12} /> {person.mobile}</span>
                                                    </div>
                                                    <div className="person-meta">
                                                        <span>ID: {person.idNumber ? 'XXXX-' + person.idNumber.slice(-4) : 'N/A'}</span>
                                                    </div>
                                                </div>
                                                <div className="person-actions">
                                                    <a href={`tel:${person.mobile}`} className="contact-btn call"><Phone size={14} /> Call</a>
                                                    <a href={`https://wa.me/${person.mobile}`} target="_blank" className="contact-btn whatsapp"><MessageCircle size={14} /> WhatsApp</a>
                                                </div>
                                                <div className="card-controls">
                                                    <button onClick={() => { setPersonForm(person); setShowPersonModal(true) }}><Edit size={14} /></button>
                                                    <button onClick={() => { if (window.confirm('Remove?')) removePerson(person.id) }}><Trash2 size={14} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="empty-state-premium">
                                        <div className="empty-icon"><Users size={48} /></div>
                                        <h4>No Occupants Yet</h4>
                                        <p>Add people staying in this room to track their details.</p>
                                        <Button icon={Plus} onClick={() => setShowPersonModal(true)}>Add First Person</Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'bills' && (
                            <div className="bills-section">
                                <div className="section-header">
                                    <h3>Monthly Bills</h3>
                                    <Button size="sm" icon={Plus} onClick={handleOpenBillModalWithDefaults}>Add Bill</Button>
                                </div>
                                {/* Show tenant's fixed monthly bills */}
                                {roomTenant && (
                                    <div className="tenant-bills-card">
                                        <h4>Fixed Monthly Bills (from Tenant Setup)</h4>
                                        <div className="fixed-bills-grid">
                                            <div className="fixed-bill-item">
                                                <Droplets size={16} />
                                                <span className="bill-name">Water</span>
                                                <span className="bill-amount">₹{roomTenant.waterBill || 0}</span>
                                            </div>
                                            <div className="fixed-bill-item">
                                                <Wifi size={16} />
                                                <span className="bill-name">WiFi</span>
                                                <span className="bill-amount">₹{roomTenant.wifiBill || 0}</span>
                                            </div>
                                            <div className="fixed-bill-item">
                                                <FileText size={16} />
                                                <span className="bill-name">Dustbin</span>
                                                <span className="bill-amount">₹{roomTenant.dustbinBill || 0}</span>
                                            </div>
                                            <div className="fixed-bill-item">
                                                <FileText size={16} />
                                                <span className="bill-name">Additional</span>
                                                <span className="bill-amount">₹{roomTenant.additionalBill || 0}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {/* Monthly generated bills */}
                                {roomBills.length > 0 ? roomBills.map(bill => (
                                    <div key={bill.id} className="bill-card-premium">
                                        <div className="bill-header">
                                            <span className="bill-month">{bill.month}</span>
                                            <StatusBadge status={bill.status} />
                                        </div>
                                        <div className="bill-breakdown">
                                            <div className="breakdown-item"><Zap size={12} /> <span>Electricity: ₹{bill.electricity}</span></div>
                                            <div className="breakdown-item"><Droplets size={12} /> <span>Water: ₹{bill.water}</span></div>
                                            <div className="breakdown-item"><Wifi size={12} /> <span>WiFi: ₹{bill.wifi}</span></div>
                                            {bill.dustbin > 0 && <div className="breakdown-item"><FileText size={12} /> <span>Dustbin: ₹{bill.dustbin}</span></div>}
                                            {bill.other > 0 && <div className="breakdown-item"><FileText size={12} /> <span>Other: ₹{bill.other}</span></div>}
                                        </div>
                                        <div className="bill-footer">
                                            <span className="total-amount">Total: ₹{bill.total}</span>
                                            {bill.status === 'pending' && (
                                                <Button size="sm" onClick={() => handlePayClick(bill)}>Mark Paid</Button>
                                            )}
                                        </div>
                                    </div>
                                )) : (
                                    <div className="empty-state-premium">
                                        <div className="empty-icon"><FileText size={48} /></div>
                                        <h4>No Bills Generated Yet</h4>
                                        <p>Click 'Add Bill' to generate monthly bills for this room.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'payments' && (
                            <div className="payments-section">
                                <h3>Payment History</h3>
                                <div className="payments-columns">
                                    {/* Rent Payments Column */}
                                    <div className="payment-column">
                                        <h4 className="column-title rent-title">Rent Payments</h4>
                                        {rentPayments.length > 0 ? (
                                            rentPayments.map(p => (
                                                <div key={p.id} className={`payment-card ${p.status}`}>
                                                    <div className="payment-top">
                                                        <span className="payment-amount">₹{p.amount?.toLocaleString()}</span>
                                                        <StatusBadge status={p.status} />
                                                    </div>
                                                    <div className="payment-details">
                                                        <span className="payment-date">{formatDate(p.date)}</span>
                                                        <span className="payment-month">For: {p.month || 'N/A'}</span>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="no-payments">No rent payments recorded</div>
                                        )}
                                    </div>
                                    {/* Bills Payments Column */}
                                    <div className="payment-column">
                                        <h4 className="column-title bills-title">Bills Payments</h4>
                                        {billPayments.length > 0 ? (
                                            billPayments.map(p => (
                                                <div key={p.id} className={`payment-card ${p.status}`}>
                                                    <div className="payment-top">
                                                        <span className="payment-amount">₹{p.amount?.toLocaleString()}</span>
                                                        <StatusBadge status={p.status} />
                                                    </div>
                                                    <div className="payment-details">
                                                        <span className="payment-date">{formatDate(p.date)}</span>
                                                        <span className="payment-month">For: {p.month || 'N/A'}</span>
                                                        {p.isSynthetic && <span className="synthetic-badge" title="Auto-generated from bill status">•</span>}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="no-payments">No bill payments recorded</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column */}
                <div className="room-right-column">
                    <div className="summary-card">
                        <h3 className="summary-title"><Wallet size={18} /> Financial Summary</h3>
                        <div className="summary-stats-list">
                            <div className="summary-row">
                                <span className="summary-label">Monthly Rent</span>
                                <span className="summary-value">₹{room.rent.toLocaleString()}</span>
                            </div>
                            <div className="summary-row">
                                <span className="summary-label">Pending Utilities</span>
                                <span className="summary-value danger">₹{pendingBills.toLocaleString()}</span>
                            </div>
                            <div className="summary-divider"></div>
                            <div className="summary-total-box">
                                <div className="total-info">
                                    <span className="total-label">TOTAL DUE</span>
                                    <span className="total-sublabel">RENT + BILLS</span>
                                </div>
                                <span className="total-value">₹{(room.rent + pendingBills).toLocaleString()}</span>
                            </div>
                        </div>
                        {room.status === 'occupied' && (room.rent + pendingBills > 0) && (
                            <button className="pay-now-btn" onClick={() => setActiveTab('payments')}>
                                <CreditCard size={18} /> Pay Now
                            </button>
                        )}
                    </div>

                    {roomTenant && (
                        <div className="tenant-details-card">
                            <h3>Tenant Details</h3>
                            <div className="detail-row">
                                <span className="label">Name</span>
                                <span className="val">{roomTenant.name}</span>
                            </div>
                            <div className="detail-row">
                                <span className="label">Joining Date</span>
                                <span className="val">{formatDate(roomTenant.moveInDate)}</span>
                            </div>
                            <div className="detail-row">
                                <span className="label">Rent Payment Date</span>
                                <span className="val">{roomTenant.rentPaymentDate || 5}th of month</span>
                            </div>
                            <div className="detail-row">
                                <span className="label">Advance Paid</span>
                                <span className="val text-green">₹{roomTenant.advancePaid || 0}</span>
                            </div>
                            <div className="detail-row">
                                <span className="label">Mobile</span>
                                <span className="val">{roomTenant.mobile}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modals */}
            <Modal isOpen={showPersonModal} onClose={() => setShowPersonModal(false)} title="Person Details">
                <form onSubmit={handleAddPerson} className="modal-form">
                    <Input label="Name" value={personForm.name} onChange={e => setPersonForm({ ...personForm, name: e.target.value })} required />
                    <Input label="Mobile" value={personForm.mobile} onChange={handlePersonMobileChange} error={personErrors.mobile} required />
                    <Input label="Occupation" value={personForm.occupation} onChange={e => setPersonForm({ ...personForm, occupation: e.target.value })} required />
                    <div className="form-row">
                        <Select label="ID Type" value={personForm.idType} onChange={e => setPersonForm({ ...personForm, idType: e.target.value })} options={[{ value: 'Aadhaar', label: 'Aadhaar' }]} />
                        <Input label="ID Number" value={personForm.idNumber} onChange={handlePersonIdChange} error={personErrors.idNumber} />
                    </div>
                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowPersonModal(false)}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={showBillModal} onClose={() => setShowBillModal(false)} title="Add Bill">
                <form onSubmit={handleAddBill} className="modal-form">
                    <Input label="Electricity (₹)" type="number" value={billForm.electricity} onChange={e => setBillForm({ ...billForm, electricity: e.target.value })} />
                    <Input label="Water (₹)" type="number" value={billForm.water} onChange={e => setBillForm({ ...billForm, water: e.target.value })} />
                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowBillModal(false)}>Cancel</Button>
                        <Button type="submit">Add Bill</Button>
                    </div>
                </form>
            </Modal>

            {/* Pay Bill Confirmation Modal */}
            <Modal isOpen={showPayModal} onClose={() => setShowPayModal(false)} title="Confirm Payment">
                <form onSubmit={handleConfirmPayment} className="modal-form">
                    <div className="modal-description">
                        <p>Please enter the final electricity bill amount before marking as paid.</p>
                    </div>
                    <Input
                        label="Electricity Bill (₹)"
                        type="number"
                        value={payElectricity}
                        onChange={e => setPayElectricity(e.target.value)}
                        placeholder="Enter amount"
                        required
                    />
                    <div className="bill-summary-preview">
                        <div className="summary-preview-item current">
                            <span>Current Total:</span>
                            <strong>₹{selectedBillToPay?.total || 0}</strong>
                        </div>
                        <div className="summary-preview-item new">
                            <span>New Total:</span>
                            <strong>
                                ₹{
                                    (parseFloat(payElectricity) || 0) +
                                    (selectedBillToPay?.water || 0) +
                                    (selectedBillToPay?.wifi || 0) +
                                    (selectedBillToPay?.dustbin || 0) +
                                    (selectedBillToPay?.other || 0)
                                }
                            </strong>
                        </div>
                    </div>
                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowPayModal(false)}>Cancel</Button>
                        <Button type="submit">Confirm & Pay</Button>
                    </div>
                </form>
            </Modal>
        </div >
    )
}

export default RoomDetail
