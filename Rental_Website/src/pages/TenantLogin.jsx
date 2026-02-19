import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Home, User, Lock, ArrowRight, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Button from '../components/UI/Button'
import { Input } from '../components/UI/Input'
import { useToast } from '../components/UI/Toast'
import CrawlUpLogo from '../components/UI/CrawlUpLogo'
import './TenantLogin.css'

function TenantLogin() {
    const navigate = useNavigate()
    const { login } = useAuth()
    const toast = useToast()

    const [formData, setFormData] = useState({
        email: 'tenant@crawlup.com', // Pre-fill for demo
        password: ''
    })
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            // Pass 'tenant' role to ensure correct role assignment
            const result = await login(formData.email, formData.password, 'tenant')
            if (result.success) {
                navigate('/tenant/dashboard')
            } else {
                toast.error(result.error)
            }
        } catch (err) {
            toast.error('An unexpected error occurred')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="tenant-login-page">
            {/* Background Effects */}
            <div className="tenant-login-bg">
                <div className="tenant-login-bg-gradient"></div>
                <div className="tenant-login-bg-orb tenant-login-bg-orb-1"></div>
                <div className="tenant-login-bg-orb tenant-login-bg-orb-2"></div>
            </div>

            <div className="tenant-login-container">
                <div className="tenant-login-card">
                    {/* Back Link */}
                    <Link to="/login" className="tenant-back-link">
                        <ArrowLeft size={18} />
                        Back to Role Selection
                    </Link>

                    {/* Header */}
                    <div className="tenant-login-header">
                        <div className="tenant-logo-icon">
                            <CrawlUpLogo size={40} />
                        </div>
                        <h2 className="tenant-login-title">Tenant Portal</h2>
                        <p className="tenant-login-subtitle">
                            Sign in to manage your home
                        </p>
                    </div>

                    {/* Form */}
                    <form className="tenant-login-form" onSubmit={handleSubmit}>
                        <div className="tenant-form-group">
                            <Input
                                label="Mobile Number / Email"
                                type="text"
                                icon={User}
                                required
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                placeholder="Enter your registered email"
                            />
                        </div>

                        <div className="tenant-form-group">
                            <Input
                                label="Password / OTP"
                                type="password"
                                icon={Lock}
                                required
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                placeholder="Enter your password"
                            />
                        </div>

                        <div className="tenant-form-options">
                            <label className="tenant-remember-me">
                                <input type="checkbox" />
                                <span>Remember me</span>
                            </label>
                            <a href="#" className="tenant-forgot-password">
                                Forgot password?
                            </a>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            fullWidth
                            loading={isLoading}
                            icon={!isLoading ? ArrowRight : undefined}
                        >
                            {isLoading ? 'Signing in...' : 'Sign In'}
                        </Button>

                        <p className="tenant-demo-hint">
                            Demo: tenant@crawlup.com / tenant123
                        </p>
                    </form>

                    {/* Help Section */}
                    <div className="tenant-help-section">
                        <div className="tenant-help-divider">
                            <span>Need help?</span>
                        </div>
                        <p className="tenant-help-contact">
                            Contact the property manager at<br />
                            <span className="tenant-help-phone">+91 98765 43210</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TenantLogin

