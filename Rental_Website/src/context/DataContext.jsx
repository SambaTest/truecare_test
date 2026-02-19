import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
    propertiesAPI, floorsAPI, roomsAPI, tenantsAPI,
    peopleAPI, paymentsAPI, billsAPI, expensesAPI,
    complaintsAPI, approvalsAPI, statsAPI
} from '../services/api'

const DataContext = createContext(null)

// Helper function to convert snake_case to camelCase
const toCamelCase = (str) => str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())

// Normalize object keys from snake_case to camelCase
const normalizeKeys = (obj) => {
    if (Array.isArray(obj)) {
        return obj.map(normalizeKeys)
    }
    if (obj !== null && typeof obj === 'object') {
        return Object.keys(obj).reduce((acc, key) => {
            const camelKey = toCamelCase(key)
            acc[camelKey] = normalizeKeys(obj[key])
            return acc
        }, {})
    }
    return obj
}

// Normalize specific entity types with proper field mappings
const normalizeFloor = (floor) => ({
    id: floor.id,
    propertyId: floor.property_id || floor.propertyId,
    name: floor.name,
    number: floor.number
})

const normalizeRoom = (room) => ({
    id: room.id,
    floorId: room.floor_id || room.floorId,
    propertyId: room.property_id || room.propertyId,
    number: room.number,
    type: room.type,
    rent: parseFloat(room.rent) || 0,
    advance: parseFloat(room.advance) || 0,
    status: room.status,
    lastVacated: room.last_vacated || room.lastVacated
})

const normalizeTenant = (tenant) => ({
    id: tenant.id,
    name: tenant.name,
    email: tenant.email,
    mobile: tenant.mobile,
    idType: tenant.id_type || tenant.idType,
    idNumber: tenant.id_number || tenant.idNumber,
    roomId: tenant.room_id || tenant.roomId,
    moveInDate: tenant.move_in_date || tenant.moveInDate,
    leaseEnd: tenant.lease_end || tenant.leaseEnd,
    rent: parseFloat(tenant.rent) || 0,
    rentPaymentDate: parseInt(tenant.rent_payment_date || tenant.rentPaymentDate) || 5,
    advancePaid: parseFloat(tenant.advance_paid || tenant.advancePaid) || 0,
    electricityBill: parseFloat(tenant.electricity_bill || tenant.electricityBill) || 0,
    waterBill: parseFloat(tenant.water_bill || tenant.waterBill) || 0,
    dustbinBill: parseFloat(tenant.dustbin_bill || tenant.dustbinBill) || 0,
    wifiBill: parseFloat(tenant.wifi_bill || tenant.wifiBill) || 0,
    additionalBill: parseFloat(tenant.additional_bill || tenant.additionalBill) || 0,
    additionalBillNote: tenant.additional_bill_note || tenant.additionalBillNote || '',
    status: tenant.status || 'active',
    numberOfPeople: tenant.number_of_people || tenant.numberOfPeople || 1,
    occupation: tenant.occupation || ''
})

const normalizePerson = (person) => ({
    id: person.id,
    roomId: person.room_id || person.roomId,
    name: person.name,
    mobile: person.mobile,
    idType: person.id_type || person.idType,
    idNumber: person.id_number || person.idNumber,
    relation: person.relation,
    isPrimary: person.is_primary || person.isPrimary,
    emergencyContact: person.emergency_contact || person.emergencyContact,
    occupation: person.occupation,
    moveInDate: person.move_in_date || person.moveInDate,
    status: person.status || 'active'
})

const normalizePayment = (payment) => ({
    id: payment.id,
    tenantId: payment.tenant_id || payment.tenantId,
    roomId: payment.room_id || payment.roomId,
    amount: parseFloat(payment.amount) || 0,
    month: payment.month,
    status: payment.status,
    mode: payment.mode,
    date: payment.date,
    type: payment.type || 'rent'
})

const normalizeBill = (bill) => ({
    id: bill.id,
    roomId: bill.room_id || bill.roomId,
    month: bill.month,
    electricity: parseFloat(bill.electricity) || 0,
    water: parseFloat(bill.water) || 0,
    wifi: parseFloat(bill.wifi) || 0,
    dustbin: parseFloat(bill.dustbin) || 0,
    other: parseFloat(bill.other) || 0,
    total: parseFloat(bill.total) || 0,
    status: bill.status || 'pending',  // Default to 'pending' if undefined
    paidDate: bill.paid_date || bill.paidDate,
    createdAt: bill.created_at || bill.createdAt
})

const normalizeComplaint = (complaint) => ({
    id: complaint.id,
    tenantId: complaint.tenant_id || complaint.tenantId,
    roomId: complaint.room_id || complaint.roomId,
    issue: complaint.description || complaint.issue,
    category: complaint.category,
    priority: complaint.priority,
    status: complaint.status,
    createdAt: complaint.created_at || complaint.createdAt
})

const normalizeApproval = (approval) => {
    let parsedData = null
    try {
        if (approval.data) {
            parsedData = typeof approval.data === 'string' ? JSON.parse(approval.data) : approval.data
        }
    } catch (e) {
        console.error('Error parsing approval data:', e)
        parsedData = {}
    }
    return {
        id: approval.id,
        type: approval.type,
        roomId: approval.room_id || approval.roomId,
        requestedBy: approval.requested_by || approval.requestedBy,
        requestedByName: approval.requested_by_name || approval.requestedByName,
        data: parsedData,
        status: approval.status,
        createdAt: approval.created_at || approval.createdAt,
        processedAt: approval.processed_at || approval.processedAt,
        processedBy: approval.processed_by || approval.processedBy
    }
}

export function DataProvider({ children }) {
    // State for all data
    const [properties, setProperties] = useState([])
    const [floors, setFloors] = useState([])
    const [rooms, setRooms] = useState([])
    const [tenants, setTenants] = useState([])
    const [people, setPeople] = useState([])
    const [payments, setPayments] = useState([])
    const [bills, setBills] = useState([])
    const [expenses, setExpenses] = useState([])
    const [complaints, setComplaints] = useState([])
    const [approvalRequests, setApprovalRequests] = useState([])
    const [auditLogs, setAuditLogs] = useState([])
    const [notices, setNotices] = useState([])
    const [settings, setSettings] = useState({ rentDueDate: 5, lateFee: 100, notifications: true })
    const [monthlyRecords, setMonthlyRecords] = useState([])
    const [vacateRequests, setVacateRequests] = useState([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Fetch all data on mount
    const fetchAllData = useCallback(async () => {
        setLoading(true)
        try {
            const [
                propertiesData,
                floorsData,
                roomsData,
                tenantsData,
                peopleData,
                paymentsData,
                billsData,
                expensesData,
                complaintsData,
                approvalsData,
                settingsData,
                noticesData,
                auditLogsData
            ] = await Promise.all([
                propertiesAPI.getAll(),
                floorsAPI.getAll(),
                roomsAPI.getAll(),
                tenantsAPI.getAll(),
                peopleAPI.getAll(),
                paymentsAPI.getAll(),
                billsAPI.getAll(),
                expensesAPI.getAll(),
                complaintsAPI.getAll(),
                approvalsAPI.getAll(),
                statsAPI.getSettings(),
                statsAPI.getNotices(),
                statsAPI.getAuditLogs()
            ])

            // Normalize all data from snake_case to camelCase
            setProperties(Array.isArray(propertiesData) ? propertiesData : [])
            setFloors(Array.isArray(floorsData) ? floorsData.map(normalizeFloor) : [])
            setRooms(Array.isArray(roomsData) ? roomsData.map(normalizeRoom) : [])
            setTenants(Array.isArray(tenantsData) ? tenantsData.map(normalizeTenant) : [])
            setPeople(Array.isArray(peopleData) ? peopleData.map(normalizePerson) : [])
            setPayments(Array.isArray(paymentsData) ? paymentsData.map(normalizePayment) : [])
            setBills(Array.isArray(billsData) ? billsData.map(normalizeBill) : [])
            setExpenses(Array.isArray(expensesData) ? normalizeKeys(expensesData) : [])
            setComplaints(Array.isArray(complaintsData) ? complaintsData.map(normalizeComplaint) : [])
            setApprovalRequests(Array.isArray(approvalsData) ? approvalsData.map(normalizeApproval) : [])
            setSettings(settingsData || { rentDueDate: 5, lateFee: 100, notifications: true })
            setNotices(Array.isArray(noticesData) ? normalizeKeys(noticesData) : [])
            setAuditLogs(Array.isArray(auditLogsData) ? normalizeKeys(auditLogsData) : [])
            setError(null)
        } catch (err) {
            console.error('Error fetching data:', err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchAllData()
    }, [fetchAllData])

    // Properties CRUD
    const addProperty = async (property) => {
        const newProperty = await propertiesAPI.create(property)
        setProperties(prev => [...prev, newProperty])
        return newProperty
    }

    const updateProperty = async (id, updates) => {
        await propertiesAPI.update(id, updates)
        setProperties(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))
    }

    const deleteProperty = async (id) => {
        // Get floors and rooms for this property before deleting
        const propertyFloorIds = floors.filter(f => f.propertyId === id).map(f => f.id)
        const propertyRoomIds = rooms.filter(r => r.propertyId === id).map(r => r.id)

        await propertiesAPI.delete(id)
        setProperties(prev => prev.filter(p => p.id !== id))
        setFloors(prev => prev.filter(f => f.propertyId !== id))
        setRooms(prev => prev.filter(r => r.propertyId !== id))

        // Cascade delete for all rooms in this property
        setTenants(prev => prev.filter(t => !propertyRoomIds.includes(t.roomId)))
        setPeople(prev => prev.filter(p => !propertyRoomIds.includes(p.roomId)))
        setBills(prev => prev.filter(b => !propertyRoomIds.includes(b.roomId)))
        setPayments(prev => prev.filter(p => !propertyRoomIds.includes(p.roomId)))
        setComplaints(prev => prev.filter(c => !propertyRoomIds.includes(c.roomId)))
    }

    // Floors CRUD
    const addFloor = async (floor) => {
        const newFloor = await floorsAPI.create({
            property_id: floor.propertyId,
            name: floor.name,
            number: floor.number
        })
        // Normalize the response
        const normalizedFloor = normalizeFloor(newFloor)
        setFloors(prev => [...prev, normalizedFloor])
        return normalizedFloor
    }

    const updateFloor = async (id, updates) => {
        await floorsAPI.update(id, updates)
        setFloors(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f))
    }

    const deleteFloor = async (id) => {
        // Get all room IDs for this floor before deleting
        const floorRoomIds = rooms.filter(r => r.floorId === id).map(r => r.id)

        await floorsAPI.delete(id)
        setFloors(prev => prev.filter(f => f.id !== id))
        setRooms(prev => prev.filter(r => r.floorId !== id))

        // Cascade delete for all rooms in this floor
        setTenants(prev => prev.filter(t => !floorRoomIds.includes(t.roomId)))
        setPeople(prev => prev.filter(p => !floorRoomIds.includes(p.roomId)))
        setBills(prev => prev.filter(b => !floorRoomIds.includes(b.roomId)))
        setPayments(prev => prev.filter(p => !floorRoomIds.includes(p.roomId)))
        setComplaints(prev => prev.filter(c => !floorRoomIds.includes(c.roomId)))
    }

    // Rooms CRUD
    const addRoom = async (room) => {
        const newRoom = await roomsAPI.create({
            floor_id: room.floorId,
            property_id: room.propertyId,
            number: room.number,
            type: room.type,
            rent: room.rent,
            advance: room.advance,
            status: room.status || 'vacant'
        })
        // Normalize the response and add to state
        const normalizedRoom = normalizeRoom(newRoom)
        setRooms(prev => [...prev, normalizedRoom])
        return normalizedRoom
    }

    const updateRoom = async (id, updates) => {
        await roomsAPI.update(id, {
            number: updates.number,
            type: updates.type,
            rent: updates.rent,
            advance: updates.advance,
            status: updates.status,
            last_vacated: updates.lastVacated
        })
        setRooms(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
    }

    const deleteRoom = async (id) => {
        await roomsAPI.delete(id)
        // Cascade delete from local state - mirrors backend cascade
        setRooms(prev => prev.filter(r => r.id !== id))
        setTenants(prev => prev.filter(t => t.roomId !== id))
        setPeople(prev => prev.filter(p => p.roomId !== id))
        setBills(prev => prev.filter(b => b.roomId !== id))
        setPayments(prev => prev.filter(p => p.roomId !== id))
        setComplaints(prev => prev.filter(c => c.roomId !== id))
    }

    // Tenants CRUD
    const addTenant = async (tenant) => {
        const newTenant = await tenantsAPI.create({
            name: tenant.name,
            email: tenant.email,
            mobile: tenant.mobile,
            id_type: tenant.idType,
            id_number: tenant.idNumber,
            room_id: tenant.roomId,
            move_in_date: tenant.moveInDate,
            lease_end: tenant.leaseEnd,
            rent: tenant.rent,
            rent_payment_date: tenant.rentPaymentDate,
            advance_paid: tenant.advancePaid,
            occupation: tenant.occupation, // Pass to backend
            number_of_people: tenant.numberOfPeople, // Pass to backend
            electricity_bill: tenant.electricityBill,
            water_bill: tenant.waterBill,
            dustbin_bill: tenant.dustbinBill,
            wifi_bill: tenant.wifiBill,
            additional_bill: tenant.additionalBill,
            additional_bill_note: tenant.additionalBillNote
        })
        // Normalize the response
        const normalizedTenant = normalizeTenant(newTenant)
        setTenants(prev => [...prev, normalizedTenant])

        // Update room status
        if (tenant.roomId) {
            setRooms(prev => prev.map(r => r.id === tenant.roomId ? { ...r, status: 'occupied' } : r))
        }

        // Also add the person to local state for immediate visibility in Room Details
        // Backend already creates the person record, this syncs local state
        const personRecord = {
            id: Date.now(), // Temporary ID until next data fetch
            roomId: tenant.roomId,
            name: tenant.name,
            mobile: tenant.mobile,
            idType: tenant.idType || 'Aadhaar',
            idNumber: tenant.idNumber || '',
            relation: 'Self',
            isPrimary: true,
            emergencyContact: tenant.emergencyContact || '',
            occupation: tenant.occupation || '',
            moveInDate: tenant.moveInDate,
            status: 'active'
        }
        setPeople(prev => [...prev, personRecord])

        // Create initial bill record if tenant has bill amounts > 0
        const totalBills = (tenant.electricityBill || 0) + (tenant.waterBill || 0) +
            (tenant.dustbinBill || 0) + (tenant.wifiBill || 0) + (tenant.additionalBill || 0)
        if (totalBills > 0 && tenant.roomId) {
            const currentMonth = new Date().toISOString().slice(0, 7)
            const billData = {
                roomId: tenant.roomId,
                month: currentMonth,
                electricity: tenant.electricityBill || 0,
                water: tenant.waterBill || 0,
                wifi: tenant.wifiBill || 0,
                dustbin: tenant.dustbinBill || 0,
                other: tenant.additionalBill || 0
            }
            // Create bill in backend and update local state
            try {
                const newBill = await billsAPI.create({
                    room_id: billData.roomId,
                    month: billData.month,
                    electricity: billData.electricity,
                    water: billData.water,
                    wifi: billData.wifi,
                    dustbin: billData.dustbin,
                    other: billData.other
                })
                const normalizedBill = normalizeBill(newBill)
                setBills(prev => [...prev, normalizedBill])
            } catch (err) {
                console.error('Failed to create initial bill:', err)
            }
        }

        return normalizedTenant
    }

    const updateTenant = async (id, updates) => {
        await tenantsAPI.update(id, {
            name: updates.name,
            email: updates.email,
            mobile: updates.mobile,
            id_type: updates.idType,
            id_number: updates.idNumber,
            lease_end: updates.leaseEnd,
            rent: updates.rent,
            rent_payment_date: updates.rentPaymentDate,
            status: updates.status,
            electricity_bill: updates.electricityBill,
            water_bill: updates.waterBill,
            dustbin_bill: updates.dustbinBill,
            wifi_bill: updates.wifiBill,
            additional_bill: updates.additionalBill,
            additional_bill_note: updates.additionalBillNote
        })
        setTenants(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
    }

    const vacateTenant = async (id) => {
        await tenantsAPI.vacate(id)
        const tenant = tenants.find(t => t.id === id)
        setTenants(prev => prev.map(t => t.id === id ? { ...t, status: 'vacated' } : t))
        // Use roomId (camelCase) since tenants are normalized
        if (tenant?.roomId) {
            setRooms(prev => prev.map(r => r.id === tenant.roomId ? { ...r, status: 'vacant' } : r))
        }
    }

    const vacateRoom = async (roomId) => {
        await roomsAPI.update(roomId, { status: 'vacant', last_vacated: new Date().toISOString() })
        setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: 'vacant' } : r))
        // Use roomId (camelCase) since tenants and people are normalized
        setTenants(prev => prev.map(t => t.roomId === roomId ? { ...t, status: 'vacated' } : t))
        setPeople(prev => prev.map(p => p.roomId === roomId ? { ...p, status: 'vacated' } : p))
    }

    // Delete vacated tenant
    const deleteTenant = async (id) => {
        await tenantsAPI.delete(id)
        setTenants(prev => prev.filter(t => t.id !== id))
    }

    // People CRUD
    const addPerson = async (person) => {
        const newPerson = await peopleAPI.create({
            room_id: person.roomId,
            name: person.name,
            mobile: person.mobile,
            id_type: person.idType,
            id_number: person.idNumber,
            relation: person.relation,
            is_primary: person.isPrimary,
            emergency_contact: person.emergencyContact,
            move_in_date: person.moveInDate,
            occupation: person.occupation
        })
        // Normalize the response to use camelCase (frontend convention)
        const normalizedPerson = {
            ...newPerson,
            roomId: newPerson.room_id || person.roomId,
            idType: newPerson.id_type || person.idType,
            idNumber: newPerson.id_number || person.idNumber,
            isPrimary: newPerson.is_primary || person.isPrimary,
            emergencyContact: newPerson.emergency_contact || person.emergencyContact,
            moveInDate: newPerson.move_in_date || person.moveInDate,
            occupation: newPerson.occupation || person.occupation
        }
        setPeople(prev => [...prev, normalizedPerson])
        // Update room status to 'occupied' in local state (backend already updated DB)
        setRooms(prev => prev.map(r => r.id === person.roomId ? { ...r, status: 'occupied' } : r))
        return normalizedPerson
    }

    const updatePerson = async (id, updates) => {
        await peopleAPI.update(id, updates)
        setPeople(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))
    }

    const removePerson = async (id) => {
        await peopleAPI.remove(id)
        setPeople(prev => prev.map(p => p.id === id ? { ...p, status: 'vacated' } : p))
    }

    // Payments CRUD
    const addPayment = async (payment) => {
        const newPayment = await paymentsAPI.create({
            tenant_id: payment.tenantId,
            room_id: payment.roomId,
            amount: payment.amount,
            month: payment.month,
            status: payment.status,
            mode: payment.mode,
            date: payment.date
        })
        // Normalize response
        const normalizedPayment = normalizePayment(newPayment)
        setPayments(prev => [...prev, normalizedPayment])
        return normalizedPayment
    }

    const updatePayment = async (id, updates) => {
        await paymentsAPI.update(id, updates)
        setPayments(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))
    }

    const deletePayment = async (id) => {
        await paymentsAPI.delete(id)
        setPayments(prev => prev.filter(p => p.id !== id))
    }

    const generateMonthlyRent = async (month) => {
        await paymentsAPI.generateMonthly(month)
        // Refresh payments
        const paymentsData = await paymentsAPI.getAll()
        setPayments(paymentsData)
    }

    // Bills CRUD
    const addBill = async (bill) => {
        const newBill = await billsAPI.create({
            room_id: bill.roomId,
            month: bill.month,
            electricity: bill.electricity,
            water: bill.water,
            wifi: bill.wifi,
            dustbin: bill.dustbin,
            other: bill.other
        })
        // Normalize response
        const normalizedBill = normalizeBill(newBill)
        setBills(prev => [...prev, normalizedBill])
        return normalizedBill
    }

    const updateBill = async (id, updates) => {
        await billsAPI.update(id, updates)
        setBills(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
    }

    const markBillAsPaid = async (id, paymentDetails = {}) => {
        // Find the bill first to get amount and details
        const bill = bills.find(b => b.id === id)
        if (!bill) {
            console.error('Bill not found for payment')
            return
        }

        const result = await billsAPI.markAsPaid(id)

        // Update local bill state
        const paidDate = paymentDetails.date || new Date().toISOString()
        setBills(prev => prev.map(b => b.id === id ? { ...b, status: 'paid', paidDate } : b))

        // Explicitly create a payment record for this bill
        try {
            await addPayment({
                tenantId: getTenantByRoomId(bill.roomId)?.id,
                roomId: bill.roomId,
                amount: paymentDetails.amount || bill.total,
                month: bill.month,
                status: 'paid', // Instant payment
                mode: paymentDetails.mode || 'Cash',
                date: paidDate,
                type: 'bill'
            })
        } catch (err) {
            console.error('Failed to create payment record for bill:', err)
        }

        return result
    }

    const deleteBill = async (id) => {
        await billsAPI.delete(id)
        // Remove bill from local state
        setBills(prev => prev.filter(b => b.id !== id))
    }

    // Expenses CRUD
    const addExpense = async (expense) => {
        const newExpense = await expensesAPI.create({
            type: expense.type,
            amount: expense.amount,
            date: expense.date,
            notes: expense.notes,
            attachment_url: expense.attachmentUrl
        })
        // Normalize response to camelCase
        const normalizedExpense = {
            id: newExpense.id,
            type: newExpense.type,
            amount: newExpense.amount,
            date: newExpense.date,
            notes: newExpense.notes,
            attachmentUrl: newExpense.attachment_url || expense.attachmentUrl
        }
        setExpenses(prev => [...prev, normalizedExpense])
        return normalizedExpense
    }

    const deleteExpense = async (id) => {
        await expensesAPI.delete(id)
        setExpenses(prev => prev.filter(e => e.id !== id))
    }

    // Complaints CRUD
    const addComplaint = async (complaint) => {
        const newComplaint = await complaintsAPI.create({
            tenant_id: complaint.tenantId,
            room_id: complaint.roomId,
            category: complaint.category,
            description: complaint.description,
            priority: complaint.priority
        })
        // Normalize response
        const normalizedComplaint = normalizeComplaint(newComplaint)
        setComplaints(prev => [...prev, normalizedComplaint])
        return normalizedComplaint
    }

    const updateComplaint = async (id, updates) => {
        await complaintsAPI.update(id, updates)
        setComplaints(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
    }

    // Approvals
    const createApprovalRequest = async (request) => {
        const newRequest = await approvalsAPI.create(request)
        setApprovalRequests(prev => [...prev, newRequest])
        return newRequest
    }

    const updateApprovalRequest = async (id, status) => {
        await approvalsAPI.update(id, status)
        setApprovalRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r))
    }

    // Settings
    const updateSettings = async (updates) => {
        await statsAPI.updateSettings(updates)
        setSettings(prev => ({ ...prev, ...updates }))
    }

    // Audit Log
    const logAction = async (action, entity, entityId, details) => {
        try {
            await statsAPI.addAuditLog({
                action,
                entity,
                entity_id: entityId,
                user_name: 'Owner',
                details
            })
        } catch (err) {
            console.error('Failed to log action:', err)
        }
    }

    // Month Lock
    const isMonthLocked = (month) => {
        const record = monthlyRecords.find(r => r.month === month)
        return record?.isLocked || false
    }

    const toggleMonthLock = (month, isLocked) => {
        setMonthlyRecords(prev => {
            const existing = prev.find(r => r.month === month)
            if (existing) {
                return prev.map(r => r.month === month ? { ...r, isLocked } : r)
            }
            return [...prev, { id: Date.now(), month, isLocked }]
        })
    }

    // Stats
    const getStats = () => {
        const totalRooms = rooms.length
        const occupiedRooms = rooms.filter(r => r.status === 'occupied').length
        const vacantRooms = rooms.filter(r => r.status === 'vacant').length

        const currentMonth = new Date().toISOString().slice(0, 7)

        // Get paid tenant IDs for current month
        const paidTenantIds = payments
            .filter(p => p.month === currentMonth && p.status === 'paid')
            .map(p => p.tenantId)

        // Calculate collected rent
        const monthPayments = payments.filter(p => p.month === currentMonth)
        const collectedRent = monthPayments
            .filter(p => p.status === 'paid')
            .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0)
        const partialRent = monthPayments
            .filter(p => p.status === 'partial')
            .reduce((sum, p) => sum + parseFloat(p.amount || 0), 0)

        // Calculate collected bills (paid bills for current month)
        const monthBills = bills.filter(b => b.month === currentMonth)
        const collectedBills = monthBills
            .filter(b => b.status === 'paid')
            .reduce((sum, b) => sum + parseFloat(b.total || 0), 0)

        // Calculate pending rent: sum of rents from active tenants who haven't paid 
        const activeTenants = tenants.filter(t => t.status === 'active')
        const unpaidTenants = activeTenants.filter(t => !paidTenantIds.includes(t.id))
        const pendingRent = unpaidTenants.reduce((sum, t) => sum + parseFloat(t.rent || 0), 0)

        // Calculate pending bills
        const pendingBills = bills
            .filter(b => b.status === 'pending')
            .reduce((sum, b) => sum + parseFloat(b.total || 0), 0)

        // Total pending = rent + bills
        const totalPending = pendingRent + pendingBills

        // Grand total collected = rent + bills
        const grandTotalCollected = collectedRent + partialRent + collectedBills

        return {
            totalRooms,
            occupiedRooms,
            vacantRooms,
            collectedRent: grandTotalCollected, // Now includes rent + bills
            collectedRentOnly: collectedRent + partialRent, // Just rent
            collectedBillsOnly: collectedBills, // Just bills
            pendingRent: totalPending, // Now includes both rent and bills
            pendingRentOnly: pendingRent, // Just the rent portion
            pendingBillsOnly: pendingBills, // Just the bills portion
            unpaidTenantCount: unpaidTenants.length
        }
    }

    // Helper functions
    const getRoomById = (id) => rooms.find(r => r.id === id)
    const getFloorById = (id) => floors.find(f => f.id === id)
    const getPropertyById = (id) => properties.find(p => p.id === id)
    const getTenantById = (id) => tenants.find(t => t.id === id)
    const getTenantByRoomId = (roomId) => tenants.find(t => (t.room_id === roomId || t.roomId === roomId) && t.status === 'active')

    return (
        <DataContext.Provider value={{
            // Data
            properties,
            floors,
            rooms,
            tenants,
            people,
            payments,
            bills,
            expenses,
            complaints,
            approvalRequests,
            auditLogs,
            notices,
            settings,
            monthlyRecords,
            vacateRequests,

            // Loading state
            loading,
            error,
            refreshData: fetchAllData,

            // Helper functions
            getStats,
            isMonthLocked,
            getRoomById,
            getFloorById,
            getPropertyById,
            getTenantById,
            getTenantByRoomId,

            // CRUD functions
            addProperty,
            updateProperty,
            deleteProperty,
            addFloor,
            updateFloor,
            deleteFloor,
            addRoom,
            updateRoom,
            deleteRoom,
            addTenant,
            updateTenant,
            vacateTenant,
            vacateRoom,
            deleteTenant,
            addPerson,
            updatePerson,
            removePerson,
            addBill,
            updateBill,
            markBillAsPaid,
            deleteBill,
            addExpense,
            deleteExpense,
            addPayment,
            updatePayment,
            deletePayment,
            generateMonthlyRent,
            addComplaint,
            updateComplaint,
            createApprovalRequest,
            updateApprovalRequest,
            toggleMonthLock,
            logAction,
            updateSettings,

            // Notices
            markNoticeRead: (noticeId, tenantId) => {
                setNotices(prev => prev.map(n =>
                    n.id === noticeId && !(n.read_by || []).includes(tenantId)
                        ? { ...n, read_by: [...(n.read_by || []), tenantId] }
                        : n
                ))
            },

            // Vacate Requests
            requestVacate: (request) => {
                const newRequest = {
                    ...request,
                    id: Date.now(),
                    status: 'pending',
                    createdAt: new Date().toISOString()
                }
                setVacateRequests(prev => [...prev, newRequest])
                return newRequest
            }
        }}>
            {children}
        </DataContext.Provider>
    )
}

export function useData() {
    const context = useContext(DataContext)
    if (!context) {
        throw new Error('useData must be used within a DataProvider')
    }
    return context
}
