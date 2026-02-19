import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Home, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import CrawlUpLogo from '../components/UI/CrawlUpLogo'
import Button from '../components/UI/Button'
import './Login.css'

function Login() {
    const [email, setEmail] = useState('owner@demo.com')
    const [password, setPassword] = useState('owner123')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showForgotPassword, setShowForgotPassword] = useState(false)

    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        if (!email || !password) {
            setError('Please fill in all fields')
            setLoading(false)
            return
        }

        const result = await login(email, password, 'owner')

        if (result.success) {
            navigate('/')
        } else {
            setError(result.error)
        }

        setLoading(false)
    }

    const handleForgotPassword = (e) => {
        e.preventDefault()
        setShowForgotPassword(true)
        setTimeout(() => {
            alert('Password reset link sent to your email!')
            setShowForgotPassword(false)
        }, 1000)
    }

    return (
        <div className="login-page">
            {/* Background Elements */}
            <div className="login-bg">
                <div className="login-bg-gradient"></div>
                <div className="login-bg-pattern"></div>
                <div className="login-bg-orb login-bg-orb-1"></div>
                <div className="login-bg-orb login-bg-orb-2"></div>
                <div className="login-bg-orb login-bg-orb-3"></div>
            </div>

            <div className="login-container">
                {/* Left Side - Branding */}
                <div className="login-branding">
                    <div className="branding-content">
                        <div className="branding-header">
                            <div className="logo-icon-large">
                                <CrawlUpLogo size={48} />
                            </div>
                            <div className="branding-text">
                                <h1 className="branding-title">Crawl Up</h1>
                                <p className="branding-tagline">Rental Management</p>
                            </div>
                        </div>
                        <div className="branding-features">
                            <div className="feature-item">
                                <span className="feature-icon">🏢</span>
                                <span>Manage Multiple Properties</span>
                            </div>
                            <div className="feature-item">
                                <span className="feature-icon">👥</span>
                                <span>Track All Tenants</span>
                            </div>
                            <div className="feature-item">
                                <span className="feature-icon">💰</span>
                                <span>Automated Rent Collection</span>
                            </div>
                            <div className="feature-item">
                                <span className="feature-icon">📊</span>
                                <span>Detailed Reports & Analytics</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="login-form-section">
                    <div className="login-card">
                        <div className="login-header">
                            <h2 className="login-title">Owner Portal</h2>
                            <p className="login-subtitle">
                                Welcome back! Please enter your credentials.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="login-form">
                            {error && (
                                <div className="login-error">
                                    {error}
                                </div>
                            )}

                            <div className="form-group">
                                <label className="form-label">Email / Mobile Number</label>
                                <div className="input-wrapper-login">
                                    <Mail className="input-icon-login" size={20} />
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Enter your email or mobile"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        autoComplete="email"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <div className="input-wrapper-login">
                                    <Lock className="input-icon-login" size={20} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        className="form-input"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="current-password"
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-options">
                                <label className="remember-me">
                                    <input type="checkbox" />
                                    <span>Remember me</span>
                                </label>
                                <button
                                    type="button"
                                    className="forgot-password"
                                    onClick={handleForgotPassword}
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                fullWidth
                                loading={loading}
                            >
                                Login
                            </Button>

                            <p className="login-demo-hint">
                                Demo: Use any email with password 6+ characters
                            </p>

                            <Link to="/login" className="back-to-role-link">
                                <ArrowLeft size={16} />
                                Back to Role Selection
                            </Link>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login
