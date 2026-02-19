import { useState } from 'react'
import { FileText, Download, TrendingUp, TrendingDown, Shield, Calendar, Filter, ChevronDown } from 'lucide-react'
import { useData } from '../context/DataContext'
import Button from '../components/UI/Button'
import { useToast } from '../components/UI/Toast'
import './Reports.css'

function Reports() {
    const { payments, expenses, auditLogs } = useData()
    const toast = useToast()
    const [activeTab, setActiveTab] = useState('financial')
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))

    // Financial Data Calculation
    const monthlyIncome = payments
        .filter(p => p.month === month && (p.status === 'paid' || p.status === 'partial'))
        .reduce((sum, p) => sum + p.amount, 0)

    const monthlyExpenses = expenses
        .filter(e => e.date.startsWith(month))
        .reduce((sum, e) => sum + e.amount, 0)

    const netProfit = monthlyIncome - monthlyExpenses

    // --- Export Functions (Simplified for brevity, logic remains same) ---
    const exportToCSV = (data, filename) => {
        if (!data.length) return toast.error('No data to export')
        const headers = Object.keys(data[0]).join(',')
        const rows = data.map(obj => Object.values(obj).map(v => `"${v}"`).join(',')).join('\n')
        const link = document.createElement("a")
        link.href = encodeURI("data:text/csv;charset=utf-8," + headers + '\n' + rows)
        link.download = filename
        link.click()
        toast.success(`Exported ${filename}`)
    }

    const handleExportFinancials = () => {
        const data = [
            ...payments.filter(p => p.month === month).map(p => ({
                Type: 'Income', Date: p.date, Category: 'Rent', Amount: p.amount, Status: p.status
            })),
            ...expenses.filter(e => e.date.startsWith(month)).map(e => ({
                Type: 'Expense', Date: e.date, Category: e.type, Amount: -e.amount, Note: e.notes
            }))
        ]
        exportToCSV(data, `Financial_Report_${month}.csv`)
    }

    const handleExportAudit = () => {
        const data = auditLogs.map(l => ({
            Action: l.action, Entity: l.entity, User: l.userName, Date: l.timestamp, Details: l.details
        }))
        exportToCSV(data, 'Audit_Logs.csv')
    }

    const handleExportPDF = () => {
        toast.info('PDF Export functionality placeholder')
    }

    return (
        <div className="reports-page">
            {/* Premium Hero */}
            <div className="reports-hero">
                <div className="reports-hero-content">
                    <div className="hero-left">
                        <h1>Reports & Analytics</h1>
                        <p>Financial insights and system audit trails</p>
                    </div>
                    <div className="hero-right">
                        {activeTab === 'financial' && (
                            <div className="month-picker-wrapper">
                                <Calendar size={16} />
                                <input
                                    type="month"
                                    value={month}
                                    onChange={e => setMonth(e.target.value)}
                                />
                            </div>
                        )}
                        <div className="export-actions">
                            <Button variant="secondary" icon={Download} onClick={activeTab === 'financial' ? handleExportFinancials : handleExportAudit}>
                                CSV
                            </Button>
                            <Button variant="secondary" icon={FileText} onClick={handleExportPDF}>
                                PDF
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Styled Tabs */}
                <div className="reports-tabs">
                    <button
                        onClick={() => setActiveTab('financial')}
                        className={`tab-btn ${activeTab === 'financial' ? 'active' : ''}`}
                    >
                        <TrendingUp size={18} /> Financials
                    </button>
                    <button
                        onClick={() => setActiveTab('audit')}
                        className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
                    >
                        <Shield size={18} /> Audit Logs
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="reports-content">
                {activeTab === 'financial' && (
                    <div className="financial-section">
                        {/* Summary Cards */}
                        <div className="stats-grid">
                            <div className="stat-card income">
                                <div className="icon-wrapper"><TrendingUp size={24} /></div>
                                <div className="stat-info">
                                    <span className="label">Total Income</span>
                                    <span className="value">₹{monthlyIncome.toLocaleString()}</span>
                                </div>
                            </div>
                            <div className="stat-card expenses">
                                <div className="icon-wrapper"><TrendingDown size={24} /></div>
                                <div className="stat-info">
                                    <span className="label">Total Expenses</span>
                                    <span className="value">₹{monthlyExpenses.toLocaleString()}</span>
                                </div>
                            </div>
                            <div className="stat-card profit">
                                <div className="icon-wrapper"><FileText size={24} /></div>
                                <div className="stat-info">
                                    <span className="label">Net Profit</span>
                                    <span className={`value ${netProfit >= 0 ? 'text-blue' : 'text-red'}`}>
                                        {netProfit >= 0 ? '+' : '-'}₹{Math.abs(netProfit).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Transactions Table */}
                        <div className="table-card">
                            <div className="card-header">
                                <h3>Transactions for {month}</h3>
                            </div>
                            <div className="table-wrapper">
                                <table className="premium-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Type</th>
                                            <th>Category</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {payments.filter(p => p.month === month).map(p => (
                                            <tr key={p.id}>
                                                <td>{p.date}</td>
                                                <td><span className="badge income">Income</span></td>
                                                <td>Rent (Room {p.roomId})</td>
                                                <td className="amount-pos">+₹{p.amount.toLocaleString()}</td>
                                                <td><span className="status-pill">{p.status}</span></td>
                                            </tr>
                                        ))}
                                        {expenses.filter(e => e.date.startsWith(month)).map(e => (
                                            <tr key={e.id}>
                                                <td>{e.date}</td>
                                                <td><span className="badge expense">Expense</span></td>
                                                <td>{e.type}</td>
                                                <td className="amount-neg">-₹{e.amount.toLocaleString()}</td>
                                                <td className="note">{e.notes || '-'}</td>
                                            </tr>
                                        ))}
                                        {payments.filter(p => p.month === month).length === 0 && expenses.filter(e => e.date.startsWith(month)).length === 0 && (
                                            <tr><td colSpan="5" className="empty-cell">No transactions found for this month.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'audit' && (
                    <div className="audit-section">
                        <div className="table-card">
                            <div className="card-header">
                                <h3>System Activity Logs</h3>
                            </div>
                            <div className="table-wrapper">
                                <table className="premium-table">
                                    <thead>
                                        <tr>
                                            <th>Time</th>
                                            <th>User</th>
                                            <th>Action</th>
                                            <th>Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {auditLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).map(log => (
                                            <tr key={log.id}>
                                                <td className="time-cell">{new Date(log.timestamp).toLocaleString()}</td>
                                                <td>
                                                    <span className={`user-badge ${log.userName === 'Owner' ? 'owner' : 'system'}`}>
                                                        {log.userName}
                                                    </span>
                                                </td>
                                                <td className="action-cell">{log.action.replace(/_/g, ' ')}</td>
                                                <td className="details-cell">{log.details}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Reports
