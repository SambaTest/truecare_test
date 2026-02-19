import { useState } from 'react'
import { Settings as SettingsIcon, User, Lock, Bell, Calendar, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import { Input, Select } from '../components/UI/Input'
import './Settings.css'

function Settings() {
    const { user, updateProfile } = useAuth()
    const { settings, updateSettings } = useData()
    const toast = useToast()

    const [activeTab, setActiveTab] = useState('profile')

    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        email: user?.email || ''
    })

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    const [rentSettings, setRentSettings] = useState({
        rentDueDate: settings.rentDueDate || 5,
        lateFee: settings.lateFee || 100
    })

    const [notifications, setNotifications] = useState(settings.notifications ?? true)

    const handleSaveProfile = (e) => {
        e.preventDefault()
        updateProfile(profileForm)
        toast.success('Profile updated successfully!')
    }

    const handleChangePassword = (e) => {
        e.preventDefault()
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error('Passwords do not match!')
            return
        }
        if (passwordForm.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters!')
            return
        }
        toast.success('Password changed successfully!')
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    }

    const handleSaveRentSettings = (e) => {
        e.preventDefault()
        updateSettings(rentSettings)
        toast.success('Rent settings updated!')
    }

    const handleToggleNotifications = () => {
        setNotifications(!notifications)
        updateSettings({ notifications: !notifications })
        toast.success(`Notifications ${!notifications ? 'enabled' : 'disabled'}`)
    }

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'password', label: 'Change Password', icon: Lock },
        { id: 'rent', label: 'Rent Settings', icon: Calendar },
        { id: 'notifications', label: 'Notifications', icon: Bell }
    ]

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Settings</h1>
                    <p className="page-subtitle">Manage your account and preferences</p>
                </div>
            </div>

            <div className="settings-layout">
                {/* Tabs */}
                <div className="settings-tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <tab.icon size={18} />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="settings-content">
                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <div className="settings-panel">
                            <div className="panel-header">
                                <h2 className="panel-title">Profile Information</h2>
                                <p className="panel-description">Update your personal information</p>
                            </div>
                            <form onSubmit={handleSaveProfile} className="settings-form">
                                <div className="profile-avatar-section">
                                    <div className="profile-avatar-large">
                                        {profileForm.name.charAt(0) || 'O'}
                                    </div>
                                    <div className="avatar-info">
                                        <p className="avatar-name">{profileForm.name}</p>
                                        <p className="avatar-role">Property Owner</p>
                                    </div>
                                </div>
                                <Input
                                    label="Full Name"
                                    value={profileForm.name}
                                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                />
                                <Input
                                    label="Email Address"
                                    type="email"
                                    value={profileForm.email}
                                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                                />
                                <div className="form-actions">
                                    <Button type="submit" icon={Save}>
                                        Save Changes
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Password Tab */}
                    {activeTab === 'password' && (
                        <div className="settings-panel">
                            <div className="panel-header">
                                <h2 className="panel-title">Change Password</h2>
                                <p className="panel-description">Update your account password</p>
                            </div>
                            <form onSubmit={handleChangePassword} className="settings-form">
                                <Input
                                    label="Current Password"
                                    type="password"
                                    value={passwordForm.currentPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                    required
                                />
                                <Input
                                    label="New Password"
                                    type="password"
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                    required
                                    helperText="Minimum 6 characters"
                                />
                                <Input
                                    label="Confirm New Password"
                                    type="password"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                    required
                                />
                                <div className="form-actions">
                                    <Button type="submit" icon={Lock}>
                                        Change Password
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Rent Settings Tab */}
                    {activeTab === 'rent' && (
                        <div className="settings-panel">
                            <div className="panel-header">
                                <h2 className="panel-title">Rent Settings</h2>
                                <p className="panel-description">Configure rent collection preferences</p>
                            </div>
                            <form onSubmit={handleSaveRentSettings} className="settings-form">
                                <Select
                                    label="Rent Due Date"
                                    value={rentSettings.rentDueDate}
                                    onChange={(e) => setRentSettings({ ...rentSettings, rentDueDate: Number(e.target.value) })}
                                    options={[
                                        { value: 1, label: '1st of every month' },
                                        { value: 5, label: '5th of every month' },
                                        { value: 10, label: '10th of every month' },
                                        { value: 15, label: '15th of every month' }
                                    ]}
                                />
                                <Input
                                    label="Late Fee (₹)"
                                    type="number"
                                    value={rentSettings.lateFee}
                                    onChange={(e) => setRentSettings({ ...rentSettings, lateFee: Number(e.target.value) })}
                                    helperText="Fee charged for late payments (optional)"
                                />
                                <div className="form-actions">
                                    <Button type="submit" icon={Save}>
                                        Save Settings
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Notifications Tab */}
                    {activeTab === 'notifications' && (
                        <div className="settings-panel">
                            <div className="panel-header">
                                <h2 className="panel-title">Notification Preferences</h2>
                                <p className="panel-description">Manage your notification settings</p>
                            </div>
                            <div className="notification-options">
                                <div className="notification-item">
                                    <div className="notification-info">
                                        <h4>Push Notifications</h4>
                                        <p>Receive notifications about rent reminders and complaints</p>
                                    </div>
                                    <label className="toggle-switch">
                                        <input
                                            type="checkbox"
                                            checked={notifications}
                                            onChange={handleToggleNotifications}
                                        />
                                        <span className="toggle-slider"></span>
                                    </label>
                                </div>
                                <div className="notification-item">
                                    <div className="notification-info">
                                        <h4>Email Notifications</h4>
                                        <p>Receive monthly reports via email</p>
                                    </div>
                                    <label className="toggle-switch">
                                        <input type="checkbox" defaultChecked />
                                        <span className="toggle-slider"></span>
                                    </label>
                                </div>
                                <div className="notification-item">
                                    <div className="notification-info">
                                        <h4>Payment Alerts</h4>
                                        <p>Get notified when a tenant makes a payment</p>
                                    </div>
                                    <label className="toggle-switch">
                                        <input type="checkbox" defaultChecked />
                                        <span className="toggle-slider"></span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Settings
