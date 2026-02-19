import './SummaryCard.css'

function SummaryCard({
    title,
    value,
    icon: Icon,
    variant = 'primary',
    prefix = '',
    suffix = '',
    trend,
    trendValue,
    onClick
}) {
    return (
        <div
            className={`summary-card summary-card-${variant} ${onClick ? 'cursor-pointer hover:scale-[1.02] transition-transform' : ''}`}
            onClick={onClick}
        >
            <div className="summary-card-icon">
                <Icon size={24} />
            </div>
            <div className="summary-card-content">
                <p className="summary-card-title">{title}</p>
                <p className="summary-card-value">
                    {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
                </p>
                {trend && (
                    <p className={`summary-card-trend trend-${trend}`}>
                        {trend === 'up' ? '↑' : '↓'} {trendValue}
                    </p>
                )}
            </div>
        </div>
    )
}

export default SummaryCard
