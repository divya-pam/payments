import { useState, useEffect } from 'react'
import { getAccounts, seedData } from '../api'

const AdminDashboard = () => {
    const [accounts, setAccounts] = useState([])
    const [loading, setLoading] = useState(true)
    const [categoryFilter, setCategoryFilter] = useState('')

    useEffect(() => {
        fetchAccounts()
    }, [categoryFilter])

    const fetchAccounts = async () => {
        setLoading(true)
        try {
            const res = await getAccounts(categoryFilter ? { category: categoryFilter } : {})
            setAccounts(res.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleSeed = async () => {
        await seedData()
        fetchAccounts()
    }

    return (
        <div className="admin-container" style={{ maxWidth: '1000px', margin: '0 auto', background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', color: '#111827' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
                <button onClick={handleSeed} style={{ width: 'auto', padding: '0.5rem 1rem' }}>Seed Test Data</button>
            </div>

            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ maxWidth: '200px' }}>
                    <option value="">All Categories</option>
                    <option value="Tuition Fee">Tuition Fee</option>
                    <option value="Hostel Fee">Hostel Fee</option>
                    <option value="Bus Fee">Bus Fee</option>
                    <option value="CRT">CRT</option>
                </select>
            </div>

            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid #f3f4f6' }}>
                            <th style={{ padding: '1rem' }}>Roll No</th>
                            <th style={{ padding: '1rem' }}>College ID</th>
                            <th style={{ padding: '1rem' }}>Category</th>
                            <th style={{ padding: '1rem' }}>Total Fee</th>
                            <th style={{ padding: '1rem' }}>Paid</th>
                            <th style={{ padding: '1rem' }}>Remaining</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {accounts.map(acc => (
                            <tr key={acc.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                <td style={{ padding: '1rem' }}>{acc.student?.roll_number || 'N/A'}</td>
                                <td style={{ padding: '1rem' }}>{acc.college_id}</td>
                                <td style={{ padding: '1rem' }}>{acc.fee_category}</td>
                                <td style={{ padding: '1rem' }}>${acc.total_fee.toFixed(2)}</td>
                                <td style={{ padding: '1rem', color: '#10b981' }}>${acc.amount_paid.toFixed(2)}</td>
                                <td style={{ padding: '1rem', color: '#ef4444' }}>${acc.remaining_balance.toFixed(2)}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '9999px',
                                        fontSize: '0.75rem',
                                        background: acc.remaining_balance === 0 ? '#d1fae5' : acc.amount_paid > 0 ? '#fef3c7' : '#f3f4f6',
                                        color: acc.remaining_balance === 0 ? '#065f46' : acc.amount_paid > 0 ? '#92400e' : '#374151'
                                    }}>
                                        {acc.remaining_balance === 0 ? 'PAID' : acc.amount_paid > 0 ? 'PARTIAL' : 'PENDING'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default AdminDashboard
