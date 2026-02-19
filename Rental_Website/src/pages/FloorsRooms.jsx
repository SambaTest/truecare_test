import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Layers, Plus, DoorOpen, Eye, Pencil, Trash2, ChevronDown, ChevronRight,
    Building2, CheckCircle, Clock, Home, MonitorX
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../components/UI/Toast'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import { Input, Select } from '../components/UI/Input'
import StatusBadge from '../components/UI/StatusBadge'
import './FloorsRooms.css'

function FloorsRooms() {
    const navigate = useNavigate()
    const {
        properties, floors, rooms,
        addFloor, updateFloor, deleteFloor,
        addRoom, updateRoom, deleteRoom,
        getTenantByRoomId, vacateRoom
    } = useData()
    const toast = useToast()

    const [selectedProperty, setSelectedProperty] = useState(properties[0]?.id || '')

    // Auto-select first property when data loads
    useEffect(() => {
        if (!selectedProperty && properties.length > 0) {
            setSelectedProperty(properties[0].id)
        }
    }, [properties, selectedProperty])

    const [expandedFloors, setExpandedFloors] = useState([])

    // Floor modal
    const [showFloorModal, setShowFloorModal] = useState(false)
    const [editingFloor, setEditingFloor] = useState(null)
    const [floorForm, setFloorForm] = useState({ name: '', number: '' })

    // Room modal
    const [showRoomModal, setShowRoomModal] = useState(false)
    const [editingRoom, setEditingRoom] = useState(null)
    const [roomForm, setRoomForm] = useState({
        number: '',
        type: '1BHK',
        rent: '',
        advance: '',
        floorId: ''
    })

    const propertyFloors = floors.filter(f => f.propertyId === Number(selectedProperty))
    const propertyRooms = rooms.filter(r => propertyFloors.some(f => f.id === r.floorId))

    // Stats
    const stats = {
        floors: propertyFloors.length,
        rooms: propertyRooms.length,
        occupied: propertyRooms.filter(r => r.status === 'occupied').length,
        vacant: propertyRooms.filter(r => r.status === 'vacant').length
    }

    const toggleFloor = (floorId) => {
        setExpandedFloors(prev =>
            prev.includes(floorId)
                ? prev.filter(id => id !== floorId)
                : [...prev, floorId]
        )
    }

    // Floor handlers
    const handleOpenAddFloor = () => {
        setFloorForm({ name: '', number: '' })
        setEditingFloor(null)
        setShowFloorModal(true)
    }

    const handleEditFloor = (floor) => {
        setFloorForm({ name: floor.name, number: floor.number.toString() })
        setEditingFloor(floor)
        setShowFloorModal(true)
    }

    const handleSubmitFloor = (e) => {
        e.preventDefault()
        if (!floorForm.name) {
            toast.error('Please enter floor name')
            return
        }

        const data = {
            ...floorForm,
            number: parseInt(floorForm.number) || 0,
            propertyId: Number(selectedProperty)
        }

        if (editingFloor) {
            updateFloor(editingFloor.id, data)
            toast.success('Floor updated!')
        } else {
            addFloor(data)
            toast.success('Floor added!')
        }
        setShowFloorModal(false)
    }

    const handleDeleteFloor = (id) => {
        if (window.confirm('Delete this floor and all its rooms?')) {
            deleteFloor(id)
            toast.success('Floor deleted!')
        }
    }

    // Room handlers
    const handleOpenAddRoom = (floorId) => {
        setRoomForm({ number: '', type: '1BHK', rent: '', advance: '', floorId })
        setEditingRoom(null)
        setShowRoomModal(true)
    }

    const handleEditRoom = (room) => {
        setRoomForm({
            number: room.number,
            type: room.type,
            rent: room.rent.toString(),
            advance: room.advance.toString(),
            floorId: room.floorId
        })
        setEditingRoom(room)
        setShowRoomModal(true)
    }

    const handleSubmitRoom = (e) => {
        e.preventDefault()
        if (!roomForm.number || !roomForm.rent) {
            toast.error('Please fill required fields')
            return
        }

        const data = {
            ...roomForm,
            rent: parseInt(roomForm.rent),
            advance: parseInt(roomForm.advance) || 0,
            propertyId: Number(selectedProperty)
        }

        if (editingRoom) {
            updateRoom(editingRoom.id, data)
            toast.success('Room updated!')
        } else {
            addRoom(data)
            toast.success('Room added!')
        }
        setShowRoomModal(false)
    }

    const handleDeleteRoom = (id) => {
        if (window.confirm('Delete this room?')) {
            deleteRoom(id)
            toast.success('Room deleted!')
        }
    }

    const handleMarkVacant = async (room) => {
        if (window.confirm(`Vacate Room ${room.number}?`)) {
            try {
                await vacateRoom(room.id)
                toast.success(`Room marked as vacant.`)
            } catch (error) {
                console.error(error)
                toast.error('Failed to vacate room.')
            }
        }
    }

    return (
        <div className="floors-rooms-page">
            {/* Hero Section */}
            <div className="floors-hero">
                <div className="floors-hero-content">
                    <div className="floors-hero-top">
                        <div className="hero-text">
                            <h1>Floors & Rooms</h1>
                            <p>Manage your property structure.</p>
                        </div>
                        <div className="hero-property-selector">
                            <Select
                                value={selectedProperty}
                                onChange={(e) => setSelectedProperty(e.target.value)}
                                options={properties.map(p => ({ value: p.id, label: p.name }))}
                                placeholder="Select Property"
                                className="property-select"
                            />
                        </div>
                    </div>

                    {/* Summary Stats */}
                    {selectedProperty && (
                        <div className="summary-stats-grid">
                            <div className="stat-card total-floors">
                                <div className="stat-icon"><Layers /></div>
                                <div className="stat-content">
                                    <div className="stat-label">Total Floors</div>
                                    <div className="stat-value">{stats.floors}</div>
                                </div>
                            </div>
                            <div className="stat-card total-rooms">
                                <div className="stat-icon"><DoorOpen /></div>
                                <div className="stat-content">
                                    <div className="stat-label">Total Rooms</div>
                                    <div className="stat-value">{stats.rooms}</div>
                                </div>
                            </div>
                            <div className="stat-card occupied">
                                <div className="stat-icon"><CheckCircle /></div>
                                <div className="stat-content">
                                    <div className="stat-label">Occupied Rooms</div>
                                    <div className="stat-value">{stats.occupied}</div>
                                </div>
                            </div>
                            <div className="stat-card vacant">
                                <div className="stat-icon"><Clock /></div>
                                <div className="stat-content">
                                    <div className="stat-label">Vacant Rooms</div>
                                    <div className="stat-value">{stats.vacant}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Content Section */}
            <div className="content-section">
                {!selectedProperty ? (
                    <div className="empty-state">
                        <Building2 size={64} className="empty-state-icon" />
                        <h3>Select a Property</h3>
                        <p>Choose a property above to manage its floors and rooms.</p>
                    </div>
                ) : propertyFloors.length === 0 ? (
                    <div className="empty-state">
                        <Layers size={64} className="empty-state-icon" />
                        <h3>No Floors Yet</h3>
                        <p>Add floors to organize your rooms.</p>
                        <Button icon={Plus} onClick={handleOpenAddFloor}>Add First Floor</Button>
                    </div>
                ) : (
                    <div className="floors-container">
                        <div className="floors-header-actions">
                            <h2>Property Structure</h2>
                            <Button icon={Plus} onClick={handleOpenAddFloor}>Add Floor</Button>
                        </div>

                        {propertyFloors.map(floor => {
                            const floorRooms = rooms.filter(r => r.floorId === floor.id)
                            const isExpanded = expandedFloors.includes(floor.id)

                            return (
                                <div key={floor.id} className="floor-section">
                                    <div className="floor-header" onClick={() => toggleFloor(floor.id)}>
                                        <div className="floor-title">
                                            <div className="floor-icon">
                                                <Layers size={20} />
                                            </div>
                                            <div>
                                                <h3>{floor.name}</h3>
                                                <span className="floor-subtitle">{floorRooms.length} rooms</span>
                                            </div>
                                        </div>
                                        <div className="floor-actions">
                                            <button className="icon-btn edit" onClick={(e) => { e.stopPropagation(); handleEditFloor(floor); }}>
                                                <Pencil size={16} />
                                            </button>
                                            <button className="icon-btn delete" onClick={(e) => { e.stopPropagation(); handleDeleteFloor(floor.id); }}>
                                                <Trash2 size={16} />
                                            </button>
                                            <Button size="sm" icon={Plus} onClick={(e) => { e.stopPropagation(); handleOpenAddRoom(floor.id); }}>
                                                Add Room
                                            </Button>
                                            {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                        </div>
                                    </div>

                                    {isExpanded && (
                                        <div className="floor-body">
                                            {floorRooms.length === 0 ? (
                                                <div className="no-rooms-state">
                                                    <p>No rooms on this floor.</p>
                                                    <Button size="sm" variant="secondary" onClick={() => handleOpenAddRoom(floor.id)}>Add Room</Button>
                                                </div>
                                            ) : (
                                                <div className="rooms-grid">
                                                    {floorRooms.map(room => {
                                                        const tenant = getTenantByRoomId(room.id)
                                                        return (
                                                            <div
                                                                key={room.id}
                                                                className={`room-card ${room.status}`}
                                                                onClick={() => navigate(`/rooms/${room.id}`)}
                                                            >
                                                                <div className={`room-card-header ${room.status}`}>
                                                                    <span className="room-number">{room.number}</span>
                                                                    <div className="room-status">{room.status}</div>
                                                                </div>
                                                                <div className="room-card-body">
                                                                    <div className="info-row highlight">
                                                                        <span className="label">Rent</span>
                                                                        <span className="value">₹{room.rent.toLocaleString()}</span>
                                                                    </div>
                                                                    <div className="info-row">
                                                                        <span className="label">Type</span>
                                                                        <span className="value">{room.type}</span>
                                                                    </div>
                                                                    {tenant && (
                                                                        <div className="tenant-info">
                                                                            <span className="label">Tenant</span>
                                                                            <div className="tenant-chip">{tenant.name}</div>
                                                                            <div className="tenant-phone">📞 {tenant.mobile || 'N/A'}</div>
                                                                        </div>
                                                                    )}
                                                                    <div className="card-actions">
                                                                        <button className="action-icon edit" onClick={(e) => { e.stopPropagation(); handleEditRoom(room); }}>
                                                                            <Pencil size={14} />
                                                                        </button>
                                                                        {room.status === 'occupied' && (
                                                                            <button className="action-icon vacate" onClick={(e) => { e.stopPropagation(); handleMarkVacant(room); }} title="Vacate">
                                                                                <DoorOpen size={14} />
                                                                            </button>
                                                                        )}
                                                                        <button className="action-icon delete" onClick={(e) => { e.stopPropagation(); handleDeleteRoom(room.id); }}>
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* Floor Modal */}
            <Modal isOpen={showFloorModal} onClose={() => setShowFloorModal(false)} title={editingFloor ? 'Edit Floor' : 'Add Floor'}>
                <form onSubmit={handleSubmitFloor} className="modal-form">
                    <Input label="Floor Name" placeholder="e.g., Ground Floor" value={floorForm.name} onChange={(e) => setFloorForm({ ...floorForm, name: e.target.value })} required />
                    <Input label="Floor Number" type="number" value={floorForm.number} onChange={(e) => setFloorForm({ ...floorForm, number: e.target.value })} />
                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowFloorModal(false)}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </Modal>

            {/* Room Modal */}
            <Modal isOpen={showRoomModal} onClose={() => setShowRoomModal(false)} title={editingRoom ? 'Edit Room' : 'Add Room'}>
                <form onSubmit={handleSubmitRoom} className="modal-form">
                    <div className="modal-form-row">
                        <Input label="Room Number" value={roomForm.number} onChange={(e) => setRoomForm({ ...roomForm, number: e.target.value })} required />
                        <Select label="Type" value={roomForm.type} onChange={(e) => setRoomForm({ ...roomForm, type: e.target.value })} options={[{ value: 'Room', label: 'Room' }, { value: '1BHK', label: '1BHK' }, { value: '2BHK', label: '2BHK' }, { value: 'Studio', label: 'Studio' }]} />
                    </div>
                    <div className="modal-form-row">
                        <Input label="Rent (₹)" type="number" value={roomForm.rent} onChange={(e) => setRoomForm({ ...roomForm, rent: e.target.value })} required />
                        <Input label="Advance (₹)" type="number" value={roomForm.advance} onChange={(e) => setRoomForm({ ...roomForm, advance: e.target.value })} />
                    </div>
                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowRoomModal(false)}>Cancel</Button>
                        <Button type="submit">Save</Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default FloorsRooms
