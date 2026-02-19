import './StatusBadge.css'

function StatusBadge({ status, size = 'md' }) {
    const getStatusConfig = (status) => {
        const statusLower = status?.toLowerCase()

        switch (statusLower) {
            case 'paid':
            case 'active':
            case 'occupied':
            case 'resolved':
                return { label: status, variant: 'success' }
            case 'pending':
            case 'new':
                return { label: status, variant: 'warning' }
            case 'partial':
            case 'in-progress':
                return { label: status === 'in-progress' ? 'In Progress' : status, variant: 'accent' }
            case 'vacant':
                return { label: status, variant: 'primary' }
            case 'vacated':
            case 'overdue':
                return { label: status, variant: 'danger' }
            default:
                return { label: status, variant: 'default' }
        }
    }

    const config = getStatusConfig(status)

    return (
        <span className={`status-badge status-badge-${config.variant} status-badge-${size}`}>
            <span className="status-badge-dot"></span>
            {config.label}
        </span>
    )
}

export default StatusBadge
