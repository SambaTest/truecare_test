import { useNavigate } from 'react-router-dom'
import { Building2, Home, ArrowRight } from 'lucide-react'
import CrawlUpLogo from '../components/UI/CrawlUpLogo'
import './RoleSelector.css'

function RoleSelector() {
    const navigate = useNavigate()

    return (
        <div className="role-selector-page">
            {/* Background Effects */}
            <div className="role-bg">
                <div className="role-bg-gradient"></div>
                <div className="role-bg-orb role-bg-orb-1"></div>
                <div className="role-bg-orb role-bg-orb-2"></div>
                <div className="role-bg-orb role-bg-orb-3"></div>
            </div>

            <div className="role-selector-container">
                {/* Header */}
                <div className="role-header">
                    <div className="role-brand">
                        <div className="role-brand-logo">
                            <CrawlUpLogo size={48} />
                        </div>
                        <div className="role-brand-text">
                            <h1 className="role-logo-text">Crawl Up</h1>
                            <p className="role-tagline">Rental Management</p>
                        </div>
                    </div>
                </div>

                {/* Role Selection Cards */}
                <div className="role-cards">
                    {/* Owner Card */}
                    <div
                        className="role-card role-card-owner"
                        onClick={() => navigate('/owner-login')}
                    >
                        <div className="role-card-icon">
                            <Building2 size={48} />
                        </div>
                        <h2 className="role-card-title">Property Owner</h2>
                        <p className="role-card-description">
                            Manage your properties, track rent payments, handle tenant requests, and view detailed reports.
                        </p>
                        <div className="role-card-features">
                            <span>🏢 Multiple Properties</span>
                            <span>💰 Rent Collection</span>
                            <span>📊 Analytics</span>
                        </div>
                        <div className="role-card-action">
                            <span>Continue as Owner</span>
                            <ArrowRight size={20} />
                        </div>
                    </div>

                    {/* Tenant Card */}
                    <div
                        className="role-card role-card-tenant"
                        onClick={() => navigate('/tenant-login')}
                    >
                        <div className="role-card-icon">
                            <Home size={48} />
                        </div>
                        <h2 className="role-card-title">Tenant</h2>
                        <p className="role-card-description">
                            Pay your rent online, submit maintenance requests, view notices, and manage your profile.
                        </p>
                        <div className="role-card-features">
                            <span>💳 Easy Payments</span>
                            <span>🔧 Quick Support</span>
                            <span>📄 Documents</span>
                        </div>
                        <div className="role-card-action">
                            <span>Continue as Tenant</span>
                            <ArrowRight size={20} />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="role-footer">
                    <p>© 2026 Crawl Up. All rights reserved.</p>
                </div>
            </div>
        </div>
    )
}

export default RoleSelector
