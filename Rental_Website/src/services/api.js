// API Service for Crawl Up Rental Management
const API_BASE = 'http://localhost:8000/api';

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;

    const config = {
        headers: {
            'Content-Type': 'application/json',
        },
        ...options
    };

    // Add auth token if available
    const token = localStorage.getItem('crawlup_token');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(url, config);

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'API Error');
        }

        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Auth API
export const authAPI = {
    login: (email, password, role) =>
        apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password, role })
        }),
    verify: () => apiCall('/auth/verify'),
};

// Properties API
export const propertiesAPI = {
    getAll: () => apiCall('/properties'),
    getById: (id) => apiCall(`/properties/${id}`),
    create: (data) => apiCall('/properties', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/properties/${id}`, { method: 'DELETE' }),
};

// Floors API
export const floorsAPI = {
    getAll: () => apiCall('/floors'),
    getByProperty: (propertyId) => apiCall(`/floors/property/${propertyId}`),
    create: (data) => apiCall('/floors', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/floors/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/floors/${id}`, { method: 'DELETE' }),
};

// Rooms API
export const roomsAPI = {
    getAll: () => apiCall('/rooms'),
    getById: (id) => apiCall(`/rooms/${id}`),
    create: (data) => apiCall('/rooms', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/rooms/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/rooms/${id}`, { method: 'DELETE' }),
};

// Tenants API
export const tenantsAPI = {
    getAll: () => apiCall('/tenants'),
    getActive: () => apiCall('/tenants/active'),
    getById: (id) => apiCall(`/tenants/${id}`),
    create: (data) => apiCall('/tenants', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/tenants/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    vacate: (id) => apiCall(`/tenants/${id}/vacate`, { method: 'PUT' }),
    delete: (id) => apiCall(`/tenants/${id}`, { method: 'DELETE' }),
};

// People API
export const peopleAPI = {
    getAll: () => apiCall('/people'),
    getByRoom: (roomId) => apiCall(`/people/room/${roomId}`),
    create: (data) => apiCall('/people', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/people/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => apiCall(`/people/${id}`, { method: 'DELETE' }),
};

// Payments API
export const paymentsAPI = {
    getAll: () => apiCall('/payments'),
    getByMonth: (month) => apiCall(`/payments/month/${month}`),
    getByTenant: (tenantId) => apiCall(`/payments/tenant/${tenantId}`),
    create: (data) => apiCall('/payments', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/payments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/payments/${id}`, { method: 'DELETE' }),
    generateMonthly: (month) => apiCall(`/payments/generate/${month}`, { method: 'POST' }),
};

// Bills API
export const billsAPI = {
    getAll: () => apiCall('/bills'),
    getByMonth: (month) => apiCall(`/bills/month/${month}`),
    getByRoom: (roomId) => apiCall(`/bills/room/${roomId}`),
    create: (data) => apiCall('/bills', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/bills/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    markAsPaid: (id) => apiCall(`/bills/${id}/pay`, { method: 'PUT' }),
    delete: (id) => apiCall(`/bills/${id}`, { method: 'DELETE' }),
};

// Expenses API
export const expensesAPI = {
    getAll: () => apiCall('/expenses'),
    getByMonth: (month) => apiCall(`/expenses/month/${month}`),
    create: (data) => apiCall('/expenses', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => apiCall(`/expenses/${id}`, { method: 'DELETE' }),
};

// Complaints API
export const complaintsAPI = {
    getAll: () => apiCall('/complaints'),
    getByTenant: (tenantId) => apiCall(`/complaints/tenant/${tenantId}`),
    create: (data) => apiCall('/complaints', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiCall(`/complaints/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Approvals API
export const approvalsAPI = {
    getAll: () => apiCall('/approvals'),
    getPending: () => apiCall('/approvals/pending'),
    create: (data) => apiCall('/approvals', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, status) => apiCall(`/approvals/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
};

// Stats API
export const statsAPI = {
    getStats: () => apiCall('/stats'),
    getAuditLogs: () => apiCall('/stats/audit-logs'),
    addAuditLog: (data) => apiCall('/stats/audit-logs', { method: 'POST', body: JSON.stringify(data) }),
    getNotices: () => apiCall('/stats/notices'),
    getSettings: () => apiCall('/stats/settings'),
    updateSettings: (data) => apiCall('/stats/settings', { method: 'PUT', body: JSON.stringify(data) }),
};

export default {
    auth: authAPI,
    properties: propertiesAPI,
    floors: floorsAPI,
    rooms: roomsAPI,
    tenants: tenantsAPI,
    people: peopleAPI,
    payments: paymentsAPI,
    bills: billsAPI,
    expenses: expensesAPI,
    complaints: complaintsAPI,
    approvals: approvalsAPI,
    stats: statsAPI,
};
