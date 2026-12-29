import api from '../common/axiosConfig'

export const subscriptionService = {
    // User
    getByBusiness: (businessId) =>
        api.get(`/subscriptions/business/${businessId}`),

    getPlans: () =>
        api.get('/subscription-plans/getAll'),

    subscribe: (data) =>
        api.post('/subscriptions/subscribe', data),

    cancel: (businessId) =>
        api.delete(`/subscriptions/cancel/${businessId}`),

    // Admin
    getAllSubscriptions: () =>
        api.get('/subscriptions/getAll'),

    getStatistics: () =>
        api.get('/subscriptions/statistics'),

    createPlan: (data) =>
        api.post('/subscription-plans/save', data),

    updatePlan: (id, data) =>
        api.put(`/subscription-plans/update/${id}`, data),

    togglePlan: (id) =>
        api.patch(`/subscription-plans/toggle/${id}`),
}
