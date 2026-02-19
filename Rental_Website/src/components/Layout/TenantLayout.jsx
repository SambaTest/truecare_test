import { Outlet } from 'react-router-dom'
import TenantSidebar from './TenantSidebar'
import { ToastProvider } from '../UI/Toast'
import './MainLayout.css' // Reuse main layout styles

function TenantLayout() {
    return (
        <ToastProvider>
            <div className="main-layout">
                <TenantSidebar />
                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </ToastProvider>
    )
}

export default TenantLayout
