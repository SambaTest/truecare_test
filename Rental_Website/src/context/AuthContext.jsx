import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Check for existing session
        const savedUser = localStorage.getItem('crawlup_user')
        if (savedUser) {
            setUser(JSON.parse(savedUser))
            setIsAuthenticated(true)
        }
        setIsLoading(false)
    }, [])

    // Roles constant
    const ROLES = {
        SUPER_ADMIN: 'super_admin',
        OWNER: 'owner',
        TENANT: 'tenant'
    }

    const login = async (email, password, role) => {
        try {
            setIsLoading(true);
            const data = await authAPI.login(email, password, role);

            if (data.token && data.user) {
                const userData = data.user;
                setUser(userData);
                setIsAuthenticated(true);
                localStorage.setItem('crawlup_token', data.token);
                localStorage.setItem('crawlup_user', JSON.stringify(userData));
                return { success: true };
            } else {
                return { success: false, error: 'Invalid response from server' };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: error.message || 'Login failed' };
        } finally {
            setIsLoading(false);
        }
    }

    const logout = () => {
        setUser(null)
        setIsAuthenticated(false)
        localStorage.removeItem('crawlup_user')
        localStorage.removeItem('crawlup_token')
    }

    const updateProfile = (updates) => {
        const updatedUser = { ...user, ...updates }
        setUser(updatedUser)
        localStorage.setItem('crawlup_user', JSON.stringify(updatedUser))
    }

    if (isLoading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: '#ffffff',
                flexDirection: 'column',
                gap: '1rem'
            }}>
                <div className="animate-spin" style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid #e0e7ff',
                    borderTopColor: '#3b82f6',
                    borderRadius: '50%'
                }}></div>
                <div style={{ color: '#64748b', fontSize: '0.875rem', fontWeight: 500 }}>
                    Loading Crawl Up...
                </div>
            </div>
        )
    }

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated,
            login,
            logout,
            updateProfile
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
