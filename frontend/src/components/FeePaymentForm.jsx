import { useState, useEffect } from 'react'
import { getAccounts, createCheckoutSession } from '../api'

const FeePaymentForm = () => {
    const [accounts, setAccounts] = useState([])
    const [selectedAccountId, setSelectedAccountId] = useState('')
    const [amount, setAmount] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        fetchAccounts()
    }, [])

    const fetchAccounts = async () => {
        try {
            const res = await getAccounts()
            setAccounts(res.data)
            if (res.data.length > 0) setSelectedAccountId(res.data[0].id)
        } catch (err) {
            setError('Failed to load fee accounts')
        }
    }

    const selectedAccount = accounts.find(a => a.id === parseInt(selectedAccountId))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        if (!amount || parseFloat(amount) <= 0) {
            setError('Please enter a valid amount')
            setLoading(false)
            return
        }

        if (selectedAccount && parseFloat(amount) > selectedAccount.remaining_balance) {
            setError('Amount exceeds remaining balance')
            setLoading(false)
            return
        }

        try {
            const res = await createCheckoutSession({
                fee_account_id: parseInt(selectedAccountId),
                amount: parseFloat(amount)
            })
            if (res.data.url) window.location.href = res.data.url
        } catch (err) {
            setError(err.response?.data?.detail || 'Payment failed to initiate')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fee-form">
            <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Pay Student Fees</h2>

            {accounts.length === 0 ? (
                <div style={{ textAlign: 'center' }}>
                    <p>No accounts found. Use the Admin dashboard to seed data.</p>
                    <a href="/admin" style={{ color: '#4f46e5' }}>Go to Admin Dashboard</a>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    {error && <div className="error-message" style={{ marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

                    <div className="form-group">
                        <label>Select Fee Category</label>
                        <select
                            value={selectedAccountId}
                            onChange={(e) => setSelectedAccountId(e.target.value)}
                        >
                            {accounts.map(acc => (
                                <option key={acc.id} value={acc.id}>
                                    {acc.fee_category} - {acc.college_id}
                                </option>
                            ))}
                        </select>
                    </div>

                    {selectedAccount && (
                        <div style={{ padding: '1rem', background: '#f9fafb', borderRadius: '8px', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total Fee:</span>
                                <span style={{ fontWeight: '600' }}>${selectedAccount.total_fee.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Amount Paid:</span>
                                <span style={{ fontWeight: '600', color: '#10b981' }}>${selectedAccount.amount_paid.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Remaining:</span>
                                <span style={{ fontWeight: '600', color: '#ef4444' }}>${selectedAccount.remaining_balance.toFixed(2)}</span>
                            </div>
                        </div>
                    )}

                    <div className="form-group">
                        <label>Amount to Pay ($)</label>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount"
                            step="0.01"
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading || (selectedAccount && selectedAccount.remaining_balance === 0)}>
                        {loading ? 'Processing...' : selectedAccount?.remaining_balance === 0 ? 'Fully Paid' : 'Pay with Stripe'}
                    </button>
                </form>
            )}
        </div>
    )
}

export default FeePaymentForm
