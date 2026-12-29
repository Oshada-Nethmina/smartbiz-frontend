import React, { useCallback, useEffect, useState } from 'react'
import { businessService } from '@/services'
import { BusinessContext } from './BusinessContext'
import { useAuth } from '@/hooks/useAuth'


export function BusinessProvider({ children }) {
  const { user } = useAuth()
  const businessId = user?.businessId

  const [loaded, setBusiness] = useState(null)
  const [failedId, setFailedId] = useState(null)

  // Ignore data left over from a previously signed-in user
  const business = loaded && loaded.id === businessId ? loaded : null

  const fetchBusiness = useCallback((id) => {
    if (!id) return Promise.resolve()
    return businessService.getById(id)
      .then(res => {
        setBusiness(res.data)
        setFailedId(null)
      })
      .catch(err => {
        console.error('Failed to load business:', err)
        setFailedId(id)
      })
  }, [])

  useEffect(() => {
    fetchBusiness(businessId)
  }, [businessId, fetchBusiness])

  const updateBusiness = (data) => setBusiness(prev => ({ ...prev, ...data }))

  const loading = !!businessId && !business && failedId !== businessId

  return (
    <BusinessContext.Provider value={{ business, loading, fetchBusiness, updateBusiness }}>
      {children}
    </BusinessContext.Provider>
  )
}
