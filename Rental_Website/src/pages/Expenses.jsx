import { useState } from 'react'
import { Plus, IndianRupee, Calendar, FileText, Trash2, Search, Paperclip, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import { useData } from '../context/DataContext'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import { Input, Select } from '../components/UI/Input'
import { useToast } from '../components/UI/Toast'
import './Expenses.css'

function Expenses() {
    const { expenses, payments, addExpense, deleteExpense } = useData()
    const toast = useToast()
    const [showModal, setShowModal] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7))
    const [form, setForm] = useState({
        type: 'Water',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
        attachment: ''
    })

    const filteredExpenses = (expenses || []).filter(e =>
        e.date?.startsWith(currentMonth) &&
        (e.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.notes?.toLowerCase().includes(searchTerm.toLowerCase()))
    )

    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0)

    // Calculate Revenue for P&L
    const monthRevenue = (payments || [])
        .filter(p => p.month === currentMonth && (p.status === 'paid' || p.status === 'partial'))
        .reduce((sum, p) => sum + Number(p.amount || 0), 0)

    const netIncome = monthRevenue - totalExpenses

    // Category Wise Stats
    const categoryStats = filteredExpenses.reduce((acc, curr) => {
        acc[curr.type] = (acc[curr.type] || 0) + Number(curr.amount || 0)
        return acc
    }, {})

    const categories = ['Water', 'Electricity', 'WiFi', 'Dustbin', 'Plumber', 'Electrician', 'Miscellaneous']

    const navigateMonth = (direction) => {
        const date = new Date(currentMonth + '-01')
        date.setMonth(date.getMonth() + direction)
        setCurrentMonth(date.toISOString().slice(0, 7))
    }

    const formatMonth = (monthStr) => {
        const date = new Date(monthStr + '-01')
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        addExpense({
            ...form,
            amount: Number(form.amount)
        })
        toast.success('Expense added successfully')
        setShowModal(false)
        setForm({ type: 'Water', amount: '', date: new Date().toISOString().split('T')[0], notes: '', attachment: '' })
    }

    return (
        <div className="expenses-page">
            <div className="expenses-hero">
                <div className="expenses-hero-content">
                    <div className="expenses-hero-top">
                        <div className="hero-text">
                            <h1>Expense Tracking</h1>
                            <p>Monitor costs and analyze profitability.</p>
                        </div>
                        <div className="hero-actions">
                            <div className="month-selector">
                                <button onClick={() => navigateMonth(-1)}><ChevronLeft size={18} /></button>
                                <span>{formatMonth(currentMonth)}</span>
                                <button onClick={() => navigateMonth(1)}><ChevronRight size={18} /></button>
                            </div>
                            <Button icon={Plus} onClick={() => setShowModal(true)} className="add-expense-btn">Add Expense</Button>
                        </div>
                    </div>

                    <div className="summary-stats-grid">
                        <div className="stat-card expense">
                            <div className="stat-icon"><IndianRupee /></div>
                            <div className="stat-content">
                                <div className="stat-label">Total Expenses</div>
                                <div className="stat-value">₹{totalExpenses.toLocaleString()}</div>
                                <div className="stat-subtext">For {formatMonth(currentMonth)}</div>
                            </div>
                        </div>
                        <div className={`stat-card ${netIncome >= 0 ? 'profit' : 'loss'}`}>
                            <div className="stat-icon">{netIncome >= 0 ? <TrendingUp /> : <TrendingDown />}</div>
                            <div className="stat-content">
                                <div className="stat-label">Net Profit</div>
                                <div className="stat-value">
                                    {netIncome >= 0 ? '+' : '-'}₹{Math.abs(netIncome).toLocaleString()}
                                </div>
                                <div className="stat-subtext">Income - Expenses</div>
                            </div>
                        </div>
                        <div className="stat-card income">
                            <div className="stat-icon"><IndianRupee /></div>
                            <div className="stat-content">
                                <div className="stat-label">Total Revenue</div>
                                <div className="stat-value">₹{monthRevenue.toLocaleString()}</div>
                                <div className="stat-subtext">Collected Rent</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="content-section">
                <div className="section-header">
                    <h2>Expense List</h2>
                    <div className="search-bar">
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Search expenses..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="expenses-table-container">
                    <table className="expenses-table">
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Notes</th>
                                <th>Attachment</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredExpenses.length > 0 ? filteredExpenses.map(expense => (
                                <tr key={expense.id}>
                                    <td>
                                        <span className={`category-badge ${expense.type.toLowerCase().replace(' ', '-')}`}>
                                            {expense.type}
                                        </span>
                                    </td>
                                    <td>{expense.date}</td>
                                    <td className="amount">₹{expense.amount.toLocaleString()}</td>
                                    <td className="notes">{expense.notes || '-'}</td>
                                    <td>
                                        {expense.attachment ? (
                                            <a href="#" className="attachment-link">
                                                <Paperclip size={14} /> View
                                            </a>
                                        ) : <span className="no-data">-</span>}
                                    </td>
                                    <td>
                                        <button
                                            className="action-btn delete"
                                            onClick={() => {
                                                if (window.confirm('Delete this expense?')) {
                                                    deleteExpense(expense.id)
                                                    toast.success('Expense deleted')
                                                }
                                            }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="empty-row">No expenses found for this month.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Category Breakdown (Mini Section) */}
            {Object.keys(categoryStats).length > 0 && (
                <div className="category-section">
                    <h3>Top Categories</h3>
                    <div className="category-grid">
                        {Object.entries(categoryStats).sort(([, a], [, b]) => b - a).slice(0, 4).map(([type, amount]) => (
                            <div key={type} className="category-card">
                                <span className="cat-name">{type}</span>
                                <span className="cat-amount">₹{amount.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Expense">
                <form onSubmit={handleSubmit} className="modal-form">
                    <Select
                        label="Expense Type"
                        value={form.type}
                        onChange={e => setForm({ ...form, type: e.target.value })}
                        options={categories.map(c => ({ value: c, label: c }))}
                    />
                    <Input
                        label="Amount (₹)"
                        type="number"
                        value={form.amount}
                        onChange={e => setForm({ ...form, amount: e.target.value })}
                        required
                    />
                    <Input
                        label="Date"
                        type="date"
                        value={form.date}
                        onChange={e => setForm({ ...form, date: e.target.value })}
                        required
                    />
                    <Input
                        label="Attachment (Reference)"
                        value={form.attachment}
                        onChange={e => setForm({ ...form, attachment: e.target.value })}
                        placeholder="e.g. Bill No."
                    />
                    <Input
                        label="Notes"
                        value={form.notes}
                        onChange={e => setForm({ ...form, notes: e.target.value })}
                        placeholder="Details..."
                    />
                    <div className="modal-actions">
                        <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button type="submit">Save Expense</Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default Expenses
