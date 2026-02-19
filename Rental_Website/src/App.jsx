import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import MainLayout from './components/Layout/MainLayout'
import RoleSelector from './pages/RoleSelector'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Properties from './pages/Properties'
import FloorsRooms from './pages/FloorsRooms'
import RoomDetail from './pages/RoomDetail'
import Approvals from './pages/Approvals'
import Expenses from './pages/Expenses'
import Tenants from './pages/Tenants'
import RentPayments from './pages/RentPayments'
import Complaints from './pages/Complaints'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import DashboardRooms from './pages/DashboardRooms'
import DashboardFinancials from './pages/DashboardFinancials'
import TenantLayout from './components/Layout/TenantLayout'
import TenantDashboard from './pages/TenantDashboard'
import PayRent from './pages/PayRent'
import PaymentHistory from './pages/PaymentHistory'
import TenantComplaints from './pages/TenantComplaints'
import TenantNotices from './pages/TenantNotices'
import TenantDocuments from './pages/TenantDocuments'
import TenantProfile from './pages/TenantProfile'
import TenantVacate from './pages/TenantVacate'
import TenantLogin from './pages/TenantLogin'

function ProtectedRoute({ children, requiredRole }) {
    const { isAuthenticated, user } = useAuth()

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    if (requiredRole && user?.role !== requiredRole) {
        // Redirect to appropriate dashboard based on actual role
        if (user?.role === 'tenant') return <Navigate to="/tenant/dashboard" replace />
        if (user?.role === 'owner') return <Navigate to="/" replace />
        return <Navigate to="/login" replace />
    }

    return children
}

function App() {
    const { isAuthenticated, user } = useAuth()

    return (
        <Routes>
            {/* Role Selection Page */}
            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? (user?.role === 'tenant' ? <Navigate to="/tenant/dashboard" replace /> : <Navigate to="/" replace />)
                        : <RoleSelector />
                }
            />

            {/* Owner Login */}
            <Route
                path="/owner-login"
                element={
                    isAuthenticated
                        ? (user?.role === 'owner' ? <Navigate to="/" replace /> : <Navigate to="/login" replace />)
                        : <Login />
                }
            />

            {/* Tenant Login */}
            <Route
                path="/tenant-login"
                element={
                    isAuthenticated
                        ? (user?.role === 'tenant' ? <Navigate to="/tenant/dashboard" replace /> : <Navigate to="/login" replace />)
                        : <TenantLogin />
                }
            />

            {/* Legacy tenant login route - redirect to new path */}
            <Route
                path="/tenant/login"
                element={<Navigate to="/tenant-login" replace />}
            />

            {/* Owner Routes */}
            <Route
                path="/"
                element={
                    <ProtectedRoute requiredRole="owner">
                        <MainLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<Dashboard />} />
                <Route path="properties" element={<Properties />} />
                <Route path="floors-rooms" element={<FloorsRooms />} />
                <Route path="rooms/:id" element={<RoomDetail />} />
                <Route path="approvals" element={<Approvals />} />
                <Route path="expenses" element={<Expenses />} />
                <Route path="tenants" element={<Tenants />} />
                <Route path="rent-payments" element={<RentPayments />} />
                <Route path="complaints" element={<Complaints />} />
                <Route path="reports" element={<Reports />} />
                <Route path="settings" element={<Settings />} />
                <Route path="dashboard/rooms" element={<DashboardRooms />} />
                <Route path="dashboard/financials" element={<DashboardFinancials />} />
            </Route>

            {/* Tenant Routes */}
            <Route
                path="/tenant"
                element={
                    <ProtectedRoute requiredRole="tenant">
                        <TenantLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="dashboard" element={<TenantDashboard />} />
                <Route path="pay-rent" element={<PayRent />} />
                <Route path="my-payments" element={<PaymentHistory />} />
                <Route path="complaints" element={<TenantComplaints />} />
                <Route path="notices" element={<TenantNotices />} />
                <Route path="documents" element={<TenantDocuments />} />
                <Route path="profile" element={<TenantProfile />} />
                <Route path="vacate" element={<TenantVacate />} />
                <Route index element={<Navigate to="dashboard" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

export default App
