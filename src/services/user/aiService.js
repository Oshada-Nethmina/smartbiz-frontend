import api from '../common/axiosConfig'

// AI answers can take up to a minute, longer than the default request timeout
const slow = { timeout: 90000 }

export const aiService = {
    businessInsight: (bId, question) => api.post('/ai/insight', { businessId: bId, question }, slow),
    generateEmail: (bId, context) => api.post('/ai/email', { businessId: bId, context }, slow),
    generateMarketing: (bId, context) => api.post('/ai/marketing', { businessId: bId, context }, slow),
    summarizeInvoice: (invoiceId) => api.post(`/ai/invoice-summary/${invoiceId}`, null, slow),
}
