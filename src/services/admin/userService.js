import api from '../common/axiosConfig'

export const userService = {

    // Business owner
    getByBusiness: (businessId) =>
        api.get(`/users?businessId=${businessId}`),

    // Admin
    getAll: () =>
        api.get('/users/getAll'),
    getById: (id) => api.get(`/users/${id}`),
    update: (id, data) => api.put(`/users/${id}`, data),
    delete: (id) => api.delete(`/users/${id}`),
    updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
}
