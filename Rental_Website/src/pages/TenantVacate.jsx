import { useState } from 'react'
import { DoorOpen, Calendar, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import { Input } from '../components/UI/Input'
import StatusBadge from '../components/UI/StatusBadge'

function TenantVacate() {
    const { user } = useAuth()
    const { tenants, requestVacate, vacateRequests } = useData()
    const toast = useToast()

    // Find tenant by email first, then fallback to roomId from user object
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)
    const existingRequest = vacateRequests.find(r => r.tenantId === tenant?.id && r.status === 'pending')

    const [date, setDate] = useState('')
    const [reason, setReason] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        requestVacate({
            tenantId: tenant.id,
            roomId: tenant.roomId,
            vacateDate: date,
            reason
        })
        toast.success('Vacate request submitted')
    }

    if (!tenant) return <div>Loading...</div>

    if (existingRequest) {
        return (
            <div className="page-container">
                <div className="max-w-xl mx-auto text-center pt-16">
                    <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6 text-orange-600">
                        <DoorOpen size={40} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Vacate Request Submitted</h1>
                    <p className="text-gray-600 mb-8">
                        Your request to vacate on <strong>{existingRequest.vacateDate}</strong> is currently pending approval.
                    </p>
                    <div className="bg-white p-6 rounded-xl border border-gray-200 text-left max-w-sm mx-auto">
                        <div className="flex justify-between mb-4">
                            <span className="text-gray-500">Status</span>
                            <StatusBadge status="pending" />
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Submitted On</span>
                            <span>{new Date(existingRequest.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <p className="mt-8 text-sm text-gray-500">Need to change this? Please contact the owner directly.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Vacate Request</h1>
                    <p className="page-subtitle">Submit notice to vacate your room</p>
                </div>
            </div>

            <div className="max-w-xl mx-auto">
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-8 flex gap-3 text-yellow-800">
                    <AlertCircle className="flex-shrink-0" />
                    <p className="text-sm">
                        Please note that a minimum notice period of 30 days is required as per your rental agreement.
                        The owner will review your request and initiate the move-out process.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                    <Input
                        label="Planned Vacate Date"
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        required
                    />

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Reason for Moving (Optional)</label>
                        <textarea
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none h-32"
                            placeholder="e.g., Job relocation, moving to another city..."
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                        />
                    </div>

                    <Button type="submit" className="w-full">
                        Submit Request
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default TenantVacate
