import { useState } from 'react'
import { Wallet, CreditCard, Banknote, Calendar, CheckCircle, Zap, Droplets, Trash2, Wifi, PlusCircle, Home } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import { useNavigate } from 'react-router-dom'
import './PayRent.css'

function PayRent() {
    const { user } = useAuth()
    const { tenants, payments, addPayment, getRoomById } = useData()
    const toast = useToast()
    const navigate = useNavigate()

    // Find tenant by email first, then fallback to roomId from user object
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)
    const room = tenant ? getRoomById(tenant.roomId) : null
    const currentMonth = new Date().toISOString().slice(0, 7)

    // Check current month payment statuses
    const rentPayment = payments.find(p =>
        p.tenantId === tenant?.id && p.month === currentMonth && p.type === 'rent'
    )
    const billsPayment = payments.find(p =>
        p.tenantId === tenant?.id && p.month === currentMonth && p.type === 'bills'
    )

    const [isProcessing, setIsProcessing] = useState(false)
    const [selectedMethod, setSelectedMethod] = useState(null)
    const [paymentType, setPaymentType] = useState(null) // 'rent' or 'bills'
    const [paymentSuccess, setPaymentSuccess] = useState(false)
    const [lastPaymentType, setLastPaymentType] = useState(null)

    if (!tenant || !room) return <div>Loading...</div>

    // Calculate totals
    const totalBills = (tenant.electricityBill || 0) +
        (tenant.waterBill || 0) +
        (tenant.dustbinBill || 0) +
        (tenant.wifiBill || 0) +
        (tenant.additionalBill || 0)

    const rentPaid = rentPayment?.status === 'paid'
    const billsPaid = billsPayment?.status === 'paid'

    const handlePayNow = () => {
        if (!selectedMethod) {
            toast.error('Please select a payment method')
            return
        }
        if (!paymentType) {
            toast.error('Please select what to pay (Rent or Bills)')
            return
        }

        setIsProcessing(true)

        // Simulate network request
        setTimeout(() => {
            const paymentAmount = paymentType === 'rent' ? tenant.rent : totalBills

            addPayment({
                tenantId: tenant.id,
                roomId: tenant.roomId,
                amount: paymentAmount,
                month: currentMonth,
                status: 'paid',
                mode: selectedMethod,
                type: paymentType, // 'rent' or 'bills'
                date: new Date().toISOString().split('T')[0]
            })

            setIsProcessing(false)
            setPaymentSuccess(true)
            setLastPaymentType(paymentType)
            toast.success(`${paymentType === 'rent' ? 'Rent' : 'Bills'} Payment Successful!`)
        }, 2000)
    }

    const handlePayAnother = () => {
        setPaymentSuccess(false)
        setPaymentType(null)
        setSelectedMethod(null)
    }

    if (paymentSuccess) {
        const paidAmount = lastPaymentType === 'rent' ? tenant.rent : totalBills
        const otherPending = lastPaymentType === 'rent' ? (!billsPaid && totalBills > 0) : !rentPaid

        return (
            <div className="page-container flex items-center justify-center min-h-[60vh]">
                <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full border border-gray-100">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600 animate-bounce">
                        <CheckCircle size={40} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful</h2>
                    <p className="text-gray-600 mb-6">
                        Your {lastPaymentType === 'rent' ? 'rent' : 'bills'} payment has been received.
                    </p>

                    <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-500">Payment Type</span>
                            <span className="font-semibold capitalize">{lastPaymentType}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-500">Amount Paid</span>
                            <span className="font-semibold">₹{paidAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-500">Transaction ID</span>
                            <span className="font-mono text-xs text-gray-800">TXN{Math.random().toString().slice(2, 10)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Date</span>
                            <span>{new Date().toLocaleDateString()}</span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        {otherPending && (
                            <Button onClick={handlePayAnother}>
                                Pay {lastPaymentType === 'rent' ? 'Bills' : 'Rent'}
                            </Button>
                        )}
                        <Button variant="secondary" onClick={() => navigate('/tenant/my-payments')}>
                            View Receipt
                        </Button>
                        <Button variant="ghost" onClick={() => navigate('/tenant/dashboard')}>
                            Go to Dashboard
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Make Payment</h1>
                    <p className="page-subtitle">Pay your rent and bills for {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
                </div>
            </div>

            <div className="payment-content">
                {/* Payment Breakdown Section */}
                <div className="payment-breakdown">
                    <h3 className="breakdown-title">Your Monthly Dues</h3>

                    {/* Rent Card */}
                    <div
                        className={`payment-option-card ${rentPaid ? 'paid' : ''} ${paymentType === 'rent' ? 'selected' : ''}`}
                        onClick={() => !rentPaid && setPaymentType('rent')}
                    >
                        <div className="option-header">
                            <div className="option-icon rent-icon">
                                <Home size={24} />
                            </div>
                            <div className="option-info">
                                <h4>Rent</h4>
                                <p className="option-desc">Monthly room rent</p>
                            </div>
                            <div className="option-amount">
                                <span className="amount">₹{tenant.rent.toLocaleString()}</span>
                                {rentPaid && <span className="paid-badge">Paid ✓</span>}
                            </div>
                        </div>
                    </div>

                    {/* Bills Card */}
                    {totalBills > 0 && (
                        <div
                            className={`payment-option-card ${billsPaid ? 'paid' : ''} ${paymentType === 'bills' ? 'selected' : ''}`}
                            onClick={() => !billsPaid && setPaymentType('bills')}
                        >
                            <div className="option-header">
                                <div className="option-icon bills-icon">
                                    <Zap size={24} />
                                </div>
                                <div className="option-info">
                                    <h4>Bills</h4>
                                    <p className="option-desc">Electricity, Water, WiFi & more</p>
                                </div>
                                <div className="option-amount">
                                    <span className="amount">₹{totalBills.toLocaleString()}</span>
                                    {billsPaid && <span className="paid-badge">Paid ✓</span>}
                                </div>
                            </div>

                            {/* Bills Breakdown - Show when selected */}
                            {paymentType === 'bills' && !billsPaid && (
                                <div className="bills-breakdown">
                                    {tenant.electricityBill > 0 && (
                                        <div className="bill-item">
                                            <Zap size={16} />
                                            <span>Electricity</span>
                                            <span>₹{tenant.electricityBill.toLocaleString()}</span>
                                        </div>
                                    )}
                                    {tenant.waterBill > 0 && (
                                        <div className="bill-item">
                                            <Droplets size={16} />
                                            <span>Water</span>
                                            <span>₹{tenant.waterBill.toLocaleString()}</span>
                                        </div>
                                    )}
                                    {tenant.dustbinBill > 0 && (
                                        <div className="bill-item">
                                            <Trash2 size={16} />
                                            <span>Dustbin</span>
                                            <span>₹{tenant.dustbinBill.toLocaleString()}</span>
                                        </div>
                                    )}
                                    {tenant.wifiBill > 0 && (
                                        <div className="bill-item">
                                            <Wifi size={16} />
                                            <span>WiFi</span>
                                            <span>₹{tenant.wifiBill.toLocaleString()}</span>
                                        </div>
                                    )}
                                    {tenant.additionalBill > 0 && (
                                        <div className="bill-item">
                                            <PlusCircle size={16} />
                                            <span>{tenant.additionalBillNote || 'Additional'}</span>
                                            <span>₹{tenant.additionalBill.toLocaleString()}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Total Summary */}
                    <div className="total-summary">
                        <div className="total-row">
                            <span>Total Monthly</span>
                            <span className="total-amount">₹{(tenant.rent + totalBills).toLocaleString()}</span>
                        </div>
                        {(rentPaid || billsPaid) && (
                            <div className="paid-summary">
                                {rentPaid && <span className="paid-item">✓ Rent Paid</span>}
                                {billsPaid && <span className="paid-item">✓ Bills Paid</span>}
                            </div>
                        )}
                    </div>
                </div>

                {/* Payment Method Section */}
                {(!rentPaid || !billsPaid) && (
                    <div className="payment-method-section">
                        {paymentType ? (
                            <>
                                <h3 className="method-title">
                                    Pay {paymentType === 'rent' ? 'Rent' : 'Bills'}: ₹{(paymentType === 'rent' ? tenant.rent : totalBills).toLocaleString()}
                                </h3>

                                <div className="payment-methods">
                                    {[
                                        { id: 'UPI', label: 'UPI / GPay', icon: Wallet },
                                        { id: 'Card', label: 'Card', icon: CreditCard },
                                        { id: 'NetBanking', label: 'Net Banking', icon: Banknote },
                                    ].map(method => (
                                        <button
                                            key={method.id}
                                            onClick={() => setSelectedMethod(method.id)}
                                            className={`method-btn ${selectedMethod === method.id ? 'selected' : ''}`}
                                        >
                                            <method.icon size={20} />
                                            <span>{method.label}</span>
                                        </button>
                                    ))}
                                </div>

                                <div className="payment-actions">
                                    <Button
                                        variant="secondary"
                                        onClick={() => setPaymentType(null)}
                                    >
                                        Back
                                    </Button>
                                    <Button
                                        disabled={!selectedMethod || isProcessing}
                                        onClick={handlePayNow}
                                    >
                                        {isProcessing ? 'Processing...' : `Pay ₹${(paymentType === 'rent' ? tenant.rent : totalBills).toLocaleString()}`}
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <div className="select-payment-prompt">
                                <Calendar size={32} className="text-gray-400" />
                                <p>Select Rent or Bills above to make a payment</p>
                            </div>
                        )}
                    </div>
                )}

                {/* All Paid */}
                {rentPaid && billsPaid && (
                    <div className="all-paid-section">
                        <div className="all-paid-icon">
                            <CheckCircle size={48} />
                        </div>
                        <h3>All Payments Complete!</h3>
                        <p>You have paid all dues for this month.</p>
                        <Button variant="secondary" onClick={() => navigate('/tenant/my-payments')}>
                            View Payment History
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default PayRent
