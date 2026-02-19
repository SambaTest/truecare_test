import { useState } from 'react'
import { Wallet, CreditCard, Clock, CheckCircle, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import { Input, Select } from '../components/UI/Input'
import StatusBadge from '../components/UI/StatusBadge'

function TenantPayments() {
    const { user } = useAuth()
    const { tenants, payments, addPayment } = useData()
    const toast = useToast()

    // Find tenant by email first, then fallback to roomId from user object
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)
    const currentMonth = new Date().toISOString().slice(0, 7)

    // Check current month status
    const thisMonthPayment = payments.find(p =>
        p.tenantId === tenant?.id && p.month === currentMonth
    )

    const [isPayModalOpen, setPayModalOpen] = useState(false)
    const [paymentMethod, setPaymentMethod] = useState('UPI')
    const [isProcessing, setIsProcessing] = useState(false)

    if (!tenant) return <div>Loading...</div>

    const handlePayment = (e) => {
        e.preventDefault()
        setIsProcessing(true)

        // Simulate network request
        setTimeout(() => {
            addPayment({
                tenantId: tenant.id,
                roomId: tenant.roomId,
                amount: tenant.rent,
                month: currentMonth,
                status: 'paid', // Or 'completed'
                mode: paymentMethod,
                date: new Date().toISOString().split('T')[0]
            })

            setIsProcessing(false)
            setPayModalOpen(false)
            toast.success('Payment Successful! Owner has been notified.')
        }, 1500)
    }

    // Get payment history (filtering only this tenant's payments)
    const history = payments
        .filter(p => p.tenantId === tenant.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date))

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Payments</h1>
                    <p className="page-subtitle">Manage your rent and dues</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Payment Card */}
                <div className="lg:col-span-2">
                    <div className={`
                        p-8 rounded-2xl border mb-8 flex flex-col items-center text-center gap-4
                        ${thisMonthPayment?.status === 'paid'
                            ? 'bg-green-50 border-green-200'
                            : 'bg-white border-gray-200 shadow-sm'}
                    `}>
                        {thisMonthPayment?.status === 'paid' ? (
                            <>
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-2">
                                    <CheckCircle size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">You're all set!</h2>
                                    <p className="text-gray-600 mt-1">Rent for {new Date().toLocaleString('default', { month: 'long' })} has been paid.</p>
                                </div>
                                <div className="mt-4 py-2 px-4 bg-white rounded-lg border border-green-200 text-sm font-mono text-gray-600">
                                    Ref: {Math.random().toString(36).substr(2, 9).toUpperCase()}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-2">
                                    <AlertTriangle size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Rent Due</h2>
                                    <p className="text-gray-600 mt-1">For {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
                                </div>
                                <div className="text-4xl font-bold text-gray-900 my-2">
                                    ₹{tenant.rent.toLocaleString()}
                                </div>
                                <Button
                                    size="lg"
                                    className="w-full max-w-xs mt-4"
                                    onClick={() => setPayModalOpen(true)}
                                >
                                    Pay Now
                                </Button>
                                <p className="text-xs text-gray-500 mt-4">Due by 5th of this month to avoid late fees.</p>
                            </>
                        )}
                    </div>

                    {/* History */}
                    <h3 className="text-lg font-semibold mb-4">Payment History</h3>
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-6 py-3 font-semibold">Date</th>
                                    <th className="px-6 py-3 font-semibold">Month</th>
                                    <th className="px-6 py-3 font-semibold">Amount</th>
                                    <th className="px-6 py-3 font-semibold">Mode</th>
                                    <th className="px-6 py-3 font-semibold">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {history.map((record) => (
                                    <tr key={record.id} className="hover:bg-gray-50/50">
                                        <td className="px-6 py-4 text-sm text-gray-600">{record.date}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {new Date(record.month + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900">₹{record.amount.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600 flex items-center gap-2">
                                            <CreditCard size={14} />
                                            {record.mode}
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={record.status} />
                                        </td>
                                    </tr>
                                ))}
                                {history.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                            No payment history found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Info Card */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 text-white shadow-lg">
                        <div className="flex items-center gap-3 mb-6">
                            <Wallet className="text-emerald-400" />
                            <h3 className="font-semibold">Payment Methods</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-white/10 rounded-lg border border-white/10">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-white flex items-center justify-center">
                                        <span className="text-xs font-bold text-blue-600">UPI</span>
                                    </div>
                                    <div className="text-sm">
                                        <p className="font-medium">UPI / GPay</p>
                                        <p className="text-gray-400 text-xs">Instant Settlement</p>
                                    </div>
                                </div>
                                <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-transparent">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded bg-white flex items-center justify-center">
                                        <span className="text-xs font-bold text-gray-800">Bk</span>
                                    </div>
                                    <div className="text-sm">
                                        <p className="font-medium">Bank Transfer</p>
                                        <p className="text-gray-400 text-xs">2-3 Business Days</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <button className="w-full mt-6 py-2 text-sm text-gray-300 hover:text-white transition-colors">
                            Manage Payment Methods
                        </button>
                    </div>
                </div>
            </div>

            {/* Pay Modal */}
            <Modal
                isOpen={isPayModalOpen}
                onClose={() => setPayModalOpen(false)}
                title="Pay Rent"
            >
                <div className="space-y-6">
                    <div className="text-center py-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Total Payable Amount</p>
                        <p className="text-3xl font-bold text-gray-900">₹{tenant.rent.toLocaleString()}</p>
                    </div>

                    <form onSubmit={handlePayment} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Payment Method</label>
                            <div className="grid grid-cols-2 gap-3">
                                {['UPI', 'Card', 'Bank Transfer', 'Cash'].map(method => (
                                    <button
                                        key={method}
                                        type="button"
                                        onClick={() => setPaymentMethod(method)}
                                        className={`
                                            p-3 rounded-lg border text-sm font-medium transition-all
                                            ${paymentMethod === method
                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                : 'border-gray-200 hover:border-gray-300 text-gray-600'}
                                        `}
                                    >
                                        {method}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {paymentMethod === 'UPI' && (
                            <Input
                                label="UPI ID"
                                placeholder="username@upi"
                                required
                            />
                        )}

                        <div className="flex gap-3 pt-4">
                            <Button
                                variant="secondary"
                                type="button"
                                className="flex-1"
                                onClick={() => setPayModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1"
                                disabled={isProcessing}
                            >
                                {isProcessing ? 'Processing...' : `Pay ₹${tenant.rent.toLocaleString()}`}
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>
        </div>
    )
}

export default TenantPayments
