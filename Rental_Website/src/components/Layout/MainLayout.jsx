import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { ToastProvider } from '../UI/Toast'
import './MainLayout.css'

function MainLayout() {
    return (
        <ToastProvider>
            <div className="main-layout">
                <Sidebar />
                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </ToastProvider>
    )
}

export default MainLayout
