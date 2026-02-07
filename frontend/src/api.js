import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
    baseURL: API_URL
})

export const getAccounts = (filters = {}) => api.get('/api/admin/accounts', { params: filters })
export const createCheckoutSession = (data) => api.post('/api/payments/create-checkout-session', data)
export const seedData = () => api.post('/api/admin/seed')
export const downloadReceipt = (paymentId) => `${API_URL}/api/payments/receipt/${paymentId}/download`
