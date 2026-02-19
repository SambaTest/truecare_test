import { useState } from 'react'
import {
    Wallet, Plus, Calendar, CreditCard, Banknote, ChevronLeft, ChevronRight,
    RefreshCw, Zap, Droplets, Wifi, Trash2, Receipt, IndianRupee,
    Home, User, CheckCircle, Clock, AlertCircle, TrendingUp, Sparkles
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import { Input, Select } from '../components/UI/Input'
import './RentPayments.css'

function RentPayments() {
    const {
        payments, tenants, bills, rooms,
        updatePayment, addPayment, addBill, updateBill, deleteBill, markBillAsPaid,
        getRoomById, refreshData
    } = useData()
    const toast = useToast()

    const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7))
    const [isRefreshing, setIsRefreshing] = useState(false)

    // Payment Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false)
    const [paymentType, setPaymentType] = useState('rent')
    const [paymentForm, setPaymentForm] = useState({
        tenantId: '',
        roomId: '',
        billId: '',
        amount: '',
        mode: 'Cash',
        date: new Date().toISOString().split('T')[0]
    })

    // Bill Modal State
    const [showBillModal, setShowBillModal] = useState(false)
    const [editingBillId, setEditingBillId] = useState(null)
    const [isCollecting, setIsCollecting] = useState(false)
    const [billForm, setBillForm] = useState({
        roomId: '',
        month: currentMonth,
        electricity: '',
        water: '',
        wifi: '',
        dustbin: '',
        other: '',
        mode: 'Cash',
        date: new Date().toISOString().split('T')[0],
        includeRent: false,
        rentAmount: 0
    })

    const activeTenants = tenants.filter(t => t.status === 'active')
    const occupiedRooms = rooms
        .filter(r => r.status === 'occupied')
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

    // Get data for current month
    const monthPayments = payments.filter(p => p.month === currentMonth)
    const monthBills = bills.filter(b => b.month === currentMonth)

    // Calculate Summary Stats
    const totalExpectedRent = activeTenants.reduce((sum, t) => sum + Number(t.rent || 0), 0)
    const totalExpectedBills = monthBills.reduce((sum, b) => sum + Number(b.total || 0), 0)
    const totalExpected = totalExpectedRent + totalExpectedBills

    const collectedRent = monthPayments
        .filter(p => p.status === 'paid' || p.status === 'partial')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0)
    const collectedBills = monthBills
        .filter(b => b.status === 'paid')
        .reduce((sum, b) => sum + Number(b.total || 0), 0)
    const totalCollected = collectedRent + collectedBills

    const pendingRent = totalExpectedRent - collectedRent
    const pendingBills = totalExpectedBills - collectedBills
    const totalPending = pendingRent + pendingBills

    const collectionRate = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0

    // Navigate months
    const navigateMonth = (direction) => {
        const date = new Date(currentMonth + '-01')
        date.setMonth(date.getMonth() + direction)
        setCurrentMonth(date.toISOString().slice(0, 7))
    }

    const formatMonth = (monthStr) => {
        const date = new Date(monthStr + '-01')
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    }

    // Refresh data
    const handleRefresh = async () => {
        setIsRefreshing(true)
        try {
            await refreshData()
            toast.success('Data refreshed!')
        } catch (err) {
            toast.error('Failed to refresh data')
        } finally {
            setIsRefreshing(false)
        }
    }

    // Build unified room data
    const dashboardData = occupiedRooms.map(room => {
        const tenant = activeTenants.find(t => t.roomId === room.id)
        const rentPayment = tenant ? monthPayments.find(p => p.tenantId === tenant.id && p.type === 'rent') : null
        const bill = monthBills.find(b => b.roomId === room.id)

        const rentAmount = tenant ? parseFloat(tenant.rent) : 0
        const rentPaid = rentPayment ? parseFloat(rentPayment.amount) : 0
        const rentStatus = rentPayment ? rentPayment.status : (tenant ? 'pending' : 'vacant')

        const billTotal = bill ? parseFloat(bill.total) : 0
        const billStatus = bill ? bill.status : 'not_generated'

        const rentRemaining = rentStatus === 'paid' ? 0 : (rentAmount - rentPaid)
        const billRemaining = billStatus === 'paid' ? 0 : billTotal
        const totalDue = rentRemaining + billRemaining

        return {
            room,
            tenant,
            rentPayment,
            bill,
            rentAmount,
            rentPaid,
            rentStatus,
            billTotal,
            billStatus,
            totalDue
        }
    })

    // Payment Handlers
    const handleOpenPaymentModal = (type, data) => {
        setPaymentType(type)
        if (data && data.tenant) {
            setPaymentForm({
                tenantId: data.tenant.id,
                roomId: data.room.id,
                billId: data.bill?.id || '',
                amount: type === 'rent'
                    ? (data.rentAmount - data.rentPaid).toString()
                    : (data.bill?.total || '').toString(),
                mode: 'Cash',
                date: new Date().toISOString().split('T')[0]
            })
        } else {
            setPaymentForm({
                tenantId: '', roomId: '', billId: '', amount: '', mode: 'Cash',
                date: new Date().toISOString().split('T')[0]
            })
        }
        setShowPaymentModal(true)
    }

    const handleSubmitPayment = async (e) => {
        e.preventDefault()

        if (paymentType === 'rent') {
            if (!paymentForm.tenantId || !paymentForm.amount) {
                toast.error('Please fill all fields')
                return
            }

            const tenant = tenants.find(t => t.id === Number(paymentForm.tenantId))
            const amount = parseInt(paymentForm.amount)

            const existingPayment = payments.find(
                p => p.tenantId === Number(paymentForm.tenantId) && p.month === currentMonth
            )

            let currentPaid = 0
            if (existingPayment && existingPayment.status !== 'pending') {
                currentPaid = parseFloat(existingPayment.amount) || 0
            }

            const finalAmount = currentPaid + amount
            const tenantRent = parseFloat(tenant.rent) || 0

            if (finalAmount > tenantRent) {
                toast.error(`Payment exceeds rent (₹${tenantRent.toLocaleString()})`)
                return
            }

            const isPaid = finalAmount >= tenantRent

            try {
                if (existingPayment) {
                    await updatePayment(existingPayment.id, {
                        amount: finalAmount,
                        status: isPaid ? 'paid' : 'partial',
                        mode: paymentForm.mode,
                        date: paymentForm.date
                    })
                } else {
                    await addPayment({
                        tenantId: Number(paymentForm.tenantId),
                        roomId: tenant.roomId,
                        amount: finalAmount,
                        month: currentMonth,
                        status: isPaid ? 'paid' : 'partial',
                        mode: paymentForm.mode,
                        date: paymentForm.date
                    })
                }
                toast.success('Rent payment recorded!')
                setShowPaymentModal(false)
            } catch (err) {
                toast.error('Failed to record payment')
            }
        } else {
            // Deprecated direct bill payment flow - now handled via handleOpenBillModal(..., true)
            // But keeping as fallback just in case
            if (!paymentForm.roomId || !paymentForm.amount) {
                toast.error('Please select room and enter amount')
                return
            }

            const pendingBill = monthBills.find(
                b => b.roomId === Number(paymentForm.roomId) && b.status === 'pending'
            )
            if (pendingBill) {
                try {
                    await updateBill(pendingBill.id, { status: 'paid', paidDate: paymentForm.date })
                    toast.success('Bill marked as paid!')
                    setShowPaymentModal(false)
                } catch (err) {
                    toast.error('Failed to update bill')
                }
            } else {
                toast.error('No pending bill found')
            }
        }
    }

    // Bill Modal Handlers
    const handleOpenBillModal = (roomData = null, collecting = false) => {
        setEditingBillId(roomData?.bill?.id || null)
        setIsCollecting(collecting)

        const tenant = roomData?.tenant
        const existingBill = roomData?.bill

        setBillForm({
            roomId: roomData?.room?.id || '',
            month: currentMonth,
            electricity: existingBill?.electricity?.toString() || '',
            water: existingBill?.water?.toString() || tenant?.waterBill?.toString() || '',
            wifi: existingBill?.wifi?.toString() || tenant?.wifiBill?.toString() || '',
            dustbin: existingBill?.dustbin?.toString() || tenant?.dustbinBill?.toString() || '',
            other: existingBill?.other?.toString() || tenant?.additionalBill?.toString() || '',
            mode: 'Cash',
            date: new Date().toISOString().split('T')[0],
            includeRent: collecting && roomData?.rentStatus !== 'paid',
            rentAmount: parseFloat(tenant?.rent || 0)
        })
        setShowBillModal(true)
    }

    const handleSubmitBill = async (e) => {
        e.preventDefault()

        if (!billForm.roomId) {
            toast.error('Please select a room')
            return
        }

        // Electricity is REQUIRED for billing
        if (!billForm.electricity || billForm.electricity === '' || parseInt(billForm.electricity) < 0) {
            toast.error('Please enter the electricity bill amount')
            return
        }

        // Logic check: if creating new bill, duplicates are checked
        if (!editingBillId) {
            const existingBill = bills.find(
                b => b.roomId === Number(billForm.roomId) && b.month === billForm.month
            )
            if (existingBill) {
                // If we are collecting, we might want to just edit this existing bill
                if (isCollecting) {
                    setEditingBillId(existingBill.id) // Switch to update mode implicitly
                } else {
                    toast.error('Bill already exists for this room and month')
                    return
                }
            }
            const tenantId = activeTenants.find(t => t.roomId === Number(billForm.roomId))?.id

            try {
                // 1. If collecting and includeRent is checked, Pay Rent First
                if (isCollecting && billForm.includeRent) {
                    // Check if rent already paid to avoid double payment (basic check)
                    const existingRentPayment = monthPayments.find(p => p.tenantId === tenantId && p.type === 'rent')
                    const currentRentPaid = existingRentPayment ? parseFloat(existingRentPayment.amount) : 0
                    const tenantRent = parseFloat(activeTenants.find(t => t.id === tenantId)?.rent || 0)

                    if (currentRentPaid < tenantRent) { // Only process if rent is not fully paid
                        const finalRentAmount = currentRentPaid + billForm.rentAmount
                        const isRentPaid = finalRentAmount >= tenantRent

                        if (existingRentPayment) {
                            await updatePayment(existingRentPayment.id, {
                                amount: finalRentAmount,
                                status: isRentPaid ? 'paid' : 'partial',
                                mode: billForm.mode,
                                date: billForm.date,
                                type: 'rent'
                            })
                        } else {
                            await addPayment({
                                tenantId: tenantId,
                                roomId: Number(billForm.roomId),
                                amount: billForm.rentAmount,
                                month: billForm.month,
                                status: isRentPaid ? 'paid' : 'partial',
                                mode: billForm.mode,
                                date: billForm.date,
                                type: 'rent'
                            })
                        }
                    }
                }

                // 2. Identify Bill ID (create if not exists or update existing)
                let billId = editingBillId
                if (!billId) {
                    const existingBill = bills.find(
                        b => b.roomId === Number(billForm.roomId) && b.month === billForm.month
                    )
                    if (existingBill) {
                        billId = existingBill.id // Use existing bill if found
                    }
                }

                const billData = {
                    roomId: Number(billForm.roomId),
                    month: billForm.month,
                    electricity: parseInt(billForm.electricity) || 0,
                    water: parseInt(billForm.water) || 0,
                    wifi: parseInt(billForm.wifi) || 0,
                    dustbin: parseInt(billForm.dustbin) || 0,
                    other: parseInt(billForm.other) || 0,
                    total: (parseInt(billForm.electricity) || 0) +
                        (parseInt(billForm.water) || 0) +
                        (parseInt(billForm.wifi) || 0) +
                        (parseInt(billForm.dustbin) || 0) +
                        (parseInt(billForm.other) || 0),
                    status: isCollecting ? 'paid' : 'pending' // Initial status
                }

                if (billId) {
                    await updateBill(billId, billData)
                } else {
                    const newBill = await addBill(billData)
                    billId = newBill.id
                }

                // 3. If collecting, Mark Bill as Paid (if not already marked in billData)
                if (isCollecting && billId && billData.status !== 'paid') {
                    await markBillAsPaid(billId, {
                        mode: billForm.mode,
                        date: billForm.date
                    })
                }

                toast.success(isCollecting ? 'Payment collected successfully!' : 'Bill saved successfully!')
                setShowBillModal(false)
            } catch (err) {
                console.error(err)
                toast.error('Failed to save bill')
            }
        }
    }

    // Quick Collect All Handler
    const handleCollectAll = (data) => {
        // ALWAYS open the enhanced Bill Modal for Quick Collect
        // This allows collecting Rent + Bills in one go with full details
        handleOpenBillModal(data, true)
    }

    return (
        <div className="rent-payments-page">
            {/* Hero Section */}
            <div className="rent-hero">
                <div className="rent-hero-content">
                    <div className="rent-hero-top">
                        <div>
                            <h1>Rent & Payments</h1>
                            <p>Manage all your monthly collections in one place</p>
                        </div>
                        <div className="month-nav">
                            <button onClick={() => navigateMonth(-1)}>
                                <ChevronLeft size={20} />
                            </button>
                            <span>{formatMonth(currentMonth)}</span>
                            <button onClick={() => navigateMonth(1)}>
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Summary Stats */}
                    <div className="summary-stats-grid">
                        <div className="stat-card expected">
                            <div className="stat-icon">
                                <Wallet />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Total Expected</div>
                                <div className="stat-value">₹{totalExpected.toLocaleString()}</div>
                                <div className="stat-subtext">
                                    Rent: ₹{totalExpectedRent.toLocaleString()} + Bills: ₹{totalExpectedBills.toLocaleString()}
                                </div>
                            </div>
                        </div>

                        <div className="stat-card collected">
                            <div className="stat-icon">
                                <CheckCircle />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Collected</div>
                                <div className="stat-value">₹{totalCollected.toLocaleString()}</div>
                                <div className="stat-subtext">
                                    Rent: ₹{collectedRent.toLocaleString()} + Bills: ₹{collectedBills.toLocaleString()}
                                </div>
                            </div>
                        </div>

                        <div className="stat-card pending">
                            <div className="stat-icon">
                                <Clock />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Pending</div>
                                <div className="stat-value">₹{totalPending.toLocaleString()}</div>
                                <div className="stat-subtext">
                                    Rent: ₹{pendingRent.toLocaleString()} + Bills: ₹{pendingBills.toLocaleString()}
                                </div>
                            </div>
                        </div>

                        <div className="stat-card rate">
                            <div className="stat-icon">
                                <TrendingUp />
                            </div>
                            <div className="stat-content">
                                <div className="stat-label">Collection Rate</div>
                                <div className="stat-value">{collectionRate}%</div>
                                <div className="stat-subtext">{occupiedRooms.length} occupied rooms</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Collection Section */}
            <div className="collection-section">
                <div className="collection-header">
                    <h2>
                        <Home size={24} />
                        Monthly Collection Board
                        <span>{occupiedRooms.length} Rooms</span>
                    </h2>
                    <div className="collection-actions">
                        <Button
                            variant="secondary"
                            size="sm"
                            icon={RefreshCw}
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                        >
                            {isRefreshing ? 'Syncing...' : 'Sync Data'}
                        </Button>
                        <Button
                            icon={Plus}
                            onClick={() => handleOpenPaymentModal('rent', null)}
                        >
                            Add Payment
                        </Button>
                    </div>
                </div>

                {dashboardData.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <Home />
                        </div>
                        <h3>No Occupied Rooms</h3>
                        <p>Add tenants to rooms to start managing rent and bill collections.</p>
                    </div>
                ) : (
                    <div className="room-cards-grid">
                        {dashboardData.map(data => {
                            const isAllPaid = data.rentStatus === 'paid' &&
                                (data.billStatus === 'paid' || data.billStatus === 'not_generated')

                            return (
                                <div key={data.room.id} className="room-card">
                                    {/* Card Header */}
                                    <div className="room-card-header">
                                        <div className="room-info">
                                            <div className="room-number">{data.room.number}</div>
                                            <div className="room-details">
                                                <h3>{data.tenant?.name || 'No Tenant'}</h3>
                                                <p><User size={12} /> {data.tenant?.mobile || '-'}</p>
                                            </div>
                                        </div>
                                        <div className={`total-due-badge ${isAllPaid ? 'all-paid' : ''}`}>
                                            <span>Total Due</span>
                                            <strong>
                                                {isAllPaid ? '✓ Paid' : `₹${data.totalDue.toLocaleString()}`}
                                            </strong>
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="room-card-body">
                                        <div className="payment-sections">
                                            {/* Rent Section */}
                                            <div className="payment-box">
                                                <div className="payment-box-header">
                                                    <div className="payment-box-title">
                                                        <IndianRupee />
                                                        <span>Rent</span>
                                                    </div>
                                                    <span className={`status-badge ${data.rentStatus}`}>
                                                        {data.rentStatus === 'paid' ? 'Paid' :
                                                            data.rentStatus === 'partial' ? 'Partial' : 'Due'}
                                                    </span>
                                                </div>
                                                <div className={`amount-display ${data.rentStatus === 'paid' ? 'paid' : ''}`}>
                                                    <span className="amount">
                                                        ₹{data.rentPaid.toLocaleString()}
                                                    </span>
                                                    <span className="of-total">
                                                        / ₹{data.rentAmount.toLocaleString()}
                                                    </span>
                                                </div>
                                                {data.rentStatus === 'paid' ? (
                                                    <button className="btn btn-completed">
                                                        <CheckCircle size={16} /> Collected
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="btn btn-collect"
                                                        onClick={() => handleOpenPaymentModal('rent', data)}
                                                    >
                                                        <CreditCard size={16} /> Collect ₹{(data.rentAmount - data.rentPaid).toLocaleString()}
                                                    </button>
                                                )}
                                            </div>

                                            {/* Bills Section */}
                                            <div className="payment-box">
                                                <div className="payment-box-header">
                                                    <div className="payment-box-title">
                                                        <Receipt />
                                                        <span>Utilities</span>
                                                    </div>
                                                    <span className={`status-badge ${data.billStatus === 'not_generated' ? 'not-generated' : data.billStatus}`}>
                                                        {data.billStatus === 'paid' ? 'Paid' :
                                                            data.billStatus === 'pending' ? 'Due' : 'Not Set'}
                                                    </span>
                                                </div>

                                                {data.bill ? (
                                                    <>
                                                        <div className="bill-breakdown">
                                                            {data.bill.electricity > 0 && (
                                                                <div className="bill-item">
                                                                    <span className="bill-icon">⚡</span>
                                                                    <strong>₹{data.bill.electricity}</strong>
                                                                </div>
                                                            )}
                                                            {data.bill.water > 0 && (
                                                                <div className="bill-item">
                                                                    <span className="bill-icon">💧</span>
                                                                    <strong>₹{data.bill.water}</strong>
                                                                </div>
                                                            )}
                                                            {data.bill.wifi > 0 && (
                                                                <div className="bill-item">
                                                                    <span className="bill-icon">📶</span>
                                                                    <strong>₹{data.bill.wifi}</strong>
                                                                </div>
                                                            )}
                                                            {data.bill.dustbin > 0 && (
                                                                <div className="bill-item">
                                                                    <span className="bill-icon">🗑️</span>
                                                                    <strong>₹{data.bill.dustbin}</strong>
                                                                </div>
                                                            )}
                                                            {data.bill.other > 0 && (
                                                                <div className="bill-item">
                                                                    <span className="bill-icon">📋</span>
                                                                    <strong>₹{data.bill.other}</strong>
                                                                </div>
                                                            )}
                                                        </div>
                                                        {data.billStatus === 'paid' ? (
                                                            <button className="btn btn-completed">
                                                                <CheckCircle size={16} /> Collected
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="btn btn-collect"
                                                                onClick={() => handleOpenBillModal(data, true)}
                                                            >
                                                                <CreditCard size={16} /> Collect ₹{data.billTotal.toLocaleString()}
                                                            </button>
                                                        )}
                                                    </>
                                                ) : (
                                                    <button
                                                        className="btn btn-generate"
                                                        onClick={() => handleOpenBillModal(data)}
                                                    >
                                                        <Plus size={16} /> Generate Bill
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Footer */}
                                    {!isAllPaid && data.totalDue > 0 && (
                                        <div className="room-card-footer">
                                            <button
                                                className="btn-collect-all"
                                                onClick={() => handleCollectAll(data)}
                                            >
                                                <Sparkles size={18} />
                                                Quick Collect ₹{data.totalDue.toLocaleString()}
                                            </button>
                                        </div>
                                    )}

                                    {isAllPaid && (
                                        <div className="room-card-footer">
                                            <button className="btn-collect-all btn-all-paid">
                                                <CheckCircle size={18} />
                                                All Payments Complete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* Payment Modal */}
            <Modal
                isOpen={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                title={paymentType === 'rent' ? 'Record Rent Payment' : 'Record Bill Payment'}
            >
                <form onSubmit={handleSubmitPayment} className="modal-form">
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg mb-4">
                        <button
                            type="button"
                            className={`flex-1 py-2 rounded-md font-medium transition-all ${paymentType === 'rent' ? 'bg-white shadow text-primary-600' : 'text-gray-600'}`}
                            onClick={() => setPaymentType('rent')}
                        >
                            Rent Payment
                        </button>
                        <button
                            type="button"
                            className={`flex-1 py-2 rounded-md font-medium transition-all ${paymentType === 'bill' ? 'bg-white shadow text-primary-600' : 'text-gray-600'}`}
                            onClick={() => setPaymentType('bill')}
                        >
                            Bill Payment
                        </button>
                    </div>

                    {paymentType === 'rent' ? (
                        <Select
                            label="Select Tenant"
                            value={paymentForm.tenantId}
                            onChange={(e) => {
                                const tenantId = e.target.value
                                const tenant = tenants.find(t => t.id === Number(tenantId))
                                setPaymentForm({
                                    ...paymentForm,
                                    tenantId: Number(tenantId),
                                    roomId: tenant?.roomId || '',
                                    amount: tenant ? tenant.rent.toString() : ''
                                })
                            }}
                            options={activeTenants.map(t => ({
                                value: t.id,
                                label: `${t.name} - Room ${getRoomById(t.roomId)?.number}`
                            }))}
                            required
                        />
                    ) : (
                        <Select
                            label="Select Room (with pending bill)"
                            value={paymentForm.roomId}
                            onChange={(e) => {
                                const roomId = e.target.value
                                const pendingBill = monthBills.find(
                                    b => b.roomId === Number(roomId) && b.status === 'pending'
                                )
                                setPaymentForm({
                                    ...paymentForm,
                                    roomId: Number(roomId),
                                    billId: pendingBill?.id || '',
                                    amount: pendingBill ? pendingBill.total.toString() : ''
                                })
                            }}
                            options={monthBills.filter(b => b.status === 'pending').map(b => {
                                const room = getRoomById(b.roomId)
                                return { value: b.roomId, label: `Room ${room?.number} - ₹${b.total} pending` }
                            })}
                            required
                        />
                    )}

                    <div className="modal-form-row">
                        <Input
                            label="Amount (₹)"
                            type="number"
                            placeholder="Enter amount"
                            value={paymentForm.amount}
                            onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                            required
                        />
                        <Select
                            label="Payment Mode"
                            value={paymentForm.mode}
                            onChange={(e) => setPaymentForm({ ...paymentForm, mode: e.target.value })}
                            options={[
                                { value: 'Cash', label: 'Cash' },
                                { value: 'UPI', label: 'UPI' },
                                { value: 'Bank Transfer', label: 'Bank Transfer' },
                                { value: 'Cheque', label: 'Cheque' }
                            ]}
                        />
                    </div>
                    <Input
                        label="Payment Date"
                        type="date"
                        value={paymentForm.date}
                        onChange={(e) => setPaymentForm({ ...paymentForm, date: e.target.value })}
                    />
                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>Cancel</Button>
                        <Button type="submit">Record Payment</Button>
                    </div>
                </form>
            </Modal>

            {/* Bill Modal */}
            <Modal
                isOpen={showBillModal}
                onClose={() => setShowBillModal(false)}
                title={
                    isCollecting ? 'Confirm & Collect Payment' :
                        (editingBillId ? 'Edit Utility Bill' : 'Add New Utility Bill')
                }
            >
                <form onSubmit={handleSubmitBill} className="modal-form">
                    <div className="modal-form-row">
                        <Select
                            label="Select Room"
                            value={billForm.roomId}
                            onChange={(e) => {
                                const roomId = e.target.value
                                const tenant = activeTenants.find(t => t.roomId === Number(roomId))
                                setBillForm({
                                    ...billForm,
                                    roomId,
                                    water: tenant?.waterBill?.toString() || '',
                                    wifi: tenant?.wifiBill?.toString() || '',
                                    dustbin: tenant?.dustbinBill?.toString() || '',
                                    other: tenant?.additionalBill?.toString() || '',
                                    electricity: ''
                                })
                            }}
                            options={occupiedRooms.map(r => ({
                                value: r.id,
                                label: `Room ${r.number}`
                            }))}
                            required
                            disabled={!!editingBillId}
                        />
                        <Input
                            label="Month"
                            type="month"
                            value={billForm.month}
                            onChange={(e) => setBillForm({ ...billForm, month: e.target.value })}
                            disabled={!!editingBillId}
                        />
                    </div>

                    {billForm.roomId && (
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-4 text-sm text-blue-700">
                            ℹ️ Water, WiFi, Dustbin amounts are pre-filled from tenant settings.
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="⚡ Electricity (₹)"
                            type="number"
                            placeholder="Enter electricity bill"
                            value={billForm.electricity}
                            onChange={(e) => setBillForm({ ...billForm, electricity: e.target.value })}
                            required
                        />
                        <Input
                            label="💧 Water (₹)"
                            type="number"
                            placeholder="0"
                            value={billForm.water}
                            onChange={(e) => setBillForm({ ...billForm, water: e.target.value })}
                        />
                        <Input
                            label="📶 WiFi (₹)"
                            type="number"
                            placeholder="0"
                            value={billForm.wifi}
                            onChange={(e) => setBillForm({ ...billForm, wifi: e.target.value })}
                        />
                        <Input
                            label="🗑️ Dustbin (₹)"
                            type="number"
                            placeholder="0"
                            value={billForm.dustbin}
                            onChange={(e) => setBillForm({ ...billForm, dustbin: e.target.value })}
                        />
                    </div>

                    <Input
                        label="Other Charges (₹)"
                        type="number"
                        placeholder="0"
                        value={billForm.other}
                        onChange={(e) => setBillForm({ ...billForm, other: e.target.value })}
                    />

                    {isCollecting && billForm.rentAmount > 0 && (
                        <div className="collection-rent-option" style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '8px', border: '1px solid #eee' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '1rem', fontWeight: '500' }}>
                                <input
                                    type="checkbox"
                                    checked={billForm.includeRent}
                                    onChange={(e) => setBillForm({ ...billForm, includeRent: e.target.checked })}
                                    style={{ width: '18px', height: '18px' }}
                                />
                                Collect Rent (₹{billForm.rentAmount.toLocaleString()})
                            </label>
                        </div>
                    )}

                    {isCollecting && (
                        <div className="collection-details" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #eee' }}>
                            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#666' }}>Payment Details</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <Select
                                    label="Payment Mode"
                                    value={billForm.mode}
                                    onChange={(e) => setBillForm({ ...billForm, mode: e.target.value })}
                                    options={[
                                        { value: 'Cash', label: 'Cash' },
                                        { value: 'UPI', label: 'UPI' },
                                        { value: 'Bank Transfer', label: 'Bank Transfer' },
                                        { value: 'Cheque', label: 'Cheque' }
                                    ]}
                                    required
                                />
                                <Input
                                    label="Payment Date"
                                    type="date"
                                    value={billForm.date}
                                    onChange={(e) => setBillForm({ ...billForm, date: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center mt-4">
                        <span className="text-sm text-gray-500">Total Bill Amount</span>
                        <p className="text-2xl font-bold text-primary-600">
                            ₹{(
                                (parseInt(billForm.electricity) || 0) +
                                (parseInt(billForm.water) || 0) +
                                (parseInt(billForm.wifi) || 0) +
                                (parseInt(billForm.dustbin) || 0) +
                                (parseInt(billForm.other) || 0) +
                                (billForm.includeRent ? (parseInt(billForm.rentAmount) || 0) : 0)
                            ).toLocaleString()}
                        </p>
                    </div>

                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowBillModal(false)}>Cancel</Button>
                        <Button type="submit" icon={isCollecting ? CheckCircle : (editingBillId ? null : Plus)}>
                            {isCollecting ? 'Confirm & Collect' : (editingBillId ? 'Update Bill' : 'Add Bill')}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default RentPayments
