import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle, Download } from 'lucide-react'
import { downloadReceipt } from '../api'

const Success = () => {
    const [searchParams] = useSearchParams()
    const paymentId = searchParams.get('payment_id')

    return (
        <div className="fee-form" style={{ textAlign: 'center' }}>
            <CheckCircle size={64} color="#10b981" style={{ margin: '0 auto 1.5rem' }} />
            <h2>Payment Successful!</h2>
            <p style={{ color: '#6b7280', margin: '1rem 0 2rem' }}>
                Thank you for your payment. Your transaction has been completed successfully.
            </p>

            {paymentId && (
                <a
                    href={downloadReceipt(paymentId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'none' }}
                >
                    <button style={{ background: '#059669', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <Download size={18} /> Download Receipt (PDF)
                    </button>
                </a>
            )}

            <Link to="/" style={{ textDecoration: 'none' }}>
                <button style={{ background: '#4f46e5' }}>Make Another Payment</button>
            </Link>

            <div style={{ marginTop: '1.5rem' }}>
                <Link to="/admin" style={{ color: '#6b7280', fontSize: '0.875rem' }}>Go to Admin Dashboard</Link>
            </div>
        </div>
    )
}

export default Success
