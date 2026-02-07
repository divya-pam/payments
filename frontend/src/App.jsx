import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import FeePaymentForm from './components/FeePaymentForm'
import Success from './components/Success'
import Cancel from './components/Cancel'
import AdminDashboard from './components/AdminDashboard'

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <nav style={{ maxWidth: '1000px', margin: '0 auto 2rem', display: 'flex', gap: '2rem', justifyContent: 'center' }}>
                    <Link to="/" style={{ color: '#4f46e5', fontWeight: 'bold', textDecoration: 'none' }}>Payment Form</Link>
                    <Link to="/admin" style={{ color: '#4f46e5', fontWeight: 'bold', textDecoration: 'none' }}>Admin Dashboard</Link>
                </nav>

                <div className="max-w-4xl mx-auto">
                    <Routes>
                        <Route path="/" element={<FeePaymentForm />} />
                        <Route path="/success" element={<Success />} />
                        <Route path="/cancel" element={<Cancel />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                    </Routes>
                </div>
            </div>
        </Router>
    )
}

export default App
