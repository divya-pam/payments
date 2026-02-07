import { Link } from 'react-router-dom'
import { XCircle } from 'lucide-react'

const Cancel = () => {
    return (
        <div className="fee-form" style={{ textAlign: 'center' }}>
            <XCircle size={64} color="#ef4444" style={{ margin: '0 auto 1.5rem' }} />
            <h2>Payment Cancelled</h2>
            <p style={{ color: '#6b7280', margin: '1rem 0 2rem' }}>
                The payment process was cancelled. No charges were made.
            </p>
            <Link to="/" style={{ textDecoration: 'none' }}>
                <button>Back to Payment Form</button>
            </Link>
        </div>
    )
}

export default Cancel
