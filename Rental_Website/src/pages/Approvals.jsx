import { useState } from 'react'
import { useData } from '../context/DataContext'
import { Check, X, Clock, UserPlus, FileText, AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react'
import Button from '../components/UI/Button'
import { useToast } from '../components/UI/Toast'
import './Approvals.css'

function Approvals() {
    const {
        approvalRequests, updateApprovalRequest,
        addPerson, updatePayment, getRoomById, logAction
    } = useData()
    const toast = useToast()

    const [activeTab, setActiveTab] = useState('pending') // 'pending' or 'approved'

    const pendingRequests = (approvalRequests || []).filter(r => r.status === 'pending')
    const approvedRequests = (approvalRequests || []).filter(r => r.status === 'approved')
    const rejectedRequests = (approvalRequests || []).filter(r => r.status === 'rejected')

    const stats = {
        pending: pendingRequests.length,
        approved: approvedRequests.length,
        rejected: rejectedRequests.length,
        total: (approvalRequests || []).length
    }

    const handleApprove = (request) => {
        if (request.type === 'person_add' || request.type === 'add_person') {
            addPerson({
                ...request.data,
                roomId: request.roomId,
                status: 'active'
            })
            toast.success('Person added successfully')
        } else if (request.type === 'partial_payment') {
            toast.success('Partial payment approved')
        }

        updateApprovalRequest(request.id, 'approved')
        logAction('approval_approved', 'Approval', request.id, `Approved ${request.type} request from ${request.requestedByName || request.requestedBy} for Room ${getRoomById(request.roomId)?.number}`)
    }

    const handleReject = (request) => {
        updateApprovalRequest(request.id, 'rejected')
        logAction('approval_rejected', 'Approval', request.id, `Rejected ${request.type} request from ${request.requestedByName || request.requestedBy} for Room ${getRoomById(request.roomId)?.number}`)
        toast.info('Request rejected')
    }

    const getIcon = (type) => {
        switch (type) {
            case 'person_add':
            case 'add_person':
                return <UserPlus />
            case 'partial_payment': return <FileText />
            default: return <AlertTriangle />
        }
    }

    const getTitle = (type) => {
        switch (type) {
            case 'person_add':
            case 'add_person':
                return 'New Person Request'
            case 'partial_payment': return 'Partial Payment Request'
            default: return 'Request'
        }
    }

    const renderRequestCard = (request, showActions = true) => (
        <div key={request.id} className={`approval-card ${request.status}`}>
            <div className="card-header-row">
                <div className="request-type">
                    <span className="icon-box">
                        {getIcon(request.type)}
                    </span>
                    <div>
                        <h3>{request.title || getTitle(request.type)}</h3>
                        <p>Room {getRoomById(request.roomId)?.number || 'N/A'}</p>
                    </div>
                </div>
                <div className={`status-badge ${request.status}`}>
                    {request.status}
                </div>
            </div>

            <div className="card-body">
                <div className="request-meta">
                    <span className="meta-item">
                        <span className="label">Requested By:</span>
                        <span className="value">{request.requestedByName || request.requestedBy}</span>
                    </span>
                    <span className="meta-item">
                        <span className="label">Date:</span>
                        <span className="value">{new Date(request.createdAt).toLocaleDateString()}</span>
                    </span>
                </div>

                <div className="request-details">
                    {(request.type === 'person_add' || request.type === 'add_person') && (
                        <>
                            <div className="detail-row">
                                <span className="label">Name:</span> <span className="value">{request.data.name}</span>
                            </div>
                            <div className="detail-row">
                                <span className="label">Relation:</span> <span className="value">{request.data.relation}</span>
                            </div>
                            <div className="detail-row">
                                <span className="label">Mobile:</span> <span className="value">{request.data.mobile}</span>
                            </div>
                        </>
                    )}
                    {request.type === 'partial_payment' && (
                        <>
                            <div className="detail-row">
                                <span className="label">Amount:</span> <span className="value">₹{request.data.amount}</span>
                            </div>
                            <div className="detail-row">
                                <span className="label">Reason:</span> <span className="value">{request.data.reason}</span>
                            </div>
                        </>
                    )}
                </div>

                {showActions && request.status === 'pending' && (
                    <div className="card-actions">
                        <Button variant="danger" size="sm" icon={X} onClick={() => handleReject(request)}>
                            Reject
                        </Button>
                        <Button variant="success" size="sm" icon={Check} onClick={() => handleApprove(request)}>
                            Approve
                        </Button>
                    </div>
                )}
                {request.status !== 'pending' && (
                    <div className="processed-meta">
                        Processed on {new Date(request.processedAt).toLocaleDateString()}
                    </div>
                )}
            </div>
        </div>
    )

    return (
        <div className="approvals-page">
            {/* Hero Section */}
            <div className="approvals-hero">
                <div className="approvals-hero-content">
                    <div className="approvals-hero-top">
                        <div className="hero-text">
                            <h1>Approval Requests</h1>
                            <p>Manage and authorize requests from tenants.</p>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="summary-stats-grid">
                        <div className="stat-card pending" onClick={() => setActiveTab('pending')}>
                            <div className="stat-icon"><Clock /></div>
                            <div className="stat-content">
                                <div className="stat-label">Pending</div>
                                <div className="stat-value">{stats.pending}</div>
                                <div className="stat-subtext">Action required</div>
                            </div>
                        </div>
                        <div className="stat-card approved" onClick={() => setActiveTab('approved')}>
                            <div className="stat-icon"><CheckCircle2 /></div>
                            <div className="stat-content">
                                <div className="stat-label">Approved</div>
                                <div className="stat-value">{stats.approved}</div>
                                <div className="stat-subtext">Authorized</div>
                            </div>
                        </div>
                        <div className="stat-card rejected" onClick={() => setActiveTab('approved')}>
                            <div className="stat-icon"><X /></div>
                            <div className="stat-content">
                                <div className="stat-label">Rejected</div>
                                <div className="stat-value">{stats.rejected}</div>
                                <div className="stat-subtext">Denied</div>
                            </div>
                        </div>
                        <div className="stat-card total">
                            <div className="stat-icon"><FileText /></div>
                            <div className="stat-content">
                                <div className="stat-label">Total</div>
                                <div className="stat-value">{stats.total}</div>
                                <div className="stat-subtext">All requests</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="content-section">
                <div className="section-header">
                    <h2>
                        {activeTab === 'pending' ? <Clock size={24} /> : <CheckCircle2 size={24} />}
                        {activeTab === 'pending' ? 'Pending Requests' : 'Processed Requests'}
                    </h2>
                    <div className="filter-tabs">
                        <button
                            className={`filter-tab ${activeTab === 'pending' ? 'active' : ''}`}
                            onClick={() => setActiveTab('pending')}
                        >
                            Pending
                        </button>
                        <button
                            className={`filter-tab ${activeTab === 'approved' ? 'active' : ''}`}
                            onClick={() => setActiveTab('approved')}
                        >
                            Processed
                        </button>
                    </div>
                </div>

                <div className="approvals-grid">
                    {activeTab === 'pending' ? (
                        pendingRequests.length > 0 ? (
                            pendingRequests.map(req => renderRequestCard(req, true))
                        ) : (
                            <div className="empty-state">
                                <div className="empty-state-icon"><CheckCircle2 /></div>
                                <h3>All Caught Up!</h3>
                                <p>No pending requests at the moment.</p>
                            </div>
                        )
                    ) : (
                        (approvedRequests.length > 0 || rejectedRequests.length > 0) ? (
                            <>
                                {approvedRequests.map(req => renderRequestCard(req, false))}
                                {rejectedRequests.map(req => renderRequestCard(req, false))}
                            </>
                        ) : (
                            <div className="empty-state">
                                <div className="empty-state-icon"><Clock /></div>
                                <h3>No History</h3>
                                <p>No processed requests found.</p>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    )
}

export default Approvals
