// Crawl Up Logo Component - House with Staircase
// Vibrant, High-Visibility Design
function CrawlUpLogo({ size = 24, className = '' }) {
    const gradientId = `crawlup-gradient-${Math.random().toString(36).substr(2, 9)}`
    const filterId = `crawlup-glow-${Math.random().toString(36).substr(2, 9)}`

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <defs>
                <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563EB" /> {/* Bright Blue */}
                    <stop offset="50%" stopColor="#06B6D4" /> {/* Cyan */}
                    <stop offset="100%" stopColor="#10B981" /> {/* Emerald Green */}
                </linearGradient>
                <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#2563EB" floodOpacity="0.3" />
                </filter>
            </defs>

            <g filter={`url(#${filterId})`}>
                {/* Left building part */}
                <path
                    d="M15 85 L15 45 L35 25 L35 45 L35 85 Z"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />

                {/* Right building part */}
                <path
                    d="M35 85 L35 45 L55 25 L75 45 L75 85 Z"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />

                {/* Staircase - The "Crawl Up" Element */}
                <path
                    d="M20 78 L20 70 L30 70 L30 60 L42 60 L42 50 L55 50 L55 40"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />
            </g>
        </svg>
    )
}

export default CrawlUpLogo
