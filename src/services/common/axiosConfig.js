import axios from 'axios'
import toast from 'react-hot-toast'
import { TOKEN_KEY, USER_KEY } from '@/constants/storageKeys'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1',
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
})

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(TOKEN_KEY)
        if (token) config.headers.Authorization = `Bearer ${token}`
        return config
    },
    (err) => Promise.reject(err)
)

api.interceptors.response.use(
    (res) => {
        if (res.data && typeof res.data === 'object' && 'data' in res.data && 'message' in res.data) {
            res.data = res.data.data
        }
        return res
    },
    (err) => {
        // The login and register pages show their own errors
        if (err.config?.url?.startsWith('/auth/')) return Promise.reject(err)

        const status = err.response?.status
        const message = err.response?.data?.message
        if (status === 401) {
            localStorage.removeItem(TOKEN_KEY)
            localStorage.removeItem(USER_KEY)
            window.location.href = '/login'
        } else if (!err.response) {
            toast.error('Cannot reach the server. Please try again.')
        } else {
            toast.error(message || 'Something went wrong')
        }
        return Promise.reject(err)
    }
)

export default api
