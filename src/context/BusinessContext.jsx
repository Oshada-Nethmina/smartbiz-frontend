import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { businessService } from '@/services'
import { useAuth } from './AuthContext'

const BusinessContext = createContext(null)

export function BusinessProvider({ children }) {
  const { user } = useAuth()
  const businessId = user?.businessId

  const [loaded, setBusiness] = useState(null)
  const [failedId, setFailedId] = useState(null)

  // Ignore data left over from a previously signed-in user
  const business = loaded && loaded.id === businessId ? loaded : null

  const fetchBusiness = useCallback(async (id) => {
    if (!id) return
    try {
      const res = await businessService.getById(id)
      setBusiness(res.data)
      setFailedId(null)
    } catch (err) {
      console.error('Failed to load business:', err)
      setFailedId(id)
    }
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

export const useBusiness = () => useContext(BusinessContext)
