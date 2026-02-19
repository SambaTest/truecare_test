import { useState } from 'react'
import { MessageSquare, Plus, Clock, CheckCircle, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import { Input, Select } from '../components/UI/Input'
import StatusBadge from '../components/UI/StatusBadge'

function TenantComplaints() {
    const { user } = useAuth()
    const { tenants, complaints, addComplaint } = useData()
    const toast = useToast()

    // Find tenant by email first, then fallback to roomId from user object
    const tenant = tenants.find(t => t.email === user?.email) ||
        (user?.roomId ? tenants.find(t => t.roomId === user.roomId && t.status === 'active') : null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [formData, setFormData] = useState({
        subject: '',
        type: 'Maintenance',
        priority: 'Medium',
        description: ''
    })

    const myComplaints = complaints
        .filter(c => c.tenantId === tenant?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    const handleSubmit = (e) => {
        e.preventDefault()

        addComplaint({
            tenantId: tenant.id,
            roomId: tenant.roomId,
            issue: formData.subject,
            type: formData.type,
            priority: formData.priority,
            description: formData.description
        })

        toast.success('Complaint raised successfully')
        setIsModalOpen(false)
        setFormData({ subject: '', type: 'Maintenance', priority: 'Medium', description: '' })
    }

    if (!tenant) return <div>Loading...</div>

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Complaints & Support</h1>
                    <p className="page-subtitle">Report issues and track resolution</p>
                </div>
                <Button icon={Plus} onClick={() => setIsModalOpen(true)}>
                    Raise Complaint
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {myComplaints.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <MessageSquare size={32} />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">No Complaints Found</h3>
                        <p className="text-gray-500 mb-6">Everything seems to be working perfectly!</p>
                        <Button variant="secondary" onClick={() => setIsModalOpen(true)}>Report an Issue</Button>
                    </div>
                ) : (
                    myComplaints.map(complaint => (
                        <div key={complaint.id} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`
                                        w-10 h-10 rounded-full flex items-center justify-center
                                        ${complaint.status === 'Resolved' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}
                                    `}>
                                        {complaint.status === 'Resolved' ? <CheckCircle size={20} /> : <Clock size={20} />}
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-gray-900">{complaint.issue}</h3>
                                        <p className="text-sm text-gray-500">{complaint.createdAt} • {complaint.type}</p>
                                    </div>
                                </div>
                                <StatusBadge status={complaint.status} />
                            </div>
                            <div className="pl-13 ml-13 border-l-2 border-gray-100 pl-4 py-1">
                                <p className="text-gray-700">{complaint.description}</p>
                            </div>
                            {complaint.status === 'Resolved' && (
                                <div className="mt-4 bg-green-50 text-green-700 text-sm p-3 rounded-lg flex items-center gap-2">
                                    <CheckCircle size={16} />
                                    <span>Issue marked as resolved by owner.</span>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Raise Complaint Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Raise New Complaint"
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Subject"
                        placeholder="e.g., Leaking Tap in Bathroom"
                        value={formData.subject}
                        onChange={e => setFormData({ ...formData, subject: e.target.value })}
                        required
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Select
                            label="Type"
                            value={formData.type}
                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                            options={[
                                { value: 'Maintenance', label: 'Maintenance' },
                                { value: 'Electrical', label: 'Electrical' },
                                { value: 'Plumbing', label: 'Plumbing' },
                                { value: 'Furniture', label: 'Furniture' },
                                { value: 'Other', label: 'Other' }
                            ]}
                        />
                        <Select
                            label="Priority"
                            value={formData.priority}
                            onChange={e => setFormData({ ...formData, priority: e.target.value })}
                            options={[
                                { value: 'Low', label: 'Low' },
                                { value: 'Medium', label: 'Medium' },
                                { value: 'High', label: 'High' }
                            ]}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none h-32"
                            placeholder="Please describe the issue in detail..."
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Upload Photo (Optional)</label>
                        <input
                            type="file"
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Submit Ticket</Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default TenantComplaints
