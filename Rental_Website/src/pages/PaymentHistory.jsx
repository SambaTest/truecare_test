import { Download } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import Button from '../components/UI/Button'
import StatusBadge from '../components/UI/StatusBadge'
import { useToast } from '../components/UI/Toast'

function PaymentHistory() {
    const { user } = useAuth()
    const { tenants, payments } = useData()
    const toast = useToast()

    // Find tenant by email first, then fallback to roomId from user object
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)

    const history = payments
        .filter(p => p.tenantId === tenant?.id)
        .sort((a, b) => new Date(b.date) - new Date(a.date))

    const handleDownload = (paymentId) => {
        toast.success(`Downloading receipt #${paymentId}...`)
    }

    if (!tenant) return <div>Loading...</div>

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">My Payments</h1>
                    <p className="page-subtitle">Track your rent history</p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                            <th className="px-6 py-4 font-semibold">Month</th>
                            <th className="px-6 py-4 font-semibold">Paid Date</th>
                            <th className="px-6 py-4 font-semibold">Amount</th>
                            <th className="px-6 py-4 font-semibold">Status</th>
                            <th className="px-6 py-4 font-semibold text-right">Receipt</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {history.map((record) => (
                            <tr key={record.id} className="hover:bg-gray-50/50">
                                <td className="px-6 py-4 font-medium text-gray-900">
                                    {new Date(record.month + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600">{record.date || '-'}</td>
                                <td className="px-6 py-4 font-medium text-gray-900">₹{record.amount.toLocaleString()}</td>
                                <td className="px-6 py-4">
                                    <StatusBadge status={record.status} />
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {record.status === 'paid' && (
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            icon={Download}
                                            onClick={() => handleDownload(record.id)}
                                        >
                                            Download
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {history.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                    No payment history found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default PaymentHistory
