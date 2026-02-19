import { useState } from 'react'
import { MessageSquare, Eye, CheckCircle, Clock, AlertTriangle, ListFilter, AlertCircle } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import StatusBadge from '../components/UI/StatusBadge'
import './Complaints.css'

function Complaints() {
    const { complaints, tenants, updateComplaint, getRoomById } = useData()
    const toast = useToast()

    const [viewingComplaint, setViewingComplaint] = useState(null)
    const [filter, setFilter] = useState('all')

    const filteredComplaints = complaints.filter(c => {
        if (filter === 'all') return true
        return c.status === filter
    })

    const handleUpdateStatus = (id, newStatus) => {
        updateComplaint(id, { status: newStatus })
        toast.success(`Complaint marked as ${newStatus}!`)
        setViewingComplaint(null)
    }

    const getPriorityIcon = (priority) => {
        switch (priority) {
            case 'high': return <AlertTriangle className="text-red-500" />
            case 'medium': return <Clock className="text-orange-500" />
            default: return <CheckCircle className="text-green-500" />
        }
    }

    const stats = {
        all: complaints.length,
        new: complaints.filter(c => c.status === 'new').length,
        'in-progress': complaints.filter(c => c.status === 'in-progress').length,
        resolved: complaints.filter(c => c.status === 'resolved').length
    }

    return (
        <div className="complaints-page">
            <div className="complaints-hero">
                <div className="complaints-hero-content">
                    <div className="complaints-hero-top">
                        <div className="hero-text">
                            <h1>Complaint Management</h1>
                            <p>Track and resolve tenant issues efficiently.</p>
                        </div>
                    </div>

                    <div className="summary-stats-grid">
                        <div className="stat-card new" onClick={() => setFilter('new')}>
                            <div className="stat-icon"><AlertCircle /></div>
                            <div className="stat-content">
                                <div className="stat-label">New Issues</div>
                                <div className="stat-value">{stats.new}</div>
                                <div className="stat-subtext">Action required</div>
                            </div>
                        </div>
                        <div className="stat-card in-progress" onClick={() => setFilter('in-progress')}>
                            <div className="stat-icon"><Clock /></div>
                            <div className="stat-content">
                                <div className="stat-label">In Progress</div>
                                <div className="stat-value">{stats['in-progress']}</div>
                                <div className="stat-subtext">Being resolved</div>
                            </div>
                        </div>
                        <div className="stat-card resolved" onClick={() => setFilter('resolved')}>
                            <div className="stat-icon"><CheckCircle /></div>
                            <div className="stat-content">
                                <div className="stat-label">Resolved</div>
                                <div className="stat-value">{stats.resolved}</div>
                                <div className="stat-subtext">Completed</div>
                            </div>
                        </div>
                        <div className="stat-card all" onClick={() => setFilter('all')}>
                            <div className="stat-icon"><ListFilter /></div>
                            <div className="stat-content">
                                <div className="stat-label">Total</div>
                                <div className="stat-value">{stats.all}</div>
                                <div className="stat-subtext">All history</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="content-section">
                <div className="section-header">
                    <h2>
                        {filter === 'all' && 'All Complaints'}
                        {filter === 'new' && 'New Complaints'}
                        {filter === 'in-progress' && 'In Progress'}
                        {filter === 'resolved' && 'Resolved History'}
                    </h2>
                </div>

                {filteredComplaints.length > 0 ? (
                    <div className="complaints-list">
                        {filteredComplaints.map(complaint => {
                            const tenant = tenants.find(t => t.id === complaint.tenantId)
                            const room = getRoomById(complaint.roomId)

                            return (
                                <div key={complaint.id} className={`complaint-card ${complaint.status} priority-${complaint.priority}`}>
                                    <div className="card-priority-strip"></div>
                                    <div className="complaint-card-content">
                                        <div className="card-top-row">
                                            <div className="issue-info">
                                                <h3 className="issue-title">{complaint.issue}</h3>
                                                <div className="issue-meta">
                                                    <span className="meta-badge">Room {room?.number}</span>
                                                    <span className="meta-dot">•</span>
                                                    <span className="tenant-name">{tenant?.name}</span>
                                                </div>
                                            </div>
                                            <StatusBadge status={complaint.status} />
                                        </div>

                                        <div className="card-bottom-row">
                                            <div className="date-info">
                                                <Clock size={14} /> Reported {complaint.createdAt}
                                            </div>
                                            <div className="card-actions">
                                                <button className="action-btn view" onClick={() => setViewingComplaint(complaint)}>
                                                    <Eye size={16} /> View
                                                </button>
                                                {complaint.status === 'new' && (
                                                    <button className="action-btn start" onClick={() => handleUpdateStatus(complaint.id, 'in-progress')}>
                                                        Start
                                                    </button>
                                                )}
                                                {complaint.status === 'in-progress' && (
                                                    <button className="action-btn resolve" onClick={() => handleUpdateStatus(complaint.id, 'resolved')}>
                                                        Resolve
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="empty-state">
                        <MessageSquare size={64} className="empty-state-icon" />
                        <h3>No Complaints Found</h3>
                        <p>There are no complaints with this status.</p>
                    </div>
                )}
            </div>

            {/* View Modal */}
            <Modal
                isOpen={!!viewingComplaint}
                onClose={() => setViewingComplaint(null)}
                title="Complaint Details"
            >
                {viewingComplaint && (
                    <div className="complaint-details-modal">
                        <div className="modal-header-status">
                            <StatusBadge status={viewingComplaint.status} />
                            <span className={`priority-tag ${viewingComplaint.priority}`}>
                                {viewingComplaint.priority} Priority
                            </span>
                        </div>

                        <div className="issue-description-box">
                            <h3>{viewingComplaint.issue}</h3>
                        </div>

                        <div className="details-grid">
                            <div className="detail-item">
                                <span className="label">Room</span>
                                <span className="value">{getRoomById(viewingComplaint.roomId)?.number}</span>
                            </div>
                            <div className="detail-item">
                                <span className="label">Tenant</span>
                                <span className="value">{tenants.find(t => t.id === viewingComplaint.tenantId)?.name}</span>
                            </div>
                            <div className="detail-item">
                                <span className="label">Date</span>
                                <span className="value">{viewingComplaint.createdAt}</span>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <Button variant="secondary" onClick={() => setViewingComplaint(null)}>Close</Button>
                            {viewingComplaint.status === 'new' && (
                                <Button onClick={() => handleUpdateStatus(viewingComplaint.id, 'in-progress')}>Mark In Progress</Button>
                            )}
                            {viewingComplaint.status === 'in-progress' && (
                                <Button variant="success" onClick={() => handleUpdateStatus(viewingComplaint.id, 'resolved')}>Mark Resolved</Button>
                            )}
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    )
}

export default Complaints
