import { useState } from 'react'
import { Building2, Plus, Eye, Pencil, Trash2, MapPin, Home, Users, CheckCircle } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import { Input, Select } from '../components/UI/Input'
import './Properties.css'

function Properties() {
    const { properties, rooms, tenants, addProperty, updateProperty, deleteProperty } = useData()
    const toast = useToast()

    const [showModal, setShowModal] = useState(false)
    const [editingProperty, setEditingProperty] = useState(null)
    const [viewingProperty, setViewingProperty] = useState(null)

    const [formData, setFormData] = useState({
        name: '',
        address: '',
        type: 'Residential'
    })

    const handleOpenAdd = () => {
        setFormData({ name: '', address: '', type: 'Residential' })
        setEditingProperty(null)
        setShowModal(true)
    }

    const handleOpenEdit = (property) => {
        setFormData({
            name: property.name,
            address: property.address,
            type: property.type
        })
        setEditingProperty(property)
        setShowModal(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!formData.name || !formData.address) {
            toast.error('Please fill in all required fields')
            return
        }

        try {
            if (editingProperty) {
                await updateProperty(editingProperty.id, formData)
                toast.success('Property updated successfully!')
            } else {
                await addProperty(formData)
                toast.success('Property added successfully!')
            }

            setShowModal(false)
            setFormData({ name: '', address: '', type: 'Residential' })
        } catch (error) {
            toast.error(error.message || 'Failed to save property')
        }
    }

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this property? This will also delete all floors and rooms.')) {
            deleteProperty(id)
            toast.success('Property deleted successfully!')
        }
    }

    // Stats
    const stats = {
        totalProperties: properties.length,
        totalUnits: rooms.length,
        totalTenants: tenants.filter(t => t.status === 'active').length,
        occupancy: rooms.length > 0 ? Math.round((rooms.filter(r => r.status === 'occupied').length / rooms.length) * 100) : 0
    }

    return (
        <div className="properties-page">
            <div className="properties-hero">
                <div className="properties-hero-content">
                    <div className="properties-hero-top">
                        <div className="hero-text">
                            <h1>My Properties</h1>
                            <p>Manage and track your real estate portfolio.</p>
                        </div>
                        <Button icon={Plus} onClick={handleOpenAdd} className="hero-add-btn">
                            Add Property
                        </Button>
                    </div>

                    <div className="summary-stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon"><Building2 /></div>
                            <div className="stat-content">
                                <div className="stat-label">Properties</div>
                                <div className="stat-value">{stats.totalProperties}</div>
                                <div className="stat-subtext">Active locations</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon"><Home /></div>
                            <div className="stat-content">
                                <div className="stat-label">Total Units</div>
                                <div className="stat-value">{stats.totalUnits}</div>
                                <div className="stat-subtext">Rooms/Flats</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon"><Users /></div>
                            <div className="stat-content">
                                <div className="stat-label">Active Tenants</div>
                                <div className="stat-value">{stats.totalTenants}</div>
                                <div className="stat-subtext">Occupying units</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon"><CheckCircle /></div>
                            <div className="stat-content">
                                <div className="stat-label">Occupancy Rate</div>
                                <div className="stat-value">{stats.occupancy}%</div>
                                <div className="stat-subtext">Overall</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="content-section">
                <div className="section-header">
                    <h2>Property List</h2>
                </div>

                {properties.length > 0 ? (
                    <div className="properties-grid">
                        {properties.map(property => (
                            <div key={property.id} className="property-card">
                                <div className="property-card-content">
                                    <div className="property-icon-large">
                                        <Building2 size={32} />
                                    </div>
                                    <div className="property-info">
                                        <div className="info-header">
                                            <h3 className="property-name">{property.name}</h3>
                                            <span className="property-type">{property.type}</span>
                                        </div>
                                        <p className="property-address">
                                            <MapPin size={16} />
                                            {property.address}
                                        </p>
                                        <div className="property-meta-row">
                                            <span>
                                                <strong>{rooms.filter(r => r.propertyId === property.id).length}</strong> Units
                                            </span>
                                            <span className="dot">•</span>
                                            <span>
                                                <strong>{tenants.filter(t => {
                                                    const room = rooms.find(r => r.id === t.roomId)
                                                    return room && room.propertyId === property.id && t.status === 'active'
                                                }).length}</strong> Tenants
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="property-actions">
                                    <button className="action-btn view" onClick={() => setViewingProperty(property)}>
                                        <Eye size={18} /> View
                                    </button>
                                    <button className="action-btn edit" onClick={() => handleOpenEdit(property)}>
                                        <Pencil size={18} /> Edit
                                    </button>
                                    <button className="action-btn delete" onClick={() => handleDelete(property.id)}>
                                        <Trash2 size={18} /> Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <Building2 size={64} className="empty-state-icon" />
                        <h3 className="empty-state-title">No Properties Yet</h3>
                        <p className="empty-state-text">Add your first property to get started.</p>
                        <Button icon={Plus} onClick={handleOpenAdd}>
                            Add Property
                        </Button>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingProperty ? 'Edit Property' : 'Add Property'}
            >
                <form onSubmit={handleSubmit} className="modal-form">
                    <Input
                        label="Property Name"
                        placeholder="Enter property name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                    <Input
                        label="Address"
                        placeholder="Enter full address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                    />
                    <Select
                        label="Property Type"
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        options={[
                            { value: 'Residential', label: 'Residential' },
                            { value: 'Commercial', label: 'Commercial' },
                            { value: 'Mixed', label: 'Mixed Use' }
                        ]}
                    />
                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowModal(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">
                            {editingProperty ? 'Update' : 'Save'} Property
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* View Modal */}
            <Modal
                isOpen={!!viewingProperty}
                onClose={() => setViewingProperty(null)}
                title="Property Details"
            >
                {viewingProperty && (
                    <div className="property-details">
                        <div className="detail-row">
                            <span className="detail-label">Property Name</span>
                            <span className="detail-value">{viewingProperty.name}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Address</span>
                            <span className="detail-value">{viewingProperty.address}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Type</span>
                            <span className="detail-value">{viewingProperty.type}</span>
                        </div>
                        <div className="modal-actions">
                            <Button variant="secondary" onClick={() => setViewingProperty(null)}>
                                Close
                            </Button>
                            <Button onClick={() => {
                                setViewingProperty(null)
                                handleOpenEdit(viewingProperty)
                            }}>
                                Edit Property
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    )
}

export default Properties
